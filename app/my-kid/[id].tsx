import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";

import { CompactListHeader, OtherKidCompactRow } from "@/components/CompactRows";
import { EmptyState } from "@/components/EmptyState";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
import { getFamilyPalette } from "@/theme/familyColors";

export default function MyKidDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    data,
    getContextsForRelationship,
    getGrownupLinksForOtherKid,
    getMyKid,
    getOtherKid
  } = useAppStore();
  const myKid = getMyKid(id);

  if (!myKid) {
    return (
      <Screen>
        <EmptyState title="My Kid not found" message="This My Kid record could not be loaded." />
      </Screen>
    );
  }

  const relationships = data.kidRelationships.filter(
    (relationship) => relationship.myKidId === myKid.id
  );
  const myKidIndex = data.myKids.findIndex((record) => record.id === myKid.id);
  const familyPalette = getFamilyPalette(myKid.id, myKidIndex);

  return (
    <Screen scroll>
      <SectionCard
        title={myKid.name}
        subtitle={myKid.school || "No school added yet"}
        accentColor={familyPalette.accent}
        backgroundColor={familyPalette.soft}
        gradient={familyPalette.gradient}
      >
        <Text>{relationships.length} Other Kids in this network</Text>
        <KidLinksButton
          label="Edit My Kid"
          kind="secondary"
          onPress={() =>
            router.push({ pathname: "/my-kids/edit" as never, params: { myKidId: myKid.id } })
          }
        />
      </SectionCard>

      <SectionCard
        title="Other Kids"
        subtitle="Each relationship is explained by one or more reusable Contexts."
        accentColor={familyPalette.accent}
        backgroundColor={familyPalette.soft}
        gradient={familyPalette.gradient}
        action={
          <Pressable
            accessibilityLabel="Add Other Kid"
            onPress={() =>
              router.push({ pathname: "/other-kids/add" as never, params: { myKidId: myKid.id } })
            }
            style={styles.addButton}
          >
            <Ionicons name="add" size={22} color="white" />
          </Pressable>
        }
      >
        {relationships.length === 0 ? (
          <EmptyState
            title="No Other Kids yet"
            message="Add an Other Kid and the Contexts that explain how they know your kid."
          />
        ) : (
          <>
            <CompactListHeader label="Other Kid" metric="Grownups" />
            {relationships.map((relationship) => {
              const otherKid = getOtherKid(relationship.otherKidId);
              if (!otherKid) return null;
              return (
                <OtherKidCompactRow
                  key={relationship.id}
                  otherKid={otherKid}
                  myKidId={myKid.id}
                  contexts={getContextsForRelationship(relationship)}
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

const styles = StyleSheet.create({
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sky
  }
});
