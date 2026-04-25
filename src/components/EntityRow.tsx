import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";

export const EntityRow = ({
  title,
  subtitle,
  meta,
  metaTone = "default",
  accentColor = colors.sky,
  backgroundColor,
  detail,
  onPress
}: {
  title: string;
  subtitle?: string;
  meta?: string;
  metaTone?: "default" | "danger";
  accentColor?: string;
  backgroundColor?: string;
  detail?: ReactNode;
  onPress?: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={[styles.row, { borderLeftColor: accentColor }, backgroundColor ? { backgroundColor } : null]}
  >
    <View style={[styles.avatar, { backgroundColor: accentColor }]}>
      <Ionicons name="person" size={18} color="white" />
    </View>
    <View style={styles.copy}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {detail}
    </View>
    {meta ? <Text style={[styles.meta, metaTone === "danger" && styles.metaDanger]}>{meta}</Text> : null}
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.paper,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "center",
    borderLeftWidth: 4
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center"
  },
  copy: {
    flex: 1,
    gap: 4
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.ink
  },
  subtitle: {
    color: colors.slate
  },
  meta: {
    color: colors.sky,
    fontWeight: "700",
    maxWidth: 104,
    textAlign: "right"
  },
  metaDanger: {
    color: colors.danger
  }
});
