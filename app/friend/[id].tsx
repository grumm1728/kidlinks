import { useLocalSearchParams, router } from "expo-router";
import { Text } from "react-native";

import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function FriendDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getFriend, getChild, getParentsForFriend, getTagsForFriend } = useAppStore();
  const friend = getFriend(id);

  if (!friend) {
    return (
      <Screen>
        <EmptyState title="Friend not found" message="This friend record could not be loaded." />
      </Screen>
    );
  }

  const linkedChildren = friend.childIds.map((childId) => getChild(childId)).filter(Boolean);
  const parentLinks = getParentsForFriend(friend.id);
  const tags = getTagsForFriend(friend);

  return (
    <Screen scroll>
      <SectionCard title={friend.name} subtitle={friend.notes || "No relationship notes yet."}>
        <KidLinksButton label="Add Parent Link" onPress={() => router.push({ pathname: "/parents/add", params: { friendId: friend.id } })} />
      </SectionCard>

      <SectionCard title="Kids" subtitle="This friend can appear in multiple child networks.">
        {linkedChildren.map((child) =>
          child ? <EntityRow key={child.id} title={child.name} subtitle={child.school} onPress={() => router.push(`/child/${child.id}`)} /> : null
        )}
      </SectionCard>

      <SectionCard title="Tags">
        {tags.length === 0 ? (
          <EmptyState title="No tags yet" message="Tags make later browsing and graph clustering much more useful." />
        ) : (
          <>
            {tags.map((tag) => (
              <Chip key={tag.id} label={`${tag.name} • ${tag.category}`} onPress={() => router.push(`/tag/${tag.id}`)} />
            ))}
          </>
        )}
      </SectionCard>

      <SectionCard title="Parents And Guardians">
        {parentLinks.length === 0 ? (
          <EmptyState title="No parent links yet" message="You can add a real contact later or start with a placeholder right now." />
        ) : (
          parentLinks.map((parent) => (
            <EntityRow
              key={parent.id}
              title={parent.displayName || parent.role}
              subtitle={`${parent.role} • ${parent.status}${parent.notes ? ` • ${parent.notes}` : ""}`}
              onPress={() => router.push(`/parent/${parent.id}`)}
            />
          ))
        )}
      </SectionCard>
    </Screen>
  );
}
