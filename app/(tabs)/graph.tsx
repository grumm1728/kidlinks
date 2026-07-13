import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText
} from "react-native-svg";

import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import {
  buildMyKidsOverviewGraph,
  buildRelationshipGraph,
  type GraphNode
} from "@/features/graph/graphLayout";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";

const graphColors = {
  myKid: colors.sky,
  otherKid: colors.ink
};

export default function GraphScreen() {
  const { data } = useAppStore();
  const [selectedMyKidId, setSelectedMyKidId] = useState<string | undefined>();
  const [viewport, setViewport] = useState({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef<{ pageX: number; pageY: number; x: number; y: number } | null>(
    null
  );
  const { width: windowWidth } = useWindowDimensions();

  const selectedMyKid = data.myKids.find((myKid) => myKid.id === selectedMyKidId);
  const graph = useMemo(() => {
    if (!selectedMyKid) {
      return buildMyKidsOverviewGraph({
        myKids: data.myKids,
        otherKids: data.otherKids,
        kidRelationships: data.kidRelationships
      });
    }

    return buildRelationshipGraph({
      myKid: selectedMyKid,
      otherKids: data.otherKids,
      kidRelationships: data.kidRelationships,
      contexts: data.contexts
    });
  }, [data, selectedMyKid]);

  const graphViewportWidth = Math.min(windowWidth - 28, 390);
  const pointerScale = graph.width / Math.max(graphViewportWidth, 1);

  useEffect(() => {
    setViewport({ scale: 1, x: 0, y: 0 });
  }, [selectedMyKidId, graph.width, graph.height]);

  useEffect(() => {
    if (selectedMyKidId && !data.myKids.some((myKid) => myKid.id === selectedMyKidId)) {
      setSelectedMyKidId(undefined);
    }
  }, [data.myKids, selectedMyKidId]);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const clearDocumentDrag = () => {
      dragStart.current = null;
      setIsDragging(false);
      document.body.style.userSelect = "";
    };

    window.addEventListener("mouseup", clearDocumentDrag);
    window.addEventListener("blur", clearDocumentDrag);
    return () => {
      window.removeEventListener("mouseup", clearDocumentDrag);
      window.removeEventListener("blur", clearDocumentDrag);
      document.body.style.userSelect = "";
    };
  }, []);

  const clearDrag = () => {
    dragStart.current = null;
    setIsDragging(false);
    if (Platform.OS === "web") document.body.style.userSelect = "";
  };

  const setConstrainedViewport = (nextViewport: { scale: number; x: number; y: number }) => {
    setViewport(constrainViewport(nextViewport, graph.width, graph.height));
  };

  const openGraphNode = (node: GraphNode) => {
    if (node.kind === "myKid") {
      setSelectedMyKidId(node.id);
      return;
    }

    const myKidId =
      selectedMyKidId ||
      data.kidRelationships.find((relationship) => relationship.otherKidId === node.id)?.myKidId;
    router.push({
      pathname: "/other-kid/[id]" as never,
      params: { id: node.id, ...(myKidId ? { myKidId } : {}) }
    });
  };

  const wheelProps =
    Platform.OS === "web"
      ? ({
          onWheel: (event: {
            preventDefault?: () => void;
            deltaY?: number;
            nativeEvent?: { deltaY?: number };
          }) => {
            event.preventDefault?.();
            const deltaY = event.deltaY ?? event.nativeEvent?.deltaY ?? 0;
            const direction = deltaY > 0 ? -1 : 1;
            setConstrainedViewport({
              scale: clamp(viewport.scale + direction * 0.12, 1, 3),
              x: viewport.x,
              y: viewport.y
            });
          }
        } as Record<string, unknown>)
      : {};

  return (
    <Screen style={styles.screen}>
      <View
        style={[styles.graphViewport, isDragging ? styles.graphViewportDragging : null]}
        {...wheelProps}
        onMoveShouldSetResponderCapture={() => true}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(event) => {
          event.preventDefault?.();
          setIsDragging(true);
          if (Platform.OS === "web") document.body.style.userSelect = "none";
          dragStart.current = {
            pageX: event.nativeEvent.pageX,
            pageY: event.nativeEvent.pageY,
            x: viewport.x,
            y: viewport.y
          };
        }}
        onResponderMove={(event) => {
          if (!dragStart.current) return;
          event.preventDefault?.();
          const dx =
            ((event.nativeEvent.pageX - dragStart.current.pageX) * pointerScale) /
            viewport.scale;
          const dy =
            ((event.nativeEvent.pageY - dragStart.current.pageY) * pointerScale) /
            viewport.scale;
          setConstrainedViewport({
            scale: viewport.scale,
            x: dragStart.current.x + dx,
            y: dragStart.current.y + dy
          });
        }}
        onResponderRelease={clearDrag}
        onResponderTerminate={clearDrag}
      >
        {graph.nodes.length === 0 ? (
          <View style={styles.emptyWrap}>
            <EmptyState
              title="Nothing to graph yet"
              message="Add a My Kid, an Other Kid, and a shared Context to build the relationship graph."
            />
          </View>
        ) : (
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
                <Path
                  key={cluster.id}
                  d={cluster.path}
                  fill={`url(#gradient-${cluster.id})`}
                />
              ))}

              {graph.nodes.map((node) => (
                <GraphNodeGlyph key={node.id} node={node} onPress={() => openGraphNode(node)} />
              ))}

              {graph.clusters.map((cluster) => (
                <G key={`${cluster.id}-label`}>
                  <Rect
                    x={cluster.labelX}
                    y={cluster.labelY}
                    width={cluster.labelWidth}
                    height={28}
                    rx={8}
                    fill={cluster.color}
                    opacity={0.94}
                  />
                  <SvgText
                    pointerEvents="none"
                    x={cluster.labelX + cluster.labelWidth / 2}
                    y={cluster.labelY + 18}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="800"
                    fill="white"
                  >
                    {cluster.label}
                  </SvgText>
                </G>
              ))}
            </G>
          </Svg>
        )}

        <View style={styles.graphHud}>
          <Text style={styles.modeLabel}>
            {selectedMyKid ? `${selectedMyKid.name}'s network` : "All My Kids"}
          </Text>
        </View>

        <View style={styles.selector}>
          <SelectorPill
            label="All My Kids"
            selected={!selectedMyKidId}
            onPress={() => setSelectedMyKidId(undefined)}
          />
          {data.myKids.map((myKid) => (
            <SelectorPill
              key={myKid.id}
              label={myKid.name}
              selected={selectedMyKidId === myKid.id}
              onPress={() => setSelectedMyKidId(myKid.id)}
            />
          ))}
        </View>
      </View>
    </Screen>
  );
}

