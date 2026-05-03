import { router } from "expo-router";
import { useMemo, useState } from "react";
import { View } from "react-native";

import { Chip } from "@/components/Chip";
import { ChildCompactRow, CompactListHeader, FriendCompactRow, MetricCompactRow } from "@/components/CompactRows";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { SearchInput } from "@/components/SearchInput";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { getFamilyPalette } from "@/theme/familyColors";

export default function BrowseScreen() {
  const { data, getChild, getParentsForFriend, getTagsForFriend } = useAppStore();
  const [query, setQuery] = useState("");
  const [attentionChildId, setAttentionChildId] = useState("");
  const [attentionTagId, setAttentionTagId] = useState("");

  const normalized = query.trim().toLowerCase();

  const browseMatches = useMemo(() => {
    const childMatches = data.children.filter((child) => {
      if (!normalized) return true;
      return `${child.name} ${child.nickname || ""} ${child.school || ""}`.toLowerCase().includes(normalized);
    });

    const friendMatches = data.friends.filter((friend) => {
      if (!normalized) return true;
      const childNames = friend.childIds.map((childId) => getChild(childId)?.name || "").join(" ");
      const tagNames = getTagsForFriend(friend)
        .map((tag) => `${tag.name} ${tag.category}`)
        .join(" ");
      return `${friend.name} ${friend.notes || ""} ${childNames} ${tagNames}`.toLowerCase().includes(normalized);
    });

    const tagMatches = data.tags.filter((tag) => {
      if (!normalized) return true;
      const scopedChildName = tag.childId ? getChild(tag.childId)?.name || "" : "";
      return `${tag.name} ${tag.category} ${scopedChildName} ${tag.schoolYear || ""}`.toLowerCase().includes(normalized);
    });

    return { childMatches, friendMatches, tagMatches };
  }, [data.children, data.friends, data.tags, getChild, getTagsForFriend, normalized]);

  const friendsNeedingAttention = browseMatches.friendMatches.filter((friend) => {
    const parents = getParentsForFriend(friend.id);
    const missingOrPlaceholderOnly = parents.length === 0 || parents.every((parent) => parent.status !== "linked");
    const childMatches = !attentionChildId || friend.childIds.includes(attentionChildId);
    const tagMatches = !attentionTagId || friend.tagIds.includes(attentionTagId);
    return missingOrPlaceholderOnly && childMatches && tagMatches;
  });
  const hasAnyMatches =
    browseMatches.childMatches.length > 0 ||
    browseMatches.friendMatches.length > 0 ||
    browseMatches.tagMatches.length > 0;

  return (
    <Screen scroll>
      <SearchInput value={query} onChangeText={setQuery} placeholder="Search kids, friends, tags, notes" />

      {!hasAnyMatches ? (
        <EmptyState title="No browse matches" message="Try a kid, friend, tag, school, or note from your current network." />
      ) : null}

      <SectionCard title="Browse By Child">
        <CompactListHeader label="Child" metric="Friends" />
        {browseMatches.childMatches.map((child, index) => {
          const friendCount = data.friends.filter((friend) => friend.childIds.includes(child.id)).length;
          const familyPalette = getFamilyPalette(child.id, index);
          return (
            <ChildCompactRow
              key={child.id}
              title={child.name}
              subtitle={child.school || "No school"}
              friendCount={friendCount}
              accentColor={familyPalette.accent}
              backgroundColor={familyPalette.soft}
              onPress={() => router.push(`/child/${child.id}`)}
            />
          );
        })}
      </SectionCard>

      <SectionCard title="Browse By Friend">
        <CompactListHeader label="Friend" metric="Grownups" />
        {browseMatches.friendMatches.map((friend) => {
          const primaryChildIndex = data.children.findIndex((child) => child.id === friend.childIds[0]);
          const familyPalette = getFamilyPalette(friend.childIds[0] || friend.id, primaryChildIndex);
          const grownupCount = getParentsForFriend(friend.id).length;
          return (
            <FriendCompactRow
              key={friend.id}
              friend={friend}
              subtitle={friend.childIds.map((childId) => getChild(childId)?.name).filter(Boolean).join(", ")}
              tags={getTagsForFriend(friend)}
              grownupCount={grownupCount}
              accentColor={familyPalette.accent}
              backgroundColor={familyPalette.tint}
            />
          );
        })}
      </SectionCard>

      <SectionCard title="Browse By Tag">
        <CompactListHeader label="Tag" metric="Friends" />
        {browseMatches.tagMatches.map((tag, index) => (
          <MetricCompactRow
            key={tag.id}
            title={tag.name}
            subtitle={getTagSubtitle(tag, tag.childId ? getChild(tag.childId)?.name : undefined)}
            metric={data.friends.filter((friend) => friend.tagIds.includes(tag.id)).length}
            icon="pricetag"
            accentColor={getFamilyPalette(tag.id, index).accent}
            backgroundColor={getFamilyPalette(tag.id, index).soft}
            onPress={() => router.push(`/tag/${tag.id}`)}
          />
        ))}
      </SectionCard>

      <SectionCard title="Needs Attention" subtitle="Use this as the weekly cleanup loop for missing or placeholder-only grownups.">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Chip label="All kids" selected={!attentionChildId} onPress={() => setAttentionChildId("")} />
          {data.children.map((child) => (
            <Chip key={child.id} label={child.name} selected={attentionChildId === child.id} onPress={() => setAttentionChildId(child.id)} />
          ))}
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Chip label="All tags" selected={!attentionTagId} onPress={() => setAttentionTagId("")} />
          {data.tags.map((tag) => (
            <Chip key={tag.id} label={tag.name} selected={attentionTagId === tag.id} onPress={() => setAttentionTagId(tag.id)} />
          ))}
        </View>
        {friendsNeedingAttention.length === 0 ? (
          <EmptyState title="No attention items" message="No matching friend records need grownup cleanup right now." />
        ) : (
          <>
            <CompactListHeader label="Friend" metric="Grownups" />
            {friendsNeedingAttention.map((friend) => {
              const primaryChildIndex = data.children.findIndex((child) => child.id === friend.childIds[0]);
              const familyPalette = getFamilyPalette(friend.childIds[0] || friend.id, primaryChildIndex);
              const grownupCount = getParentsForFriend(friend.id).length;
              return (
                <FriendCompactRow
                  key={friend.id}
                  friend={friend}
                  subtitle={friend.childIds.map((childId) => getChild(childId)?.name).filter(Boolean).join(", ")}
                  tags={getTagsForFriend(friend)}
                  grownupCount={grownupCount}
                  accentColor={familyPalette.accent}
                  backgroundColor={familyPalette.tint}
                />
              );
            })}
          </>
        )}
      </SectionCard>
    </Screen>
  );
}

const getTagSubtitle = (tag: { category: string; childId?: string; schoolYear?: string }, childName?: string) =>
  [tag.category, childName, tag.schoolYear].filter(Boolean).join(" - ");
