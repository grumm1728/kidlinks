import type { PropsWithChildren } from "react";
import { createContext, useEffect, useMemo, useState } from "react";

import { blankData, createId, LocalRelationshipRepository } from "@/data/repository";
import type { DataSource } from "@/data/repository";
import { contactsAdapter } from "@/services/contacts";
import type { ExternalContact } from "@/services/contacts/types";
import type {
  GrownupLinkFormValues,
  MyKidFormValues,
  OtherKidFormValues
} from "@/types/forms";
import type {
  AppData,
  Context,
  ExternalContactReference,
  Grownup,
  GrownupLink,
  KidRelationship,
  KidRelationshipLevel,
  MyKid,
  MyKidNetworkSummary,
  OtherKid
} from "@/types/models";

interface AppStoreValue {
  data: AppData;
  dataSource: DataSource;
  isReady: boolean;
  setDataSource: (dataSource: DataSource) => Promise<void>;
  importPersonalData: (nextData: AppData) => Promise<void>;
  refreshExternalContactReference: (
    referenceId: string
  ) => Promise<ExternalContact | undefined>;
  refreshExternalContactReferences: () => Promise<void>;
  resetData: () => Promise<void>;
  addMyKid: (values: MyKidFormValues) => Promise<MyKid>;
  addOtherKid: (values: OtherKidFormValues) => Promise<OtherKid>;
  addGrownupLink: (values: GrownupLinkFormValues) => Promise<GrownupLink>;
  addContext: (name: string) => Promise<Context>;
  updateMyKid: (myKidId: string, values: MyKidFormValues) => Promise<MyKid | undefined>;
  updateOtherKid: (otherKidId: string, values: OtherKidFormValues) => Promise<OtherKid | undefined>;
  updateGrownupLink: (
    grownupLinkId: string,
    values: GrownupLinkFormValues
  ) => Promise<GrownupLink | undefined>;
  updateKidRelationshipLevel: (
    relationshipId: string,
    level: KidRelationshipLevel
  ) => Promise<KidRelationship | undefined>;
  updateContext: (contextId: string, name: string) => Promise<Context | undefined>;
  deleteContext: (contextId: string) => Promise<void>;
  linkExternalContact: (grownupId: string, externalIdentifier: string) => Promise<void>;
  getMyKid: (myKidId: string) => MyKid | undefined;
  getOtherKid: (otherKidId: string) => OtherKid | undefined;
  getKidRelationship: (myKidId: string, otherKidId: string) => KidRelationship | undefined;
  getRelationshipsForMyKid: (myKidId: string) => KidRelationship[];
  getRelationshipsForOtherKid: (otherKidId: string) => KidRelationship[];
  getGrownup: (grownupId: string) => Grownup | undefined;
  getGrownupLink: (grownupLinkId: string) => GrownupLink | undefined;
  getExternalContactReference: (referenceId?: string) => ExternalContactReference | undefined;
  getContext: (contextId: string) => Context | undefined;
  getContextsForRelationship: (relationship: KidRelationship) => Context[];
  getGrownupLinksForOtherKid: (otherKidId: string) => GrownupLink[];
  getNetworkSummary: () => MyKidNetworkSummary[];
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

  const addMyKid = async (values: MyKidFormValues) => {
    const myKid: MyKid = {
      id: createId("my-kid"),
      name: values.name.trim(),
      nickname: values.nickname.trim() || undefined,
      school: values.school.trim() || undefined
    };
    await persist({ ...data, myKids: [...data.myKids, myKid] });
    return myKid;
  };

  const addOtherKid = async (values: OtherKidFormValues) => {
    const { contexts, selectedContextIds } = ensureNewContext(
      data.contexts,
      values.selectedContextIds,
      values.newContextName
    );
    const otherKid: OtherKid = {
      id: createId("other-kid"),
      name: values.name.trim(),
      notes: values.notes.trim() || undefined
    };
    const kidRelationships = values.myKidIds.map((myKidId) => ({
      id: createId("relationship"),
      myKidId,
      otherKidId: otherKid.id,
      contextIds: getContextIdsForMyKid(contexts, selectedContextIds, myKidId),
      level: values.relationshipLevel || ("acquaintance" as const)
    }));

    await persist({
      ...data,
      contexts,
      otherKids: [...data.otherKids, otherKid],
      kidRelationships: [...data.kidRelationships, ...kidRelationships]
    });
    return otherKid;
  };

