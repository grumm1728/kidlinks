import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function AddFriendScreen() {
  const { childId } = useLocalSearchParams<{ childId?: string }>();
  const { data, addFriend, addTag } = useAppStore();

  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [siblingName, setSiblingName] = useState("");
  const [selectedChildIds, setSelectedChildIds] = useState<string[]>(childId ? [childId] : []);
  const [selectedExistingTagIds, setSelectedExistingTagIds] = useState<string[]>([]);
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
    if (!name.trim() || selectedChildIds.length === 0) return;
    const friend = await addFriend({
      name,
      childIds: selectedChildIds,
      notes,
      selectedExistingTagIds,
      newTagName
    });
    const returnChildId = childId || friend.childIds[0];
    router.replace(returnChildId ? `/child/${returnChildId}` : `/friend/${friend.id}`);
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
        <FormField
          label="New tag name"
          value={newTagName}
          onChangeText={setNewTagName}
          onSubmitEditing={handleAddTag}
          placeholder="Saturday Ballet"
        />
        <KidLinksButton label="Add Tag" kind="secondary" onPress={handleAddTag} />
        <KidLinksButton label="Save Friend" onPress={save} />
      </SectionCard>
    </Screen>
  );
}
