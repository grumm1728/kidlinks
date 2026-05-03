import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY
} from "d3-force/dist/d3-force.js";

import type { Child, Friend, Tag } from "@/types/models";

export type GraphNodeKind = "child" | "friend" | "tag";

export interface GraphNode {
  id: string;
  label: string;
  kind: GraphNodeKind;
  x: number;
  y: number;
  radius: number;
  muted?: boolean;
  subtitle?: string;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  muted?: boolean;
  hidden?: boolean;
}

export interface GraphCluster {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
  path: string;
  labelX: number;
  labelY: number;
  labelWidth: number;
  color: string;
  opacity: number;
}

export interface GraphResult {
  nodes: GraphNode[];
  edges: GraphEdge[];
  clusters: GraphCluster[];
  width: number;
  height: number;
}

interface SimNode extends GraphNode {
  fx?: number;
  fy?: number;
  targetX?: number;
  targetY?: number;
  tagCount?: number;
}

const graphWidth = 720;
const graphHeight = 480;
const tagColors = ["#1E78FF", "#14B37D", "#F46F52", "#D5A63D", "#8C6CE6", "#2C9AB7", "#E05A8A"];
const multiTagClusterColor = "#64748B";

export const buildKidsOverviewGraph = ({
  children,
  friends,
  tags
}: {
  children: Child[];
  friends: Friend[];
  tags: Tag[];
}): GraphResult => {
  const panelWidth = graphWidth / Math.max(children.length, 1);
  const nodes: GraphNode[] = [];
  const clusters: GraphCluster[] = [];

  children.forEach((child, childIndex) => {
    const childFriends = friends.filter((friend) => friend.childIds.includes(child.id));
    const childTagIds = [
      ...new Set(
        childFriends.flatMap((friend) =>
          friend.tagIds.filter((tagId) => {
            const tag = tags.find((item) => item.id === tagId);
            return tag && isTagVisibleForChild(tag, child.id);
          })
        )
      )
    ];
    const centerX = panelWidth * childIndex + panelWidth / 2;
    const centerY = graphHeight / 2;

    const radius = Math.min(150, 58 + childFriends.length * 4);
    const label = child.name;
    const labelWidth = getLabelWidth(label);
    clusters.push({
      id: `overview-${child.id}`,
      label,
      x: centerX,
      y: centerY,
      radius,
      path: createBlobPath(centerX, centerY, radius, childIndex),
      labelX: clamp(centerX - labelWidth / 2, 16, graphWidth - labelWidth - 16),
      labelY: clamp(centerY - radius * 0.72, 16, graphHeight - 34),
      labelWidth,
      color: tagColors[childIndex % tagColors.length],
      opacity: 0.1
    });

    nodes.push({
      id: child.id,
      label: child.name,
      subtitle: `${childFriends.length} friends`,
      kind: "child",
      x: centerX,
      y: centerY,
      radius: 18,
      muted: false
    });

    childTagIds.slice(0, 5).forEach((tagId, tagIndex) => {
      const tag = tags.find((item) => item.id === tagId);
      if (!tag) return;
      const angle = (Math.PI * 2 * tagIndex) / Math.max(childTagIds.slice(0, 5).length, 1);
      nodes.push({
        id: `${child.id}-${tag.id}`,
        label: compactLabel(tag.name),
        kind: "tag",
        x: centerX + Math.cos(angle) * 56,
        y: centerY + Math.sin(angle) * 44,
        radius: 9,
        muted: true
      });
    });
  });

  return { nodes, edges: [], clusters, width: graphWidth, height: graphHeight };
};

