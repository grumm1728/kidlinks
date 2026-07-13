export interface ExternalContact {
  id: string;
  fullName: string;
  phoneNumbers: string[];
  emails: string[];
  imageUri?: string;
}

export interface CreateExternalContactInput {
  fullName: string;
}

export interface ContactsAdapter {
  getAllContacts(): Promise<ExternalContact[]>;
  getContactById(id: string): Promise<ExternalContact | undefined>;
  searchContacts(query: string): Promise<ExternalContact[]>;
  createContact(input: CreateExternalContactInput): Promise<ExternalContact>;
  openContact(contactId: string): Promise<void>;
}
