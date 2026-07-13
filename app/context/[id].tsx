import { router, useLocalSearchParams } from "expo-router";

import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";

export default function ContextDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, getContext, getMyKid, getOtherKid } = useAppStore();
  const context = getContext(id);

  if (!context) {
    return (
      <Screen>
        <EmptyState title="Context not found" message="This Context could not be loaded." />
      </Screen>
    );
  }

  const matchingRelationships = data.kidRelationships.filter((relationship) =>
    relationship.contextIds.includes(context.id)
  );

  return (
    <Screen scroll>
      <SectionCard
        title={context.name}
        subtitle={[
          context.scopedMyKidId ? getMyKid(context.scopedMyKidId)?.name : undefined,
          context.periodLabel
        ]
          .filter(Boolean)
          .join(" - ")}
      >
        <EntityRow
          title="Edit Context"
          subtitle="Rename this reusable Context"
          meta="Open"
          onPress={() =>
            router.push({
              pathname: "/contexts/edit" as never,
              params: { contextId: context.id }
            })
          }
        />
        {matchingRelationships.length === 0 ? (
          <EmptyState
            title="No linked relationships"
            message="No Kid Relationships currently use this Context."
          />
        ) : (
          matchingRelationships.map((relationship) => {
            const otherKid = getOtherKid(relationship.otherKidId);
            const myKid = getMyKid(relationship.myKidId);
            if (!otherKid) return null;
            return (
              <EntityRow
                key={relationship.id}
                title={otherKid.name}
                subtitle={myKid ? `In ${myKid.name}'s network` : undefined}
                onPress={() =>
                  router.push({
                    pathname: "/other-kid/[id]" as never,
                    params: { id: otherKid.id, myKidId: relationship.myKidId }
                  })
                }
              />
            );
          })
        )}
      </SectionCard>
    </Screen>
  );
}
