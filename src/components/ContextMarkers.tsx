import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/theme/colors";
import type { Context } from "@/types/models";

type ContextMarkerMode = "dots" | "initials" | "chips";

const contextColors = [
  { ink: "#1E78FF", soft: "#EAF3FF" },
  { ink: "#14B37D", soft: "#E7F7F0" },
  { ink: "#F46F52", soft: "#FFF0EC" },
  { ink: "#D5A63D", soft: "#FFF6DC" },
  { ink: "#8C6CE6", soft: "#F1EDFF" },
  { ink: "#2C9AB7", soft: "#E9F7FB" },
  { ink: "#E05A8A", soft: "#FDECF3" },
  { ink: "#637083", soft: "#EEF2F7" }
];

export const ContextMarkers = ({
  contexts,
  mode = "initials"
}: {
  contexts: Context[];
  mode?: ContextMarkerMode;
}) => {
  if (contexts.length === 0) return null;

  return (
    <View style={styles.row}>
      {contexts.map((context) => {
        const contextColor = getContextColor(context.id || context.name);

        if (mode === "dots") {
          return (
            <View
              key={context.id}
              style={[styles.dot, { backgroundColor: contextColor.ink }]}
            />
          );
        }

        if (mode === "chips") {
          return (
            <View
              key={context.id}
              style={[
                styles.chip,
                { borderColor: contextColor.soft, backgroundColor: contextColor.soft }
              ]}
            >
              <Text style={[styles.chipLabel, { color: contextColor.ink }]}>
                {context.name}
              </Text>
            </View>
          );
        }

        return (
          <View
            key={context.id}
            style={[styles.initialBadge, { backgroundColor: contextColor.soft }]}
          >
            <Text style={[styles.initialLabel, { color: contextColor.ink }]}>
              {getContextInitials(context.name)}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

const getContextInitials = (name: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes("kindergarten")) return "K";
  if (lowerName.includes("first")) return "1";
  if (lowerName.includes("second")) return "2";
  if (lowerName.includes("third")) return "3";
  if (lowerName.includes("fourth")) return "4";
  if (lowerName.includes("fifth")) return "5";

  const words = name.replace(/[^a-zA-Z0-9 ]/g, " ").split(" ").filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

const getContextColor = (value: string) => {
  const hash = value.split("").reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return contextColors[hash % contextColors.length];
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  initialBadge: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: 6,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center"
  },
  initialLabel: {
    fontSize: 12,
    fontWeight: "800"
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: colors.chip,
    borderWidth: 1
  },
  chipLabel: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "700"
  }
});
