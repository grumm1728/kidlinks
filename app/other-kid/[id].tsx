import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { ContextMarkers } from "@/components/ContextMarkers";
import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { KID_RELATIONSHIP_LEVELS } from "@/constants/options";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import type { KidRelationshipLevel } from "@/types/models";

export default function OtherKidDetailScreen() {
  const { id, myKidId } = useLocalSearchParams<{ id: string; myKidId?: string }>();
  const {
    getContextsForRelationship,
    getExternalContactReference,
    getGrownup,
    getGrownupLinksForOtherKid,
    getMyKid,
    getOtherKid,
    getRelationshipsForOtherKid,
    updateKidRelationshipLevel
  } = useAppStore();
  const otherKid = getOtherKid(id);

  if (!otherKid) {
    return (
      <Screen>
        <EmptyState
          title="Other Kid not found"
          message="This Other Kid record could not be loaded."
        />
      </Screen>
    );
  }

  const relationships = getRelationshipsForOtherKid(otherKid.id);
  const relationship =
    relationships.find((item) => item.myKidId === myKidId) || relationships[0];
  const selectedMyKid = relationship ? getMyKid(relationship.myKidId) : undefined;
  const contexts = relationship ? getContextsForRelationship(relationship) : [];
  const grownupLinks = getGrownupLinksForOtherKid(otherKid.id);

  return (
    <Screen scroll>
      <SectionCard
        title={otherKid.name}
        subtitle={selectedMyKid ? `In ${selectedMyKid.name}'s network` : "Other Kid"}
      >
        <View style={styles.recallBlock}>
          <Text style={styles.recallLabel}>Notes</Text>
          <Text style={styles.recallText}>
            {otherKid.notes || "No notes yet. Add only the memory you will want later."}
          </Text>
        </View>
      </SectionCard>

      <SectionCard
        title={selectedMyKid ? `Connection To ${selectedMyKid.name}` : "Kid Relationships"}
        subtitle="Contexts explain the connection; level is an optional structured note."
      >
        {relationship ? (
          <>
            {contexts.length > 0 ? (
              <ContextMarkers contexts={contexts} mode="chips" />
            ) : (
              <Text style={styles.secondaryText}>No shared Contexts recorded yet.</Text>
            )}
            <View style={styles.levelRow}>
              {KID_RELATIONSHIP_LEVELS.map((level) => (
                <Chip
                  key={level}
                  label={formatLevel(level)}
                  selected={relationship.level === level}
                  onPress={() => updateKidRelationshipLevel(relationship.id, level)}
                />
              ))}
            </View>
          </>
        ) : (
          <EmptyState
            title="No Kid Relationship"
            message="Connect this Other Kid to one of your My Kids."
          />
        )}
      </SectionCard>

      <SectionCard
        title="Grownups"
        subtitle="Open, create, or link that kid's grownup in the phone's Contacts app."
        action={
          <Pressable
            accessibilityLabel="Add Grownup"
            onPress={() =>
              router.push({
                pathname: "/grownups/add" as never,
                params: { otherKidId: otherKid.id, ...(myKidId ? { myKidId } : {}) }
              })
            }
            style={styles.addButton}
          >
            <Ionicons name="add" size={22} color="white" />
          </Pressable>
        }
      >
        {grownupLinks.length === 0 ? (
          <EmptyState
            title="No Grownups yet"
            message="Add a placeholder now, or link a phone contact when you know who to reach."
          />
        ) : (
          grownupLinks.map((grownupLink) => {
            const grownup = getGrownup(grownupLink.grownupId);
            const reference = getExternalContactReference(
              grownup?.externalContactReferenceId
            );
            const referenceLabel = reference
              ? formatReferenceHealth(reference.health)
              : "No contact linked";
            return (
              <EntityRow
                key={grownupLink.id}
                title={grownup?.name || `${otherKid.name}'s grownup`}
                subtitle={`${formatLevel(grownupLink.status)} - ${referenceLabel}${
                  grownupLink.notes ? ` - ${grownupLink.notes}` : ""
                }`}
                meta={reference?.health === "available" ? "Open" : "Contact"}
                metaTone={
                  grownupLink.status === "placeholder" || reference?.health === "missing"
                    ? "danger"
                    : "default"
                }
                onPress={() =>
                  router.push({
                    pathname: "/grownup-link/[id]" as never,
                    params: {
                      id: grownupLink.id,
                      ...(myKidId ? { myKidId } : {})
                    }
                  })
                }
              />
            );
          })
        )}
      </SectionCard>

      <SectionCard title="Maintenance">
        <KidLinksButton
          label="Edit Other Kid"
          kind="secondary"
          onPress={() =>
            router.push({
              pathname: "/other-kids/edit" as never,
              params: { otherKidId: otherKid.id, ...(myKidId ? { myKidId } : {}) }
            })
          }
        />
      </SectionCard>
    </Screen>
  );
}

const formatLevel = (value: KidRelationshipLevel | "placeholder" | "linked") =>
  value.charAt(0).toUpperCase() + value.slice(1);

const formatReferenceHealth = (health: "unknown" | "available" | "missing" | "stale") => {
  if (health === "available") return "Contact available";
  if (health === "missing") return "Contact missing";
  if (health === "stale") return "Contact needs refresh";
  return "Contact not checked";
};

const styles = StyleSheet.create({
  recallBlock: {
    gap: spacing.sm
  },
  recallLabel: {
    color: colors.slate,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  recallText: {
    color: colors.ink,
    lineHeight: 21
  },
  secondaryText: {
    color: colors.slate,
    lineHeight: 20
  },
  levelRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sky
  }
});
