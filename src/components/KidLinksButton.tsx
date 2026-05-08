import { Pressable, StyleSheet, Text } from "react-native";

import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";

export const KidLinksButton = ({
  label,
  onPress,
  kind = "primary",
  disabled = false
}: {
  label: string;
  onPress: () => void;
  kind?: "primary" | "secondary";
  disabled?: boolean;
}) => (
  <Pressable
    disabled={disabled}
    onPress={onPress}
    style={[styles.button, kind === "secondary" && styles.secondary, disabled && styles.disabled]}
  >
    <Text style={[styles.label, kind === "secondary" && styles.secondaryLabel, disabled && styles.disabledLabel]}>{label}</Text>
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
  disabled: {
    backgroundColor: colors.mist,
    borderColor: colors.border,
    opacity: 0.7
  },
  label: {
    color: "white",
    fontWeight: "700"
  },
  secondaryLabel: {
    color: colors.ink
  },
  disabledLabel: {
    color: colors.slate
  }
});
