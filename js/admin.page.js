mountNavbar();

const msg = document.getElementById("msg");
const usersTBody = document.querySelector("#usersTable tbody");
const postsTBody = document.querySelector("#postsTable tbody");
const postsSearch = document.getElementById("postsSearch");
const postsSearchBtn = document.getElementById("postsSearchBtn");

function showError(text) {
  msg.style.display = "block";
  msg.textContent = text;
}
function clearError() {
  msg.style.display = "none";
  msg.textContent = "";
}

async function requireAdmin() {
  if (!getToken()) {
    location.href = "/pages/login.html";
    return null;
  }
  const me = await apiFetch("/users/me");
  if (me.user.role !== "admin") {
    showError("Admin only.");
    return null;
  }
  return me.user;
}

function userRow(u) {
  return `
    <tr data-id="${u._id}">
      <td>${escapeHtml(u.username)}</td>
      <td>${escapeHtml(u.email)}</td>
      <td>
        <select class="input roleSel" style="padding:8px; width:140px;">
          <option value="user" ${u.role === "user" ? "selected" : ""}>user</option>
          <option value="admin" ${u.role === "admin" ? "selected" : ""}>admin</option>
        </select>
      </td>
      <td>${fmtDate(u.createdAt)}</td>
      <td>
        <button class="btn small danger delUserBtn">Delete</button>
      </td>
    </tr>
  `;
}

function postRow(p) {
  return `
    <tr data-id="${p._id}">
      <td><a href="/pages/post.html?id=${p._id}">${escapeHtml(p.title)}</a></td>
      <td>${escapeHtml(p.author?.username || "Unknown")}</td>
      <td>${fmtDate(p.createdAt)}</td>
      <td>${p.likesCount || 0}</td>
      <td>${p.commentsCount || 0}</td>
      <td>
        <button class="btn small danger delPostBtn">Delete</button>
      </td>
    </tr>
  `;
}

async function loadUsers() {
  const data = await apiFetch("/users");
  usersTBody.innerHTML = (data.items || []).map(userRow).join("");

  usersTBody.querySelectorAll("tr").forEach(tr => {
    const id = tr.getAttribute("data-id");

    tr.querySelector(".roleSel").onchange = async (e) => {
      try {
        clearError();
        const role = e.target.value;
        await apiFetch(`/users/${id}/role`, {
          method: "PUT",
          body: JSON.stringify({ role })
        });
      } catch (err) {
        showError(err.message);
      }
    };

    tr.querySelector(".delUserBtn").onclick = async () => {
      try {
        clearError();
        if (!confirm("Delete this user?")) return;
        await apiFetch(`/users/${id}`, { method: "DELETE" });
        tr.remove();
      } catch (err) {
        showError(err.message);
      }
    };
  });
}

async function loadPosts(q="") {
  const params = new URLSearchParams({ page: "1", limit: "12" });
  if (q) params.set("q", q);
  const data = await apiFetch(`/posts?${params.toString()}`);
  postsTBody.innerHTML = (data.items || []).map(postRow).join("");

  postsTBody.querySelectorAll("tr").forEach(tr => {
    const id = tr.getAttribute("data-id");
    tr.querySelector(".delPostBtn").onclick = async () => {
      try {
        clearError();
        if (!confirm("Delete this post?")) return;
        await apiFetch(`/posts/${id}`, { method: "DELETE" });
        tr.remove();
      } catch (err) {
        showError(err.message);
      }
    };
  });
}

postsSearchBtn.onclick = () => loadPosts((postsSearch.value || "").trim());

(async function init(){
  try {
    await requireAdmin();
    await loadUsers();
    await loadPosts("");
  } catch (e) {
    showError(e.message);
  }
})();
