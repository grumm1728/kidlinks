import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { KID_RELATIONSHIP_LEVELS } from "@/constants/options";
import { useAppStore } from "@/hooks/useAppStore";
import type { KidRelationshipLevel } from "@/types/models";

export default function AddOtherKidScreen() {
  const { myKidId } = useLocalSearchParams<{ myKidId?: string }>();
  const { data, addContext, addOtherKid } = useAppStore();
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedMyKidIds, setSelectedMyKidIds] = useState<string[]>(
    myKidId ? [myKidId] : []
  );
  const [selectedContextIds, setSelectedContextIds] = useState<string[]>([]);
  const [newContextName, setNewContextName] = useState("");
  const [relationshipLevel, setRelationshipLevel] = useState<
    KidRelationshipLevel | undefined
  >();

  const availableContexts = useMemo(
    () =>
      data.contexts.filter(
        (context) =>
          !context.scopedMyKidId || selectedMyKidIds.includes(context.scopedMyKidId)
      ),
    [data.contexts, selectedMyKidIds]
  );

  const toggle = (value: string, current: string[], setter: (values: string[]) => void) => {
    setter(current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  };

  const handleAddContext = async () => {
    if (!newContextName.trim()) return;
    const context = await addContext(newContextName);
    setSelectedContextIds((current) => Array.from(new Set([...current, context.id])));
    setNewContextName("");
  };

  const save = async () => {
    if (!name.trim() || selectedMyKidIds.length === 0) return;
    const otherKid = await addOtherKid({
      name,
      myKidIds: selectedMyKidIds,
      notes,
      selectedContextIds,
      newContextName,
      relationshipLevel
    });
    router.replace({
      pathname: "/other-kid/[id]" as never,
      params: { id: otherKid.id, myKidId: selectedMyKidIds[0] }
    });
  };

  return (
    <Screen scroll>
      <SectionCard
        title="Add Other Kid"
        subtitle="Add the kid now; their Grownup can stay unknown until you need the contact."
      >
        <FormField label="Other Kid name" value={name} onChangeText={setName} placeholder="Ava Lee" />
        <FormField
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="A quick memory that is true about this kid."
          multiline
        />
      </SectionCard>

      <SectionCard title="My Kids" subtitle="Choose whose network this Other Kid belongs to.">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {data.myKids.map((myKid) => (
            <Chip
              key={myKid.id}
              label={myKid.name}
              selected={selectedMyKidIds.includes(myKid.id)}
              onPress={() => toggle(myKid.id, selectedMyKidIds, setSelectedMyKidIds)}
            />
          ))}
        </View>
      </SectionCard>

      <SectionCard title="Contexts" subtitle="Reuse the situations that explain how they know each other.">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {availableContexts.map((context) => (
            <Chip
              key={context.id}
              label={context.name}
              selected={selectedContextIds.includes(context.id)}
              onPress={() => toggle(context.id, selectedContextIds, setSelectedContextIds)}
            />
          ))}
        </View>
        <FormField
          label="New Context"
          value={newContextName}
          onChangeText={setNewContextName}
          onSubmitEditing={handleAddContext}
          placeholder="Saturday Ballet"
        />
        <KidLinksButton label="Add Context" kind="secondary" onPress={handleAddContext} />
      </SectionCard>

      <SectionCard title="Relationship Level" subtitle="Optional; this defaults to acquaintance.">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {KID_RELATIONSHIP_LEVELS.map((level) => (
            <Chip
              key={level}
              label={formatLevel(level)}
              selected={relationshipLevel === level}
              onPress={() => setRelationshipLevel(level)}
            />
          ))}
        </View>
        <Text>This level is user-controlled and never inferred from shared Contexts.</Text>
      </SectionCard>

      <KidLinksButton label="Save Other Kid" onPress={save} />
    </Screen>
  );
}

const formatLevel = (level: KidRelationshipLevel) =>
  level.charAt(0).toUpperCase() + level.slice(1);
