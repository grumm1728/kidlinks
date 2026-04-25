import type { Child, ContactRef, Friend, ParentLink, Tag } from "@/types/models";

export type GraphMode = "child" | "tag" | "similarity";
export type GraphNodeKind = "child" | "friend" | "parent" | "tag";

export interface GraphNode {
  id: string;
  label: string;
  kind: GraphNodeKind;
  x: number;
  y: number;
  subtitle?: string;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
}

export interface GraphResult {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export const buildChildCenteredGraph = ({
  child,
  friends,
  parentLinks,
  contacts
}: {
  child: Child;
  friends: Friend[];
  parentLinks: ParentLink[];
  contacts: ContactRef[];
}): GraphResult => {
  const center = { x: 200, y: 180 };
  const nodes: GraphNode[] = [
    {
      id: child.id,
      label: child.name,
      subtitle: child.school,
      kind: "child",
      x: center.x,
      y: center.y
    }
  ];
  const edges: GraphEdge[] = [];

  friends.forEach((friend, index) => {
    const angle = (Math.PI * 2 * index) / Math.max(friends.length, 1);
    const friendX = center.x + Math.cos(angle) * 130;
    const friendY = center.y + Math.sin(angle) * 130;
    nodes.push({
      id: friend.id,
      label: friend.name,
      subtitle: `${friend.childIds.length} kid link${friend.childIds.length === 1 ? "" : "s"}`,
      kind: "friend",
      x: friendX,
      y: friendY
    });
    edges.push({ id: `${child.id}-${friend.id}`, from: child.id, to: friend.id });

    const friendParents = parentLinks.filter((link) => link.friendId === friend.id);
    friendParents.forEach((link, parentIndex) => {
      const parentAngle = angle + (parentIndex - (friendParents.length - 1) / 2) * 0.45;
      const parentX = friendX + Math.cos(parentAngle) * 80;
      const parentY = friendY + Math.sin(parentAngle) * 80;
      const contact = contacts.find((item) => item.id === link.contactRefId);
      nodes.push({
        id: link.id,
        label: link.displayName || contact?.fullName || link.role,
        subtitle: link.status,
        kind: "parent",
        x: parentX,
        y: parentY
      });
      edges.push({ id: `${friend.id}-${link.id}`, from: friend.id, to: link.id });
    });
  });

  return { nodes, edges };
};

export const buildTagClusterGraph = ({
  tags,
  friends
}: {
  tags: Tag[];
  friends: Friend[];
}): GraphResult => {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  tags.forEach((tag, index) => {
    const x = 100 + (index % 3) * 140;
    const y = 90 + Math.floor(index / 3) * 180;
    nodes.push({
      id: tag.id,
      label: tag.name,
      subtitle: tag.category,
      kind: "tag",
      x,
      y
    });

    const linkedFriends = friends.filter((friend) => friend.tagIds.includes(tag.id));
    linkedFriends.slice(0, 4).forEach((friend, friendIndex) => {
      const friendId = `${tag.id}-${friend.id}`;
      const friendX = x - 40 + friendIndex * 50;
      const friendY = y + 80;
      nodes.push({
        id: friendId,
        label: friend.name,
        kind: "friend",
        x: friendX,
        y: friendY
      });
      edges.push({ id: `${tag.id}-${friend.id}`, from: tag.id, to: friendId });
    });
  });

  return { nodes, edges };
};

export const buildSimilarityGraph = ({
  friends,
  tags
}: {
  friends: Friend[];
  tags: Tag[];
}): GraphResult => {
  const nodes: GraphNode[] = friends.map((friend, index) => {
    const tagNames = tags
      .filter((tag) => friend.tagIds.includes(tag.id))
      .map((tag) => tag.name);
    return {
      id: friend.id,
      label: friend.name,
      subtitle: `${tagNames.length} shared tags`,
      kind: "friend",
      x: 90 + (index % 3) * 125,
      y: 120 + Math.floor(index / 3) * 120
    };
  });

  const edges: GraphEdge[] = [];
  for (let index = 0; index < friends.length; index += 1) {
    for (let next = index + 1; next < friends.length; next += 1) {
      const overlap = friends[index].tagIds.filter((tagId) => friends[next].tagIds.includes(tagId));
      if (overlap.length > 0) {
        edges.push({
          id: `${friends[index].id}-${friends[next].id}`,
          from: friends[index].id,
          to: friends[next].id
        });
      }
    }
  }

  return { nodes, edges };
};
