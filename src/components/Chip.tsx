import { Pressable, StyleSheet, Text } from "react-native";

import { colors } from "@/theme/colors";

export const Chip = ({
  label,
  selected = false,
  onPress,
  accessibilityLabel
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
}) => (
  <Pressable
    accessibilityLabel={accessibilityLabel || label}
    accessibilityRole="button"
    accessibilityState={{ selected }}
    onPress={onPress}
    style={[styles.base, selected && styles.selected]}
  >
    <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  base: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.chip,
    borderWidth: 1,
    borderColor: colors.border
  },
  selected: {
    backgroundColor: colors.sky,
    borderColor: colors.sky
  },
  label: {
    color: colors.ink,
    fontWeight: "600"
  },
  selectedLabel: {
    color: "white"
  }
});
