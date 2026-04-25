import type { PropsWithChildren } from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";

import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";

export const SectionCard = ({
  title,
  subtitle,
  accentColor,
  backgroundColor,
  gradient,
  children
}: PropsWithChildren<{
  title: string;
  subtitle?: string;
  accentColor?: string;
  backgroundColor?: string;
  gradient?: string;
}>) => (
  <View
    style={[
      styles.card,
      backgroundColor ? { backgroundColor } : null,
      gradient ? ({ backgroundImage: gradient } as unknown as ViewStyle) : null
    ]}
  >
    {accentColor ? <View style={[styles.accent, { backgroundColor: accentColor }]} /> : null}
    <Text style={styles.title}>{title}</Text>
    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    <View style={styles.body}>{children}</View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 18,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
    overflow: "hidden"
  },
  accent: {
    height: 4,
    borderRadius: 999,
    marginBottom: 2
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.ink
  },
  subtitle: {
    color: colors.slate
  },
  body: {
    gap: spacing.sm
  }
});
