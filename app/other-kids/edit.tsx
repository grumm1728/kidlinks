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
  const [contextIdsByMyKidId, setContextIdsByMyKidId] = useState<
    Record<string, string[]>
  >(() =>
    Object.fromEntries(
      relationships.map((relationship) => [
        relationship.myKidId,
        [...relationship.contextIds]
      ])
    )
  );
  const [activeMyKidId, setActiveMyKidId] = useState(
    myKidId && relationships.some((relationship) => relationship.myKidId === myKidId)
      ? myKidId
      : relationships[0]?.myKidId || ""
  );
  const [newContextName, setNewContextName] = useState("");
  const activeMyKid = data.myKids.find((record) => record.id === activeMyKidId);
  const activeContextIds = contextIdsByMyKidId[activeMyKidId] || [];

  const availableContexts = useMemo(
    () =>
      data.contexts.filter(
        (context) => !context.scopedMyKidId || context.scopedMyKidId === activeMyKidId
      ),
    [activeMyKidId, data.contexts]
  );

  const toggleMyKid = (nextMyKidId: string) => {
    if (selectedMyKidIds.includes(nextMyKidId)) {
      const nextSelectedIds = selectedMyKidIds.filter((item) => item !== nextMyKidId);
      setSelectedMyKidIds(nextSelectedIds);
      if (activeMyKidId === nextMyKidId) setActiveMyKidId(nextSelectedIds[0] || "");
      return;
    }

    setSelectedMyKidIds([...selectedMyKidIds, nextMyKidId]);
    setContextIdsByMyKidId((current) => ({
      ...current,
      [nextMyKidId]: current[nextMyKidId] || []
    }));
    setActiveMyKidId(nextMyKidId);
  };

  const toggleContext = (contextId: string) => {
    if (!activeMyKidId) return;
    setContextIdsByMyKidId((current) => {
      const selectedIds = current[activeMyKidId] || [];
      return {
        ...current,
        [activeMyKidId]: selectedIds.includes(contextId)
          ? selectedIds.filter((item) => item !== contextId)
          : [...selectedIds, contextId]
      };
    });
  };

  const handleAddContext = async () => {
    if (!newContextName.trim() || !activeMyKidId) return;
    const context = await addContext(newContextName);
    setContextIdsByMyKidId((current) => ({
      ...current,
      [activeMyKidId]: Array.from(
        new Set([...(current[activeMyKidId] || []), context.id])
      )
    }));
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
      selectedContextIds: [],
      contextIdsByMyKidId,
      newContextName: ""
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
              accessibilityLabel={`Relationship with ${record.name}`}
              selected={selectedMyKidIds.includes(record.id)}
              onPress={() => toggleMyKid(record.id)}
            />
          ))}
        </View>
      </SectionCard>

      <SectionCard title={activeMyKid ? `Contexts with ${activeMyKid.name}` : "Contexts"}>
        {activeMyKid ? (
          <>
            {selectedMyKidIds.length > 1 ? (
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {data.myKids
                  .filter((record) => selectedMyKidIds.includes(record.id))
                  .map((record) => (
                    <Chip
                      key={record.id}
                      label={record.name}
                      accessibilityLabel={`Edit Contexts with ${record.name}`}
                      selected={record.id === activeMyKidId}
                      onPress={() => setActiveMyKidId(record.id)}
                    />
                  ))}
              </View>
            ) : null}
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {availableContexts.map((context) => (
                <Chip
                  key={context.id}
                  label={context.name}
                  accessibilityLabel={`${context.name} Context`}
                  selected={activeContextIds.includes(context.id)}
                  onPress={() => toggleContext(context.id)}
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
            <KidLinksButton
              label="Add Context"
              kind="secondary"
              disabled={!newContextName.trim()}
              onPress={handleAddContext}
            />
          </>
        ) : (
          <EmptyState
            title="Choose a My Kid"
            message="A Context belongs to a specific Kid Relationship."
          />
        )}
        <KidLinksButton
          label="Save Changes"
          disabled={!name.trim() || selectedMyKidIds.length === 0}
          onPress={save}
        />
      </SectionCard>
    </Screen>
  );
}
