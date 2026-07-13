import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { ExternalContactPicker } from "@/components/ExternalContactPicker";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import type { GrownupLinkStatus } from "@/types/models";

export default function AddGrownupScreen() {
  const { otherKidId, myKidId } = useLocalSearchParams<{
    otherKidId?: string;
    myKidId?: string;
  }>();
  const { addGrownupLink, getOtherKid } = useAppStore();
  const otherKid = otherKidId ? getOtherKid(otherKidId) : undefined;
  const [status, setStatus] = useState<GrownupLinkStatus>("placeholder");
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [externalContactIdentifier, setExternalContactIdentifier] = useState("");

  if (!otherKid) {
    return (
      <Screen>
        <EmptyState
          title="Other Kid not found"
          message="Choose an Other Kid before adding their grownup."
        />
      </Screen>
    );
  }

  const save = async () => {
    if (status === "linked" && !externalContactIdentifier) return;
    const grownupLink = await addGrownupLink({
      otherKidId: otherKid.id,
      status,
      name,
      notes,
      externalContactIdentifier: status === "linked" ? externalContactIdentifier : ""
    });
    router.replace({
      pathname: "/grownup-link/[id]" as never,
      params: { id: grownupLink.id, ...(myKidId ? { myKidId } : {}) }
    });
  };

  return (
    <Screen scroll>
      <SectionCard title="Add Grownup" subtitle={`This is ${otherKid.name}'s grownup.`}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Chip
            label="Placeholder"
            selected={status === "placeholder"}
            onPress={() => setStatus("placeholder")}
          />
          <Chip
            label="Linked"
            selected={status === "linked"}
            onPress={() => setStatus("linked")}
          />
        </View>
        <Text>
          A placeholder remembers the relationship without requiring a phone contact yet.
        </Text>
        <FormField
          label={status === "linked" ? "Local name (optional)" : "Name"}
          value={name}
          onChangeText={setName}
          placeholder={`${otherKid.name}'s grownup`}
        />
        <FormField
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Usually handles Tuesday pickup."
          multiline
        />
      </SectionCard>

      {status === "linked" ? (
        <SectionCard
          title="Link Phone Contact"
          subtitle="KidLinks stores only a reference to the selected Contacts entry."
        >
          <ExternalContactPicker
            selectedIdentifier={externalContactIdentifier}
            onSelect={setExternalContactIdentifier}
          />
        </SectionCard>
      ) : null}

      <KidLinksButton
        label="Save Grownup Link"
        disabled={status === "linked" && !externalContactIdentifier}
        onPress={save}
      />
    </Screen>
  );
}
