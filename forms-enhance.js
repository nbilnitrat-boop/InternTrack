/* =========================================================
   InternTrack – Form experience layer
   Adds: completion progress bar, password show/hide + strength
   meter, match check, drag & drop file zone, valid ticks,
   button ripple. Works on every form, including modal forms
   created later. Does not touch any app logic or element IDs.
========================================================= */
(function () {
  "use strict";

  const FIELD_SEL = "input:not([type=hidden]):not([type=file]), select, textarea";

  function required(form) {
    return Array.from(form.querySelectorAll("[required]")).filter(
      (el) => el.type !== "hidden" && !el.disabled,
    );
  }

  /* ---------- progress bar ---------- */
  function addProgress(form) {
    if (form.querySelector(":scope > .form-progress")) return;
    if (required(form).length < 3) return; // only for longer forms

    const bar = document.createElement("div");
    bar.className = "form-progress";
    bar.innerHTML =
      '<div class="form-progress-top"><span>Form completion</span><b>0%</b></div>' +
      '<div class="form-progress-track"><i></i></div>';
    form.prepend(bar);

    const pct = bar.querySelector("b");
    const fill = bar.querySelector("i");

    const update = () => {
      const fields = required(form);
      if (!fields.length) return;
      const done = fields.filter((el) => {
        if (el.type === "file") return el.files && el.files.length > 0;
        return el.value.trim() !== "" && el.checkValidity();
      }).length;
      const value = Math.round((done / fields.length) * 100);
      pct.textContent = value + "%";
      fill.style.width = value + "%";
      bar.classList.toggle("complete", value === 100);
    };

    form.addEventListener("input", update);
    form.addEventListener("change", update);
    update();
    // catches values that code fills in after the form is shown
    const timer = setInterval(() => {
      if (!document.body.contains(form)) return clearInterval(timer);
      update();
    }, 700);
  }

  /* ---------- password toggle + strength ---------- */
  function strength(value) {
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    return value ? Math.max(1, score) : 0;
  }

  const EYE =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 5.1-5.9M9.9 5.2A10 10 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.2 3.2M1 1l22 22"/></svg>';

  function enhancePassword(input) {
    if (input.closest(".input-wrap")) return;
    const wrap = document.createElement("div");
    wrap.className = "input-wrap";
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pw-toggle";
    btn.setAttribute("aria-label", "Show password");
    btn.innerHTML = EYE;
    wrap.appendChild(btn);
    btn.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.innerHTML = show ? EYE_OFF : EYE;
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });

    if (input.id === "regPassword") {
      const meter = document.createElement("div");
      meter.className = "pw-meter";
      meter.innerHTML =
        '<div class="pw-bars"><i></i><i></i><i></i><i></i></div><span>Use 8+ characters with a mix of letters, numbers and symbols</span>';
      wrap.after(meter);
      const label = meter.querySelector("span");
      const names = ["", "Weak", "Fair", "Good", "Strong"];
      input.addEventListener("input", () => {
        const s = strength(input.value);
        meter.dataset.level = s;
        label.textContent = s
          ? "Password strength: " + names[s]
          : "Use 8+ characters with a mix of letters, numbers and symbols";
      });
    }

    if (input.id === "regConfirmPassword") {
      const note = document.createElement("small");
      note.className = "match-note";
      wrap.after(note);
      const pw = document.getElementById("regPassword");
      const check = () => {
        if (!input.value) { note.textContent = ""; note.className = "match-note"; return; }
        const ok = pw && pw.value === input.value;
        note.textContent = ok ? "✓ Passwords match" : "Passwords don’t match yet";
        note.className = "match-note " + (ok ? "ok" : "bad");
      };
      input.addEventListener("input", check);
      pw && pw.addEventListener("input", check);
    }
  }

  /* ---------- file drop zone ---------- */
  function formatSize(bytes) {
    return bytes > 1048576
      ? (bytes / 1048576).toFixed(1) + " MB"
      : Math.max(1, Math.round(bytes / 1024)) + " KB";
  }

  function enhanceFile(input) {
    if (input.closest(".dropzone")) return;
    const zone = document.createElement("label");
    zone.className = "dropzone";
    zone.setAttribute("for", input.id);
    zone.innerHTML =
      '<span class="dz-icon"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M6 10l6-6 6 6M4 20h16"/></svg></span>' +
      '<span class="dz-text"><b>Click to upload</b> or drag &amp; drop</span>' +
      '<span class="dz-file"></span>';
    input.parentNode.insertBefore(zone, input);
    zone.appendChild(input);
    input.classList.add("dz-input");

    const out = zone.querySelector(".dz-file");
    const render = () => {
      const f = input.files && input.files[0];
      zone.classList.toggle("has-file", !!f);
      out.textContent = f ? "📄 " + f.name + "  ·  " + formatSize(f.size) : "";
    };
    input.addEventListener("change", render);
    ["dragenter", "dragover"].forEach((t) =>
      zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.add("drag"); }));
    ["dragleave", "drop"].forEach((t) =>
      zone.addEventListener(t, () => zone.classList.remove("drag")));
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      if (e.dataTransfer && e.dataTransfer.files.length) {
        input.files = e.dataTransfer.files;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }

  /* ---------- valid tick ---------- */
  function trackValidity(form) {
    const mark = (el) => {
      if (!el.matches || !el.matches(FIELD_SEL) || el.readOnly) return;
      const ok = el.value.trim() !== "" && el.checkValidity();
      el.classList.toggle("is-valid", ok && el.tagName !== "SELECT");
    };
    form.addEventListener("input", (e) => mark(e.target));
    form.addEventListener("blur", (e) => mark(e.target), true);
  }

  function enhanceForm(form) {
    if (form.dataset.enhanced) return;
    form.dataset.enhanced = "1";
    addProgress(form);
    form.querySelectorAll('input[type="password"]').forEach(enhancePassword);
    form.querySelectorAll('input[type="file"]').forEach(enhanceFile);
    trackValidity(form);
  }

  function scan(root) {
    (root || document)
      .querySelectorAll("form.form-stack, form.pro-form")
      .forEach(enhanceForm);
  }

  /* ---------- button ripple ---------- */
  document.addEventListener("pointerdown", (event) => {
    const btn = event.target.closest(".btn, .btn-google");
    if (!btn || btn.disabled) return;
    const rect = btn.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.className = "ripple";
    const size = Math.max(rect.width, rect.height);
    dot.style.cssText =
      "width:" + size + "px;height:" + size + "px;left:" +
      (event.clientX - rect.left - size / 2) + "px;top:" +
      (event.clientY - rect.top - size / 2) + "px";
    btn.appendChild(dot);
    setTimeout(() => dot.remove(), 650);
  });

  /* ---------- start ---------- */
  function start() {
    scan(document);
    new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 1) scan(n.matches && n.matches("form") ? n.parentNode : n);
        });
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
