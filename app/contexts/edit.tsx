import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function EditContextScreen() {
  const { contextId } = useLocalSearchParams<{ contextId?: string }>();
  const { getContext, updateContext } = useAppStore();
  const context = contextId ? getContext(contextId) : undefined;
  const [name, setName] = useState(context?.name || "");

  if (!context) {
    return (
      <Screen>
        <EmptyState title="Context not found" message="This Context could not be loaded." />
      </Screen>
    );
  }

  const save = async () => {
    const updated = await updateContext(context.id, name);
    if (updated) router.replace(`/context/${updated.id}` as never);
  };

  return (
    <Screen scroll>
      <SectionCard title="Edit Context" subtitle="Rename this reusable relationship Context.">
        <FormField
          label="Context name"
          value={name}
          onChangeText={setName}
          placeholder="Aftercare"
        />
        <KidLinksButton label="Save Changes" onPress={save} />
      </SectionCard>
    </Screen>
  );
}
