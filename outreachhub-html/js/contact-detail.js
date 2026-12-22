// 1. Read the contact ID from the URL (e.g. contact-detail.html?id=67a1...)
const params = new URLSearchParams(window.location.search);
const contactId = params.get("id");

// If no ID is in the URL, go back to the contacts list
if (!contactId) {
  window.location.href = "contacts.html";
}

// 2. Get HTML elements
const nameEl = document.getElementById("detail-name");
const phoneEl = document.getElementById("detail-phone");
const emailEl = document.getElementById("detail-email");
const editBtn = document.getElementById("edit-btn");
const deleteBtn = document.getElementById("delete-btn");

// 3. Role check: hide Update & Delete buttons for Viewers
const user = getCurrentUser();
const role = user ? user.role : "Viewer";
if (role === "Viewer") {
  editBtn.style.display = "none";
  deleteBtn.style.display = "none";
} else {
  // Point the Update button to this exact contact's edit form
  editBtn.href = "contact-form.html?id=" + contactId;
}

// 4. Fetch this single contact from the real backend API
async function loadContactDetails() {
  try {
    const response = await apiFetch("/contacts/" + contactId);
    if (!response) return; // Redirected to login if 401

    if (!response.ok) {
      nameEl.textContent = "Contact not found.";
      return;
    }

    const contact = await response.json();

    nameEl.textContent = contact.name || "";
    phoneEl.textContent = contact.phone || "";
    emailEl.textContent = contact.email || "—";
  } catch (error) {
    console.error("Error loading contact:", error);
    nameEl.textContent = "Failed to load contact.";
  }
}

// 5. Delete button with confirmation popup
deleteBtn.addEventListener("click", async function () {
  const confirmed = confirm("Are you sure you want to delete this contact?");
  if (!confirmed) return;

  try {
    const response = await apiFetch("/contacts/" + contactId, {
      method: "DELETE"
    });
    if (!response || !response.ok) {
      alert("Could not delete contact.");
      return;
    }

    alert("Contact deleted!");
    // Navigate back to the list page after deleting
    window.location.href = "contacts.html";
  } catch (error) {
    console.error("Error deleting contact:", error);
    alert("Could not delete contact.");
  }
});

// Load the contact as soon as the page opens
loadContactDetails();
