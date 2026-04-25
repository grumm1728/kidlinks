import { router } from "expo-router";

import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { getFamilyPalette } from "@/theme/familyColors";

export default function BrowseScreen() {
  const { data, getChild, getParentsForFriend } = useAppStore();

  const friendsMissingParents = data.friends.filter((friend) => getParentsForFriend(friend.id).length === 0);

  return (
    <Screen scroll>
      <SectionCard title="Browse By Child">
        {data.children.map((child, index) => {
          const friendCount = data.friends.filter((friend) => friend.childIds.includes(child.id)).length;
          const familyPalette = getFamilyPalette(child.id, index);
          return (
            <EntityRow
              key={child.id}
              title={child.name}
              subtitle={child.school || "No school"}
              meta={`${friendCount} friends`}
              accentColor={familyPalette.accent}
              backgroundColor={familyPalette.soft}
              onPress={() => router.push(`/child/${child.id}`)}
            />
          );
        })}
      </SectionCard>

      <SectionCard title="Browse By Friend">
        {data.friends.map((friend) => {
          const primaryChildIndex = data.children.findIndex((child) => child.id === friend.childIds[0]);
          const familyPalette = getFamilyPalette(friend.childIds[0] || friend.id, primaryChildIndex);
          const grownupCount = getParentsForFriend(friend.id).length;
          return (
            <EntityRow
              key={friend.id}
              title={friend.name}
              subtitle={friend.childIds.map((childId) => getChild(childId)?.name).filter(Boolean).join(", ")}
              meta={grownupCount === 0 ? "0 grownups listed" : `${grownupCount} grownups`}
              metaTone={grownupCount === 0 ? "danger" : "default"}
              accentColor={familyPalette.accent}
              backgroundColor={familyPalette.tint}
              onPress={() => router.push(`/friend/${friend.id}`)}
            />
          );
        })}
      </SectionCard>

      <SectionCard title="Browse By Tag">
        {data.tags.map((tag) => (
          <EntityRow
            key={tag.id}
            title={tag.name}
            subtitle={tag.category}
            meta={`${data.friends.filter((friend) => friend.tagIds.includes(tag.id)).length} friends`}
            onPress={() => router.push(`/tag/${tag.id}`)}
          />
        ))}
      </SectionCard>

      <SectionCard title="Missing Parent Info" subtitle="Placeholder or empty spots stay visible so you can fill them in later.">
        {friendsMissingParents.length === 0 ? (
          <EmptyState title="Everything has at least one parent link" message="Nice. There are no friend records missing a parent/guardian entry right now." />
        ) : (
          friendsMissingParents.map((friend) => (
            <EntityRow
              key={friend.id}
              title={friend.name}
              subtitle={friend.notes}
              meta="0 grownups listed"
              metaTone="danger"
              onPress={() => router.push(`/friend/${friend.id}`)}
            />
          ))
        )}
      </SectionCard>
    </Screen>
  );
}
