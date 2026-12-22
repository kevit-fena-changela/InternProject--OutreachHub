"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canModifyContacts = canModifyContacts;
exports.getPaginatedContacts = getPaginatedContacts;
exports.filterContactsByTag = filterContactsByTag;
exports.addContact = addContact;
// Role check (same rule as your backend middleware & frontend UI)
function canModifyContacts(user) {
    return user.role === "Editor";
}
// Sort contacts alphabetically (A–Z) and paginate
function getPaginatedContacts(contacts, page, limit) {
    const sorted = [...contacts].sort((a, b) => a.name.localeCompare(b.name));
    const total = sorted.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const start = (page - 1) * limit;
    const items = sorted.slice(start, start + limit);
    return { items, total, page, totalPages };
}
// Filter contacts by tag (used when launching a campaign)
function filterContactsByTag(contacts, tag) {
    return contacts.filter((c) => c.tags.includes(tag));
}
// Create a contact (blocked for Viewers)
function addContact(user, contacts, newContact) {
    if (!canModifyContacts(user)) {
        throw new Error(`Access denied: ${user.name} (${user.role}) cannot add contacts.`);
    }
    return [...contacts, newContact];
}
