import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { CompactListHeader, MetricCompactRow } from "@/components/CompactRows";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import type { DataSource } from "@/data/repository";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
import { getFamilyPalette } from "@/theme/familyColors";
import { spacing } from "@/theme/spacing";
import type { AppData } from "@/types/models";

export default function SettingsScreen() {
  const { data, dataSource, addTag, deleteTag, getChild, importPersonalData, refreshContacts, resetData, setDataSource } = useAppStore();
  const [tagName, setTagName] = useState("");
  const [backupMessage, setBackupMessage] = useState("");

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
    await addTag(tagName);
    setTagName("");
  };

  const exportPersonalData = async () => {
    if (Platform.OS !== "web") {
      setBackupMessage("Export is available when running in the web browser.");
      return;
    }

    const backup = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: "KidLinks",
        version: 1,
        data
      },
      null,
      2
    );
    const fileName = `kidlinks-personal-${formatBackupDate(new Date())}.kidlinks.json`;

    try {
      const webWindow = window as Window & {
        showSaveFilePicker?: (options?: unknown) => Promise<{
          createWritable: () => Promise<{
            write: (contents: string) => Promise<void>;
            close: () => Promise<void>;
          }>;
        }>;
      };

      if (webWindow.showSaveFilePicker) {
        const handle = await webWindow.showSaveFilePicker({
          suggestedName: fileName,
          types: [
            {
              description: "KidLinks backup",
              accept: { "application/json": [".kidlinks.json", ".json"] }
            }
          ]
        });
        const writable = await handle.createWritable();
        await writable.write(backup);
        await writable.close();
      } else {
        const blob = new Blob([backup], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(url);
      }

      setBackupMessage("Personal data exported.");
    } catch {
      setBackupMessage("Export canceled.");
    }
  };

  const importPersonalBackup = async () => {
    if (Platform.OS !== "web") {
      setBackupMessage("Import is available when running in the web browser.");
      return;
    }

    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".kidlinks.json,.json,application/json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;

      try {
        const parsed = JSON.parse(await file.text()) as unknown;
        const importedData = getBackupData(parsed);
        if (!importedData) {
          setBackupMessage("That file does not look like a KidLinks backup.");
          return;
        }

        await importPersonalData(importedData);
        setBackupMessage("Personal data imported.");
      } catch {
        setBackupMessage("Import failed. Check that the file is valid JSON.");
      }
    };
    input.click();
  };

  return (
    <Screen scroll>
      <SectionCard
        title="Data View"
        subtitle="Switch between generated sample records and the personal records stored on this device."
      >
        <View style={styles.sourceToggle}>
          {DATA_SOURCE_OPTIONS.map((option) => {
            const isSelected = option.value === dataSource;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setDataSource(option.value)}
                style={[styles.sourceButton, isSelected && styles.sourceButtonSelected]}
              >
                <Text style={[styles.sourceTitle, isSelected && styles.sourceTitleSelected]}>
                  {option.label}
                </Text>
                <Text style={[styles.sourceDescription, isSelected && styles.sourceDescriptionSelected]}>
                  {option.description}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.dataStats}>
          <Text style={styles.stat}>{data.children.length} kids</Text>
          <Text style={styles.stat}>{data.friends.length} friends</Text>
          <Text style={styles.stat}>{data.parentLinks.length} grownup links</Text>
        </View>
      </SectionCard>

      <SectionCard title="Tag Management" subtitle="Create reusable context tags and prune unused ones.">
        <TextInput
          value={tagName}
          onChangeText={setTagName}
          onSubmitEditing={handleAddTag}
          placeholder="New tag name"
          placeholderTextColor={colors.slate}
          style={styles.input}
        />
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
          {dataSource === "personal" ? (
            <>
              <KidLinksButton label="Export Personal Data" kind="secondary" onPress={exportPersonalData} />
              <KidLinksButton label="Import Personal Data" kind="secondary" onPress={importPersonalBackup} />
              {backupMessage ? <Text style={styles.backupMessage}>{backupMessage}</Text> : null}
            </>
          ) : null}
          {dataSource === "mock" ? (
            <KidLinksButton label="Refresh Sample Contacts" kind="secondary" onPress={refreshContacts} />
          ) : null}
          <KidLinksButton label={dataSource === "mock" ? "Reset Sample Data" : "Clear Personal Data"} kind="secondary" onPress={resetData} />
        </View>
      </SectionCard>
    </Screen>
  );
}

const DATA_SOURCE_OPTIONS: { value: DataSource; label: string; description: string }[] = [
  {
    value: "mock",
    label: "Sample",
    description: "Generated demo records"
  },
  {
    value: "personal",
    label: "Personal",
    description: "Only on this device"
  }
];

const getTagSubtitle = (
  tag: { childId?: string; schoolYear?: string },
  childName?: string
) => [childName, tag.schoolYear].filter(Boolean).join(" - ");

const formatBackupDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const getBackupData = (value: unknown): AppData | undefined => {
  if (isAppData(value)) return value;
  if (isRecord(value) && isAppData(value.data)) return value.data;
  return undefined;
};

const isAppData = (value: unknown): value is AppData =>
  isRecord(value) &&
  Array.isArray(value.children) &&
  Array.isArray(value.friends) &&
  Array.isArray(value.parentLinks) &&
  Array.isArray(value.contacts) &&
  Array.isArray(value.tags);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const styles = StyleSheet.create({
  sourceToggle: {
    flexDirection: "row",
    gap: spacing.sm
  },
  sourceButton: {
    flex: 1,
    minHeight: 88,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: "center",
    backgroundColor: "white"
  },
  sourceButtonSelected: {
    borderColor: colors.sky,
    backgroundColor: colors.chip
  },
  sourceTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800"
  },
  sourceTitleSelected: {
    color: colors.sky
  },
  sourceDescription: {
    marginTop: 4,
    color: colors.slate,
    fontSize: 12,
    fontWeight: "600"
  },
  sourceDescriptionSelected: {
    color: colors.ink
  },
  dataStats: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  stat: {
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    color: colors.slate,
    backgroundColor: colors.mist,
    fontSize: 12,
    fontWeight: "700"
  },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.ink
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
  },
  backupMessage: {
    color: colors.slate,
    fontSize: 13,
    fontWeight: "600"
  }
});
