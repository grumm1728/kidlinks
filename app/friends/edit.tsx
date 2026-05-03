import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { TAG_CATEGORIES } from "@/constants/options";
import { useAppStore } from "@/hooks/useAppStore";

export default function EditFriendScreen() {
  const { friendId } = useLocalSearchParams<{ friendId?: string }>();
  const { data, getFriend, updateFriend } = useAppStore();
  const friend = friendId ? getFriend(friendId) : undefined;

  const [name, setName] = useState(friend?.name || "");
  const [notes, setNotes] = useState(friend?.notes || "");
  const [siblingGroupLabel, setSiblingGroupLabel] = useState(friend?.siblingGroupLabel || "");
  const [selectedChildIds, setSelectedChildIds] = useState<string[]>(friend?.childIds || []);
  const [selectedExistingTagIds, setSelectedExistingTagIds] = useState<string[]>(friend?.tagIds || []);
  const [newTagName, setNewTagName] = useState("");
  const [newTagCategory, setNewTagCategory] = useState<(typeof TAG_CATEGORIES)[number]>("activity");

  if (!friend) {
    return (
      <Screen>
        <EmptyState title="Friend not found" message="This friend record could not be loaded." />
      </Screen>
    );
  }

  const toggle = (value: string, current: string[], setter: (values: string[]) => void) => {
    setter(current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  };

  const save = async () => {
    const updated = await updateFriend(friend.id, {
      name,
      childIds: selectedChildIds,
      notes,
      siblingGroupLabel,
      selectedExistingTagIds,
      newTagName,
      newTagCategory
    });
    if (updated) router.replace(`/friend/${updated.id}`);
  };

  return (
    <Screen scroll>
      <SectionCard title="Edit Friend" subtitle="Keep the friend record, child links, and tags accurate.">
        <FormField label="Friend name" value={name} onChangeText={setName} placeholder="Ava Lee" />
        <FormField label="Relationship notes" value={notes} onChangeText={setNotes} placeholder="Pickup notes, context, or reminders." multiline />
        <FormField label="Sibling group" value={siblingGroupLabel} onChangeText={setSiblingGroupLabel} placeholder="Lee siblings" />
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
        <FormField label="New tag name" value={newTagName} onChangeText={setNewTagName} placeholder="Saturday Ballet" />
        <Text>New tag category</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {TAG_CATEGORIES.map((category) => (
            <Chip key={category} label={category} selected={newTagCategory === category} onPress={() => setNewTagCategory(category)} />
          ))}
        </View>
        <KidLinksButton label="Save Changes" onPress={save} />
      </SectionCard>
    </Screen>
  );
}
