import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { CompactListHeader, MetricCompactRow } from "@/components/CompactRows";
import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { TagMarkers } from "@/components/TagMarkers";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
import { getFamilyPalette } from "@/theme/familyColors";
import { spacing } from "@/theme/spacing";

export default function FriendDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getFriend, getChild, getParentsForFriend, getTagsForFriend } = useAppStore();
  const friend = getFriend(id);

  if (!friend) {
    return (
      <Screen>
        <EmptyState title="Friend not found" message="This friend record could not be loaded." />
      </Screen>
    );
  }

  const linkedChildren = friend.childIds.map((childId) => getChild(childId)).filter(Boolean);
  const parentLinks = getParentsForFriend(friend.id);
  const tags = getTagsForFriend(friend);
  const hasNoGrownups = parentLinks.length === 0;
  const placeholderOnly = parentLinks.length > 0 && parentLinks.every((parent) => parent.status !== "linked");

  return (
    <Screen scroll>
      <SectionCard title={friend.name} subtitle={linkedChildren.map((child) => child?.name).filter(Boolean).join(", ") || "Friend"}>
        <View style={styles.recallBlock}>
          <Text style={styles.recallLabel}>How you know them</Text>
          <Text style={styles.recallText}>
            {friend.notes || "No recall notes yet. Add how your child knows this friend, where they overlap, or what came up about a playdate."}
          </Text>
          {tags.length > 0 ? <TagMarkers tags={tags} mode="chips" /> : null}
        </View>

        <View style={[styles.grownupSummary, hasNoGrownups ? styles.grownupMissing : styles.grownupReady]}>
          <Text style={[styles.grownupNumber, hasNoGrownups && styles.grownupMissingText]}>{parentLinks.length}</Text>
          <View style={styles.grownupCopy}>
            <Text style={[styles.grownupTitle, hasNoGrownups && styles.grownupMissingText]}>
              {parentLinks.length === 1 ? "grownup listed" : "grownups listed"}
            </Text>
            <Text style={styles.grownupHint}>
              {hasNoGrownups
                ? "Add a parent or guardian before planning."
                : placeholderOnly
                  ? "You have a placeholder. Link or create a contact when ready."
                  : "Contact info is available below."}
            </Text>
          </View>
        </View>

        <KidLinksButton label={hasNoGrownups ? "Add Grownup" : "Add Another Grownup"} onPress={() => router.push({ pathname: "/parents/add", params: { friendId: friend.id } })} />
      </SectionCard>

      <SectionCard title="Kids" subtitle="Which of your kids know this friend.">
        <CompactListHeader label="Child" metric="Link" />
        {linkedChildren.map((child, index) => {
          if (!child) return null;
          const palette = getFamilyPalette(child.id, index);
          return (
            <MetricCompactRow
              key={child.id}
              title={child.name}
              subtitle={child.school}
              metric={1}
              icon="person"
              accentColor={palette.accent}
              backgroundColor={palette.soft}
              onPress={() => router.push(`/child/${child.id}`)}
            />
          );
        })}
      </SectionCard>

      <SectionCard title="Parents And Guardians">
        {parentLinks.length === 0 ? (
          <EmptyState title="No grownups yet" message="Add a parent or guardian record before you need to text about plans." />
        ) : (
          parentLinks.map((parent) => (
            <EntityRow
              key={parent.id}
              title={parent.displayName || parent.role}
              subtitle={`${parent.role} - ${parent.status}${parent.notes ? ` - ${parent.notes}` : ""}`}
              meta="Open"
              metaTone={parent.status === "placeholder" ? "danger" : "default"}
              onPress={() => router.push(`/parent/${parent.id}`)}
            />
          ))
        )}
      </SectionCard>

      <SectionCard title="Maintenance">
        <KidLinksButton label="Edit Friend" kind="secondary" onPress={() => router.push({ pathname: "/friends/edit" as never, params: { friendId: friend.id } })} />
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  recallBlock: {
    gap: spacing.sm
  },
  recallLabel: {
    color: colors.slate,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  recallText: {
    color: colors.ink,
    lineHeight: 21
  },
  grownupSummary: {
    borderRadius: 14,
    padding: spacing.md,
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center"
  },
  grownupReady: {
    backgroundColor: colors.mist
  },
  grownupMissing: {
    backgroundColor: colors.dangerTint
  },
  grownupNumber: {
    color: colors.ink,
    fontSize: 32,
    fontWeight: "800"
  },
  grownupCopy: {
    flex: 1,
    gap: 2
  },
  grownupTitle: {
    color: colors.ink,
    fontWeight: "800"
  },
  grownupHint: {
    color: colors.slate,
    lineHeight: 18
  },
  grownupMissingText: {
    color: colors.danger
  }
});
