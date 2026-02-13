mountNavbar();

const emailEl = document.getElementById("email");
const passwordEl = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const msg = document.getElementById("msg");

function showError(text) {
  msg.style.display = "block";
  msg.textContent = text;
}

loginBtn.onclick = async () => {
  try {
    msg.style.display = "none";
    const email = (emailEl.value || "").trim();
    const password = (passwordEl.value || "").trim();
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    setToken(data.token);
    setCurrentUser(data.user);
    location.href = "/pages/posts.html";
  } catch (e) {
    showError(e.message);
  }
};
