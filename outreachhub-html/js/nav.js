// 1. Check if user is logged in when any page loads
if (!getToken() || !getCurrentUser()) {
  window.location.href = "login.html";
}

// 2. Handle Logout click
const logoutLink = document.querySelector(".logout-link");

if (logoutLink) {
  logoutLink.addEventListener("click", function (event) {
    event.preventDefault();

    // Remove saved login data
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Go back to login page
    window.location.href = "login.html";
  });
}
