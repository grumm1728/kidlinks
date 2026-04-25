import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { TAG_CATEGORIES } from "@/constants/options";
import { useAppStore } from "@/hooks/useAppStore";

export default function AddFriendScreen() {
  const { childId } = useLocalSearchParams<{ childId?: string }>();
  const { data, addFriend } = useAppStore();

  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [siblingGroupLabel, setSiblingGroupLabel] = useState("");
  const [selectedChildIds, setSelectedChildIds] = useState<string[]>(childId ? [childId] : []);
  const [selectedExistingTagIds, setSelectedExistingTagIds] = useState<string[]>([]);
  const [newTagName, setNewTagName] = useState("");
  const [newTagCategory, setNewTagCategory] = useState<(typeof TAG_CATEGORIES)[number]>("activity");

  const toggle = (value: string, current: string[], setter: (values: string[]) => void) => {
    setter(current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  };

  const save = async () => {
    if (!name.trim() || selectedChildIds.length === 0) return;
    const friend = await addFriend({
      name,
      childIds: selectedChildIds,
      notes,
      siblingGroupLabel,
      selectedExistingTagIds,
      newTagName,
      newTagCategory
    });
    router.replace(`/friend/${friend.id}`);
  };

  return (
    <Screen scroll>
      <SectionCard title="Add Friend" subtitle="Add the friend even if you do not know any parent details yet.">
        <FormField label="Friend name" value={name} onChangeText={setName} placeholder="Ava Lee" />
        <FormField
          label="Relationship notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="They do ballet together and get along really well."
          multiline
        />
        <FormField
          label="Sibling group"
          value={siblingGroupLabel}
          onChangeText={setSiblingGroupLabel}
          placeholder="Lee siblings"
        />
      </SectionCard>

      <SectionCard title="Link To Kids" subtitle="A friend can belong to more than one of your kids' networks.">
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

      <SectionCard title="Tags" subtitle="Use tags for school, class, sport, neighborhood, or anything that helps recall.">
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
        <KidLinksButton label="Save Friend" onPress={save} />
      </SectionCard>
    </Screen>
  );
}