  const addGrownupLink = async (values: GrownupLinkFormValues) => {
    const referenceResult = ensureExternalContactReference(
      data.externalContactReferences,
      values.externalContactIdentifier
    );
    const grownup: Grownup = {
      id: createId("grownup"),
      name: values.name.trim() || undefined,
      externalContactReferenceId: referenceResult.referenceId
    };
    const grownupLink: GrownupLink = {
      id: createId("grownup-link"),
      otherKidId: values.otherKidId,
      grownupId: grownup.id,
      status: referenceResult.referenceId ? "linked" : values.status,
      notes: values.notes.trim() || undefined
    };

    await persist({
      ...data,
      grownups: [...data.grownups, grownup],
      grownupLinks: [...data.grownupLinks, grownupLink],
      externalContactReferences: referenceResult.references
    });
    return grownupLink;
  };

  const addContext = async (name: string) => {
    const normalizedName = name.trim().toLowerCase();
    const existing = data.contexts.find(
      (context) =>
        context.name.trim().toLowerCase() === normalizedName &&
        !context.scopedMyKidId &&
        !context.periodLabel
    );
    if (existing) return existing;

    const context: Context = { id: createId("context"), name: name.trim() };
    await persist({ ...data, contexts: [...data.contexts, context] });
    return context;
  };

  const updateMyKid = async (myKidId: string, values: MyKidFormValues) => {
    let updatedMyKid: MyKid | undefined;
    const myKids = data.myKids.map((myKid) => {
      if (myKid.id !== myKidId) return myKid;
      updatedMyKid = {
        ...myKid,
        name: values.name.trim(),
        nickname: values.nickname.trim() || undefined,
        school: values.school.trim() || undefined
      };
      return updatedMyKid;
    });
    if (!updatedMyKid?.name) return undefined;
    await persist({ ...data, myKids });
    return updatedMyKid;
  };

  const updateOtherKid = async (otherKidId: string, values: OtherKidFormValues) => {
    if (!values.name.trim() || values.myKidIds.length === 0) return undefined;
    const { contexts, selectedContextIds } = ensureNewContext(
      data.contexts,
      values.selectedContextIds,
      values.newContextName
    );
    let updatedOtherKid: OtherKid | undefined;
    const otherKids = data.otherKids.map((otherKid) => {
      if (otherKid.id !== otherKidId) return otherKid;
      updatedOtherKid = {
        ...otherKid,
        name: values.name.trim(),
        notes: values.notes.trim() || undefined
      };
      return updatedOtherKid;
    });
    if (!updatedOtherKid) return undefined;

    const unrelatedRelationships = data.kidRelationships.filter(
      (relationship) => relationship.otherKidId !== otherKidId
    );
    const currentRelationships = data.kidRelationships.filter(
      (relationship) => relationship.otherKidId === otherKidId
    );
    const nextRelationships = values.myKidIds.map((myKidId) => {
      const current = currentRelationships.find(
        (relationship) => relationship.myKidId === myKidId
      );
      const selectedRelationshipContextIds =
        values.contextIdsByMyKidId?.[myKidId] ||
        current?.contextIds ||
        selectedContextIds;
      return {
        id: current?.id || createId("relationship"),
        myKidId,
        otherKidId,
        contextIds: getContextIdsForMyKid(
          contexts,
          selectedRelationshipContextIds,
          myKidId
        ),
        level: values.relationshipLevel || current?.level || ("acquaintance" as const),
        notes: current?.notes
      };
    });

    await persist({
      ...data,
      contexts,
      otherKids,
      kidRelationships: [...unrelatedRelationships, ...nextRelationships]
    });
    return updatedOtherKid;
  };

