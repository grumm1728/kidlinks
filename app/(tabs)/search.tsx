import { useMemo, useState } from "react";

import { EntityRow } from "@/components/EntityRow";
import { Screen } from "@/components/Screen";
import { SearchInput } from "@/components/SearchInput";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { router } from "expo-router";

export default function SearchScreen() {
  const { data, getParentsForFriend } = useAppStore();
  const [query, setQuery] = useState("");

  const normalized = query.trim().toLowerCase();

  const matchingFriends = useMemo(() => {
    if (!normalized) return data.friends;
    return data.friends.filter((friend) => {
      return (
        friend.name.toLowerCase().includes(normalized) ||
        (friend.notes || "").toLowerCase().includes(normalized) ||
        friend.tagIds.some((tagId) => data.tags.find((tag) => tag.id === tagId)?.name.toLowerCase().includes(normalized))
      );
    });
  }, [data, normalized]);

  const matchingParents = useMemo(() => {
    if (!normalized) return data.parentLinks;
    return data.parentLinks.filter((parent) => {
      return (
        (parent.displayName || "").toLowerCase().includes(normalized) ||
        (parent.notes || "").toLowerCase().includes(normalized) ||
        (parent.phone || "").toLowerCase().includes(normalized) ||
        (parent.email || "").toLowerCase().includes(normalized)
      );
    });
  }, [data.parentLinks, normalized]);

  const matchingTags = useMemo(() => {
    if (!normalized) return data.tags;
    return data.tags.filter((tag) => `${tag.name} ${tag.category}`.toLowerCase().includes(normalized));
  }, [data.tags, normalized]);

  return (
    <Screen scroll>
      <SearchInput value={query} onChangeText={setQuery} placeholder="Friend, parent, school, class, activity" />

      <SectionCard title="Friends">
        {matchingFriends.map((friend) => (
          <EntityRow
            key={friend.id}
            title={friend.name}
            subtitle={`${getParentsForFriend(friend.id).length} parent links`}
            onPress={() => router.push(`/friend/${friend.id}`)}
          />
        ))}
      </SectionCard>

      <SectionCard title="Parents">
        {matchingParents.map((parent) => (
          <EntityRow
            key={parent.id}
            title={parent.displayName || parent.role}
            subtitle={`${parent.role} • ${parent.status}`}
            onPress={() => router.push(`/parent/${parent.id}`)}
          />
        ))}
      </SectionCard>

      <SectionCard title="Tags And Context">
        {matchingTags.map((tag) => (
          <EntityRow key={tag.id} title={tag.name} subtitle={tag.category} onPress={() => router.push(`/tag/${tag.id}`)} />
        ))}
      </SectionCard>
    </Screen>
  );
}
