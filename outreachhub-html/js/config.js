// 1. Base API URL
const API_URL = "https://jsonplaceholder.typicode.com/users";

// 2. Get saved token from browser storage
function getToken() {
  return localStorage.getItem("token");
}

// 3. Get saved user role ("Editor" or "Viewer")
function getUserRole() {
  return localStorage.getItem("role") || "Viewer";
}

// 4. Protect pages: if user is not logged in, send them to login.html
function checkAuth() {
  const token = getToken();
  if (!token) {
    window.location.href = "login.html";
  }
}

// 5. Common headers for API requests (includes JWT token)
function getAuthHeaders() {
  return {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + getToken()
  };
}
