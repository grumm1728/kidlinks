import { useLocalSearchParams, router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { getFamilyPalette } from "@/theme/familyColors";

export default function ChildDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getChild, data, getParentsForFriend, getTagsForFriend } = useAppStore();
  const child = getChild(id);

  if (!child) {
    return (
      <Screen>
        <EmptyState title="Child not found" message="This child record could not be loaded." />
      </Screen>
    );
  }

  const friends = data.friends.filter((friend) => friend.childIds.includes(child.id));
  const childIndex = data.children.findIndex((record) => record.id === child.id);
  const familyPalette = getFamilyPalette(child.id, childIndex);

  return (
    <Screen scroll>
      <SectionCard
        title={child.name}
        subtitle={child.school || "No school added yet"}
        accentColor={familyPalette.accent}
        backgroundColor={familyPalette.soft}
        gradient={familyPalette.gradient}
      >
        <Text>{friends.length} friends in this network</Text>
        <KidLinksButton label="Add Friend" onPress={() => router.push({ pathname: "/friends/add", params: { childId: child.id } })} />
      </SectionCard>

      <SectionCard
        title="Friends"
        subtitle="Each friend can belong to one or more of your kids' networks."
        accentColor={familyPalette.accent}
        backgroundColor={familyPalette.soft}
        gradient={familyPalette.gradient}
      >
        {friends.length === 0 ? (
          <EmptyState
            title="No friends yet"
            message="Add a friend record first. You can leave parent details unknown and fill them in later."
          />
        ) : (
          friends.map((friend) => {
            const parentCount = getParentsForFriend(friend.id).length;
            const tags = getTagsForFriend(friend);
            return (
              <EntityRow
                key={friend.id}
                title={friend.name}
                subtitle={friend.notes}
                meta={parentCount === 0 ? "0 grownups listed" : `${parentCount} grownups`}
                metaTone={parentCount === 0 ? "danger" : "default"}
                accentColor={familyPalette.accent}
                backgroundColor={familyPalette.tint}
                detail={
                  tags.length > 0 ? (
                    <View style={styles.tags}>
                      {tags.map((tag) => (
                        <Chip key={tag.id} label={tag.name} />
                      ))}
                    </View>
                  ) : null
                }
                onPress={() => router.push(`/friend/${friend.id}`)}
              />
            );
          })
        )}
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    paddingTop: 4
  }
});
