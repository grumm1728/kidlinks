import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function EditChildScreen() {
  const { childId } = useLocalSearchParams<{ childId?: string }>();
  const { getChild, updateChild } = useAppStore();
  const child = childId ? getChild(childId) : undefined;

  const [name, setName] = useState(child?.name || "");
  const [nickname, setNickname] = useState(child?.nickname || "");
  const [school, setSchool] = useState(child?.school || "");

  if (!child) {
    return (
      <Screen>
        <EmptyState title="Child not found" message="This child record could not be loaded." />
      </Screen>
    );
  }

  const save = async () => {
    const updated = await updateChild(child.id, { name, nickname, school });
    if (updated) router.replace(`/child/${updated.id}`);
  };

  return (
    <Screen scroll>
      <SectionCard title="Edit Child" subtitle="Update the child record used throughout KidLinks.">
        <FormField label="Name" value={name} onChangeText={setName} placeholder="Ella" />
        <FormField label="Nickname" value={nickname} onChangeText={setNickname} placeholder="Ellie" />
        <FormField label="School" value={school} onChangeText={setSchool} placeholder="Lincoln Elementary" />
        <KidLinksButton label="Save Changes" onPress={save} />
      </SectionCard>
    </Screen>
  );
}
