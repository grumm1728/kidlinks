import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";

export const EmptyState = ({ title, message }: { title: string; message: string }) => (
  <View style={styles.box}>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.message}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  box: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "white",
    padding: spacing.lg,
    gap: spacing.sm
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.ink
  },
  message: {
    color: colors.slate,
    lineHeight: 20
  }
});
