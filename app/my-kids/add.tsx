import { router } from "expo-router";
import { useState } from "react";

import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function AddMyKidScreen() {
  const { addMyKid } = useAppStore();
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [school, setSchool] = useState("");

  const save = async () => {
    if (!name.trim()) return;
    const myKid = await addMyKid({ name, nickname, school });
    router.replace(`/my-kid/${myKid.id}` as never);
  };

  return (
    <Screen scroll>
      <SectionCard
        title="Add My Kid"
        subtitle="Keep this profile light; Contexts explain the relationships around them."
      >
        <FormField label="Name" value={name} onChangeText={setName} placeholder="Ella" />
        <FormField
          label="Nickname"
          value={nickname}
          onChangeText={setNickname}
          placeholder="Ellie"
        />
        <FormField
          label="School"
          value={school}
          onChangeText={setSchool}
          placeholder="Lincoln Elementary"
        />
        <KidLinksButton label="Save My Kid" onPress={save} />
      </SectionCard>
    </Screen>
  );
}
