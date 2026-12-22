"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const contactService_1 = require("./contactService");
const editor = {
    id: "u1",
    workspaceId: "ws1",
    name: "Fena Patel",
    email: "fena@techcorp.com",
    role: "Editor"
};
const viewer = {
    id: "u2",
    workspaceId: "ws1",
    name: "Test Viewer",
    email: "viewer@techcorp.com",
    role: "Viewer"
};
let contacts = [
    { id: "c1", workspaceId: "ws1", name: "Rohan Mehta", phone: "9876543210", tags: ["vip", "lead"] },
    { id: "c2", workspaceId: "ws1", name: "Aarav Shah", phone: "9876543211", tags: ["general"] },
    { id: "c3", workspaceId: "ws1", name: "Meera Joshi", phone: "9876543212", tags: ["vip"] }
];
// 1. Editor adds a new contact
contacts = (0, contactService_1.addContact)(editor, contacts, {
    id: "c4",
    workspaceId: "ws1",
    name: "Dev Patel",
    phone: "9876543213",
    tags: ["vip"]
});
console.log("Total contacts after Editor add:", contacts.length);
// 2. Paginated A–Z list (page 1, limit 2)
const page1 = (0, contactService_1.getPaginatedContacts)(contacts, 1, 2);
console.log("Page 1 (A–Z):", page1.items.map((c) => c.name));
// 3. Filter VIP contacts for a campaign
const vipContacts = (0, contactService_1.filterContactsByTag)(contacts, "vip");
console.log("VIP contacts:", vipContacts.map((c) => c.name));
// 4. Viewer tries to add a contact (should be blocked)
try {
    (0, contactService_1.addContact)(viewer, contacts, {
        id: "c5",
        workspaceId: "ws1",
        name: "Blocked Contact",
        phone: "9999999999",
        tags: []
    });
}
catch (err) {
    console.log("Role check passed ->", err.message);
}
