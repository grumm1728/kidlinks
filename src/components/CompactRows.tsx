import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ContextMarkers } from "@/components/ContextMarkers";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import type { Context, OtherKid } from "@/types/models";

export const CompactListHeader = ({
  label,
  metric
}: {
  label: string;
  metric: string;
}) => (
  <View style={styles.listHeader}>
    <Text style={styles.listHeaderLabel}>{label}</Text>
    <Text style={styles.metricHeader}>{metric}</Text>
  </View>
);

export const MyKidCompactRow = ({
  title,
  subtitle,
  otherKidCount,
  accentColor,
  backgroundColor,
  onPress
}: {
  title: string;
  subtitle?: string;
  otherKidCount: number;
  accentColor: string;
  backgroundColor: string;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={[styles.compactRow, { borderLeftColor: accentColor, backgroundColor }]}
  >
    <View style={[styles.avatar, { backgroundColor: accentColor }]}>
      <Ionicons name="person" size={16} color="white" />
    </View>
    <View style={styles.rowCopy}>
      <Text style={styles.rowTitle}>{title}</Text>
      {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
    </View>
    <View style={styles.metricCell}>
      <Text style={styles.metricCount}>{otherKidCount}</Text>
    </View>
  </Pressable>
);

export const MetricCompactRow = ({
  title,
  subtitle,
  metric,
  icon = "person",
  accentColor,
  backgroundColor,
  onPress
}: {
  title: string;
  subtitle?: string;
  metric: number;
  icon?: keyof typeof Ionicons.glyphMap;
  accentColor: string;
  backgroundColor: string;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={[styles.compactRow, { borderLeftColor: accentColor, backgroundColor }]}
  >
    <View style={[styles.avatar, { backgroundColor: accentColor }]}>
      <Ionicons name={icon} size={16} color="white" />
    </View>
    <View style={styles.rowCopy}>
      <Text style={styles.rowTitle}>{title}</Text>
      {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
    </View>
    <View style={styles.metricCell}>
      <Text style={styles.metricCount}>{metric}</Text>
    </View>
  </Pressable>
);

export const OtherKidCompactRow = ({
  otherKid,
  myKidId,
  subtitle,
  contexts,
  grownupCount,
  accentColor,
  backgroundColor
}: {
  otherKid: OtherKid;
  myKidId?: string;
  subtitle?: string;
  contexts: Context[];
  grownupCount: number;
  accentColor: string;
  backgroundColor: string;
}) => (
  <Pressable
    onPress={() =>
      router.push({
        pathname: "/other-kid/[id]" as never,
        params: { id: otherKid.id, ...(myKidId ? { myKidId } : {}) }
      })
    }
    style={[styles.compactRow, { borderLeftColor: accentColor, backgroundColor }]}
  >
    <View style={[styles.avatar, { backgroundColor: accentColor }]}>
      <Ionicons name="person" size={16} color="white" />
    </View>
    <View style={styles.rowCopy}>
      <Text style={styles.rowTitle}>{otherKid.name}</Text>
      {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      <ContextMarkers contexts={contexts} mode="initials" />
    </View>
    <View style={styles.metricCell}>
      <Text style={[styles.metricCount, grownupCount === 0 && styles.metricMissing]}>
        {grownupCount}
      </Text>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.sm
  },
  listHeaderLabel: {
    flex: 1,
    color: colors.slate,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  metricHeader: {
    width: 88,
    color: colors.slate,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center",
    textTransform: "uppercase"
  },
  compactRow: {
    minHeight: 62,
    borderRadius: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderColor: colors.border,
    padding: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center"
  },
  rowCopy: {
    flex: 1,
    gap: 5
  },
  rowTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800"
  },
  rowSubtitle: {
    color: colors.slate,
    fontSize: 13
  },
  metricCell: {
    width: 88,
    alignItems: "center",
    justifyContent: "center"
  },
  metricCount: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: "800"
  },
  metricMissing: {
    color: colors.danger
  }
});
