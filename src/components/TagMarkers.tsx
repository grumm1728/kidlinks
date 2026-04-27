import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/theme/colors";
import type { Tag } from "@/types/models";

type TagMarkerMode = "dots" | "initials" | "chips";

const tagColors = [
  "#1E78FF",
  "#14B37D",
  "#F46F52",
  "#D5A63D",
  "#8C6CE6",
  "#2C9AB7",
  "#E05A8A",
  "#637083"
];

export const TagMarkers = ({
  tags,
  mode = "initials"
}: {
  tags: Tag[];
  mode?: TagMarkerMode;
}) => {
  if (tags.length === 0) return null;

  return (
    <View style={styles.row}>
      {tags.map((tag, index) => {
        const tagColor = tagColors[index % tagColors.length];

        if (mode === "dots") {
          return <View key={tag.id} style={[styles.dot, { backgroundColor: tagColor }]} />;
        }

        if (mode === "chips") {
          return (
            <View key={tag.id} style={[styles.chip, { borderColor: tagColor }]}>
              <Text style={styles.chipLabel}>{tag.name}</Text>
            </View>
          );
        }

        return (
          <View key={tag.id} style={[styles.initialBadge, { backgroundColor: tagColor }]}>
            <Text style={styles.initialLabel}>{getTagInitials(tag.name)}</Text>
          </View>
        );
      })}
    </View>
  );
};

const getTagInitials = (name: string) => {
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
  return words.slice(0, 2).map((word) => word[0]).join("").toUpperCase();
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
    color: "white",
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
