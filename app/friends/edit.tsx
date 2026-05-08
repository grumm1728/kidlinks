import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function EditFriendScreen() {
  const { friendId } = useLocalSearchParams<{ friendId?: string }>();
  const { data, addTag, getFriend, updateFriend } = useAppStore();
  const friend = friendId ? getFriend(friendId) : undefined;

  const [name, setName] = useState(friend?.name || "");
  const [notes, setNotes] = useState(friend?.notes || "");
  const [siblingName, setSiblingName] = useState("");
  const [selectedChildIds, setSelectedChildIds] = useState<string[]>(friend?.childIds || []);
  const [selectedExistingTagIds, setSelectedExistingTagIds] = useState<string[]>(friend?.tagIds || []);
  const [newTagName, setNewTagName] = useState("");

  const toggle = (value: string, current: string[], setter: (values: string[]) => void) => {
    setter(current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  };

  const siblingMatch = useMemo(() => {
    const normalized = siblingName.trim().toLowerCase();
    if (!normalized) return undefined;
    return data.children.find((child) => {
      if (selectedChildIds.includes(child.id)) return false;
      return child.name.toLowerCase().includes(normalized) || (child.nickname || "").toLowerCase().includes(normalized);
    });
  }, [data.children, selectedChildIds, siblingName]);

  const connectSibling = () => {
    if (!siblingMatch) return;
    setSelectedChildIds([...selectedChildIds, siblingMatch.id]);
    setSiblingName("");
  };

  const handleAddTag = async () => {
    if (!newTagName.trim()) return;
    const tag = await addTag(newTagName);
    setSelectedExistingTagIds((current) => Array.from(new Set([...current, tag.id])));
    setNewTagName("");
  };

  const save = async () => {
    if (!friend) return;
    const updated = await updateFriend(friend.id, {
      name,
      childIds: selectedChildIds,
      notes,
      selectedExistingTagIds,
      newTagName
    });
    if (updated) router.replace(`/friend/${updated.id}`);
  };

  if (!friend) {
    return (
      <Screen>
        <EmptyState title="Friend not found" message="This friend record could not be loaded." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <SectionCard title="Edit Friend" subtitle="Keep the friend record, child links, and tags accurate.">
        <FormField label="Friend name" value={name} onChangeText={setName} placeholder="Ava Lee" />
        <FormField label="Relationship notes" value={notes} onChangeText={setNotes} placeholder="Pickup notes, context, or reminders." multiline />
      </SectionCard>

      <SectionCard title="Linked Kids">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {data.children.map((child) => (
            <Chip
              key={child.id}
              label={child.name}
              selected={selectedChildIds.includes(child.id)}
              onPress={() => toggle(child.id, selectedChildIds, setSelectedChildIds)}
            />
          ))}
        </View>
        <FormField
          label="Sibling name"
          value={siblingName}
          onChangeText={setSiblingName}
          onSubmitEditing={connectSibling}
          placeholder="Type an existing kid's name"
        />
        <Text>
          {siblingMatch
            ? `Match: ${siblingMatch.name}`
            : siblingName.trim()
              ? "No matching kid yet"
              : "Add the sibling as a kid first, then connect them here."}
        </Text>
        <KidLinksButton label="Connect Sibling" kind="secondary" disabled={!siblingMatch} onPress={connectSibling} />
      </SectionCard>

      <SectionCard title="Tags">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {data.tags.map((tag) => (
            <Chip
              key={tag.id}
              label={tag.name}
              selected={selectedExistingTagIds.includes(tag.id)}
              onPress={() => toggle(tag.id, selectedExistingTagIds, setSelectedExistingTagIds)}
            />
          ))}
        </View>
        <FormField
          label="New tag name"
          value={newTagName}
          onChangeText={setNewTagName}
          onSubmitEditing={handleAddTag}
          placeholder="Saturday Ballet"
        />
        <KidLinksButton label="Add Tag" kind="secondary" onPress={handleAddTag} />
        <KidLinksButton label="Save Changes" onPress={save} />
      </SectionCard>
    </Screen>
  );
}
