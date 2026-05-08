import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";

import { CompactListHeader, FriendCompactRow } from "@/components/CompactRows";
import { EmptyState } from "@/components/EmptyState";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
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
        <KidLinksButton label="Edit Child" kind="secondary" onPress={() => router.push({ pathname: "/kids/edit" as never, params: { childId: child.id } })} />
      </SectionCard>

      <SectionCard
        title="Friends"
        subtitle="Each friend can belong to one or more of your kids' networks."
        accentColor={familyPalette.accent}
        backgroundColor={familyPalette.soft}
        gradient={familyPalette.gradient}
        action={
          <Pressable
            accessibilityLabel="Add friend"
            onPress={() => router.push({ pathname: "/friends/add", params: { childId: child.id } })}
            style={styles.addButton}
          >
            <Ionicons name="add" size={22} color="white" />
          </Pressable>
        }
      >
        {friends.length === 0 ? (
          <EmptyState
            title="No friends yet"
            message="Add a friend record first. You can leave parent details unknown and fill them in later."
          />
        ) : (
          <>
            <CompactListHeader label="Friend" metric="Grownups" />
            {friends.map((friend) => {
              const parentCount = getParentsForFriend(friend.id).length;
              const tags = getTagsForFriend(friend, child.id);
              return (
                <FriendCompactRow
                  key={friend.id}
                  friend={friend}
                  tags={tags}
                  grownupCount={parentCount}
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
