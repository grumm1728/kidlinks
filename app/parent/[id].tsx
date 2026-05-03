import { router, useLocalSearchParams } from "expo-router";
import { Linking, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { contactsAdapter } from "@/services/contacts";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";

export default function ParentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getParentLink, getFriend, getContact } = useAppStore();
  const parent = getParentLink(id);

  if (!parent) {
    return (
      <Screen>
        <EmptyState title="Parent record not found" message="This parent/guardian link could not be loaded." />
      </Screen>
    );
  }

  const friend = getFriend(parent.friendId);
  const contact = getContact(parent.contactRefId);
  const phone = parent.phone || contact?.phoneNumbers[0];
  const email = parent.email || contact?.emails[0];
  const isLinked = parent.status === "linked";

  return (
    <Screen scroll>
      <SectionCard title={parent.displayName || `${parent.role} for ${friend?.name || "friend"}`} subtitle={friend ? `${friend.name}'s ${parent.role}` : parent.role}>
        <View style={[styles.handoffCard, isLinked ? styles.linkedCard : styles.placeholderCard]}>
          <Text style={[styles.handoffTitle, !isLinked && styles.placeholderText]}>
            {isLinked ? "Ready in Contacts" : "Not in Contacts yet"}
          </Text>
          <Text style={styles.handoffCopy}>
            {isLinked
              ? "Mock handoff: this would open the existing phone contact so you can call, text, or update it there."
              : "Mock handoff: this would start a new phone contact with what KidLinks already knows."}
          </Text>
        </View>

        {isLinked && contact ? (
          <KidLinksButton label="Open Mock Phone Contact" onPress={() => contactsAdapter.openContact(contact.id)} />
        ) : (
          <KidLinksButton label="Mock Create Phone Contact" onPress={() => undefined} />
        )}
      </SectionCard>

      <SectionCard title="Contact Shortcuts">
        <EntityRow title="Phone" subtitle={phone || "No phone stored yet"} meta={phone ? "Call" : undefined} onPress={phone ? () => Linking.openURL(`tel:${phone}`) : undefined} />
        <EntityRow title="Email" subtitle={email || "No email stored yet"} meta={email ? "Email" : undefined} onPress={email ? () => Linking.openURL(`mailto:${email}`) : undefined} />
      </SectionCard>

      <SectionCard title="Relationship Context">
        {friend ? <EntityRow title="Friend" subtitle={friend.name} onPress={() => router.push(`/friend/${friend.id}`)} /> : null}
        <EntityRow title="Household" subtitle={parent.householdGroupId || "No household group"} />
        {parent.notes ? <Text style={styles.note}>{parent.notes}</Text> : null}
      </SectionCard>

      <SectionCard title="Maintenance">
        <KidLinksButton label="Edit KidLinks Link" kind="secondary" onPress={() => router.push({ pathname: "/parents/edit" as never, params: { parentId: parent.id } })} />
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  handoffCard: {
    borderRadius: 16,
    padding: spacing.md,
    gap: spacing.xs
  },
  linkedCard: {
    backgroundColor: colors.chip
  },
  placeholderCard: {
    backgroundColor: colors.dangerTint
  },
  handoffTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800"
  },
  handoffCopy: {
    color: colors.slate,
    lineHeight: 20
  },
  placeholderText: {
    color: colors.danger
  },
  note: {
    color: colors.slate,
    lineHeight: 20
  }
});
