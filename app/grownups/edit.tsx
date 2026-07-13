import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SearchInput } from "@/components/SearchInput";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { contactsAdapter } from "@/services/contacts";
import type { ExternalContact } from "@/services/contacts/types";
import type { GrownupLinkStatus } from "@/types/models";

export default function EditGrownupScreen() {
  const { grownupLinkId, myKidId } = useLocalSearchParams<{
    grownupLinkId?: string;
    myKidId?: string;
  }>();
  const {
    getExternalContactReference,
    getGrownup,
    getGrownupLink,
    getOtherKid,
    updateGrownupLink
  } = useAppStore();
  const grownupLink = grownupLinkId ? getGrownupLink(grownupLinkId) : undefined;
  const grownup = grownupLink ? getGrownup(grownupLink.grownupId) : undefined;
  const otherKid = grownupLink ? getOtherKid(grownupLink.otherKidId) : undefined;
  const reference = getExternalContactReference(grownup?.externalContactReferenceId);

  const [status, setStatus] = useState<GrownupLinkStatus>(
    grownupLink?.status || "placeholder"
  );
  const [name, setName] = useState(grownup?.name || "");
  const [notes, setNotes] = useState(grownupLink?.notes || "");
  const [contacts, setContacts] = useState<ExternalContact[]>([]);
  const [externalContactIdentifier, setExternalContactIdentifier] = useState(
    reference?.externalIdentifier || ""
  );
  const [query, setQuery] = useState("");

  useEffect(() => {
    contactsAdapter.getAllContacts().then(setContacts);
  }, []);

  const filteredContacts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return contacts;
    return contacts.filter((contact) =>
      `${contact.fullName} ${contact.phoneNumbers.join(" ")} ${contact.emails.join(" ")}`
        .toLowerCase()
        .includes(normalized)
    );
  }, [contacts, query]);

  if (!grownupLink || !grownup || !otherKid) {
    return (
      <Screen>
        <EmptyState
          title="Grownup Link not found"
          message="This Grownup Link could not be loaded."
        />
      </Screen>
    );
  }

  const save = async () => {
    if (status === "linked" && !externalContactIdentifier) return;
    const updated = await updateGrownupLink(grownupLink.id, {
      otherKidId: otherKid.id,
      status,
      name,
      notes,
      externalContactIdentifier: status === "linked" ? externalContactIdentifier : ""
    });
    if (updated) {
      router.replace({
        pathname: "/grownup-link/[id]" as never,
        params: { id: updated.id, ...(myKidId ? { myKidId } : {}) }
      });
    }
  };

  return (
    <Screen scroll>
      <SectionCard title="Edit Grownup" subtitle={`This is ${otherKid.name}'s grownup.`}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Chip
            label="Placeholder"
            selected={status === "placeholder"}
            onPress={() => {
              setStatus("placeholder");
              setExternalContactIdentifier("");
            }}
          />
          <Chip
            label="Linked"
            selected={status === "linked"}
            onPress={() => setStatus("linked")}
          />
        </View>
        <Text>Detailed family roles are intentionally outside the MVP.</Text>
        <FormField
          label="Name"
          value={name}
          onChangeText={setName}
          placeholder={`${otherKid.name}'s grownup`}
        />
        <FormField
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Usually handles Tuesday pickup."
          multiline
        />
      </SectionCard>

      {status === "linked" ? (
        <SectionCard
          title="Link Phone Contact"
          subtitle="Choosing a contact replaces only the external reference."
        >
          <SearchInput value={query} onChangeText={setQuery} placeholder="Search Contacts" />
          <View style={{ gap: 8 }}>
            {filteredContacts.map((contact) => (
              <Chip
                key={contact.id}
                label={contact.fullName}
                selected={externalContactIdentifier === contact.id}
                onPress={() => {
                  setExternalContactIdentifier(contact.id);
                  setName(contact.fullName);
                }}
              />
            ))}
          </View>
        </SectionCard>
      ) : null}

      <KidLinksButton
        label="Save Changes"
        disabled={status === "linked" && !externalContactIdentifier}
        onPress={save}
      />
    </Screen>
  );
}
