import { useLocalSearchParams } from "expo-router";
import { Linking, Text } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { contactsAdapter } from "@/services/contacts";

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

  return (
    <Screen scroll>
      <SectionCard title={parent.displayName || parent.role} subtitle={`${parent.role} • ${parent.status}`}>
        <Text>{parent.notes || "No app-specific notes yet."}</Text>
      </SectionCard>

      <SectionCard title="KidLinks Overlay" subtitle="The app-specific relationship layer comes first.">
        {friend ? <EntityRow title="Friend" subtitle={friend.name} /> : null}
        <EntityRow title="Household" subtitle={parent.householdGroupId || "No household group"} />
        <EntityRow title="Phone" subtitle={parent.phone || contact?.phoneNumbers[0] || "No phone"} />
        <EntityRow title="Email" subtitle={parent.email || contact?.emails[0] || "No email"} />
      </SectionCard>

      <SectionCard title="Contact Action" subtitle="Native contacts opening will later route into Apple Contacts.">
        {contact ? (
          <>
            <KidLinksButton label="Open Mock Contact Detail" kind="secondary" onPress={() => contactsAdapter.openContact(contact.id)} />
            {contact.phoneNumbers[0] ? (
              <KidLinksButton label="Call / Text Link" onPress={() => Linking.openURL(`tel:${contact.phoneNumbers[0]}`)} />
            ) : null}
          </>
        ) : (
          <EmptyState title="Placeholder only" message="This is a ghost or placeholder parent record with no linked contact yet." />
        )}
      </SectionCard>
    </Screen>
  );
}
