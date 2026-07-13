import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function EditMyKidScreen() {
  const { myKidId } = useLocalSearchParams<{ myKidId?: string }>();
  const { getMyKid, updateMyKid } = useAppStore();
  const myKid = myKidId ? getMyKid(myKidId) : undefined;

  const [name, setName] = useState(myKid?.name || "");
  const [nickname, setNickname] = useState(myKid?.nickname || "");
  const [school, setSchool] = useState(myKid?.school || "");

  if (!myKid) {
    return (
      <Screen>
        <EmptyState title="My Kid not found" message="This My Kid record could not be loaded." />
      </Screen>
    );
  }

  const save = async () => {
    const updated = await updateMyKid(myKid.id, { name, nickname, school });
    if (updated) router.replace(`/my-kid/${updated.id}` as never);
  };

  return (
    <Screen scroll>
      <SectionCard title="Edit My Kid" subtitle="Update the light profile used across KidLinks.">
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
        <KidLinksButton label="Save Changes" onPress={save} />
      </SectionCard>
    </Screen>
  );
}
