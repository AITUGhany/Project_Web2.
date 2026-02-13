mountNavbar();

const isEdit = location.pathname.endsWith("edit-post.html");
const postId = qs("id");

const titleEl = document.getElementById("title");
const contentEl = document.getElementById("content");
const tagsEl = document.getElementById("tags");
const imageEl = document.getElementById("image");
const publishBtn = document.getElementById("publishBtn");
const msg = document.getElementById("msg");

function showError(text) {
  msg.style.display = "block";
  msg.textContent = text;
}
function clearError() {
  msg.style.display = "none";
  msg.textContent = "";
}

async function requireLogin() {
  if (!getToken()) {
    location.href = "/pages/login.html";
    return false;
  }
  return true;
}

async function loadPost() {
  const data = await apiFetch(`/posts/${postId}`);
  const p = data.post;
  titleEl.value = p.title || "";
  contentEl.value = p.content || "";
  tagsEl.value = (p.tags || []).join(", ");
}

publishBtn.onclick = async () => {
  try {
    clearError();
    if (!await requireLogin()) return;

    const title = (titleEl.value || "").trim();
    const content = (contentEl.value || "").trim();
    const tags = (tagsEl.value || "").trim();

    if (!title || !content) throw new Error("Title and content required");

    const fd = new FormData();
    fd.append("title", title);
    fd.append("content", content);
    fd.append("tags", tags);
    if (imageEl.files && imageEl.files[0]) fd.append("image", imageEl.files[0]);

    if (isEdit) {
      if (!postId) throw new Error("No post id");
      await apiFetch(`/posts/${postId}`, { method: "PUT", body: fd });
      location.href = `/pages/post.html?id=${postId}`;
    } else {
      const created = await apiFetch(`/posts`, { method: "POST", body: fd });
      location.href = `/pages/post.html?id=${created._id}`;
    }
  } catch (e) {
    showError(e.message);
  }
};

(async function init(){
  if (!getToken()) {
    showError("You must login first.");
    publishBtn.disabled = true;
    return;
  }
  if (isEdit) {
    if (!postId) {
      showError("No post id");
      publishBtn.disabled = true;
      return;
    }
    await loadPost();
  }
})();
