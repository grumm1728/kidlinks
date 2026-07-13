import AsyncStorage from "@react-native-async-storage/async-storage";

import { coerceAppData } from "@/data/legacyMigration";
import { seedData } from "@/data/seed";
import { APP_DATA_SCHEMA_VERSION, type AppData } from "@/types/models";

const LEGACY_STORAGE_KEY = "kidlinks-app-data-v1";
const LEGACY_MOCK_STORAGE_KEY = "kidlinks-mock-data-v1";
const LEGACY_PERSONAL_STORAGE_KEY = "kidlinks-personal-data-v1";
const MOCK_STORAGE_KEY = "kidlinks-mock-data-v2";
const PERSONAL_STORAGE_KEY = "kidlinks-personal-data-v2";
const SETTINGS_STORAGE_KEY = "kidlinks-settings-v1";

export type DataSource = "mock" | "personal";

interface StoredSettings {
  dataSource?: DataSource;
}

export interface LoadedRelationshipData {
  data: AppData;
  dataSource: DataSource;
}

export interface RelationshipRepository {
  load(): Promise<LoadedRelationshipData>;
  save(data: AppData, dataSource: DataSource): Promise<void>;
  reset(dataSource: DataSource): Promise<AppData>;
  setDataSource(dataSource: DataSource): Promise<AppData>;
}

export const blankData: AppData = {
  schemaVersion: APP_DATA_SCHEMA_VERSION,
  myKids: [],
  otherKids: [],
  kidRelationships: [],
  contexts: [],
  grownups: [],
  grownupLinks: [],
  externalContactReferences: []
};

export class LocalRelationshipRepository implements RelationshipRepository {
  async load(): Promise<LoadedRelationshipData> {
    const dataSource = await this.loadDataSource();
    const data = await this.loadDataForSource(dataSource);
    return { data, dataSource };
  }

  async save(data: AppData, dataSource: DataSource): Promise<void> {
    await AsyncStorage.setItem(getStorageKey(dataSource), JSON.stringify(data));
  }

  async reset(dataSource: DataSource): Promise<AppData> {
    const reset = getDefaultData(dataSource);
    await this.save(reset, dataSource);
    return reset;
  }

  async setDataSource(dataSource: DataSource): Promise<AppData> {
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({ dataSource }));
    return this.loadDataForSource(dataSource);
  }

  private async loadDataSource(): Promise<DataSource> {
    const stored = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!stored) {
      await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({ dataSource: "mock" }));
      return "mock";
    }

    try {
      const settings = JSON.parse(stored) as StoredSettings;
      return settings.dataSource === "personal" ? "personal" : "mock";
    } catch {
      await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({ dataSource: "mock" }));
      return "mock";
    }
  }

  private async loadDataForSource(dataSource: DataSource): Promise<AppData> {
    const storageKey = getStorageKey(dataSource);
    const stored = await AsyncStorage.getItem(storageKey);
    const currentData = parseStoredData(stored);
    if (currentData) return currentData;

    const legacyKeys =
      dataSource === "personal"
        ? [LEGACY_PERSONAL_STORAGE_KEY]
        : [LEGACY_MOCK_STORAGE_KEY, LEGACY_STORAGE_KEY];

    for (const legacyKey of legacyKeys) {
      const migratedData = parseStoredData(await AsyncStorage.getItem(legacyKey));
      if (migratedData) {
        await this.save(migratedData, dataSource);
        return migratedData;
      }
    }

    const initialData = getDefaultData(dataSource);
    await this.save(initialData, dataSource);
    return initialData;
  }
}

const parseStoredData = (stored: string | null): AppData | undefined => {
  if (!stored) return undefined;
  try {
    return coerceAppData(JSON.parse(stored));
  } catch {
    return undefined;
  }
};

const getStorageKey = (dataSource: DataSource) =>
  dataSource === "personal" ? PERSONAL_STORAGE_KEY : MOCK_STORAGE_KEY;

const getDefaultData = (dataSource: DataSource): AppData =>
  dataSource === "personal" ? blankData : seedData;

export const createId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
