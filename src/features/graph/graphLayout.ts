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
}

interface SimLink {
  source: string | SimNode;
  target: string | SimNode;
}

const graphWidth = 720;
const graphHeight = 480;
const tagColors = ["#1E78FF", "#14B37D", "#F46F52", "#D5A63D", "#8C6CE6", "#2C9AB7", "#E05A8A"];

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
    const childTagIds = [...new Set(childFriends.flatMap((friend) => friend.tagIds))];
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
  const visibleTags = tags.filter((tag) => childFriends.some((friend) => friend.tagIds.includes(tag.id)));
  const tagCounts = new Map(visibleTags.map((tag) => [tag.id, childFriends.filter((friend) => friend.tagIds.includes(tag.id)).length]));
  const anchors = createTagAnchors(visibleTags.length);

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
        radius: 24 + Math.min(count, 16) * 1.35
      };
    }),
    ...childFriends.map((friend, index) => {
      const linkedAnchors = friend.tagIds
        .map((tagId) => visibleTags.findIndex((tag) => tag.id === tagId))
        .filter((tagIndex) => tagIndex >= 0)
        .map((tagIndex) => anchors[tagIndex]);
      const target = averagePoint(linkedAnchors) ?? {
        x: graphWidth / 2,
        y: graphHeight / 2
      };
      return {
        id: friend.id,
        label: friendInitials(friend.name),
        subtitle: friend.name,
        kind: "friend" as const,
        x: target.x + Math.cos(index * 1.9) * 24,
        y: target.y + Math.sin(index * 1.9) * 24,
        targetX: target.x,
        targetY: target.y,
        radius: 12
      };
    })
  ];

  const edges: GraphEdge[] = childFriends.flatMap((friend) =>
    friend.tagIds
      .filter((tagId) => visibleTags.some((tag) => tag.id === tagId))
      .map((tagId) => ({
        id: `${friend.id}-${tagId}`,
        from: friend.id,
        to: tagId,
        muted: friend.tagIds.length === 1
      }))
  );

  forceSimulation<SimNode>(nodes)
    .force(
      "link",
      forceLink<SimNode, SimLink>(edges.map((edge) => ({ source: edge.from, target: edge.to })))
        .id((node) => node.id)
        .distance((link) => {
          const source = link.source as SimNode;
          const target = link.target as SimNode;
          return source.kind === "tag" || target.kind === "tag" ? 70 : 46;
        })
        .strength(0.5)
    )
    .force("charge", forceManyBody<SimNode>().strength((node) => (node.kind === "tag" ? -180 : -24)))
    .force("collide", forceCollide<SimNode>().radius((node) => node.radius + 7).strength(0.85))
    .force("center", forceCenter(graphWidth / 2, graphHeight / 2).strength(0.02))
    .force("x", forceX<SimNode>((node) => node.targetX ?? node.x).strength((node) => (node.kind === "friend" ? 0.08 : 0.02)))
    .force("y", forceY<SimNode>((node) => node.targetY ?? node.y).strength((node) => (node.kind === "friend" ? 0.08 : 0.02)))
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
    const radius = 52 + Math.min(count, 18) * 5;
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
      labelX: clamp(x + radius * 0.08 - labelWidth / 2, 16, graphWidth - labelWidth - 16),
      labelY: clamp(y - radius * 0.88, 16, graphHeight - 34),
      labelWidth,
      color: tagColors[index % tagColors.length],
      opacity: 0.12
    };
  });

  return { nodes: boundedNodes, edges, clusters, width: graphWidth, height: graphHeight };
};

const createTagAnchors = (count: number) => {
  const center = { x: graphWidth / 2, y: graphHeight / 2 };
  const radiusX = 230;
  const radiusY = 150;
  return Array.from({ length: count }, (_, index) => {
    const angle = -Math.PI / 2 + (Math.PI * 2 * index) / Math.max(count, 1);
    return {
      x: center.x + Math.cos(angle) * radiusX,
      y: center.y + Math.sin(angle) * radiusY
    };
  });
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
