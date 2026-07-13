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

export default function AddGrownupScreen() {
  const { otherKidId, myKidId } = useLocalSearchParams<{
    otherKidId?: string;
    myKidId?: string;
  }>();
  const { addGrownupLink, getOtherKid } = useAppStore();
  const otherKid = otherKidId ? getOtherKid(otherKidId) : undefined;
  const [status, setStatus] = useState<GrownupLinkStatus>("placeholder");
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [contacts, setContacts] = useState<ExternalContact[]>([]);
  const [externalContactIdentifier, setExternalContactIdentifier] = useState("");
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

  if (!otherKid) {
    return (
      <Screen>
        <EmptyState
          title="Other Kid not found"
          message="Choose an Other Kid before adding their grownup."
        />
      </Screen>
    );
  }

  const save = async () => {
    if (status === "linked" && !externalContactIdentifier) return;
    const grownupLink = await addGrownupLink({
      otherKidId: otherKid.id,
      status,
      name,
      notes,
      externalContactIdentifier: status === "linked" ? externalContactIdentifier : ""
    });
    router.replace({
      pathname: "/grownup-link/[id]" as never,
      params: { id: grownupLink.id, ...(myKidId ? { myKidId } : {}) }
    });
  };

  return (
    <Screen scroll>
      <SectionCard title="Add Grownup" subtitle={`This is ${otherKid.name}'s grownup.`}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Chip
            label="Placeholder"
            selected={status === "placeholder"}
            onPress={() => setStatus("placeholder")}
          />
          <Chip
            label="Linked"
            selected={status === "linked"}
            onPress={() => setStatus("linked")}
          />
        </View>
        <Text>
          A placeholder remembers the relationship without requiring a phone contact yet.
        </Text>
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
          subtitle="KidLinks stores only a reference to the selected Contacts entry."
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
        label="Save Grownup Link"
        disabled={status === "linked" && !externalContactIdentifier}
        onPress={save}
      />
    </Screen>
  );
}
