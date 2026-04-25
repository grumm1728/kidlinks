import { Alert } from "react-native";

import { seedData } from "@/data/seed";
import type { ContactRef } from "@/types/models";
import type { ContactsAdapter } from "@/services/contacts/types";

const contacts = seedData.contacts;

export class MockContactsAdapter implements ContactsAdapter {
  async getAllContacts(): Promise<ContactRef[]> {
    return contacts;
  }

  async getContactById(id: string): Promise<ContactRef | undefined> {
    return contacts.find((contact) => contact.id === id);
  }

  async searchContacts(query: string): Promise<ContactRef[]> {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return contacts;
    return contacts.filter((contact) => {
      return (
        contact.fullName.toLowerCase().includes(normalized) ||
        contact.phoneNumbers.join(" ").toLowerCase().includes(normalized) ||
        contact.emails.join(" ").toLowerCase().includes(normalized)
      );
    });
  }

  async openContact(contactId: string): Promise<void> {
    const match = contacts.find((contact) => contact.id === contactId);
    Alert.alert(
      "Native Contacts Later",
      match
        ? `A future native adapter will open ${match.fullName} in Apple Contacts.`
        : "A future native adapter will open this contact in Apple Contacts."
    );
  }

  async refreshContacts(): Promise<ContactRef[]> {
    return contacts.map((contact) => ({
      ...contact,
      lastSyncedAt: new Date().toISOString()
    }));
  }
}
