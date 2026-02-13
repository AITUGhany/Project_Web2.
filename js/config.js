const API_BASE = "/api";

function getToken() {
  return localStorage.getItem("token");
}
function setToken(token) {
  if (token) localStorage.setItem("token", token);
  else localStorage.removeItem("token");
}
function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
}
function setCurrentUser(user) {
  if (user) localStorage.setItem("user", JSON.stringify(user));
  else localStorage.removeItem("user");
}

async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/json");

  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  // If body is not FormData, we send JSON by default
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }

  if (!res.ok) {
    const msg = data?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString();
}

function qs(name) {
  return new URLSearchParams(location.search).get(name);
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function mountNavbar() {
  const nav = document.getElementById("navbar");
  if (!nav) return;

  const user = getCurrentUser();
  const isAuthed = !!getToken() && !!user;

  nav.innerHTML = `
    <div class="nav-left">
      <a class="brand" href="/pages/posts.html">Blog</a>
      <a href="/pages/posts.html">Posts</a>
      <a href="/pages/create-post.html">Create</a>
    </div>
    <div class="nav-right">
      ${isAuthed ? `<span class="chip">Hi, ${escapeHtml(user.username)}</span>` : ``}
      ${user?.role === "admin" ? `<a href="/pages/admin.html">Admin</a>` : ``}
      ${isAuthed ? `<a href="/pages/profile.html">Profile</a>` : `<a href="/pages/login.html">Login</a>`}
      ${isAuthed ? `<button id="logoutBtn" class="btn small">Logout</button>` : `<a href="/pages/regis.html" class="btn small">Register</a>`}
    </div>
  `;

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      setToken(null);
      setCurrentUser(null);
      location.href = "/pages/login.html";
    };
  }
}
