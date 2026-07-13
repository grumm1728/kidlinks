import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY
} from "d3-force/dist/d3-force.js";

import type {
  Context,
  KidRelationship,
  MyKid,
  OtherKid
} from "@/types/models";

export type GraphNodeKind = "myKid" | "otherKid";
export type GraphClusterKind = "overview" | "context" | "contextCluster";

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
}

export interface GraphCluster {
  id: string;
  label: string;
  kind: GraphClusterKind;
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

export interface ContextClusterDefinition {
  id: string;
  label: string;
  relationshipIds: string[];
  otherKidIds: string[];
  sharedContextIds: string[];
}

interface SimNode extends GraphNode {
  targetX: number;
  targetY: number;
}

const graphWidth = 720;
const graphHeight = 480;
const contextColors = [
  "#1E78FF",
  "#14B37D",
  "#F46F52",
  "#D5A63D",
  "#8C6CE6",
  "#2C9AB7",
  "#E05A8A"
];
const contextClusterColor = "#64748B";

export const buildMyKidsOverviewGraph = ({
  myKids,
  otherKids,
  kidRelationships
}: {
  myKids: MyKid[];
  otherKids: OtherKid[];
  kidRelationships: KidRelationship[];
}): GraphResult => {
  const panelWidth = graphWidth / Math.max(myKids.length, 1);
  const centers = new Map(
    myKids.map((myKid, index) => [
      myKid.id,
      { x: panelWidth * index + panelWidth / 2, y: graphHeight / 2 }
    ])
  );
  const clusters: GraphCluster[] = myKids.map((myKid, index) => {
    const relationshipCount = kidRelationships.filter(
      (relationship) => relationship.myKidId === myKid.id
    ).length;
    const center = centers.get(myKid.id) || { x: graphWidth / 2, y: graphHeight / 2 };
    const radius = Math.min(158, 68 + relationshipCount * 2.6);
    const labelWidth = getLabelWidth(myKid.name);
    return {
      id: `overview-${myKid.id}`,
      label: myKid.name,
      kind: "overview",
      x: center.x,
      y: center.y,
      radius,
      path: createBlobPath(center.x, center.y, radius, index),
      labelX: clamp(center.x - labelWidth / 2, 16, graphWidth - labelWidth - 16),
      labelY: clamp(center.y - radius * 0.74, 16, graphHeight - 34),
      labelWidth,
      color: contextColors[index % contextColors.length],
      opacity: 0.1
    };
  });

  const myKidNodes: GraphNode[] = myKids.map((myKid) => {
    const center = centers.get(myKid.id) || { x: graphWidth / 2, y: graphHeight / 2 };
    const relationshipCount = kidRelationships.filter(
      (relationship) => relationship.myKidId === myKid.id
    ).length;
    return {
      id: myKid.id,
      label: myKid.name,
      subtitle: `${relationshipCount} other kids`,
      kind: "myKid",
      x: center.x,
      y: center.y,
      radius: 18
    };
  });

  const linkedOtherKids = otherKids.filter((otherKid) =>
    kidRelationships.some((relationship) => relationship.otherKidId === otherKid.id)
  );
  const otherKidNodes: GraphNode[] = linkedOtherKids.map((otherKid, index) => {
    const relationships = kidRelationships.filter(
      (relationship) => relationship.otherKidId === otherKid.id
    );
    const relationshipCenters = relationships
      .map((relationship) => centers.get(relationship.myKidId))
      .filter((center): center is { x: number; y: number } => Boolean(center));
    const target = averagePoint(relationshipCenters) || { x: graphWidth / 2, y: graphHeight / 2 };
    const spread = relationships.length > 1 ? 28 : 86;
    return {
      id: otherKid.id,
      label: personInitials(otherKid.name),
      subtitle: otherKid.name,
      kind: "otherKid",
      x: clamp(target.x + Math.cos(index * 2.17) * spread, 28, graphWidth - 28),
      y: clamp(target.y + Math.sin(index * 2.17) * spread, 40, graphHeight - 40),
      radius: 10,
      muted: relationships.length === 1
    };
  });

  return {
    nodes: [...otherKidNodes, ...myKidNodes],
    edges: [],
    clusters,
    width: graphWidth,
    height: graphHeight
  };
};

export const buildRelationshipGraph = ({
  myKid,
  otherKids,
  kidRelationships,
  contexts
}: {
  myKid: MyKid;
  otherKids: OtherKid[];
  kidRelationships: KidRelationship[];
  contexts: Context[];
}): GraphResult => {
  const relationships = kidRelationships.filter(
    (relationship) => relationship.myKidId === myKid.id
  );
  const relationshipIds = new Set(relationships.map((relationship) => relationship.otherKidId));
  const relatedOtherKids = otherKids.filter((otherKid) => relationshipIds.has(otherKid.id));
  const contextUseCounts = new Map(
    contexts.map((context) => [
      context.id,
      relationships.filter((relationship) => relationship.contextIds.includes(context.id)).length
    ])
  );
  const visibleContexts = contexts.filter(
    (context) =>
      (!context.scopedMyKidId || context.scopedMyKidId === myKid.id) &&
      (contextUseCounts.get(context.id) || 0) > 0
  );
  const visibleContextIds = new Set(visibleContexts.map((context) => context.id));
  const overlapCounts = getContextOverlapCounts(visibleContexts, relationships);
  const contextAnchors = createContextAnchors(visibleContexts, contextUseCounts, overlapCounts);
  const contextClusters = computeContextClusters(relationships);
  const contextClusterCenters = getContextClusterCenters(contextClusters, contextAnchors);
  const relationshipCluster = new Map<string, ContextClusterDefinition>();
  contextClusters.forEach((cluster) => {
    cluster.relationshipIds.forEach((relationshipId) => {
      relationshipCluster.set(relationshipId, cluster);
    });
  });
  const peripheryCenter = { x: graphWidth * 0.14, y: graphHeight * 0.8 };

  const nodes: SimNode[] = relatedOtherKids.map((otherKid, index) => {
    const relationship = relationships.find((item) => item.otherKidId === otherKid.id);
    const visibleRelationshipContexts = (relationship?.contextIds || []).filter((contextId) =>
      visibleContextIds.has(contextId)
    );
    const cluster = relationship ? relationshipCluster.get(relationship.id) : undefined;
    const linkedAnchors = visibleRelationshipContexts
      .map((contextId) => contextAnchors.get(contextId))
      .filter((anchor): anchor is { x: number; y: number } => Boolean(anchor));
    const target = cluster
      ? contextClusterCenters.get(cluster.id) || averagePoint(linkedAnchors) || peripheryCenter
      : averagePoint(linkedAnchors) || peripheryCenter;
    const jitterRadius = cluster
      ? 36
      : visibleRelationshipContexts.length === 0
        ? 60
        : visibleRelationshipContexts.length === 1
          ? 44
          : 28;

    return {
      id: otherKid.id,
      label: personInitials(otherKid.name),
      subtitle: otherKid.name,
      kind: "otherKid",
      x: target.x + Math.cos(index * 2.17) * jitterRadius,
      y: target.y + Math.sin(index * 2.17) * jitterRadius,
      targetX: target.x,
      targetY: target.y,
      radius: 12
    };
  });

  forceSimulation<SimNode>(nodes)
    .force("charge", forceManyBody<SimNode>().strength(-18))
    .force("collide", forceCollide<SimNode>().radius((node) => node.radius + 7).strength(0.9))
    .force("center", forceCenter(graphWidth / 2, graphHeight / 2).strength(0.015))
    .force("x", forceX<SimNode>((node) => node.targetX).strength(0.18))
    .force("y", forceY<SimNode>((node) => node.targetY).strength(0.18))
    .stop()
    .tick(220);

  const boundedNodes = nodes.map((node) => ({
    ...node,
    x: clamp(node.x, node.radius + 16, graphWidth - node.radius - 16),
    y: clamp(node.y, node.radius + 16, graphHeight - node.radius - 16)
  }));

  const contextRegions: GraphCluster[] = visibleContexts.map((context, index) => {
    const anchor = contextAnchors.get(context.id) || { x: graphWidth / 2, y: graphHeight / 2 };
    const count = contextUseCounts.get(context.id) || 0;
    const sharedStrength = getContextSharedStrength(context.id, overlapCounts);
    const radius = 70 + Math.min(count, 18) * 5.8 + Math.min(sharedStrength, 10) * 2.5;
    const label = formatContextLabel(context.name);
    const labelWidth = getLabelWidth(label);
    return {
      id: `context-${context.id}`,
      label,
      kind: "context",
      x: anchor.x,
      y: anchor.y,
      radius,
      path: createBlobPath(anchor.x, anchor.y, radius, index),
      ...getRadialLabelPosition(anchor.x, anchor.y, radius, labelWidth),
      labelWidth,
      color: contextColors[index % contextColors.length],
      opacity: 0.12
    };
  });

  const clusterRegions: GraphCluster[] = contextClusters.map((cluster, index) => {
    const center = contextClusterCenters.get(cluster.id) || {
      x: graphWidth / 2,
      y: graphHeight / 2
    };
    const radius = 58 + Math.min(cluster.otherKidIds.length, 10) * 6;
    const labelWidth = getLabelWidth(cluster.label);
    return {
      id: cluster.id,
      label: cluster.label,
      kind: "contextCluster",
      x: center.x,
      y: center.y,
      radius,
      path: createBlobPath(center.x, center.y, radius, visibleContexts.length + index + 2),
      ...getRadialLabelPosition(center.x, center.y, radius, labelWidth),
      labelWidth,
      color: contextClusterColor,
      opacity: 0.1
    };
  });

  return {
    nodes: boundedNodes,
    edges: [],
    clusters: [...contextRegions, ...clusterRegions],
    width: graphWidth,
    height: graphHeight
  };
};

export const computeContextClusters = (
  relationships: KidRelationship[]
): ContextClusterDefinition[] => {
  const candidatesByTriple = new Map<string, Set<string>>();
  relationships.forEach((relationship) => {
    const contextIds = Array.from(new Set(relationship.contextIds)).sort();
    getCombinations(contextIds, 3).forEach((combination) => {
      const key = combination.join("|");
      const members = candidatesByTriple.get(key) || new Set<string>();
      members.add(relationship.id);
      candidatesByTriple.set(key, members);
    });
  });

  const relationshipsById = new Map(
    relationships.map((relationship) => [relationship.id, relationship])
  );
  const candidatesByMembers = new Map<string, ContextClusterDefinition>();
  candidatesByTriple.forEach((memberIds) => {
    if (memberIds.size < 2) return;
    const relationshipIds = Array.from(memberIds).sort();
    const memberKey = relationshipIds.join("|");
    const memberRelationships = relationshipIds
      .map((relationshipId) => relationshipsById.get(relationshipId))
      .filter((relationship): relationship is KidRelationship => Boolean(relationship));
    const sharedContextIds = intersectContextIds(memberRelationships);
    if (sharedContextIds.length < 3) return;
    const otherKidIds = Array.from(
      new Set(memberRelationships.map((relationship) => relationship.otherKidId))
    ).sort();
    candidatesByMembers.set(memberKey, {
      id: `context-cluster-${sharedContextIds.join("-")}-${otherKidIds.join("-")}`,
      label: `${sharedContextIds.length}+ contexts`,
      relationshipIds,
      otherKidIds,
      sharedContextIds
    });
  });

  const candidates = Array.from(candidatesByMembers.values()).sort(
    (first, second) =>
      second.otherKidIds.length - first.otherKidIds.length ||
      second.sharedContextIds.length - first.sharedContextIds.length ||
      first.id.localeCompare(second.id)
  );
  const assignedRelationshipIds = new Set<string>();
  return candidates.filter((candidate) => {
    if (
      candidate.relationshipIds.some((relationshipId) =>
        assignedRelationshipIds.has(relationshipId)
      )
    ) {
      return false;
    }
    candidate.relationshipIds.forEach((relationshipId) =>
      assignedRelationshipIds.add(relationshipId)
    );
    return true;
  });
};

const createContextAnchors = (
  contexts: Context[],
  contextUseCounts: Map<string, number>,
  overlapCounts: Map<string, number>
) => {
  const center = { x: graphWidth / 2, y: graphHeight / 2 };
  const anchorNodes = contexts.map((context, index) => {
    const angle = -Math.PI / 2 + (Math.PI * 2 * index) / Math.max(contexts.length, 1);
    return {
      id: context.id,
      x: center.x + Math.cos(angle) * 250,
      y: center.y + Math.sin(angle) * 165,
      radius: 70 + Math.min(contextUseCounts.get(context.id) || 0, 18) * 5.8
    };
  });

  const overlapLinks: Array<{
    source: string | (typeof anchorNodes)[number];
    target: string | (typeof anchorNodes)[number];
    count: number;
  }> = [];
  for (let start = 0; start < contexts.length; start += 1) {
    for (let end = start + 1; end < contexts.length; end += 1) {
      const count = overlapCounts.get(getPairKey(contexts[start].id, contexts[end].id)) || 0;
      if (count > 0) {
        overlapLinks.push({
          source: contexts[start].id,
          target: contexts[end].id,
          count
        });
      }
    }
  }

  forceSimulation(anchorNodes)
    .force(
      "overlap",
      forceLink<(typeof anchorNodes)[number], (typeof overlapLinks)[number]>(overlapLinks)
        .id((node) => node.id)
        .distance((link) => Math.max(128, 250 - link.count * 28))
        .strength((link) => Math.min(0.42, 0.1 + link.count * 0.09))
    )
    .force("charge", forceManyBody<(typeof anchorNodes)[number]>().strength(-185))
    .force(
      "collide",
      forceCollide<(typeof anchorNodes)[number]>()
        .radius((node) => node.radius * 0.5)
        .strength(0.45)
    )
    .force("center", forceCenter(center.x, center.y).strength(0.08))
    .force("x", forceX<(typeof anchorNodes)[number]>(center.x).strength(0.018))
    .force("y", forceY<(typeof anchorNodes)[number]>(center.y).strength(0.018))
    .stop()
    .tick(180);

  return new Map(
    anchorNodes.map((node) => [
      node.id,
      {
        x: clamp(node.x, 82, graphWidth - 82),
        y: clamp(node.y, 72, graphHeight - 72)
      }
    ])
  );
};

const getContextClusterCenters = (
  clusters: ContextClusterDefinition[],
  contextAnchors: Map<string, { x: number; y: number }>
) =>
  new Map(
    clusters.map((cluster, index) => {
      const anchors = cluster.sharedContextIds
        .map((contextId) => contextAnchors.get(contextId))
        .filter((anchor): anchor is { x: number; y: number } => Boolean(anchor));
      const base = averagePoint(anchors) || { x: graphWidth / 2, y: graphHeight / 2 };
      const angle = (Math.PI * 2 * index) / Math.max(clusters.length, 1);
      const spreadX = clusters.length > 1 ? Math.cos(angle) * 68 : 0;
      const spreadY = clusters.length > 1 ? Math.sin(angle) * 48 : 0;
      return [
        cluster.id,
        {
          x: clamp(base.x + spreadX, 92, graphWidth - 92),
          y: clamp(base.y + spreadY, 82, graphHeight - 82)
        }
      ];
    })
  );

const getCombinations = (values: string[], size: number): string[][] => {
  if (size === 0) return [[]];
  if (values.length < size) return [];
  return values.flatMap((value, index) =>
    getCombinations(values.slice(index + 1), size - 1).map((rest) => [value, ...rest])
  );
};

const intersectContextIds = (relationships: KidRelationship[]) => {
  if (relationships.length === 0) return [];
  return Array.from(new Set(relationships[0].contextIds))
    .filter((contextId) =>
      relationships.every((relationship) => relationship.contextIds.includes(contextId))
    )
    .sort();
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

const personInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

const formatContextLabel = (label: string) =>
  label
    .replace("Kindergarten", "K")
    .replace("First Grade", "1st grade")
    .replace("Second Grade", "2nd grade");

const getLabelWidth = (label: string) =>
  Math.max(42, Math.min(124, label.length * 8 + 18));

const getRadialLabelPosition = (
  x: number,
  y: number,
  radius: number,
  labelWidth: number
) => {
  const deltaX = x - graphWidth / 2;
  const deltaY = y - graphHeight / 2;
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

const getContextOverlapCounts = (
  contexts: Context[],
  relationships: KidRelationship[]
) => {
  const visibleContextIds = new Set(contexts.map((context) => context.id));
  const overlaps = new Map<string, number>();
  relationships.forEach((relationship) => {
    const contextIds = relationship.contextIds.filter((contextId) =>
      visibleContextIds.has(contextId)
    );
    for (let start = 0; start < contextIds.length; start += 1) {
      for (let end = start + 1; end < contextIds.length; end += 1) {
        const key = getPairKey(contextIds[start], contextIds[end]);
        overlaps.set(key, (overlaps.get(key) || 0) + 1);
      }
    }
  });
  return overlaps;
};

const getContextSharedStrength = (contextId: string, overlaps: Map<string, number>) => {
  let strength = 0;
  overlaps.forEach((count, key) => {
    if (key.split("|").includes(contextId)) strength += count;
  });
  return strength;
};

const createBlobPath = (x: number, y: number, radius: number, seed: number) => {
  const pointCount = 10;
  const points = Array.from({ length: pointCount }, (_, index) => {
    const angle = (Math.PI * 2 * index) / pointCount;
    const wobble =
      0.86 +
      Math.sin(index * 1.7 + seed) * 0.11 +
      Math.cos(index * 2.3 + seed * 0.7) * 0.06;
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
