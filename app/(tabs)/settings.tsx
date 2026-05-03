import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { CompactListHeader, MetricCompactRow } from "@/components/CompactRows";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { TAG_CATEGORIES } from "@/constants/options";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
import { getFamilyPalette } from "@/theme/familyColors";
import { spacing } from "@/theme/spacing";
import type { TagCategory } from "@/types/models";

const categoryLabel = (category: TagCategory) =>
  category
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export default function SettingsScreen() {
  const { data, addTag, deleteTag, getChild, refreshContacts, resetData } = useAppStore();
  const [tagName, setTagName] = useState("");
  const [category, setCategory] = useState<TagCategory>("other");

  const tagUsage = useMemo(
    () =>
      data.tags.map((tag) => ({
        tag,
        friendCount: data.friends.filter((friend) => friend.tagIds.includes(tag.id)).length
      })),
    [data.friends, data.tags]
  );

  const handleAddTag = async () => {
    if (!tagName.trim()) return;
    await addTag(tagName, category);
    setTagName("");
    setCategory("other");
  };

  return (
    <Screen scroll>
      <SectionCard title="Tag Management" subtitle="Create reusable context tags and prune unused ones.">
        <TextInput
          value={tagName}
          onChangeText={setTagName}
          placeholder="New tag name"
          placeholderTextColor={colors.slate}
          style={styles.input}
        />
        <View style={styles.categoryGrid}>
          {TAG_CATEGORIES.map((option) => {
            const isSelected = option === category;
            return (
              <Pressable
                key={option}
                onPress={() => setCategory(option)}
                style={[styles.categoryButton, isSelected && styles.categoryButtonSelected]}
              >
                <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
                  {categoryLabel(option)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <KidLinksButton label="Add Tag" onPress={handleAddTag} />
      </SectionCard>

      <SectionCard title="Tags">
        <CompactListHeader label="Tag" metric="Friends" />
        {tagUsage.map(({ tag, friendCount }, index) => {
          const palette = getFamilyPalette(tag.id, index);
          return (
            <View key={tag.id} style={styles.tagRow}>
              <View style={styles.tagMetric}>
                <MetricCompactRow
                  title={tag.name}
                  subtitle={getTagSubtitle(tag, tag.childId ? getChild(tag.childId)?.name : undefined)}
                  metric={friendCount}
                  icon="pricetag"
                  accentColor={palette.accent}
                  backgroundColor={palette.soft}
                  onPress={() => router.push({ pathname: "/tags/edit" as never, params: { tagId: tag.id } })}
                />
              </View>
              <Pressable
                accessibilityLabel={`Delete ${tag.name}`}
                disabled={friendCount > 0}
                onPress={() => deleteTag(tag.id)}
                style={[styles.deleteButton, friendCount > 0 && styles.deleteButtonDisabled]}
              >
                <Ionicons name="trash" size={18} color={friendCount > 0 ? colors.slate : colors.danger} />
              </Pressable>
            </View>
          );
        })}
      </SectionCard>

      <SectionCard title="Data">
        <View style={styles.actions}>
          <KidLinksButton label="Refresh Contacts" kind="secondary" onPress={refreshContacts} />
          <KidLinksButton label="Reset Seed Data" kind="secondary" onPress={resetData} />
        </View>
      </SectionCard>
    </Screen>
  );
}

const getTagSubtitle = (
  tag: { category: TagCategory; childId?: string; schoolYear?: string },
  childName?: string
) => [categoryLabel(tag.category), childName, tag.schoolYear].filter(Boolean).join(" - ");

const styles = StyleSheet.create({
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.ink
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  categoryButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    backgroundColor: "white"
  },
  categoryButtonSelected: {
    borderColor: colors.sky,
    backgroundColor: colors.chip
  },
  categoryText: {
    color: colors.slate,
    fontSize: 12,
    fontWeight: "700"
  },
  categoryTextSelected: {
    color: colors.sky
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  tagMetric: {
    flex: 1
  },
  deleteButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.dangerTint,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.dangerTint
  },
  deleteButtonDisabled: {
    borderColor: colors.border,
    backgroundColor: colors.mist,
    opacity: 0.55
  },
  actions: {
    gap: spacing.sm
  }
});
