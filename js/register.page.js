mountNavbar();

const usernameEl = document.getElementById("username");
const emailEl = document.getElementById("email");
const passwordEl = document.getElementById("password");
const registerBtn = document.getElementById("registerBtn");
const msg = document.getElementById("msg");

function showError(text) {
  msg.style.display = "block";
  msg.textContent = text;
}

registerBtn.onclick = async () => {
  try {
    msg.style.display = "none";
    const username = (usernameEl.value || "").trim();
    const email = (emailEl.value || "").trim();
    const password = (passwordEl.value || "").trim();

    const data = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password })
    });
    setToken(data.token);
    setCurrentUser(data.user);
    location.href = "/pages/posts.html";
  } catch (e) {
    showError(e.message);
  }
};
