import { useEffect, useMemo, useRef, useState } from "react";
import { Platform, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Svg, { Circle, Defs, G, Line, Path, RadialGradient, Stop, Text as SvgText } from "react-native-svg";

import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import {
  buildChildTagForceGraph,
  buildKidsOverviewGraph,
  type GraphNode
} from "@/features/graph/graphLayout";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";

const graphColors = {
  child: colors.sky,
  friend: colors.ink,
  tag: colors.gold
};

export default function GraphScreen() {
  const { data } = useAppStore();
  const [selectedChildId, setSelectedChildId] = useState<string | undefined>();
  const [selectedNodeId, setSelectedNodeId] = useState<string | undefined>();
  const [viewport, setViewport] = useState({ scale: 1, x: 0, y: 0 });
  const dragStart = useRef<{ pageX: number; pageY: number; x: number; y: number } | null>(null);
  const { width: windowWidth } = useWindowDimensions();

  const selectedChild = data.children.find((child) => child.id === selectedChildId);
  const graph = useMemo(() => {
    if (!selectedChild) {
      return buildKidsOverviewGraph({
        children: data.children,
        friends: data.friends,
        tags: data.tags
      });
    }

    return buildChildTagForceGraph({
      child: selectedChild,
      friends: data.friends,
      tags: data.tags
    });
  }, [data, selectedChild]);

  const selectedNode = graph.nodes.find((node) => node.id === selectedNodeId);
  const graphViewportWidth = Math.min(windowWidth - 96, 330);
  const pointerScale = graph.width / Math.max(graphViewportWidth, 1);

  useEffect(() => {
    setViewport({ scale: 1, x: 0, y: 0 });
  }, [selectedChildId, graph.width, graph.height]);

  const setConstrainedViewport = (nextViewport: { scale: number; x: number; y: number }) => {
    setViewport(constrainViewport(nextViewport, graph.width, graph.height));
  };

  const wheelProps =
    Platform.OS === "web"
      ? ({
          onWheel: (event: { preventDefault?: () => void; nativeEvent?: { deltaY?: number } }) => {
            event.preventDefault?.();
            const deltaY = event.nativeEvent?.deltaY ?? 0;
            const direction = deltaY > 0 ? -1 : 1;
            const nextScale = clamp(viewport.scale + direction * 0.12, 1, 3);
            setConstrainedViewport({
              scale: nextScale,
              x: viewport.x,
              y: viewport.y
            });
          }
        } as Record<string, unknown>)
      : {};

  return (
    <Screen scroll>
      <SectionCard
        title={selectedChild ? `${selectedChild.name}'s Network` : "Network Overview"}
        subtitle={
          selectedChild
            ? "Friend circles settle between the tags they belong to."
            : "Tap a child to open a more detailed tag-cluster network."
        }
      >
        {graph.nodes.length === 0 ? (
          <EmptyState title="Nothing to graph yet" message="Add children, friends, or tags to create the first graph view." />
        ) : (
          <>
            <View
              style={styles.graphShell}
              {...wheelProps}
              onStartShouldSetResponder={() => true}
              onMoveShouldSetResponder={() => true}
              onResponderGrant={(event) => {
                dragStart.current = {
                  pageX: event.nativeEvent.pageX,
                  pageY: event.nativeEvent.pageY,
                  x: viewport.x,
                  y: viewport.y
                };
              }}
              onResponderMove={(event) => {
                if (!dragStart.current) return;
                const dx = ((event.nativeEvent.pageX - dragStart.current.pageX) * pointerScale) / viewport.scale;
                const dy = ((event.nativeEvent.pageY - dragStart.current.pageY) * pointerScale) / viewport.scale;
                setConstrainedViewport({
                  scale: viewport.scale,
                  x: dragStart.current.x + dx,
                  y: dragStart.current.y + dy
                });
              }}
              onResponderRelease={() => {
                dragStart.current = null;
              }}
              onResponderTerminate={() => {
                dragStart.current = null;
              }}
            >
                <Svg width="100%" height="100%" viewBox={`0 0 ${graph.width} ${graph.height}`}>
                  <Defs>
                    {graph.clusters.map((cluster) => (
                      <RadialGradient
                        key={cluster.id}
                        id={`gradient-${cluster.id}`}
                        cx={cluster.x}
                        cy={cluster.y}
                        r={cluster.radius * 1.35}
                        gradientUnits="userSpaceOnUse"
                      >
                        <Stop offset="0%" stopColor={cluster.color} stopOpacity="0.34" />
                        <Stop offset="58%" stopColor={cluster.color} stopOpacity="0.14" />
                        <Stop offset="100%" stopColor="#F3F7FC" stopOpacity="0.02" />
                      </RadialGradient>
                    ))}
                  </Defs>
                  <G transform={`scale(${viewport.scale}) translate(${viewport.x} ${viewport.y})`}>
                  {graph.clusters.map((cluster) => (
                    <G key={cluster.id}>
                      <Path
                        d={cluster.path}
                        fill={`url(#gradient-${cluster.id})`}
                      />
                    </G>
                  ))}

                  {graph.edges.map((edge) => {
                    const from = graph.nodes.find((node) => node.id === edge.from);
                    const to = graph.nodes.find((node) => node.id === edge.to);
                    if (!from || !to) return null;
                    const isSelected = selectedNodeId === from.id || selectedNodeId === to.id;
                    return (
                      <Line
                        key={edge.id}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke={colors.slate}
                        strokeWidth={isSelected ? 2 : 1}
                        opacity={isSelected ? 0.5 : 0.1}
                      />
                    );
                  })}

                  {graph.nodes.map((node) => (
                    <GraphNodeGlyph
                      key={node.id}
                      node={node}
                      selected={node.id === selectedNodeId}
                      onPress={() => {
                        setSelectedNodeId(node.id);
                        if (!selectedChild && node.kind === "child") {
                          setSelectedChildId(node.id);
                        }
                      }}
                    />
                  ))}
                  </G>
                </Svg>
            </View>
            {selectedNode ? (
              <Text style={styles.selectionText}>
                Selected: {selectedNode.subtitle ? `${selectedNode.subtitle} (${selectedNode.label})` : selectedNode.label}
              </Text>
            ) : null}
          </>
        )}
      </SectionCard>

      <SectionCard title="Options" subtitle="Keep the canvas bounded, then choose whose network to inspect.">
        <View style={styles.row}>
          <Chip
            label="All kids"
            selected={!selectedChildId}
            onPress={() => {
              setSelectedChildId(undefined);
              setSelectedNodeId(undefined);
            }}
          />
          {data.children.map((child) => (
            <Chip
              key={child.id}
              label={child.name}
              selected={selectedChildId === child.id}
              onPress={() => {
                setSelectedChildId(child.id);
                setSelectedNodeId(undefined);
              }}
            />
          ))}
        </View>
      </SectionCard>
    </Screen>
  );
}

const GraphNodeGlyph = ({
  node,
  selected,
  onPress
}: {
  node: GraphNode;
  selected: boolean;
  onPress: () => void;
}) => {
  const fill = node.kind === "friend" ? graphColors.friend : graphColors[node.kind];
  const textColor = node.kind === "tag" ? colors.ink : "white";

  return (
    <G onPress={onPress} opacity={node.muted ? 0.48 : 1}>
      <Circle
        cx={node.x}
        cy={node.y}
        r={node.radius + (selected ? 4 : 0)}
        fill={fill}
        opacity={node.kind === "tag" ? 0.9 : 1}
        stroke={selected ? colors.ink : "white"}
        strokeWidth={selected ? 3 : 1}
      />
      <SvgText
        x={node.x}
        y={node.y + (node.kind === "friend" ? 4 : 5)}
        textAnchor="middle"
        fontSize={node.kind === "friend" ? "10" : "11"}
        fontWeight="800"
        fill={textColor}
      >
        {node.label}
      </SvgText>
    </G>
  );
};

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const constrainViewport = (
  viewport: { scale: number; x: number; y: number },
  graphWidth: number,
  graphHeight: number
) => {
  const scale = clamp(viewport.scale, 1, 3);
  const minX = graphWidth / scale - graphWidth;
  const minY = graphHeight / scale - graphHeight;

  return {
    scale,
    x: clamp(viewport.x, minX, 0),
    y: clamp(viewport.y, minY, 0)
  };
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  graphShell: {
    height: 430,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#F3F7FC",
    borderWidth: 1,
    borderColor: colors.border
  },
  selectionText: {
    color: colors.slate,
    fontWeight: "700"
  }
});
