import AsyncStorage from "@react-native-async-storage/async-storage";

import { seedData } from "@/data/seed";
import type { AppData, Child, ContactRef, Friend, ParentLink, Tag } from "@/types/models";

const LEGACY_STORAGE_KEY = "kidlinks-app-data-v1";
const MOCK_STORAGE_KEY = "kidlinks-mock-data-v1";
const PERSONAL_STORAGE_KEY = "kidlinks-personal-data-v1";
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
  children: [],
  friends: [],
  parentLinks: [],
  contacts: [],
  tags: []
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
    const legacyStored = dataSource === "mock" ? await AsyncStorage.getItem(LEGACY_STORAGE_KEY) : null;
    const dataToParse = stored || legacyStored;
    if (!dataToParse) {
      const initialData = getDefaultData(dataSource);
      await this.save(initialData, dataSource);
      return initialData;
    }

    try {
      const parsedData = JSON.parse(dataToParse) as AppData;
      if (!stored && legacyStored) {
        await this.save(parsedData, dataSource);
      }
      return parsedData;
    } catch {
      const reset = getDefaultData(dataSource);
      await this.save(reset, dataSource);
      return reset;
    }
  }
}

const getStorageKey = (dataSource: DataSource) =>
  dataSource === "personal" ? PERSONAL_STORAGE_KEY : MOCK_STORAGE_KEY;

const getDefaultData = (dataSource: DataSource): AppData =>
  dataSource === "personal" ? blankData : seedData;

export const createId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 10)}`;

export const dedupeById = <T extends { id: string }>(items: T[]) => {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
};

export const mergeTag = (tags: Tag[], incoming: Tag) => dedupeById([...tags, incoming]);
export const mergeFriend = (friends: Friend[], incoming: Friend) => dedupeById([...friends, incoming]);
export const mergeParentLink = (links: ParentLink[], incoming: ParentLink) =>
  dedupeById([...links, incoming]);
export const mergeContact = (contacts: ContactRef[], incoming: ContactRef) =>
  dedupeById([...contacts, incoming]);
export const mergeChild = (children: Child[], incoming: Child) => dedupeById([...children, incoming]);
