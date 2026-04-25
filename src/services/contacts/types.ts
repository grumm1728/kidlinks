import type { ContactRef } from "@/types/models";

export interface ContactsAdapter {
  getAllContacts(): Promise<ContactRef[]>;
  getContactById(id: string): Promise<ContactRef | undefined>;
  searchContacts(query: string): Promise<ContactRef[]>;
  openContact(contactId: string): Promise<void>;
  refreshContacts(): Promise<ContactRef[]>;
}