  const updateGrownupLink = async (
    grownupLinkId: string,
    values: GrownupLinkFormValues
  ) => {
    const currentLink = data.grownupLinks.find((link) => link.id === grownupLinkId);
    if (!currentLink) return undefined;
    const referenceResult = ensureExternalContactReference(
      data.externalContactReferences,
      values.externalContactIdentifier
    );

    const grownups = data.grownups.map((grownup) =>
      grownup.id === currentLink.grownupId
        ? {
            ...grownup,
            name: values.name.trim() || undefined,
            externalContactReferenceId:
              values.status === "placeholder" && !values.externalContactIdentifier.trim()
                ? undefined
                : referenceResult.referenceId || grownup.externalContactReferenceId
          }
        : grownup
    );

    let updatedGrownupLink: GrownupLink | undefined;
    const grownupLinks = data.grownupLinks.map((link) => {
      if (link.id !== grownupLinkId) return link;
      updatedGrownupLink = {
        ...link,
        otherKidId: values.otherKidId,
        status: referenceResult.referenceId ? "linked" : values.status,
        notes: values.notes.trim() || undefined
      };
      return updatedGrownupLink;
    });
    if (!updatedGrownupLink) return undefined;

    await persist({
      ...data,
      grownups,
      grownupLinks,
      externalContactReferences: referenceResult.references
    });
    return updatedGrownupLink;
  };

  const updateKidRelationshipLevel = async (
    relationshipId: string,
    level: KidRelationshipLevel
  ) => {
    let updatedRelationship: KidRelationship | undefined;
    const kidRelationships = data.kidRelationships.map((relationship) => {
      if (relationship.id !== relationshipId) return relationship;
      updatedRelationship = { ...relationship, level };
      return updatedRelationship;
    });
    if (!updatedRelationship) return undefined;
    await persist({ ...data, kidRelationships });
    return updatedRelationship;
  };

  const updateContext = async (contextId: string, name: string) => {
    const normalizedName = name.trim().toLowerCase();
    if (!normalizedName) return undefined;
    const currentContext = data.contexts.find((context) => context.id === contextId);
    if (!currentContext) return undefined;
    const duplicate = data.contexts.find(
      (context) =>
        context.id !== contextId &&
        context.name.trim().toLowerCase() === normalizedName &&
        (context.scopedMyKidId || "") === (currentContext.scopedMyKidId || "") &&
        (context.periodLabel || "") === (currentContext.periodLabel || "")
    );
    if (duplicate) return undefined;

    let updatedContext: Context | undefined;
    const contexts = data.contexts.map((context) => {
      if (context.id !== contextId) return context;
      updatedContext = { ...context, name: name.trim() };
      return updatedContext;
    });
    if (!updatedContext) return undefined;
    await persist({ ...data, contexts });
    return updatedContext;
  };

  const deleteContext = async (contextId: string) => {
    const isInUse = data.kidRelationships.some((relationship) =>
      relationship.contextIds.includes(contextId)
    );
    if (isInUse) return;
    await persist({ ...data, contexts: data.contexts.filter((context) => context.id !== contextId) });
  };

  const linkExternalContact = async (grownupId: string, externalIdentifier: string) => {
    const result = ensureExternalContactReference(
      data.externalContactReferences,
      externalIdentifier
    );
    if (!result.referenceId) return;

    await persist({
      ...data,
      externalContactReferences: result.references,
      grownups: data.grownups.map((grownup) =>
        grownup.id === grownupId
          ? { ...grownup, externalContactReferenceId: result.referenceId }
          : grownup
      ),
      grownupLinks: data.grownupLinks.map((link) =>
        link.grownupId === grownupId ? { ...link, status: "linked" as const } : link
      )
    });
  };

  const refreshExternalContactReference = async (referenceId: string) => {
    const reference = data.externalContactReferences.find((item) => item.id === referenceId);
    if (!reference) return undefined;

    const contact = await contactsAdapter.getContactById(reference.externalIdentifier);
    const lastCheckedAt = new Date().toISOString();
    await persist({
      ...data,
      externalContactReferences: data.externalContactReferences.map((item) =>
        item.id === referenceId
          ? {
              ...item,
              health: contact ? ("available" as const) : ("missing" as const),
              lastCheckedAt
            }
          : item
      )
    });
    return contact;
  };

