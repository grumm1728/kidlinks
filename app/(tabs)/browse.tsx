import { router } from "expo-router";
import { useMemo, useState } from "react";
import { View } from "react-native";

import { Chip } from "@/components/Chip";
import {
  CompactListHeader,
  MetricCompactRow,
  MyKidCompactRow,
  OtherKidCompactRow
} from "@/components/CompactRows";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { SearchInput } from "@/components/SearchInput";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { getFamilyPalette } from "@/theme/familyColors";

export default function BrowseScreen() {
  const {
    data,
    getContextsForRelationship,
    getExternalContactReference,
    getGrownup,
    getGrownupLinksForOtherKid,
    getMyKid,
    getRelationshipsForOtherKid
  } = useAppStore();
  const [query, setQuery] = useState("");
  const [attentionMyKidId, setAttentionMyKidId] = useState("");
  const [attentionContextId, setAttentionContextId] = useState("");
  const normalized = query.trim().toLowerCase();

  const browseMatches = useMemo(() => {
    const myKidMatches = data.myKids.filter((myKid) => {
      if (!normalized) return true;
      return `${myKid.name} ${myKid.nickname || ""} ${myKid.school || ""}`
        .toLowerCase()
        .includes(normalized);
    });

    const otherKidMatches = data.otherKids.filter((otherKid) => {
      if (!normalized) return true;
      const relationships = data.kidRelationships.filter(
        (relationship) => relationship.otherKidId === otherKid.id
      );
      const myKidNames = relationships
        .map((relationship) =>
          data.myKids.find((myKid) => myKid.id === relationship.myKidId)?.name || ""
        )
        .join(" ");
      const contextNames = relationships
        .flatMap((relationship) => relationship.contextIds)
        .map((contextId) => data.contexts.find((context) => context.id === contextId)?.name || "")
        .join(" ");
      return `${otherKid.name} ${otherKid.notes || ""} ${myKidNames} ${contextNames}`
        .toLowerCase()
        .includes(normalized);
    });

    const contextMatches = data.contexts.filter((context) => {
      if (!normalized) return true;
      const scopedMyKidName = context.scopedMyKidId
        ? data.myKids.find((myKid) => myKid.id === context.scopedMyKidId)?.name || ""
        : "";
      return `${context.name} ${scopedMyKidName} ${context.periodLabel || ""}`
        .toLowerCase()
        .includes(normalized);
    });

    return { myKidMatches, otherKidMatches, contextMatches };
  }, [data, normalized]);

  const otherKidsNeedingAttention = browseMatches.otherKidMatches.filter((otherKid) => {
    const relationships = getRelationshipsForOtherKid(otherKid.id);
    const grownupLinks = getGrownupLinksForOtherKid(otherKid.id);
    const hasAvailableContact = grownupLinks.some((link) => {
      const grownup = getGrownup(link.grownupId);
      const reference = getExternalContactReference(grownup?.externalContactReferenceId);
      return link.status === "linked" && reference?.health === "available";
    });
    const myKidMatches =
      !attentionMyKidId ||
      relationships.some((relationship) => relationship.myKidId === attentionMyKidId);
    const contextMatches =
      !attentionContextId ||
      relationships.some((relationship) =>
        relationship.contextIds.includes(attentionContextId)
      );
    return !hasAvailableContact && myKidMatches && contextMatches;
  });
  const hasAnyMatches =
    browseMatches.myKidMatches.length > 0 ||
    browseMatches.otherKidMatches.length > 0 ||
    browseMatches.contextMatches.length > 0;

  return (
    <Screen scroll>
      <SearchInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search My Kids, Other Kids, Contexts, notes"
      />

      {!hasAnyMatches ? (
        <EmptyState
          title="No browse matches"
          message="Try a person, Context, school, or note from the current network."
        />
      ) : null}

      <SectionCard title="Browse My Kids">
        <CompactListHeader label="My Kid" metric="Other Kids" />
        {browseMatches.myKidMatches.map((myKid, index) => {
          const otherKidCount = data.kidRelationships.filter(
            (relationship) => relationship.myKidId === myKid.id
          ).length;
          const familyPalette = getFamilyPalette(myKid.id, index);
          return (
            <MyKidCompactRow
              key={myKid.id}
              title={myKid.name}
              subtitle={myKid.school || "No school"}
              otherKidCount={otherKidCount}
              accentColor={familyPalette.accent}
              backgroundColor={familyPalette.soft}
              onPress={() => router.push(`/my-kid/${myKid.id}` as never)}
            />
          );
        })}
      </SectionCard>

      <SectionCard title="Browse Other Kids">
        <CompactListHeader label="Other Kid" metric="Grownups" />
        {browseMatches.otherKidMatches.map((otherKid) => {
          const relationships = getRelationshipsForOtherKid(otherKid.id);
          const primaryRelationship = relationships[0];
          const primaryMyKidIndex = data.myKids.findIndex(
            (myKid) => myKid.id === primaryRelationship?.myKidId
          );
          const familyPalette = getFamilyPalette(
            primaryRelationship?.myKidId || otherKid.id,
            primaryMyKidIndex
          );
          const contexts = Array.from(
            new Map(
              relationships
                .flatMap((relationship) => getContextsForRelationship(relationship))
                .map((context) => [context.id, context])
            ).values()
          );
          return (
            <OtherKidCompactRow
              key={otherKid.id}
              otherKid={otherKid}
              myKidId={primaryRelationship?.myKidId}
              subtitle={relationships
                .map((relationship) => getMyKid(relationship.myKidId)?.name)
                .filter(Boolean)
                .join(", ")}
              contexts={contexts}
              grownupCount={getGrownupLinksForOtherKid(otherKid.id).length}
              accentColor={familyPalette.accent}
              backgroundColor={familyPalette.tint}
            />
          );
        })}
      </SectionCard>

      <SectionCard title="Browse Contexts">
        <CompactListHeader label="Context" metric="Links" />
        {browseMatches.contextMatches.map((context, index) => (
          <MetricCompactRow
            key={context.id}
            title={context.name}
            subtitle={getContextSubtitle(
              context,
              context.scopedMyKidId ? getMyKid(context.scopedMyKidId)?.name : undefined
            )}
            metric={
              data.kidRelationships.filter((relationship) =>
                relationship.contextIds.includes(context.id)
              ).length
            }
            icon="layers"
            accentColor={getFamilyPalette(context.id, index).accent}
            backgroundColor={getFamilyPalette(context.id, index).soft}
            onPress={() => router.push(`/context/${context.id}` as never)}
          />
        ))}
      </SectionCard>

      <SectionCard
        title="Needs Attention"
        subtitle="Find Other Kids whose Grownup does not have an available phone contact."
      >
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Chip
            label="All My Kids"
            selected={!attentionMyKidId}
            onPress={() => setAttentionMyKidId("")}
          />
          {data.myKids.map((myKid) => (
            <Chip
              key={myKid.id}
              label={myKid.name}
              selected={attentionMyKidId === myKid.id}
              onPress={() => setAttentionMyKidId(myKid.id)}
            />
          ))}
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Chip
            label="All Contexts"
            selected={!attentionContextId}
            onPress={() => setAttentionContextId("")}
          />
          {data.contexts.map((context) => (
            <Chip
              key={context.id}
              label={context.name}
              selected={attentionContextId === context.id}
              onPress={() => setAttentionContextId(context.id)}
            />
          ))}
        </View>
        {otherKidsNeedingAttention.length === 0 ? (
          <EmptyState
            title="No attention items"
            message="Every matching Other Kid has an available Grownup contact."
          />
        ) : (
          <>
            <CompactListHeader label="Other Kid" metric="Grownups" />
            {otherKidsNeedingAttention.map((otherKid) => {
              const relationships = getRelationshipsForOtherKid(otherKid.id);
              const relationship =
                relationships.find((item) => item.myKidId === attentionMyKidId) ||
                relationships[0];
              const primaryMyKidIndex = data.myKids.findIndex(
                (myKid) => myKid.id === relationship?.myKidId
              );
              const familyPalette = getFamilyPalette(
                relationship?.myKidId || otherKid.id,
                primaryMyKidIndex
              );
              return (
                <OtherKidCompactRow
                  key={otherKid.id}
                  otherKid={otherKid}
                  myKidId={relationship?.myKidId}
                  subtitle={relationship ? getMyKid(relationship.myKidId)?.name : undefined}
                  contexts={relationship ? getContextsForRelationship(relationship) : []}
                  grownupCount={getGrownupLinksForOtherKid(otherKid.id).length}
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

const getContextSubtitle = (
  context: { scopedMyKidId?: string; periodLabel?: string },
  myKidName?: string
) => [myKidName, context.periodLabel].filter(Boolean).join(" - ");
