mountNavbar();

const grid = document.getElementById("postsGrid");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const searchInput = document.getElementById("searchInput");
const tagSelect = document.getElementById("tagSelect");
const searchBtn = document.getElementById("searchBtn");
const msg = document.getElementById("msg");

let page = 1;
let q = "";
let tag = "";
let done = false;

function showError(text) {
  msg.style.display = "block";
  msg.textContent = text;
}
function clearError() {
  msg.style.display = "none";
  msg.textContent = "";
}

function renderCard(p) {
  const tags = (p.tags || []).slice(0, 6).map(t => `<span class="tag" data-tag="${escapeHtml(t)}">#${escapeHtml(t)}</span>`).join("");
  const img = p.imageUrl ? `<img src="${p.imageUrl}" alt="post image" style="width:100%; border-radius:14px; border:1px solid var(--line);">` : "";
  return `
    <article class="card">
      ${img}
      <h3><a href="/pages/post.html?id=${p._id}">${escapeHtml(p.title)}</a></h3>
      <div class="meta">
        <span>by <strong>${escapeHtml(p.author?.username || "Unknown")}</strong></span>
        <span>• ${fmtDate(p.createdAt)}</span>
      </div>
      <div class="kpi">
        <span>❤ <strong>${p.likesCount || 0}</strong></span>
        <span>💬 <strong>${p.commentsCount || 0}</strong></span>
      </div>
      <div class="tags">${tags || `<span class="small-muted">No tags</span>`}</div>
    </article>
  `;
}

async function loadTags() {
  const data = await apiFetch("/posts/tags");
  const items = data.items || [];
  for (const t of items) {
    const opt = document.createElement("option");
    opt.value = t;
    opt.textContent = `#${t}`;
    tagSelect.appendChild(opt);
  }
}

async function loadPage(reset = false) {
  try {
    clearError();
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = "Loading...";

    if (reset) {
      page = 1;
      done = false;
      grid.innerHTML = "";
    }
    if (done) return;

    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "6");
    if (q) params.set("q", q);
    if (tag) params.set("tag", tag);

    const data = await apiFetch(`/posts?${params.toString()}`);
    const items = data.items || [];

    if (items.length === 0 && page === 1) {
      grid.innerHTML = `<div class="small-muted">No posts found.</div>`;
      done = true;
    } else {
      grid.insertAdjacentHTML("beforeend", items.map(renderCard).join(""));
    }

    // tag click inside cards
    grid.querySelectorAll("[data-tag]").forEach(el => {
      el.onclick = () => {
        tagSelect.value = el.getAttribute("data-tag");
        tag = tagSelect.value;
        loadPage(true);
      };
    });

    if (page >= (data.pages || 1)) {
      done = true;
      loadMoreBtn.style.display = "none";
    } else {
      loadMoreBtn.style.display = "inline-block";
      loadMoreBtn.disabled = false;
      loadMoreBtn.textContent = "Load more";
      page += 1;
    }
  } catch (e) {
    showError(e.message);
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent = "Load more";
  }
}

searchBtn.onclick = () => {
  q = (searchInput.value || "").trim();
  tag = (tagSelect.value || "").trim();
  loadMoreBtn.style.display = "inline-block";
  loadPage(true);
};

tagSelect.onchange = () => {
  tag = (tagSelect.value || "").trim();
  loadMoreBtn.style.display = "inline-block";
  loadPage(true);
};

loadMoreBtn.onclick = () => loadPage(false);

(async function init(){
  await loadTags();
  await loadPage(true);
})();
