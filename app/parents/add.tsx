import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SearchInput } from "@/components/SearchInput";
import { SectionCard } from "@/components/SectionCard";
import { PARENT_ROLES } from "@/constants/options";
import { useAppStore } from "@/hooks/useAppStore";

export default function AddParentScreen() {
  const { friendId } = useLocalSearchParams<{ friendId?: string }>();
  const { data, addParentLink, getFriend } = useAppStore();
  const friend = friendId ? getFriend(friendId) : undefined;

  const [mode, setMode] = useState<"placeholder" | "linked">("placeholder");
  const [role, setRole] = useState<(typeof PARENT_ROLES)[number]>("mom");
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [householdGroupId, setHouseholdGroupId] = useState("");
  const [contactRefId, setContactRefId] = useState("");
  const [query, setQuery] = useState("");

  const filteredContacts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return data.contacts;
    return data.contacts.filter((contact) => {
      return (
        contact.fullName.toLowerCase().includes(normalized) ||
        contact.phoneNumbers.join(" ").toLowerCase().includes(normalized) ||
        contact.emails.join(" ").toLowerCase().includes(normalized)
      );
    });
  }, [data.contacts, query]);

  const save = async () => {
    if (!friend) return;
    const parent = await addParentLink({
      friendId: friend.id,
      role,
      mode,
      displayName,
      phone,
      email,
      notes,
      householdGroupId,
      contactRefId
    });
    router.replace(`/parent/${parent.id}`);
  };

  return (
    <Screen scroll>
      <SectionCard title="Add Parent Or Guardian" subtitle={friend ? `Attach this record to ${friend.name}.` : "Choose how you want to create the link."}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Chip label="Placeholder" selected={mode === "placeholder"} onPress={() => setMode("placeholder")} />
          <Chip label="Linked contact" selected={mode === "linked"} onPress={() => setMode("linked")} />
        </View>
        <Text>This stays inside KidLinks first. Native Apple Contacts handoff can be added later without changing the model.</Text>
      </SectionCard>

      <SectionCard title="Relationship">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {PARENT_ROLES.map((item) => (
            <Chip key={item} label={item} selected={role === item} onPress={() => setRole(item)} />
          ))}
        </View>
        <FormField label="Display name" value={displayName} onChangeText={setDisplayName} placeholder="Maya Patel" />
        <FormField label="Phone" value={phone} onChangeText={setPhone} placeholder="(415) 555-0101" />
        <FormField label="Email" value={email} onChangeText={setEmail} placeholder="maya@example.com" />
        <FormField
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Pickup is easiest on Fridays."
          multiline
        />
        <FormField
          label="Household group"
          value={householdGroupId}
          onChangeText={setHouseholdGroupId}
          placeholder="patel-household"
        />
      </SectionCard>

      {mode === "linked" ? (
        <SectionCard title="Choose Existing Contact" subtitle="Mock contacts are used now; this will later swap to a native contacts adapter.">
          <SearchInput value={query} onChangeText={setQuery} placeholder="Search mock contacts" />
          {filteredContacts.map((contact) => (
            <Chip
              key={contact.id}
              label={`${contact.fullName}${contact.phoneNumbers[0] ? ` • ${contact.phoneNumbers[0]}` : ""}`}
              selected={contactRefId === contact.id}
              onPress={() => {
                setContactRefId(contact.id);
                setDisplayName(contact.fullName);
                setPhone(contact.phoneNumbers[0] || "");
                setEmail(contact.emails[0] || "");
              }}
            />
          ))}
        </SectionCard>
      ) : null}

      <KidLinksButton label="Save Parent Link" onPress={save} />
    </Screen>
  );
}
