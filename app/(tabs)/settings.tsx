import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { CompactListHeader, MetricCompactRow } from "@/components/CompactRows";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { coerceAppData } from "@/data/legacyMigration";
import type { DataSource } from "@/data/repository";
import { useAppStore } from "@/hooks/useAppStore";
import { colors } from "@/theme/colors";
import { getFamilyPalette } from "@/theme/familyColors";
import { spacing } from "@/theme/spacing";

export default function SettingsScreen() {
  const {
    data,
    dataSource,
    addContext,
    deleteContext,
    getMyKid,
    importPersonalData,
    refreshExternalContactReferences,
    resetData,
    setDataSource
  } = useAppStore();
  const [contextName, setContextName] = useState("");
  const [backupMessage, setBackupMessage] = useState("");

  const contextUsage = useMemo(
    () =>
      data.contexts.map((context) => ({
        context,
        relationshipCount: data.kidRelationships.filter((relationship) =>
          relationship.contextIds.includes(context.id)
        ).length
      })),
    [data.contexts, data.kidRelationships]
  );

  const handleAddContext = async () => {
    if (!contextName.trim()) return;
    await addContext(contextName);
    setContextName("");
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
        version: 2,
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
        const importedData = coerceAppData(JSON.parse(await file.text()) as unknown);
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
        subtitle="Switch between generated sample records and personal records stored on this device."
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
                <Text
                  style={[
                    styles.sourceDescription,
                    isSelected && styles.sourceDescriptionSelected
                  ]}
                >
                  {option.description}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.dataStats}>
          <Text style={styles.stat}>{data.myKids.length} My Kids</Text>
          <Text style={styles.stat}>{data.otherKids.length} Other Kids</Text>
          <Text style={styles.stat}>{data.grownupLinks.length} Grownup Links</Text>
        </View>
      </SectionCard>

      <SectionCard
        title="Context Management"
        subtitle="Create reusable Contexts and remove only those no relationship uses."
      >
        <TextInput
          value={contextName}
          onChangeText={setContextName}
          onSubmitEditing={handleAddContext}
          placeholder="New Context name"
          placeholderTextColor={colors.slate}
          style={styles.input}
        />
        <KidLinksButton label="Add Context" onPress={handleAddContext} />
      </SectionCard>

      <SectionCard title="Contexts">
        <CompactListHeader label="Context" metric="Links" />
        {contextUsage.map(({ context, relationshipCount }, index) => {
          const palette = getFamilyPalette(context.id, index);
          return (
            <View key={context.id} style={styles.contextRow}>
              <View style={styles.contextMetric}>
                <MetricCompactRow
                  title={context.name}
                  subtitle={getContextSubtitle(
                    context,
                    context.scopedMyKidId
                      ? getMyKid(context.scopedMyKidId)?.name
                      : undefined
                  )}
                  metric={relationshipCount}
                  icon="layers"
                  accentColor={palette.accent}
                  backgroundColor={palette.soft}
                  onPress={() =>
                    router.push({
                      pathname: "/contexts/edit" as never,
                      params: { contextId: context.id }
                    })
                  }
                />
              </View>
              <Pressable
                accessibilityLabel={`Delete ${context.name}`}
                disabled={relationshipCount > 0}
                onPress={() => deleteContext(context.id)}
                style={[
                  styles.deleteButton,
                  relationshipCount > 0 && styles.deleteButtonDisabled
                ]}
              >
                <Ionicons
                  name="trash"
                  size={18}
                  color={relationshipCount > 0 ? colors.slate : colors.danger}
                />
              </Pressable>
            </View>
          );
        })}
      </SectionCard>

      <SectionCard title="Data">
        <View style={styles.actions}>
          {dataSource === "personal" ? (
            <>
              <KidLinksButton
                label="Export Personal Data"
                kind="secondary"
                onPress={exportPersonalData}
              />
              <KidLinksButton
                label="Import Personal Data"
                kind="secondary"
                onPress={importPersonalBackup}
              />
              {backupMessage ? <Text style={styles.backupMessage}>{backupMessage}</Text> : null}
            </>
          ) : null}
          <KidLinksButton
            label="Refresh Contact References"
            kind="secondary"
            onPress={refreshExternalContactReferences}
          />
          <KidLinksButton
            label={dataSource === "mock" ? "Reset Sample Data" : "Clear Personal Data"}
            kind="secondary"
            onPress={resetData}
          />
        </View>
      </SectionCard>
    </Screen>
  );
}

const DATA_SOURCE_OPTIONS: { value: DataSource; label: string; description: string }[] = [
  { value: "mock", label: "Sample", description: "Generated demo records" },
  { value: "personal", label: "Personal", description: "Only on this device" }
];

const getContextSubtitle = (
  context: { scopedMyKidId?: string; periodLabel?: string },
  myKidName?: string
) => [myKidName, context.periodLabel].filter(Boolean).join(" - ");

const formatBackupDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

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
    borderRadius: 8,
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
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.ink
  },
  contextRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  contextMetric: {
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
