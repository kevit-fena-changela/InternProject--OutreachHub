import { Contact, PaginatedResult, WorkspaceUser } from "./types";

// Role check (same rule as your backend middleware & frontend UI)
export function canModifyContacts(user: WorkspaceUser): boolean {
  return user.role === "Editor";
}

// Sort contacts alphabetically (A–Z) and paginate
export function getPaginatedContacts(
  contacts: Contact[],
  page: number,
  limit: number
): PaginatedResult<Contact> {
  const sorted = [...contacts].sort((a, b) => a.name.localeCompare(b.name));
  const total = sorted.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const start = (page - 1) * limit;
  const items = sorted.slice(start, start + limit);

  return { items, total, page, totalPages };
}

// Filter contacts by tag (used when launching a campaign)
export function filterContactsByTag(contacts: Contact[], tag: string): Contact[] {
  return contacts.filter((c) => c.tags.includes(tag));
}

// Create a contact (blocked for Viewers)
export function addContact(
  user: WorkspaceUser,
  contacts: Contact[],
  newContact: Contact
): Contact[] {
  if (!canModifyContacts(user)) {
    throw new Error(`Access denied: ${user.name} (${user.role}) cannot add contacts.`);
  }
  return [...contacts, newContact];
}
