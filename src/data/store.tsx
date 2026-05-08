import type { PropsWithChildren } from "react";
import { createContext, useEffect, useMemo, useState } from "react";

import { blankData, createId, LocalRelationshipRepository } from "@/data/repository";
import type { DataSource } from "@/data/repository";
import { contactsAdapter } from "@/services/contacts";
import type { ChildFormValues, FriendFormValues, ParentFormValues } from "@/types/forms";
import type {
  AppData,
  Child,
  ChildNetworkSummary,
  ContactRef,
  Friend,
  ParentLink,
  Tag
} from "@/types/models";

interface AppStoreValue {
  data: AppData;
  dataSource: DataSource;
  isReady: boolean;
  setDataSource: (dataSource: DataSource) => Promise<void>;
  importPersonalData: (nextData: AppData) => Promise<void>;
  refreshContacts: () => Promise<void>;
  resetData: () => Promise<void>;
  addChild: (values: ChildFormValues) => Promise<Child>;
  addFriend: (values: FriendFormValues) => Promise<Friend>;
  addParentLink: (values: ParentFormValues) => Promise<ParentLink>;
  addTag: (name: string) => Promise<Tag>;
  updateChild: (childId: string, values: ChildFormValues) => Promise<Child | undefined>;
  updateFriend: (friendId: string, values: FriendFormValues) => Promise<Friend | undefined>;
  updateParentLink: (parentLinkId: string, values: ParentFormValues) => Promise<ParentLink | undefined>;
  updateTag: (tagId: string, name: string) => Promise<Tag | undefined>;
  deleteTag: (tagId: string) => Promise<void>;
  getChild: (childId: string) => Child | undefined;
  getFriend: (friendId: string) => Friend | undefined;
  getParentLink: (parentLinkId: string) => ParentLink | undefined;
  getContact: (contactId?: string) => ContactRef | undefined;
  getTag: (tagId: string) => Tag | undefined;
  getTagsForFriend: (friend: Friend, childId?: string) => Tag[];
  getParentsForFriend: (friendId: string) => ParentLink[];
  getNetworkSummary: () => ChildNetworkSummary[];
}

const repository = new LocalRelationshipRepository();

export const AppStoreContext = createContext<AppStoreValue | null>(null);

