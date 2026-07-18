/* ============================================================
   AURORA — Authentication pages
   Login · Register · Forgot password
   ============================================================ */
(function (global) {
  "use strict";

  const UI = global.AURORA_UI;
  const S = global.AURORA_STORE;
  const { $, $$, icon, escapeHtml } = UI;

  function nextUrl() {
    const next = UI.param("next");
    if (!next) return "account.html";
    /* only allow same-folder relative targets */
    return /^[\w.-]+\.html(\?[^"']*)?$/.test(next) ? next : "account.html";
  }

  /* ---------- Password visibility ---------- */
  function bindPwToggle() {
    const btn = $("#togglePw");
    if (!btn) return;
    const input = $("#password");
    btn.innerHTML = icon("eye");
    btn.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.innerHTML = icon(show ? "eyeOff" : "eye");
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      input.focus();
    });
  }

  function paintInputIcons() {
    const mail = $("#mailIcon");
    if (mail) mail.innerHTML = icon("mail");
    const lock = $("#lockIcon");
    if (lock) lock.innerHTML = icon("lock");
  }

  /* ---------- Social buttons (demo) ---------- */
  function bindSocial() {
    $$("[data-social]").forEach((btn) => {
      btn.addEventListener("click", () => {
        UI.toast(
          btn.getAttribute("data-social") + " sign-in isn't wired up in this demo — use the email form instead.",
          { type: "info", title: "Demo store" }
        );
      });
    });
  }

  /* ---------- Login ---------- */
  function initLogin() {
    const form = $("#loginForm");
    if (!form) return;

    if (S.isLoggedIn()) {
      UI.toast("You're already signed in.", { type: "info", duration: 2200 });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = UI.validateForm(form, { email: ["email"], password: ["password"] });
      if (!ok) return;

      const btn = form.querySelector('[type="submit"]');
      UI.withLoading(btn, UI.delay(800)).then(() => {
        const user = S.login(form.email.value.trim(), form.password.value);
        UI.toast("Welcome back, " + user.name.split(" ")[0] + ".", {
          type: "success", title: "Signed in",
        });
        setTimeout(() => { location.href = nextUrl(); }, 650);
      });
    });

    ["email", "password"].forEach((name) => {
      const node = form.querySelector('[name="' + name + '"]');
      node.addEventListener("blur", () => {
        if (node.value) UI.validateField(node, [name === "email" ? "email" : "password"]);
      });
    });
  }

  /* ---------- Register ---------- */
  function initRegister() {
    const form = $("#registerForm");
    if (!form) return;

    const pw = $("#password");
    const fill = $("#strengthFill");
    const label = $("#strengthLabel");

    pw.addEventListener("input", () => {
      if (!pw.value) {
        fill.style.width = "0";
        label.textContent = "Use 8+ characters with a mix of letters, numbers and symbols.";
        label.style.color = "";
        return;
      }
      const s = UI.passwordStrength(pw.value);
      fill.style.width = s.pct + "%";
      fill.style.background = s.color;
      label.textContent = "Password strength: " + s.label;
      label.style.color = s.color;
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      let ok = UI.validateForm(form, {
        name: ["required"],
        email: ["email"],
        phone: ["phone"],
        password: ["password"],
      });

      const confirm = $("#confirm");
      const confirmOk = UI.validateField(confirm, [
        (v) => (v === pw.value ? "" : "Passwords don't match."),
      ]);
      if (!confirmOk) ok = false;

      if (!$("#terms").checked) {
        UI.toast("Please accept the terms to continue.", { type: "error", title: "One more thing" });
        ok = false;
      }
      if (!ok) return;

      const btn = form.querySelector('[type="submit"]');
      UI.withLoading(btn, UI.delay(950)).then(() => {
        const user = S.register({
          name: form.name.value.trim(),
          email: form.email.value.trim(),
          phone: form.phone.value.trim(),
        });
        S.updateSettings({ emailOffers: $("#optin").checked });
        UI.toast("Account created. Your 10% welcome code is WELCOME500.", {
          type: "success", title: "Welcome, " + user.name.split(" ")[0], duration: 5000,
        });
        setTimeout(() => { location.href = nextUrl(); }, 800);
      });
    });
  }

  /* ---------- Forgot password ---------- */
  function initForgot() {
    const form = $("#forgotForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!UI.validateForm(form, { email: ["email"] })) return;

      const email = form.email.value.trim();
      const btn = form.querySelector('[type="submit"]');

      UI.withLoading(btn, UI.delay(900)).then(() => {
        $("#forgotCard").innerHTML =
          '<div class="center">' +
            '<div class="confirm-ico" style="width:74px;height:74px;margin-bottom:20px">' + icon("mail") + "</div>" +
            "<h1>Check your inbox</h1>" +
            '<p class="muted mt-1">We\'ve sent a password reset link to <strong>' + escapeHtml(email) + "</strong>. " +
            "It expires in 30 minutes.</p>" +
            '<a class="btn btn-primary btn-block mt-3" href="login.html">Back to sign in</a>' +
            '<button class="btn btn-ghost btn-block mt-2" id="resendBtn">Resend email</button>' +
            '<p class="tiny faint mt-2">Didn\'t get it? Check spam, or write to care@aurora.shop.</p>' +
          "</div>";

        $("#resendBtn").addEventListener("click", (ev) => {
          UI.withLoading(ev.currentTarget, UI.delay(700)).then(() => {
            UI.toast("Reset link sent again to " + email + ".", { type: "success" });
          });
        });
      });
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    global.AURORA_APP.boot({ active: "" });
    paintInputIcons();
    bindPwToggle();
    bindSocial();
    initLogin();
    initRegister();
    initForgot();
  });
})(window);
