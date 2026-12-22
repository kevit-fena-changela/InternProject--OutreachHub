const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if (!email || !password) {
    alert("Please enter both email and password.");
    return;
  }

  // Save demo JWT token and default role in localStorage
  localStorage.setItem("token", "demo-jwt-token-12345");
  localStorage.setItem("userEmail", email);
  localStorage.setItem("role", "Editor");

  window.location.href = "home.html";
});