  const refreshExternalContactReferences = async () => {
    const lastCheckedAt = new Date().toISOString();
    const externalContactReferences = await Promise.all(
      data.externalContactReferences.map(async (reference) => {
        const contact = await contactsAdapter.getContactById(reference.externalIdentifier);
        return {
          ...reference,
          health: contact ? ("available" as const) : ("missing" as const),
          lastCheckedAt
        };
      })
    );
    await persist({ ...data, externalContactReferences });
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
      refreshExternalContactReference,
      refreshExternalContactReferences,
      resetData,
      addMyKid,
      addOtherKid,
      addGrownupLink,
      addContext,
      updateMyKid,
      updateOtherKid,
      updateGrownupLink,
      updateKidRelationshipLevel,
      updateContext,
      deleteContext,
      linkExternalContact,
      getMyKid: (myKidId) => data.myKids.find((myKid) => myKid.id === myKidId),
      getOtherKid: (otherKidId) =>
        data.otherKids.find((otherKid) => otherKid.id === otherKidId),
      getKidRelationship: (myKidId, otherKidId) =>
        data.kidRelationships.find(
          (relationship) =>
            relationship.myKidId === myKidId && relationship.otherKidId === otherKidId
        ),
      getRelationshipsForMyKid: (myKidId) =>
        data.kidRelationships.filter((relationship) => relationship.myKidId === myKidId),
      getRelationshipsForOtherKid: (otherKidId) =>
        data.kidRelationships.filter(
          (relationship) => relationship.otherKidId === otherKidId
        ),
      getGrownup: (grownupId) =>
        data.grownups.find((grownup) => grownup.id === grownupId),
      getGrownupLink: (grownupLinkId) =>
        data.grownupLinks.find((grownupLink) => grownupLink.id === grownupLinkId),
      getExternalContactReference: (referenceId) =>
        data.externalContactReferences.find((reference) => reference.id === referenceId),
      getContext: (contextId) =>
        data.contexts.find((context) => context.id === contextId),
      getContextsForRelationship: (relationship) =>
        data.contexts.filter((context) => relationship.contextIds.includes(context.id)),
      getGrownupLinksForOtherKid: (otherKidId) =>
        data.grownupLinks.filter((grownupLink) => grownupLink.otherKidId === otherKidId),
      getNetworkSummary: () =>
        data.myKids.map((myKid) => {
          const relationships = data.kidRelationships.filter(
            (relationship) => relationship.myKidId === myKid.id
          );
          const otherKidIds = new Set(relationships.map((relationship) => relationship.otherKidId));
          const otherKids = data.otherKids.filter((otherKid) => otherKidIds.has(otherKid.id));
          const grownupLinkCount = data.grownupLinks.filter((link) =>
            otherKidIds.has(link.otherKidId)
          ).length;
          const contextCount = new Set(
            relationships.flatMap((relationship) => relationship.contextIds)
          ).size;
          return { myKid, otherKids, grownupLinkCount, contextCount };
        })
    }),
    [data, dataSource, isReady]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
};

const ensureNewContext = (
  currentContexts: Context[],
  currentContextIds: string[],
  newContextName: string
) => {
  const contexts = [...currentContexts];
  const selectedContextIds = [...currentContextIds];
  const normalizedName = newContextName.trim().toLowerCase();
  if (!normalizedName) return { contexts, selectedContextIds };

  const existing = contexts.find(
    (context) =>
      context.name.trim().toLowerCase() === normalizedName &&
      !context.scopedMyKidId &&
      !context.periodLabel
  );
  const context = existing || { id: createId("context"), name: newContextName.trim() };
  if (!existing) contexts.push(context);
  selectedContextIds.push(context.id);
  return { contexts, selectedContextIds: Array.from(new Set(selectedContextIds)) };
};

const getContextIdsForMyKid = (
  contexts: Context[],
  selectedContextIds: string[],
  myKidId: string
) =>
  Array.from(
    new Set(
      selectedContextIds.filter((contextId) => {
        const context = contexts.find((item) => item.id === contextId);
        return context && (!context.scopedMyKidId || context.scopedMyKidId === myKidId);
      })
    )
  );

const ensureExternalContactReference = (
  currentReferences: ExternalContactReference[],
  externalIdentifier: string
) => {
  const normalizedIdentifier = externalIdentifier.trim();
  if (!normalizedIdentifier) {
    return { references: currentReferences, referenceId: undefined };
  }

  const existing = currentReferences.find(
    (reference) => reference.externalIdentifier === normalizedIdentifier
  );
  if (existing) {
    return {
      references: currentReferences.map((reference) =>
        reference.id === existing.id
          ? { ...reference, health: "available" as const, lastCheckedAt: new Date().toISOString() }
          : reference
      ),
      referenceId: existing.id
    };
  }

  const reference: ExternalContactReference = {
    id: createId("external-contact-reference"),
    source: "mock",
    externalIdentifier: normalizedIdentifier,
    health: "available",
    lastCheckedAt: new Date().toISOString()
  };
  return { references: [...currentReferences, reference], referenceId: reference.id };
};
