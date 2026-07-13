import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { View } from "react-native";

import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function EditOtherKidScreen() {
  const { otherKidId, myKidId } = useLocalSearchParams<{
    otherKidId?: string;
    myKidId?: string;
  }>();
  const { data, addContext, getOtherKid, getRelationshipsForOtherKid, updateOtherKid } =
    useAppStore();
  const otherKid = otherKidId ? getOtherKid(otherKidId) : undefined;
  const relationships = otherKidId ? getRelationshipsForOtherKid(otherKidId) : [];

  const [name, setName] = useState(otherKid?.name || "");
  const [notes, setNotes] = useState(otherKid?.notes || "");
  const [selectedMyKidIds, setSelectedMyKidIds] = useState<string[]>(
    relationships.map((relationship) => relationship.myKidId)
  );
  const [selectedContextIds, setSelectedContextIds] = useState<string[]>(
    Array.from(new Set(relationships.flatMap((relationship) => relationship.contextIds)))
  );
  const [newContextName, setNewContextName] = useState("");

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

  if (!otherKid) {
    return (
      <Screen>
        <EmptyState
          title="Other Kid not found"
          message="This Other Kid record could not be loaded."
        />
      </Screen>
    );
  }

  const save = async () => {
    const updated = await updateOtherKid(otherKid.id, {
      name,
      myKidIds: selectedMyKidIds,
      notes,
      selectedContextIds,
      newContextName
    });
    if (updated) {
      router.replace({
        pathname: "/other-kid/[id]" as never,
        params: { id: updated.id, ...(myKidId ? { myKidId } : {}) }
      });
    }
  };

  return (
    <Screen scroll>
      <SectionCard title="Edit Other Kid" subtitle="Keep the person and their connections accurate.">
        <FormField label="Other Kid name" value={name} onChangeText={setName} placeholder="Ava Lee" />
        <FormField
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="A quick memory that is true about this kid."
          multiline
        />
      </SectionCard>

      <SectionCard title="My Kids">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {data.myKids.map((record) => (
            <Chip
              key={record.id}
              label={record.name}
              selected={selectedMyKidIds.includes(record.id)}
              onPress={() => toggle(record.id, selectedMyKidIds, setSelectedMyKidIds)}
            />
          ))}
        </View>
      </SectionCard>

      <SectionCard title="Contexts">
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
        <KidLinksButton label="Save Changes" onPress={save} />
      </SectionCard>
    </Screen>
  );
}