export const AppStoreProvider = ({ children }: PropsWithChildren) => {
  const [data, setData] = useState<AppData>(blankData);
  const [dataSource, setActiveDataSource] = useState<DataSource>("mock");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    repository.load().then(({ data: nextData, dataSource: nextDataSource }) => {
      setData(nextData);
      setActiveDataSource(nextDataSource);
      setIsReady(true);
    });
  }, []);

  const persist = async (nextData: AppData) => {
    setData(nextData);
    await repository.save(nextData, dataSource);
  };

  const setDataSource = async (nextDataSource: DataSource) => {
    if (nextDataSource === dataSource) return;
    setIsReady(false);
    const nextData = await repository.setDataSource(nextDataSource);
    setActiveDataSource(nextDataSource);
    setData(nextData);
    setIsReady(true);
  };

  const importPersonalData = async (nextData: AppData) => {
    setIsReady(false);
    await repository.save(nextData, "personal");
    const importedData = await repository.setDataSource("personal");
    setActiveDataSource("personal");
    setData(importedData);
    setIsReady(true);
  };

  const addChild = async (values: ChildFormValues) => {
    const child: Child = {
      id: createId("child"),
      name: values.name.trim(),
      nickname: values.nickname.trim() || undefined,
      school: values.school.trim() || undefined
    };
    await persist({ ...data, children: [...data.children, child] });
    return child;
  };

  const addFriend = async (values: FriendFormValues) => {
    const nextTags = [...data.tags];
    const selectedTagIds = [...values.selectedExistingTagIds];
    if (values.newTagName.trim()) {
      const normalizedNewTagName = values.newTagName.trim().toLowerCase();
      const existingTag = nextTags.find((tag) => tag.name.trim().toLowerCase() === normalizedNewTagName && !tag.childId && !tag.schoolYear);
      if (existingTag) {
        selectedTagIds.push(existingTag.id);
      } else {
        const tag: Tag = {
          id: createId("tag"),
          name: values.newTagName.trim()
        };
        nextTags.push(tag);
        selectedTagIds.push(tag.id);
      }
    }

    const friend: Friend = {
      id: createId("friend"),
      name: values.name.trim(),
      childIds: values.childIds,
      notes: values.notes.trim() || undefined,
      tagIds: Array.from(new Set(selectedTagIds))
    };

    await persist({
      ...data,
      tags: nextTags,
      friends: [...data.friends, friend]
    });
    return friend;
  };

  const addParentLink = async (values: ParentFormValues) => {
    let nextContacts = [...data.contacts];
    let contactRefId = values.contactRefId || undefined;

    if (values.mode === "linked" && !contactRefId && values.displayName.trim()) {
      const contact: ContactRef = {
        id: createId("contact"),
        source: dataSource === "personal" ? "manual" : "mock",
        fullName: values.displayName.trim(),
        phoneNumbers: values.phone.trim() ? [values.phone.trim()] : [],
        emails: values.email.trim() ? [values.email.trim()] : [],
        lastSyncedAt: new Date().toISOString()
      };
      nextContacts = [...nextContacts, contact];
      contactRefId = contact.id;
    }

    const parentLink: ParentLink = {
      id: createId("parent"),
      friendId: values.friendId,
      role: values.role,
      contactRefId,
      displayName: values.displayName.trim() || getContactLabel(contactRefId, nextContacts),
      phone: values.phone.trim() || undefined,
      email: values.email.trim() || undefined,
      notes: values.notes.trim() || undefined,
      householdGroupId: values.householdGroupId.trim() || undefined,
      status: values.mode === "linked" ? "linked" : "placeholder"
    };

    await persist({
      ...data,
      contacts: nextContacts,
      parentLinks: [...data.parentLinks, parentLink]
    });
    return parentLink;
  };

  const addTag = async (name: string) => {
    const normalizedName = name.trim().toLowerCase();
    const existing = data.tags.find((tag) => tag.name.trim().toLowerCase() === normalizedName && !tag.childId && !tag.schoolYear);
    if (existing) return existing;

    const tag: Tag = {
      id: createId("tag"),
      name: name.trim()
    };
    await persist({ ...data, tags: [...data.tags, tag] });
    return tag;
  };

  const updateChild = async (childId: string, values: ChildFormValues) => {
    let updatedChild: Child | undefined;
    const children = data.children.map((child) => {
      if (child.id !== childId) return child;
      updatedChild = {
        ...child,
        name: values.name.trim(),
        nickname: values.nickname.trim() || undefined,
        school: values.school.trim() || undefined
      };
      return updatedChild;
    });
    if (!updatedChild || !updatedChild.name) return undefined;
    await persist({ ...data, children });
    return updatedChild;
  };

  const updateFriend = async (friendId: string, values: FriendFormValues) => {
    if (!values.name.trim() || values.childIds.length === 0) return undefined;
    const nextTags = [...data.tags];
    const normalizedNewTagName = values.newTagName.trim().toLowerCase();
    let newTagId: string | undefined;
    if (normalizedNewTagName) {
      const existingTag = nextTags.find((tag) => tag.name.trim().toLowerCase() === normalizedNewTagName && !tag.childId && !tag.schoolYear);
      if (existingTag) {
        newTagId = existingTag.id;
      } else {
        const tag: Tag = {
          id: createId("tag"),
          name: values.newTagName.trim()
        };
        nextTags.push(tag);
        newTagId = tag.id;
      }
    }

    let updatedFriend: Friend | undefined;
    const nextTagIds = Array.from(new Set([...values.selectedExistingTagIds, ...(newTagId ? [newTagId] : [])]));
    const friends = data.friends.map((friend) => {
      if (friend.id !== friendId) return friend;
      updatedFriend = {
        ...friend,
        name: values.name.trim(),
        childIds: values.childIds,
        notes: values.notes.trim() || undefined,
        tagIds: nextTagIds
      };
      return updatedFriend;
    });
    if (!updatedFriend) return undefined;
    await persist({ ...data, tags: nextTags, friends });
    return updatedFriend;
  };

  const updateParentLink = async (parentLinkId: string, values: ParentFormValues) => {
    let nextContacts = [...data.contacts];
    let contactRefId = values.contactRefId || undefined;

    if (values.mode === "linked" && !contactRefId && values.displayName.trim()) {
      const contact: ContactRef = {
        id: createId("contact"),
        source: dataSource === "personal" ? "manual" : "mock",
        fullName: values.displayName.trim(),
        phoneNumbers: values.phone.trim() ? [values.phone.trim()] : [],
        emails: values.email.trim() ? [values.email.trim()] : [],
        lastSyncedAt: new Date().toISOString()
      };
      nextContacts = [...nextContacts, contact];
      contactRefId = contact.id;
    }

    let updatedParentLink: ParentLink | undefined;
    const parentLinks = data.parentLinks.map((parentLink) => {
      if (parentLink.id !== parentLinkId) return parentLink;
      updatedParentLink = {
        ...parentLink,
        friendId: values.friendId,
        role: values.role,
        contactRefId,
        displayName: values.displayName.trim() || getContactLabel(contactRefId, nextContacts),
        phone: values.phone.trim() || undefined,
        email: values.email.trim() || undefined,
        notes: values.notes.trim() || undefined,
        householdGroupId: values.householdGroupId.trim() || undefined,
        status: values.mode === "linked" ? "linked" : "placeholder"
      };
      return updatedParentLink;
    });
    if (!updatedParentLink) return undefined;
    await persist({ ...data, contacts: nextContacts, parentLinks });
    return updatedParentLink;
  };

  const updateTag = async (tagId: string, name: string) => {
    const normalizedName = name.trim().toLowerCase();
    if (!normalizedName) return undefined;
    const currentTag = data.tags.find((tag) => tag.id === tagId);
    if (!currentTag) return undefined;
    const duplicate = data.tags.find(
      (tag) =>
        tag.id !== tagId &&
        tag.name.trim().toLowerCase() === normalizedName &&
        (tag.childId || "") === (currentTag.childId || "") &&
        (tag.schoolYear || "") === (currentTag.schoolYear || "")
    );
    if (duplicate) return undefined;

    let updatedTag: Tag | undefined;
    const tags = data.tags.map((tag) => {
      if (tag.id !== tagId) return tag;
      updatedTag = {
        ...tag,
        name: name.trim()
      };
      return updatedTag;
    });
    if (!updatedTag) return undefined;
    await persist({ ...data, tags });
    return updatedTag;
  };

  const deleteTag = async (tagId: string) => {
    const isInUse = data.friends.some((friend) => friend.tagIds.includes(tagId));
    if (isInUse) {
      return;
    }
    await persist({ ...data, tags: data.tags.filter((tag) => tag.id !== tagId) });
  };

  const refreshContacts = async () => {
    if (dataSource === "personal") {
      return;
    }
    const refreshedContacts = await contactsAdapter.refreshContacts();
    const nextLinks = data.parentLinks.map((link) => {
      if (!link.contactRefId) return link;
      const match = refreshedContacts.find((contact) => contact.id === link.contactRefId);
      if (!match) {
        return { ...link, status: "missing_contact" as const };
      }
      return {
        ...link,
        displayName: match.fullName,
        phone: link.phone || match.phoneNumbers[0],
        email: link.email || match.emails[0],
        status: "linked" as const
      };
    });

    await persist({
      ...data,
      contacts: refreshedContacts,
      parentLinks: nextLinks
    });
  };

  const resetData = async () => {
    const reset = await repository.reset(dataSource);
    setData(reset);
  };

  const value = useMemo<AppStoreValue>(
    () => ({
      data,
      dataSource,
      isReady,
      setDataSource,
      importPersonalData,
      refreshContacts,
      resetData,
      addChild,
      addFriend,
      addParentLink,
      addTag,
      updateChild,
      updateFriend,
      updateParentLink,
      updateTag,
      deleteTag,
      getChild: (childId) => data.children.find((child) => child.id === childId),
      getFriend: (friendId) => data.friends.find((friend) => friend.id === friendId),
      getParentLink: (parentLinkId) =>
        data.parentLinks.find((parentLink) => parentLink.id === parentLinkId),
      getContact: (contactId) => data.contacts.find((contact) => contact.id === contactId),
      getTag: (tagId) => data.tags.find((tag) => tag.id === tagId),
      getTagsForFriend: (friend, childId) =>
        data.tags.filter((tag) => friend.tagIds.includes(tag.id) && (!childId || !tag.childId || tag.childId === childId)),
      getParentsForFriend: (friendId) =>
        data.parentLinks.filter((parentLink) => parentLink.friendId === friendId),
      getNetworkSummary: () =>
        data.children.map((child) => {
          const friends = data.friends.filter((friend) => friend.childIds.includes(child.id));
          const parentCount = friends.reduce((count, friend) => {
            return count + data.parentLinks.filter((link) => link.friendId === friend.id).length;
          }, 0);
          const tagCount = new Set(friends.flatMap((friend) => friend.tagIds)).size;
          return { child, friends, parentCount, tagCount };
        })
    }),
    [data, dataSource, isReady]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
};

const getContactLabel = (contactRefId: string | undefined, contacts: ContactRef[]) =>
  contacts.find((contact) => contact.id === contactRefId)?.fullName;
