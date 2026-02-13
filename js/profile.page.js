mountNavbar();

const meBox = document.getElementById("meBox");
const usernameEl = document.getElementById("username");
const passwordEl = document.getElementById("password");
const saveBtn = document.getElementById("saveBtn");
const msg = document.getElementById("msg");
const ok = document.getElementById("ok");

function showError(text) {
  msg.style.display = "block";
  msg.textContent = text;
  ok.style.display = "none";
}
function showOk(text) {
  ok.style.display = "block";
  ok.textContent = text;
  msg.style.display = "none";
}

async function init() {
  if (!getToken()) {
    location.href = "/pages/login.html";
    return;
  }
  const data = await apiFetch("/users/me");
  const u = data.user;
  setCurrentUser(u);

  meBox.textContent = `Email: ${u.email} • Role: ${u.role}`;
  usernameEl.value = u.username || "";
}

saveBtn.onclick = async () => {
  try {
    const username = (usernameEl.value || "").trim();
    const password = (passwordEl.value || "").trim();
    const body = { username };
    if (password) body.password = password;

    const data = await apiFetch("/users/me", {
      method: "PUT",
      body: JSON.stringify(body)
    });

    setCurrentUser(data.user);
    passwordEl.value = "";
    showOk("Saved.");
    mountNavbar();
  } catch (e) {
    showError(e.message);
  }
};

init().catch(e => showError(e.message));
