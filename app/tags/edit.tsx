import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function EditTagScreen() {
  const { tagId } = useLocalSearchParams<{ tagId?: string }>();
  const { getTag, updateTag } = useAppStore();
  const tag = tagId ? getTag(tagId) : undefined;

  const [name, setName] = useState(tag?.name || "");

  if (!tag) {
    return (
      <Screen>
        <EmptyState title="Tag not found" message="This tag record could not be loaded." />
      </Screen>
    );
  }

  const save = async () => {
    const updated = await updateTag(tag.id, name);
    if (updated) router.replace(`/tag/${updated.id}`);
  };

  return (
    <Screen scroll>
      <SectionCard title="Edit Tag" subtitle="Rename this context tag.">
        <FormField label="Tag name" value={name} onChangeText={setName} placeholder="Aftercare" />
        <KidLinksButton label="Save Changes" onPress={save} />
      </SectionCard>
    </Screen>
  );
}
