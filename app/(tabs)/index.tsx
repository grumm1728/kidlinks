import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { KidLinksButton } from "@/components/KidLinksButton";
import { LoadingView } from "@/components/LoadingView";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
import { getFamilyPalette } from "@/theme/familyColors";

export default function KidsHomeScreen() {
  const { isReady, getNetworkSummary, refreshContacts, resetData } = useAppStore();

  if (!isReady) {
    return <LoadingView />;
  }

  const summaries = getNetworkSummary();

  return (
    <Screen scroll>
      <SectionCard
        title="KidLinks"
        subtitle="A personal overlay for keeping track of your kids' friends, families, and shared context."
      >
        <View style={styles.actions}>
          <KidLinksButton label="Add Child" onPress={() => router.push("/kids/add")} />
          <KidLinksButton label="Refresh Contacts" kind="secondary" onPress={refreshContacts} />
        </View>
        <KidLinksButton label="Reset Seed Data" kind="secondary" onPress={resetData} />
      </SectionCard>

      <SectionCard title="Your Kids" subtitle="Open a child to see their network, tags, and linked parent records.">
        {summaries.length === 0 ? (
          <EmptyState
            title="No kids yet"
            message="Start by adding a child. From there you can attach friends, parents, and context tags."
          />
        ) : (
          summaries.map((summary, index) => {
            const familyPalette = getFamilyPalette(summary.child.id, index);
            return (
              <EntityRow
                key={summary.child.id}
                title={summary.child.nickname ? `${summary.child.name} (${summary.child.nickname})` : summary.child.name}
                subtitle={`${summary.child.school || "No school"} - ${summary.friends.length} friends - ${summary.parentCount} grownup links`}
                meta={`${summary.tagCount} tags`}
                accentColor={familyPalette.accent}
                backgroundColor={familyPalette.soft}
                onPress={() => router.push(`/child/${summary.child.id}`)}
              />
            );
          })
        )}
      </SectionCard>

      <SectionCard title="MVP Focus" subtitle="Fast entry first, better recall later.">
        <Text style={styles.copy}>
          Add the child, add the friend even if the parents are unknown, then link a real or placeholder parent and tag the shared
          context.
        </Text>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: 12
  },
  copy: {
    color: colors.slate,
    lineHeight: 20
  }
});
