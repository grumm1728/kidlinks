import type { PropsWithChildren } from "react";
import { SafeAreaView, ScrollView, StyleSheet, View, type ViewStyle } from "react-native";

import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";

export const Screen = ({
  children,
  scroll = false,
  style
}: PropsWithChildren<{ scroll?: boolean; style?: ViewStyle }>) => {
  const content = <View style={[styles.content, style]}>{children}</View>;

  return (
    <SafeAreaView style={styles.safeArea}>
      {scroll ? <ScrollView contentContainerStyle={styles.scroll}>{content}</ScrollView> : content}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.paper
  },
  scroll: {
    paddingBottom: spacing.xl
  },
  content: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.md
  }
});
