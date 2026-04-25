import { Pressable, StyleSheet, Text } from "react-native";

import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";

export const KidLinksButton = ({
  label,
  onPress,
  kind = "primary"
}: {
  label: string;
  onPress: () => void;
  kind?: "primary" | "secondary";
}) => (
  <Pressable onPress={onPress} style={[styles.button, kind === "secondary" && styles.secondary]}>
    <Text style={[styles.label, kind === "secondary" && styles.secondaryLabel]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.sky,
    borderRadius: 16,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: "center"
  },
  secondary: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: colors.border
  },
  label: {
    color: "white",
    fontWeight: "700"
  },
  secondaryLabel: {
    color: colors.ink
  }
});
