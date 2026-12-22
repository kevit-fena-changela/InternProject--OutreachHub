// 1. Role check: Viewers cannot open the Create/Edit form
if (getUserRole() === "Viewer") {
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
    const response = await fetch(API_URL + "/" + contactId, {
      headers: getAuthHeaders()
    });
    const contact = await response.json();

    nameInput.value = contact.name || "";
    phoneInput.value = contact.phone || "";
    emailInput.value = contact.email || "";
    tagsInput.value = "general";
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

  const contactData = {
    name: nameInput.value,
    phone: phoneInput.value,
    email: emailInput.value,
    tags: tagsInput.value
  };

  try {
    let url = API_URL;
    let method = "POST";

    if (contactId) {
      url = API_URL + "/" + contactId;
      method = "PUT";
    }

    const response = await fetch(url, {
      method: method,
      headers: getAuthHeaders(),
      body: JSON.stringify(contactData)
    });

    const savedContact = await response.json();

    alert(contactId ? "Contact updated!" : "Contact created!");

    // Go to the details page after saving
    const nextId = contactId || savedContact.id;
    window.location.href = "contact-detail.html?id=" + nextId;
  } catch (error) {
    console.error("Error saving contact:", error);
    alert("Could not save contact.");
  }
});
