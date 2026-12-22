// 1. Setup variables for pagination
let currentPage = 1;
const limit = 5;
let allContacts = [];

// 2. Get HTML elements
const tableBody = document.getElementById("contacts-tbody");
const createBtn = document.getElementById("create-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const pageInfo = document.getElementById("page-info");

// 3. Check user role: hide Create button if user is a Viewer
const user = getCurrentUser();
const role = user ? user.role : "Viewer";
if (role === "Viewer" && createBtn) {
  createBtn.style.display = "none";
}

// 4. Fetch contacts from the real backend API
async function loadContacts() {
  try {
    const response = await apiFetch("/contacts?limit=100");
    if (!response) return; // Redirected to login if 401

    const data = await response.json();

    // Backend returns { contacts, total, page }
    allContacts = (data.contacts || []).sort(function (a, b) {
      return a.name.localeCompare(b.name);
    });

    showPage();
  } catch (error) {
    console.error("Error loading contacts:", error);
    tableBody.innerHTML = "<tr><td colspan='4'>Failed to load contacts.</td></tr>";
  }
}

// 5. Display only the current page's contacts in the table
function showPage() {
  tableBody.innerHTML = "";

  const start = (currentPage - 1) * limit;
  const end = start + limit;
  const pageContacts = allContacts.slice(start, end);
  const totalPages = Math.ceil(allContacts.length / limit) || 1;

  pageContacts.forEach(function (contact) {
    const row = document.createElement("tr");

    // Only show Edit & Delete buttons for Editors
    let editorButtons = "";
    if (role === "Editor") {
      editorButtons = `
        <a class="btn btn-outline btn-small" href="contact-form.html?id=${contact._id}">Edit</a>
        <button class="btn btn-outline btn-small" onclick="deleteContact('${contact._id}')">Delete</button>
      `;
    }

    // Show real tags from MongoDB (or "general" if none)
    const tagsHtml =
      contact.tags && contact.tags.length > 0
        ? contact.tags.map((t) => `<span class="tag">${t}</span>`).join(" ")
        : `<span class="tag">general</span>`;

    row.innerHTML = `
      <td><strong>${contact.name}</strong></td>
      <td>${contact.phone}</td>
      <td>${tagsHtml}</td>
      <td>
        <div class="action-buttons">
          <a class="btn btn-outline btn-small" href="contact-detail.html?id=${contact._id}">View</a>
          ${editorButtons}
        </div>
      </td>
    `;

    tableBody.appendChild(row);
  });

  // Update page text and disable buttons at the first/last page
  pageInfo.textContent = "Page " + currentPage + " of " + totalPages;
  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages;
}

// 6. Delete a contact with a confirmation popup
async function deleteContact(id) {
  const confirmed = confirm("Are you sure you want to delete this contact?");
  if (!confirmed) return;

  try {
    const response = await apiFetch("/contacts/" + id, {
      method: "DELETE"
    });
    if (!response || !response.ok) {
      alert("Could not delete contact.");
      return;
    }

    // Remove the deleted contact from our list and refresh the table
    allContacts = allContacts.filter(function (c) {
      return c._id !== id;
    });

    alert("Contact deleted!");
    showPage();
  } catch (error) {
    console.error("Error deleting contact:", error);
    alert("Could not delete contact.");
  }
}

// 7. Pagination button clicks
prevBtn.addEventListener("click", function () {
  if (currentPage > 1) {
    currentPage--;
    showPage();
  }
});

nextBtn.addEventListener("click", function () {
  const totalPages = Math.ceil(allContacts.length / limit) || 1;
  if (currentPage < totalPages) {
    currentPage++;
    showPage();
  }
});

// Start loading contacts as soon as the page opens
loadContacts();
