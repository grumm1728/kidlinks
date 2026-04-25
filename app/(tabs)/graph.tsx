import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Line, Text as SvgText } from "react-native-svg";

import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import {
  buildChildCenteredGraph,
  buildSimilarityGraph,
  buildTagClusterGraph,
  type GraphMode
} from "@/features/graph/graphLayout";
import { colors } from "@/theme/colors";

const nodeColors = {
  child: colors.sky,
  friend: colors.mint,
  parent: colors.coral,
  tag: colors.gold
};

export default function GraphScreen() {
  const { data } = useAppStore();
  const [mode, setMode] = useState<GraphMode>("child");
  const [selectedChildId, setSelectedChildId] = useState(data.children[0]?.id || "");
  const [selectedTagId, setSelectedTagId] = useState(data.tags[0]?.id || "");
  const [selectedNode, setSelectedNode] = useState<string>("");

  const graph = useMemo(() => {
    if (mode === "child") {
      const child = data.children.find((item) => item.id === selectedChildId) || data.children[0];
      if (!child) return { nodes: [], edges: [] };
      const friends = data.friends.filter((friend) => friend.childIds.includes(child.id));
      return buildChildCenteredGraph({
        child,
        friends,
        parentLinks: data.parentLinks,
        contacts: data.contacts
      });
    }

    if (mode === "tag") {
      const tags = selectedTagId ? data.tags.filter((tag) => tag.id === selectedTagId) : data.tags;
      return buildTagClusterGraph({ tags, friends: data.friends });
    }

    return buildSimilarityGraph({ friends: data.friends, tags: data.tags });
  }, [data, mode, selectedChildId, selectedTagId]);

  return (
    <Screen scroll>
      <SectionCard title="Graph Mode" subtitle="Simple generated layouts for browser MVP testing.">
        <View style={styles.row}>
          <Chip label="Child" selected={mode === "child"} onPress={() => setMode("child")} />
          <Chip label="Tags" selected={mode === "tag"} onPress={() => setMode("tag")} />
          <Chip label="Similarity" selected={mode === "similarity"} onPress={() => setMode("similarity")} />
        </View>

        {mode === "child" ? (
          <View style={styles.row}>
            {data.children.map((child) => (
              <Chip key={child.id} label={child.name} selected={selectedChildId === child.id} onPress={() => setSelectedChildId(child.id)} />
            ))}
          </View>
        ) : null}

        {mode === "tag" ? (
          <View style={styles.row}>
            {data.tags.map((tag) => (
              <Chip key={tag.id} label={tag.name} selected={selectedTagId === tag.id} onPress={() => setSelectedTagId(tag.id)} />
            ))}
          </View>
        ) : null}
      </SectionCard>

      <SectionCard title="Network Graph" subtitle="Tap nodes to inspect the generated structure.">
        {graph.nodes.length === 0 ? (
          <EmptyState title="Nothing to graph yet" message="Add children, friends, or tags to create the first graph view." />
        ) : (
          <>
            <View style={styles.graphShell}>
              <Svg width="100%" height="420" viewBox="0 0 400 420">
                {graph.edges.map((edge) => {
                  const from = graph.nodes.find((node) => node.id === edge.from);
                  const to = graph.nodes.find((node) => node.id === edge.to);
                  if (!from || !to) return null;
                  return <Line key={edge.id} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={colors.border} strokeWidth="2" />;
                })}
                {graph.nodes.map((node) => (
                  <G key={node.id} onPress={() => setSelectedNode(node.label)}>
                    <Circle cx={node.x} cy={node.y} r={24} fill={nodeColors[node.kind]} />
                    <SvgText x={node.x} y={node.y + 4} textAnchor="middle" fontSize="9" fill="white">
                      {node.label.slice(0, 11)}
                    </SvgText>
                  </G>
                ))}
              </Svg>
            </View>
            {selectedNode ? <Text>Selected: {selectedNode}</Text> : null}
          </>
        )}
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  graphShell: {
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#F3F7FC"
  }
});
