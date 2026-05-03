import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { TAG_CATEGORIES } from "@/constants/options";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import type { TagCategory } from "@/types/models";

export default function EditTagScreen() {
  const { tagId } = useLocalSearchParams<{ tagId?: string }>();
  const { getTag, updateTag } = useAppStore();
  const tag = tagId ? getTag(tagId) : undefined;

  const [name, setName] = useState(tag?.name || "");
  const [category, setCategory] = useState<TagCategory>(tag?.category || "other");

  if (!tag) {
    return (
      <Screen>
        <EmptyState title="Tag not found" message="This tag record could not be loaded." />
      </Screen>
    );
  }

  const save = async () => {
    const updated = await updateTag(tag.id, name, category);
    if (updated) router.replace(`/tag/${updated.id}`);
  };

  return (
    <Screen scroll>
      <SectionCard title="Edit Tag" subtitle="Rename or recategorize this context tag.">
        <FormField label="Tag name" value={name} onChangeText={setName} placeholder="Aftercare" />
        <View style={styles.categoryGrid}>
          {TAG_CATEGORIES.map((option) => {
            const isSelected = option === category;
            return (
              <Pressable
                key={option}
                onPress={() => setCategory(option)}
                style={[styles.categoryButton, isSelected && styles.categoryButtonSelected]}
              >
                <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>{option}</Text>
              </Pressable>
            );
          })}
        </View>
        <KidLinksButton label="Save Changes" onPress={save} />
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  }
});