export const buildChildTagForceGraph = ({
  child,
  friends,
  tags
}: {
  child: Child;
  friends: Friend[];
  tags: Tag[];
}): GraphResult => {
  const childFriends = friends.filter((friend) => friend.childIds.includes(child.id));
  const eligibleTags = tags.filter((tag) => isTagVisibleForChild(tag, child.id));
  const tagUseCounts = new Map(eligibleTags.map((tag) => [tag.id, childFriends.filter((friend) => friend.tagIds.includes(tag.id)).length]));
  const visibleTags = eligibleTags.filter((tag) => (tagUseCounts.get(tag.id) ?? 0) > 1);
  const visibleTagIds = new Set(visibleTags.map((tag) => tag.id));
  const tagCounts = new Map(visibleTags.map((tag) => [tag.id, tagUseCounts.get(tag.id) ?? 0]));
  const overlapCounts = getTagOverlapCounts(visibleTags, childFriends);
  const multiTagFriends = childFriends.filter((friend) =>
    friend.tagIds.filter((tagId) => visibleTagIds.has(tagId)).length >= 3
  );
  const anchors = createTagAnchors(visibleTags, tagCounts, overlapCounts, multiTagFriends.length);
  const multiTagCenter = {
    x: graphWidth / 2,
    y: graphHeight / 2
  };
  const peripheryCenter = {
    x: graphWidth * 0.16,
    y: graphHeight * 0.78
  };

  const nodes: SimNode[] = [
    ...visibleTags.map((tag, index) => {
      const count = tagCounts.get(tag.id) ?? 0;
      return {
        id: tag.id,
        label: tidyTagLabel(tag.name),
        subtitle: `${count} friends`,
        kind: "tag" as const,
        x: anchors[index].x,
        y: anchors[index].y,
        fx: anchors[index].x,
        fy: anchors[index].y,
        radius: 10
      };
    }),
    ...childFriends.map((friend, index) => {
      const visibleFriendTagIds = friend.tagIds.filter((tagId) => visibleTagIds.has(tagId));
      const linkedAnchors = visibleFriendTagIds
        .map((tagId) => visibleTags.findIndex((tag) => tag.id === tagId))
        .filter((tagIndex) => tagIndex >= 0)
        .map((tagIndex) => anchors[tagIndex]);
      const target = visibleFriendTagIds.length >= 3 ? multiTagCenter : averagePoint(linkedAnchors) ?? peripheryCenter;
      const jitterRadius = visibleFriendTagIds.length === 0 ? 56 : visibleFriendTagIds.length === 1 ? 44 : visibleFriendTagIds.length === 2 ? 28 : 38;
      return {
        id: friend.id,
        label: friendInitials(friend.name),
        subtitle: friend.name,
        kind: "friend" as const,
        x: target.x + Math.cos(index * 2.17) * jitterRadius,
        y: target.y + Math.sin(index * 2.17) * jitterRadius,
        targetX: target.x,
        targetY: target.y,
        radius: 12,
        tagCount: visibleFriendTagIds.length
      };
    })
  ];

  const edges: GraphEdge[] = [];

  forceSimulation<SimNode>(nodes)
    .force("charge", forceManyBody<SimNode>().strength((node) => (node.kind === "tag" ? -22 : -18)))
    .force("collide", forceCollide<SimNode>().radius((node) => node.radius + 7).strength(0.85))
    .force("center", forceCenter(graphWidth / 2, graphHeight / 2).strength(0.02))
    .force("x", forceX<SimNode>((node) => node.targetX ?? node.x).strength((node) => {
      if (node.kind !== "friend") return 0.02;
      if ((node.tagCount ?? 0) >= 3) return 0.055;
      return 0.18;
    }))
    .force("y", forceY<SimNode>((node) => node.targetY ?? node.y).strength((node) => {
      if (node.kind !== "friend") return 0.02;
      if ((node.tagCount ?? 0) >= 3) return 0.055;
      return 0.18;
    }))
    .stop()
    .tick(220);

  const boundedNodes = nodes.map((node) => ({
    ...node,
    x: clamp(node.x, node.radius + 16, graphWidth - node.radius - 16),
    y: clamp(node.y, node.radius + 16, graphHeight - node.radius - 16)
  }));

  const clusters = visibleTags.map((tag, index) => {
    const node = boundedNodes.find((item) => item.id === tag.id);
    const count = tagCounts.get(tag.id) ?? 0;
    const sharedStrength = getTagSharedStrength(tag.id, overlapCounts);
    const radius = 70 + Math.min(count, 18) * 5.8 + Math.min(sharedStrength, 10) * 2.5;
    const x = node?.x ?? anchors[index].x;
    const y = node?.y ?? anchors[index].y;
    const label = tidyTagLabel(tag.name);
    const labelWidth = getLabelWidth(label);
    return {
      id: `cluster-${tag.id}`,
      label,
      x,
      y,
      radius,
      path: createBlobPath(x, y, radius, index),
      ...getRadialLabelPosition(x, y, radius, labelWidth),
      labelWidth,
      color: tagColors[index % tagColors.length],
      opacity: 0.12
    };
  });

  if (multiTagFriends.length > 0) {
    const label = "3+ contexts";
    const labelWidth = getLabelWidth(label);
    const radius = 58 + Math.min(multiTagFriends.length, 10) * 6;
    const labelPosition = getRadialLabelPosition(multiTagCenter.x, multiTagCenter.y, radius, labelWidth);
    clusters.push({
      id: "cluster-multi-tag",
      label,
      x: multiTagCenter.x,
      y: multiTagCenter.y,
      radius,
      path: createBlobPath(multiTagCenter.x, multiTagCenter.y, radius, visibleTags.length + 2),
      labelX: labelPosition.labelX,
      labelY: labelPosition.labelY,
      labelWidth,
      color: multiTagClusterColor,
      opacity: 0.1
    });
  }

  return { nodes: boundedNodes, edges, clusters, width: graphWidth, height: graphHeight };
};

