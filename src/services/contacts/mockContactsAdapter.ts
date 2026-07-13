import { Alert } from "react-native";

import type {
  ContactsAdapter,
  CreateExternalContactInput,
  ExternalContact
} from "@/services/contacts/types";

const contacts: ExternalContact[] = [
  {
    id: "mock-contact-1",
    fullName: "Maya Patel",
    phoneNumbers: ["(415) 555-0101"],
    emails: ["maya.patel@example.com"]
  },
  {
    id: "mock-contact-2",
    fullName: "Chris Kim",
    phoneNumbers: ["(415) 555-0102"],
    emails: ["chris.kim@example.com"]
  },
  {
    id: "mock-contact-3",
    fullName: "Elena Garcia",
    phoneNumbers: ["(415) 555-0103"],
    emails: ["elena.garcia@example.com"]
  }
];

export class MockContactsAdapter implements ContactsAdapter {
  async getAllContacts(): Promise<ExternalContact[]> {
    return [...contacts];
  }

  async getContactById(id: string): Promise<ExternalContact | undefined> {
    return contacts.find((contact) => contact.id === id);
  }

  async searchContacts(query: string): Promise<ExternalContact[]> {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [...contacts];
    return contacts.filter((contact) => {
      return (
        contact.fullName.toLowerCase().includes(normalized) ||
        contact.phoneNumbers.join(" ").toLowerCase().includes(normalized) ||
        contact.emails.join(" ").toLowerCase().includes(normalized)
      );
    });
  }

  async createContact(input: CreateExternalContactInput): Promise<ExternalContact> {
    const contact: ExternalContact = {
      id: `mock-contact-${Math.random().toString(36).slice(2, 10)}`,
      fullName: input.fullName.trim() || "New grownup",
      phoneNumbers: [],
      emails: []
    };
    contacts.push(contact);
    Alert.alert("Contact Created", `${contact.fullName} is now available in the mock Contacts app.`);
    return contact;
  }

  async openContact(contactId: string): Promise<void> {
    const match = contacts.find((contact) => contact.id === contactId);
    Alert.alert(
      "Open Contact",
      match
        ? `${match.fullName} would open in the phone's Contacts app.`
        : "This contact is no longer available in the phone's Contacts app."
    );
  }
}
