const API_BASE_URL = "http://127.0.0.1:8000/api";

// Helper to get the saved JWT token
function getToken() {
  return localStorage.getItem("token");
}

// Helper to get the logged-in user object (name, role, workspaceName)
function getCurrentUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

// Helper for authenticated API calls
async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  // If token expired or missing, redirect to login
  if (response.status === 401) {
    localStorage.clear();
    window.location.href = "login.html";
    return null;
  }

  return response;
}