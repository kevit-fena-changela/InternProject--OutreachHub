// Check if user is logged in when any page loads
checkAuth();

// Handle Logout click
const logoutLink = document.querySelector(".logout-link");

if (logoutLink) {
  logoutLink.addEventListener("click", function (event) {
    event.preventDefault();

    // Remove saved login data
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("role");

    // Go back to login page
    window.location.href = "login.html";
  });
}
