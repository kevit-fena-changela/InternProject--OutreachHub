const loginForm = document.querySelector("form");

loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const email = document.querySelector('input[type="email"]').value.trim();
  const password = document.querySelector('input[type="password"]').value;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Login failed");
      return;
    }

    // Save real JWT token + user info
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    // Redirect to contacts page
    window.location.href = "contacts.html";
  } catch (err) {
    console.error("Login error:", err);
    alert("Could not connect to server. Is node server.js running?");
  }
});
