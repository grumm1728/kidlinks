import { useEffect, useState } from "react";
import { View } from "react-native";

import { Chip } from "@/components/Chip";
import { SearchInput } from "@/components/SearchInput";
import { contactsAdapter } from "@/services/contacts";
import type { ExternalContact } from "@/services/contacts/types";

export const ExternalContactPicker = ({
  selectedIdentifier,
  onSelect
}: {
  selectedIdentifier: string;
  onSelect: (externalIdentifier: string) => void;
}) => {
  const [query, setQuery] = useState("");
  const [contacts, setContacts] = useState<ExternalContact[]>([]);

  useEffect(() => {
    let isCurrent = true;
    contactsAdapter.searchContacts(query).then((matches) => {
      if (isCurrent) setContacts(matches);
    });
    return () => {
      isCurrent = false;
    };
  }, [query]);

  return (
    <>
      <SearchInput value={query} onChangeText={setQuery} placeholder="Search Contacts" />
      <View style={{ gap: 8 }}>
        {contacts.map((contact) => (
          <Chip
            key={contact.id}
            label={contact.fullName}
            selected={selectedIdentifier === contact.id}
            onPress={() => onSelect(contact.id)}
          />
        ))}
      </View>
    </>
  );
};
