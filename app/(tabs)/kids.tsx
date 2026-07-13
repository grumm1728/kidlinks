import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { LoadingView } from "@/components/LoadingView";
import { Screen } from "@/components/Screen";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
import { getFamilyPalette } from "@/theme/familyColors";
import { spacing } from "@/theme/spacing";

const kidsBanner = require("../../assets/images/kidlinks-family-network.png");

export default function MyKidsScreen() {
  const { isReady, getNetworkSummary } = useAppStore();

  if (!isReady) return <LoadingView />;

  const summaries = getNetworkSummary();
  const { height } = useWindowDimensions();
  const bannerHeight = Math.min(220, Math.round(height * 0.3));

  return (
    <Screen scroll>
      <Image
        source={kidsBanner}
        style={[styles.banner, { height: bannerHeight }]}
        resizeMode="cover"
      />

      <View style={styles.headingRow}>
        <View style={styles.headingCopy}>
          <Text style={styles.eyebrow}>KidLinks</Text>
          <Text style={styles.title}>My Kids</Text>
        </View>
        <Pressable
          accessibilityLabel="Add My Kid"
          onPress={() => router.push("/my-kids/add" as never)}
          style={styles.addButton}
        >
          <Ionicons name="add" size={26} color="white" />
        </Pressable>
      </View>

      <View style={styles.list}>
        {summaries.length === 0 ? (
          <EmptyState
            title="No My Kids yet"
            message="Add a My Kid, then map the Other Kids and Contexts around them."
          />
        ) : (
          summaries.map((summary, index) => {
            const familyPalette = getFamilyPalette(summary.myKid.id, index);
            return (
              <EntityRow
                key={summary.myKid.id}
                title={
                  summary.myKid.nickname
                    ? `${summary.myKid.name} (${summary.myKid.nickname})`
                    : summary.myKid.name
                }
                subtitle={`${summary.myKid.school || "No school"} - ${summary.otherKids.length} Other Kids - ${summary.grownupLinkCount} Grownup Links`}
                meta={`${summary.contextCount} Contexts`}
                accentColor={familyPalette.accent}
                backgroundColor={familyPalette.soft}
                onPress={() => router.push(`/my-kid/${summary.myKid.id}` as never)}
              />
            );
          })
        )}
      </View>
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
  }
});
