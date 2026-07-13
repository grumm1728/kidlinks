import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { EntityRow } from "@/components/EntityRow";
import { KidLinksButton } from "@/components/KidLinksButton";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { useAppStore } from "@/hooks/useAppStore";
import { contactsAdapter } from "@/services/contacts";
import type { ExternalContact } from "@/services/contacts/types";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";

export default function GrownupLinkDetailScreen() {
  const { id, myKidId } = useLocalSearchParams<{ id: string; myKidId?: string }>();
  const {
    getExternalContactReference,
    getGrownup,
    getGrownupLink,
    getOtherKid,
    linkExternalContact,
    refreshExternalContactReference
  } = useAppStore();
  const grownupLink = getGrownupLink(id);
  const grownup = grownupLink ? getGrownup(grownupLink.grownupId) : undefined;
  const otherKid = grownupLink ? getOtherKid(grownupLink.otherKidId) : undefined;
  const reference = getExternalContactReference(grownup?.externalContactReferenceId);
  const [contact, setContact] = useState<ExternalContact | undefined>();

  useEffect(() => {
    if (!reference) {
      setContact(undefined);
      return;
    }

    let isCurrent = true;
    refreshExternalContactReference(reference.id).then((resolvedContact) => {
      if (isCurrent) setContact(resolvedContact);
    });
    return () => {
      isCurrent = false;
    };
  }, [reference?.externalIdentifier, reference?.id]);

  if (!grownupLink || !grownup || !otherKid) {
    return (
      <Screen>
        <EmptyState
          title="Grownup Link not found"
          message="This Grownup Link could not be loaded."
        />
      </Screen>
    );
  }

  const createPhoneContact = async () => {
    const createdContact = await contactsAdapter.createContact({
      fullName: grownup.name || `${otherKid.name}'s grownup`
    });
    await linkExternalContact(grownup.id, createdContact.id);
    setContact(createdContact);
  };

  return (
    <Screen scroll>
      <SectionCard
        title={contact?.fullName || grownup.name || `${otherKid.name}'s grownup`}
        subtitle={`${otherKid.name}'s grownup`}
      >
        <View
          style={[
            styles.referenceCard,
            contact ? styles.availableCard : styles.attentionCard
          ]}
        >
          <Text style={[styles.referenceTitle, !contact && styles.attentionText]}>
            {contact
              ? "Available in Contacts"
              : reference
                ? "Contact needs attention"
                : "No phone contact linked"}
          </Text>
          <Text style={styles.referenceCopy}>
            {contact
              ? "Contact details remain in the phone's Contacts app; KidLinks keeps only this reference."
              : "Create a new phone contact or link this Grownup to an existing Contacts entry."}
          </Text>
          {reference ? (
            <Text style={styles.healthText}>Reference health: {reference.health}</Text>
          ) : null}
        </View>

        {contact ? (
          <KidLinksButton
            label="Open Phone Contact"
            onPress={() => contactsAdapter.openContact(contact.id)}
          />
        ) : (
          <KidLinksButton label="Create Phone Contact" onPress={createPhoneContact} />
        )}
        <KidLinksButton
          label="Link Existing Contact"
          kind="secondary"
          onPress={() =>
            router.push({
              pathname: "/grownups/edit" as never,
              params: { grownupLinkId: grownupLink.id, ...(myKidId ? { myKidId } : {}) }
            })
          }
        />
      </SectionCard>

      {contact ? (
        <SectionCard title="From Contacts">
          <EntityRow
            title="Phone"
            subtitle={contact.phoneNumbers[0] || "No phone number in Contacts"}
            meta={contact.phoneNumbers[0] ? "Call" : undefined}
            onPress={
              contact.phoneNumbers[0]
                ? () => Linking.openURL(`tel:${contact.phoneNumbers[0]}`)
                : undefined
            }
          />
          <EntityRow
            title="Email"
            subtitle={contact.emails[0] || "No email address in Contacts"}
            meta={contact.emails[0] ? "Email" : undefined}
            onPress={
              contact.emails[0]
                ? () => Linking.openURL(`mailto:${contact.emails[0]}`)
                : undefined
            }
          />
        </SectionCard>
      ) : null}

      <SectionCard title="Relationship">
        <EntityRow
          title="Other Kid"
          subtitle={otherKid.name}
          onPress={() =>
            router.push({
              pathname: "/other-kid/[id]" as never,
              params: { id: otherKid.id, ...(myKidId ? { myKidId } : {}) }
            })
          }
        />
        <EntityRow title="Grownup Link" subtitle={grownupLink.status} />
        {grownupLink.notes ? <Text style={styles.note}>{grownupLink.notes}</Text> : null}
      </SectionCard>

      <SectionCard title="Maintenance">
        <KidLinksButton
          label="Edit Grownup Link"
          kind="secondary"
          onPress={() =>
            router.push({
              pathname: "/grownups/edit" as never,
              params: { grownupLinkId: grownupLink.id, ...(myKidId ? { myKidId } : {}) }
            })
          }
        />
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  referenceCard: {
    borderRadius: 8,
    padding: spacing.md,
    gap: spacing.xs
  },
  availableCard: {
    backgroundColor: colors.chip
  },
  attentionCard: {
    backgroundColor: colors.dangerTint
  },
  referenceTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800"
  },
  referenceCopy: {
    color: colors.slate,
    lineHeight: 20
  },
  healthText: {
    color: colors.slate,
    fontSize: 12,
    fontWeight: "700"
  },
  attentionText: {
    color: colors.danger
  },
  note: {
    color: colors.slate,
    lineHeight: 20
  }
});
