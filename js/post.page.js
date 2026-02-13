mountNavbar();

const postId = qs("id");
const postBox = document.getElementById("postBox");
const commentsBox = document.getElementById("commentsBox");
const likeBtn = document.getElementById("likeBtn");
const sendCommentBtn = document.getElementById("sendCommentBtn");
const commentText = document.getElementById("commentText");
const msg = document.getElementById("msg");
const formHint = document.getElementById("formHint");

let currentPost = null;

function showError(text) {
  msg.style.display = "block";
  msg.textContent = text;
}
function clearError() {
  msg.style.display = "none";
  msg.textContent = "";
}

function renderPost(p) {
  const tags = (p.tags || []).map(t => `<span class="tag">#${escapeHtml(t)}</span>`).join("");
  const img = p.imageUrl ? `<img src="${p.imageUrl}" alt="post image" style="width:100%; border-radius:14px; border:1px solid var(--line); margin-top:10px;">` : "";
  return `
    <h2 style="margin:0;">${escapeHtml(p.title)}</h2>
    <div class="meta" style="margin-top:8px;">
      <span>by <strong>${escapeHtml(p.author?.username || "Unknown")}</strong></span>
      <span>• ${fmtDate(p.createdAt)}</span>
      <span>• ❤ <strong id="likesCount">${p.likesCount || 0}</strong></span>
      <span>• 💬 <strong>${p.commentsCount || 0}</strong></span>
    </div>
    ${img}
    <div class="hr"></div>
    <div style="white-space:pre-wrap; line-height:1.55;">${escapeHtml(p.content)}</div>
    <div class="hr"></div>
    <div class="tags">${tags || `<span class="small-muted">No tags</span>`}</div>
    <div class="row" style="margin-top:12px; justify-content:flex-end;">
      <a class="btn small" href="/pages/edit-post.html?id=${p._id}">Edit</a>
    </div>
  `;
}

function renderComment(c) {
  return `
    <div class="panel" style="padding:12px;">
      <div class="meta">
        <span><strong>${escapeHtml(c.author?.username || "Unknown")}</strong></span>
        <span>• ${fmtDate(c.createdAt)}</span>
      </div>
      <div style="white-space:pre-wrap; line-height:1.5; margin-top:6px;">${escapeHtml(c.text)}</div>
    </div>
  `;
}

async function load() {
  try {
    clearError();
    if (!postId) throw new Error("No post id");
    const data = await apiFetch(`/posts/${postId}`);
    currentPost = data.post;
    postBox.innerHTML = renderPost(data.post);
    commentsBox.innerHTML = (data.comments || []).map(renderComment).join("") || `<div class="small-muted">No comments yet.</div>`;
  } catch (e) {
    showError(e.message);
  }
}

likeBtn.onclick = async () => {
  try {
    clearError();
    if (!getToken()) throw new Error("Login first to like");
    const data = await apiFetch(`/posts/${postId}/like`, { method: "POST" });
    const el = document.getElementById("likesCount");
    if (el) el.textContent = String(data.likesCount ?? 0);
    likeBtn.textContent = data.liked ? "❤ Liked" : "❤ Like";
  } catch (e) {
    showError(e.message);
  }
};

sendCommentBtn.onclick = async () => {
  try {
    clearError();
    if (!getToken()) throw new Error("Login first to comment");
    const text = (commentText.value || "").trim();
    if (!text) throw new Error("Write something");
    const c = await apiFetch(`/posts/${postId}/comments`, {
      method: "POST",
      body: JSON.stringify({ text })
    });
    commentText.value = "";
    commentsBox.insertAdjacentHTML("afterbegin", renderComment(c));
    formHint.textContent = "Comment added.";
  } catch (e) {
    showError(e.message);
  }
};

(async function init(){
  if (!getToken()) {
    formHint.textContent = "To comment/like you must login.";
  }
  await load();
})();
