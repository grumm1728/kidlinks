import { router } from "expo-router";
import { useState } from "react";

import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function AddChildScreen() {
  const { addChild } = useAppStore();
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [school, setSchool] = useState("");

  const save = async () => {
    if (!name.trim()) return;
    const child = await addChild({ name, nickname, school });
    router.replace(`/child/${child.id}`);
  };

  return (
    <Screen scroll>
      <SectionCard title="Add Child" subtitle="Kids do not need their own contacts. This app treats them as first-class records.">
        <FormField label="Name" value={name} onChangeText={setName} placeholder="Ella" />
        <FormField label="Nickname" value={nickname} onChangeText={setNickname} placeholder="Ellie" />
        <FormField label="School" value={school} onChangeText={setSchool} placeholder="Lincoln Elementary" />
        <KidLinksButton label="Save Child" onPress={save} />
      </SectionCard>
    </Screen>
  );
}
