// 1. Role check: Viewers cannot open the Create/Edit form
const user = getCurrentUser();
if (!user || user.role === "Viewer") {
  alert("Viewers do not have permission to create or edit contacts.");
  window.location.href = "contacts.html";
}

// 2. Check if there is an ID in the URL (Edit mode vs Create mode)
const params = new URLSearchParams(window.location.search);
const contactId = params.get("id");

// 3. Get HTML elements
const formTitle = document.getElementById("form-title");
const contactForm = document.getElementById("contact-form");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const tagsInput = document.getElementById("tags");

// 4. If we are in Edit mode, load the existing contact into the form
async function loadContactForEdit() {
  formTitle.textContent = "Update Contact";

  try {
    const response = await apiFetch("/contacts/" + contactId);
    if (!response) return; // Redirected to login if 401

    if (!response.ok) {
      alert("Could not load contact details.");
      return;
    }

    const contact = await response.json();

    nameInput.value = contact.name || "";
    phoneInput.value = contact.phone || "";
    emailInput.value = contact.email || "";
    tagsInput.value = contact.tags ? contact.tags.join(", ") : "";
  } catch (error) {
    console.error("Error loading contact:", error);
    alert("Could not load contact details.");
  }
}

if (contactId) {
  loadContactForEdit();
}

// 5. Handle form submit (POST for Create, PUT for Update)
contactForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  // Convert comma-separated tags (e.g. "vip, lead") into an array for MongoDB
  const tagsArray = tagsInput.value
    .split(",")
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  const contactData = {
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    tags: tagsArray
  };

  try {
    const endpoint = contactId ? "/contacts/" + contactId : "/contacts";
    const method = contactId ? "PUT" : "POST";

    const response = await apiFetch(endpoint, {
      method: method,
      body: JSON.stringify(contactData)
    });
    if (!response) return;

    const savedContact = await response.json();

    if (!response.ok) {
      alert(savedContact.message || "Could not save contact.");
      return;
    }

    alert(contactId ? "Contact updated!" : "Contact created!");

    // Go to the details page after saving (MongoDB uses _id)
    const nextId = contactId || savedContact._id;
    window.location.href = "contact-detail.html?id=" + nextId;
  } catch (error) {
    console.error("Error saving contact:", error);
    alert("Could not save contact.");
  }
});