const createTagAnchors = (
  tags: Tag[],
  tagCounts: Map<string, number>,
  overlapCounts: Map<string, number>,
  multiContextCount: number
) => {
  const center = { x: graphWidth / 2, y: graphHeight / 2 };
  const radiusX = 250;
  const radiusY = 165;
  const anchorNodes = tags.map((tag, index) => {
    const angle = -Math.PI / 2 + (Math.PI * 2 * index) / Math.max(tags.length, 1);
    return {
      id: tag.id,
      x: center.x + Math.cos(angle) * radiusX,
      y: center.y + Math.sin(angle) * radiusY,
      radius: 70 + Math.min(tagCounts.get(tag.id) ?? 0, 18) * 5.8
    };
  });

  const overlapLinks: Array<{ source: string; target: string; count: number }> = [];
  for (let start = 0; start < tags.length; start += 1) {
    for (let end = start + 1; end < tags.length; end += 1) {
      const count = overlapCounts.get(getPairKey(tags[start].id, tags[end].id)) ?? 0;
      if (count > 0) {
        overlapLinks.push({ source: tags[start].id, target: tags[end].id, count });
      }
    }
  }

  forceSimulation(anchorNodes)
    .force(
      "overlap",
      forceLink<typeof anchorNodes[number], { source: string | typeof anchorNodes[number]; target: string | typeof anchorNodes[number]; count: number }>(overlapLinks)
        .id((node) => node.id)
        .distance((link) => Math.max(128, 250 - link.count * 28 + multiContextCount * 10))
        .strength((link) => Math.min(0.42, 0.1 + link.count * 0.09) / (1 + multiContextCount * 0.18))
    )
    .force("charge", forceManyBody<typeof anchorNodes[number]>().strength(-185 - multiContextCount * 10))
    .force("collide", forceCollide<typeof anchorNodes[number]>().radius((node) => node.radius * 0.5).strength(0.45))
    .force("center", forceCenter(center.x, center.y).strength(0.08))
    .force("x", forceX<typeof anchorNodes[number]>(center.x).strength(0.018))
    .force("y", forceY<typeof anchorNodes[number]>(center.y).strength(0.018))
    .stop()
    .tick(180);

  return anchorNodes.map((node) => ({
    x: clamp(node.x, 82, graphWidth - 82),
    y: clamp(node.y, 72, graphHeight - 72)
  }));
};

