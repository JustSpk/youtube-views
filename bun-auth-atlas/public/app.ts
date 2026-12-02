// The browser side: send the forms to our API and show the result.

// Small helper: find an element by id (and tell TypeScript its type)
function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`No element with id "${id}"`);
  return el as T;
}

const loginForm = $<HTMLFormElement>("login-form");
const signupForm = $<HTMLFormElement>("signup-form");
const message = $<HTMLParagraphElement>("message");

// ---------- Switch between the Log in and Sign up tabs ----------
function showTab(tab: "login" | "signup"): void {
  loginForm.hidden = tab !== "login";
  signupForm.hidden = tab !== "signup";
  $("show-login").classList.toggle("active", tab === "login");
  $("show-signup").classList.toggle("active", tab === "signup");
  message.textContent = "";
}
$("show-login").addEventListener("click", () => showTab("login"));
$("show-signup").addEventListener("click", () => showTab("signup"));

// ---------- Talk to the API ----------
type AuthResponse = { token?: string; error?: string };

async function sendForm(url: string, form: HTMLFormElement): Promise<void> {
  const body = Object.fromEntries(new FormData(form)); // { email: "...", password: "..." }

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as AuthResponse;

  if (!res.ok || !data.token) {
    message.textContent = data.error ?? "Something went wrong";
    message.className = "message error";
    return;
  }

  localStorage.setItem("token", data.token); // remember the token in the browser
  form.reset();
  await loadProfile();
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault(); // stop the browser from reloading the page
  void sendForm("/api/login", loginForm);
});

signupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  void sendForm("/api/signup", signupForm);
});

// ---------- The protected profile ----------
type Profile = { name: string; email: string; joined: string };

async function loadProfile(): Promise<void> {
  const token = localStorage.getItem("token");
  if (!token) return showLoggedOut();

  const res = await fetch("/api/me", { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) return showLoggedOut(); // token expired or invalid

  const profile = (await res.json()) as Profile;
  $("profile-name").textContent = profile.name;
  $("profile-data").textContent = JSON.stringify(profile, null, 2);
  $("auth-view").hidden = true;
  $("profile-view").hidden = false;
}

function showLoggedOut(): void {
  localStorage.removeItem("token");
  $("auth-view").hidden = false;
  $("profile-view").hidden = true;
}

$("logout").addEventListener("click", showLoggedOut);

// When the page opens, check if we are already logged in
void loadProfile();