const SelectorPill = ({
  label,
  selected,
  onPress
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ selected }}
    onPress={onPress}
    style={[styles.selectorPill, selected && styles.selectorPillSelected]}
  >
    <Text style={[styles.selectorLabel, selected && styles.selectorLabelSelected]}>{label}</Text>
  </Pressable>
);

const GraphNodeGlyph = ({
  node,
  onPress
}: {
  node: GraphNode;
  onPress: () => void;
}) => {
  const fill = graphColors[node.kind];
  const interactionProps =
    Platform.OS === "web" ? ({ onPress: null, onClick: onPress } as never) : { onPress };

  return (
    <G
      {...interactionProps}
      accessibilityLabel={node.subtitle || node.label}
      opacity={node.muted ? 0.68 : 1}
    >
      <Circle
        cx={node.x}
        cy={node.y}
        r={node.radius}
        fill={fill}
        stroke="white"
        strokeWidth={1}
      />
      <SvgText
        pointerEvents="none"
        x={node.x}
        y={node.y + (node.kind === "otherKid" ? 4 : 5)}
        textAnchor="middle"
        fontSize={node.kind === "otherKid" ? "10" : "11"}
        fontWeight="800"
        fill="white"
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
  screen: {
    padding: 0,
    gap: 0
  },
  graphViewport: {
    flex: 1,
    backgroundColor: "#F3F7FC",
    overflow: "hidden",
    cursor: "grab",
    touchAction: "none",
    userSelect: "none"
  } as never,
  graphViewportDragging: {
    cursor: "grabbing"
  } as never,
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.md
  },
  graphHud: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    pointerEvents: "none" as never
  },
  modeLabel: {
    color: colors.ink,
    fontWeight: "800"
  },
  selector: {
    position: "absolute",
    left: spacing.sm,
    right: spacing.sm,
    bottom: spacing.sm,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 8,
    borderRadius: 18,
    backgroundColor: "rgba(250, 251, 253, 0.88)",
    borderWidth: 1,
    borderColor: colors.border
  },
  selectorPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.chip,
    borderWidth: 1,
    borderColor: colors.border
  },
  selectorPillSelected: {
    backgroundColor: colors.sky,
    borderColor: colors.sky
  },
  selectorLabel: {
    color: colors.ink,
    fontWeight: "800"
  },
  selectorLabelSelected: {
    color: "white"
  }
});