const averagePoint = (points: Array<{ x: number; y: number }>) => {
  if (points.length === 0) return undefined;
  return {
    x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
    y: points.reduce((sum, point) => sum + point.y, 0) / points.length
  };
};

const clamp = (value: number | undefined, min: number, max: number) =>
  Math.max(min, Math.min(max, value ?? min));

const compactLabel = (label: string) =>
  label
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const tidyTagLabel = (label: string) =>
  label
    .replace("Kindergarten", "K")
    .replace("First Grade", "1st grade")
    .replace("Second Grade", "2nd grade");

const friendInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

const getLabelWidth = (label: string) =>
  Math.max(42, Math.min(124, label.length * 8 + 18));

const isTagVisibleForChild = (tag: Tag, childId: string) =>
  !tag.childId || tag.childId === childId;

const getRadialLabelPosition = (x: number, y: number, radius: number, labelWidth: number) => {
  const centerX = graphWidth / 2;
  const centerY = graphHeight / 2;
  const deltaX = x - centerX;
  const deltaY = y - centerY;
  const distance = Math.hypot(deltaX, deltaY);
  const unitX = distance < 1 ? 0 : deltaX / distance;
  const unitY = distance < 1 ? -1 : deltaY / distance;
  const labelCenterX = x + unitX * (radius * 0.6 + 22);
  const labelCenterY = y + unitY * (radius * 0.6 + 16);

  return {
    labelX: clamp(labelCenterX - labelWidth / 2, 16, graphWidth - labelWidth - 16),
    labelY: clamp(labelCenterY - 14, 16, graphHeight - 34)
  };
};

const getPairKey = (firstId: string, secondId: string) =>
  [firstId, secondId].sort().join("|");

const getTagOverlapCounts = (tags: Tag[], friends: Friend[]) => {
  const overlaps = new Map<string, number>();
  friends.forEach((friend) => {
    const friendTagIds = friend.tagIds.filter((tagId) => tags.some((tag) => tag.id === tagId));
    for (let start = 0; start < friendTagIds.length; start += 1) {
      for (let end = start + 1; end < friendTagIds.length; end += 1) {
        const key = getPairKey(friendTagIds[start], friendTagIds[end]);
        overlaps.set(key, (overlaps.get(key) ?? 0) + 1);
      }
    }
  });
  return overlaps;
};

const getTagSharedStrength = (tagId: string, overlaps: Map<string, number>) => {
  let strength = 0;
  overlaps.forEach((count, key) => {
    if (key.split("|").includes(tagId)) {
      strength += count;
    }
  });
  return strength;
};

const createBlobPath = (x: number, y: number, radius: number, seed: number) => {
  const pointCount = 10;
  const points = Array.from({ length: pointCount }, (_, index) => {
    const angle = (Math.PI * 2 * index) / pointCount;
    const wobble = 0.86 + Math.sin(index * 1.7 + seed) * 0.11 + Math.cos(index * 2.3 + seed * 0.7) * 0.06;
    const horizontalStretch = 1.1 + (seed % 3) * 0.08;
    const verticalStretch = 0.88 + (seed % 2) * 0.12;
    return {
      x: x + Math.cos(angle) * radius * wobble * horizontalStretch,
      y: y + Math.sin(angle) * radius * wobble * verticalStretch
    };
  });

  return points
    .map((point, index) => {
      const previous = points[(index - 1 + pointCount) % pointCount];
      const next = points[(index + 1) % pointCount];
      const controlScale = 0.18;
      const c1 = {
        x: previous.x + (point.x - previous.x) * (1 - controlScale),
        y: previous.y + (point.y - previous.y) * (1 - controlScale)
      };
      const c2 = {
        x: point.x + (next.x - point.x) * controlScale,
        y: point.y + (next.y - point.y) * controlScale
      };
      if (index === 0) return `M ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
      return `C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
    })
    .join(" ")
    .concat(" Z");
};
