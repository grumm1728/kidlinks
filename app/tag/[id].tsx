import { useLocalSearchParams, router } from "expo-router";

import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function TagDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getChild, getTag, data } = useAppStore();
  const tag = getTag(id);

  if (!tag) {
    return (
      <Screen>
        <EmptyState title="Tag not found" message="This tag record could not be loaded." />
      </Screen>
    );
  }

  const matchingFriends = data.friends.filter((friend) => friend.tagIds.includes(tag.id));

  return (
    <Screen scroll>
      <SectionCard title={tag.name} subtitle={[tag.category, tag.childId ? getChild(tag.childId)?.name : undefined, tag.schoolYear].filter(Boolean).join(" - ")}>
        <EntityRow title="Edit Tag" subtitle="Rename or recategorize this tag" meta="Open" onPress={() => router.push({ pathname: "/tags/edit" as never, params: { tagId: tag.id } })} />
        {matchingFriends.length === 0 ? (
          <EmptyState title="No linked friends" message="No current friend records use this tag." />
        ) : (
          matchingFriends.map((friend) => (
            <EntityRow key={friend.id} title={friend.name} subtitle={friend.notes} onPress={() => router.push(`/friend/${friend.id}`)} />
          ))
        )}
      </SectionCard>
    </Screen>
  );
}
