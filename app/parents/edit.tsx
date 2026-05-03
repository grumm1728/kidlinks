import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SearchInput } from "@/components/SearchInput";
import { SectionCard } from "@/components/SectionCard";
import { PARENT_ROLES } from "@/constants/options";
import { useAppStore } from "@/hooks/useAppStore";

export default function EditParentScreen() {
  const { parentId } = useLocalSearchParams<{ parentId?: string }>();
  const { data, getParentLink, updateParentLink } = useAppStore();
  const parent = parentId ? getParentLink(parentId) : undefined;

  const [mode, setMode] = useState<"placeholder" | "linked">(parent?.status === "linked" ? "linked" : "placeholder");
  const [role, setRole] = useState<(typeof PARENT_ROLES)[number]>(parent?.role || "mom");
  const [displayName, setDisplayName] = useState(parent?.displayName || "");
  const [phone, setPhone] = useState(parent?.phone || "");
  const [email, setEmail] = useState(parent?.email || "");
  const [notes, setNotes] = useState(parent?.notes || "");
  const [householdGroupId, setHouseholdGroupId] = useState(parent?.householdGroupId || "");
  const [contactRefId, setContactRefId] = useState(parent?.contactRefId || "");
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

  if (!parent) {
    return (
      <Screen>
        <EmptyState title="Parent record not found" message="This parent/guardian link could not be loaded." />
      </Screen>
    );
  }

  const save = async () => {
    const updated = await updateParentLink(parent.id, {
      friendId: parent.friendId,
      role,
      mode,
      displayName,
      phone,
      email,
      notes,
      householdGroupId,
      contactRefId
    });
    if (updated) router.replace(`/parent/${updated.id}`);
  };

  return (
    <Screen scroll>
      <SectionCard title="Edit Parent Or Guardian" subtitle="Update this KidLinks relationship overlay.">
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Chip label="Placeholder" selected={mode === "placeholder"} onPress={() => setMode("placeholder")} />
          <Chip label="Linked contact" selected={mode === "linked"} onPress={() => setMode("linked")} />
        </View>
        <Text>Placeholder records can be upgraded to linked mock contacts later.</Text>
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
        <FormField label="Notes" value={notes} onChangeText={setNotes} placeholder="Pickup is easiest on Fridays." multiline />
        <FormField label="Household group" value={householdGroupId} onChangeText={setHouseholdGroupId} placeholder="patel-household" />
      </SectionCard>

      {mode === "linked" ? (
        <SectionCard title="Choose Existing Contact">
          <SearchInput value={query} onChangeText={setQuery} placeholder="Search mock contacts" />
          {filteredContacts.map((contact) => (
            <Chip
              key={contact.id}
              label={`${contact.fullName}${contact.phoneNumbers[0] ? ` - ${contact.phoneNumbers[0]}` : ""}`}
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

      <KidLinksButton label="Save Changes" onPress={save} />
    </Screen>
  );
}
