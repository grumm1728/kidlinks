import AsyncStorage from "@react-native-async-storage/async-storage";

import { seedData } from "@/data/seed";
import type { AppData, Child, ContactRef, Friend, ParentLink, Tag } from "@/types/models";

const STORAGE_KEY = "kidlinks-app-data-v1";

export interface RelationshipRepository {
  load(): Promise<AppData>;
  save(data: AppData): Promise<void>;
  reset(): Promise<AppData>;
}

export class LocalRelationshipRepository implements RelationshipRepository {
  async load(): Promise<AppData> {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (!stored) {
      await this.save(seedData);
      return seedData;
    }

    try {
      return JSON.parse(stored) as AppData;
    } catch {
      await this.save(seedData);
      return seedData;
    }
  }

  async save(data: AppData): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  async reset(): Promise<AppData> {
    await this.save(seedData);
    return seedData;
  }
}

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
