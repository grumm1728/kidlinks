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

export default function EditGrownupScreen() {
  const { grownupLinkId, myKidId } = useLocalSearchParams<{
    grownupLinkId?: string;
    myKidId?: string;
  }>();
  const {
    getExternalContactReference,
    getGrownup,
    getGrownupLink,
    getOtherKid,
    updateGrownupLink
  } = useAppStore();
  const grownupLink = grownupLinkId ? getGrownupLink(grownupLinkId) : undefined;
  const grownup = grownupLink ? getGrownup(grownupLink.grownupId) : undefined;
  const otherKid = grownupLink ? getOtherKid(grownupLink.otherKidId) : undefined;
  const reference = getExternalContactReference(grownup?.externalContactReferenceId);

  const [status, setStatus] = useState<GrownupLinkStatus>(
    grownupLink?.status || "placeholder"
  );
  const [name, setName] = useState(grownup?.name || "");
  const [notes, setNotes] = useState(grownupLink?.notes || "");
  const [externalContactIdentifier, setExternalContactIdentifier] = useState(
    reference?.externalIdentifier || ""
  );

  if (!grownupLink || !grownup || !otherKid) {
    return (
      <Screen>
        <EmptyState
          title="Grownup Link not found"
          message="This Grownup Link could not be loaded."
        />
      </Screen>
    );
  }

  const save = async () => {
    if (status === "linked" && !externalContactIdentifier) return;
    const updated = await updateGrownupLink(grownupLink.id, {
      otherKidId: otherKid.id,
      status,
      name,
      notes,
      externalContactIdentifier: status === "linked" ? externalContactIdentifier : ""
    });
    if (updated) {
      router.replace({
        pathname: "/grownup-link/[id]" as never,
        params: { id: updated.id, ...(myKidId ? { myKidId } : {}) }
      });
    }
  };

  return (
    <Screen scroll>
      <SectionCard title="Edit Grownup" subtitle={`This is ${otherKid.name}'s grownup.`}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Chip
            label="Placeholder"
            selected={status === "placeholder"}
            onPress={() => {
              setStatus("placeholder");
              setExternalContactIdentifier("");
            }}
          />
          <Chip
            label="Linked"
            selected={status === "linked"}
            onPress={() => setStatus("linked")}
          />
        </View>
        <Text>Detailed family roles are intentionally outside the MVP.</Text>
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
          subtitle="Choosing a contact replaces only the external reference."
        >
          <ExternalContactPicker
            selectedIdentifier={externalContactIdentifier}
            onSelect={setExternalContactIdentifier}
          />
        </SectionCard>
      ) : null}

      <KidLinksButton
        label="Save Changes"
        disabled={status === "linked" && !externalContactIdentifier}
        onPress={save}
      />
    </Screen>
  );
}
