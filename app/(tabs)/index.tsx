import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { KidLinksButton } from "@/components/KidLinksButton";
import { LoadingView } from "@/components/LoadingView";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
import { getFamilyPalette } from "@/theme/familyColors";
import { spacing } from "@/theme/spacing";

const kidsBanner = require("../../assets/images/kidlinks-family-network.png");

export default function KidsHomeScreen() {
  const { isReady, getNetworkSummary, refreshContacts, resetData } = useAppStore();

  if (!isReady) {
    return <LoadingView />;
  }

  const summaries = getNetworkSummary();
  const { height } = useWindowDimensions();
  const bannerHeight = Math.min(220, Math.round(height * 0.3));

  return (
    <Screen scroll>
      <Image source={kidsBanner} style={[styles.banner, { height: bannerHeight }]} resizeMode="cover" />

      <View style={styles.headingRow}>
        <View style={styles.headingCopy}>
          <Text style={styles.eyebrow}>KidLinks</Text>
          <Text style={styles.title}>Your Kids</Text>
        </View>
        <Pressable
          accessibilityLabel="Add child"
          onPress={() => router.push("/kids/add")}
          style={styles.addButton}
        >
          <Ionicons name="add" size={26} color="white" />
        </Pressable>
      </View>

      <View style={styles.list}>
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
      </View>

      <SectionCard title="Dev Tools" subtitle="Utilities for local testing while the app is still an MVP.">
        <View style={styles.actions}>
          <KidLinksButton label="Refresh Contacts" kind="secondary" onPress={refreshContacts} />
          <KidLinksButton label="Reset Seed Data" kind="secondary" onPress={resetData} />
        </View>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    width: "100%",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  headingCopy: {
    flex: 1
  },
  eyebrow: {
    color: colors.slate,
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase"
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: "800"
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sky
  },
  list: {
    gap: spacing.sm
  },
  actions: {
    gap: spacing.sm
  }
});
