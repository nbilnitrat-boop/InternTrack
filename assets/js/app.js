"use strict";

/* =========================================================
   INTERNTRACK - MAIN APPLICATION
   Firebase Authentication Integration
========================================================= */

/* =========================================================
   1. LOCAL STORAGE
========================================================= */

const STORAGE_KEYS = {
  user: "interntrack_user",
};

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error("Could not read local storage:", key, error);
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let jobs = [];
let applications = [];
let applicationsLoadVersion = 0;
let jobsLoadVersion = 0;
let companyVerifications = [];
let user = null;

function saveUser() {
  if (user) {
    writeStorage(STORAGE_KEYS.user, user);
  } else {
    localStorage.removeItem(STORAGE_KEYS.user);
  }
}

/* =========================================================
   2. GENERAL HELPERS
========================================================= */

const $ = (id) => document.getElementById(id);

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character];
  });
}

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(value + "T00:00:00");

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function toast(message) {
  const element = $("toast");
  if (!element) return;

  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toast.timeout);

  toast.timeout = setTimeout(() => {
    element.classList.remove("show");
  }, 3000);
}

function showModal(content) {
  const modal = $("modal");
  const modalContent = $("modalContent");

  if (!modal || !modalContent) return;

  modalContent.innerHTML = content;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  const modal = $("modal");
  if (!modal) return;

  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
}

/* =========================================================
   3. NAVIGATION
========================================================= */

const validPages = [
  "home",
  "about",
  "opportunities",
  "login",
  "register",
  "company-register",
  "student",
  "company",
  "my-applications",
  "profile",
  "detail",
  "apply",
  "admin",
];

function closeMobileNav() {
  const nav = $("mainNav");
  const toggle = $("mobileToggle");

  nav?.classList.remove("open");

  if (toggle) {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation menu");
    toggle.innerHTML = "&#9776;";
  }
}

function go(page) {
  if (!validPages.includes(page)) {
    page = "not-found";
  }

  document.querySelectorAll(".page").forEach((section) => {
    section.classList.remove("active");
  });

  const target = $(`page-${page}`);

  if (target) {
    target.classList.add("active");
  } else {
    $("page-not-found")?.classList.add("active");
  }

  document.querySelectorAll("[data-nav]").forEach((link) => {
    link.classList.toggle("active", link.dataset.nav === page);
  });

  closeMobileNav();
  updateNavigation();

  if (page === "opportunities") renderJobs();
  if (page === "student") renderStudentDashboard();
  if (page === "my-applications") renderAllApplications();
  if (page === "profile") renderProfile();
  if (page === "admin") renderAdminDashboard();
  if (page === "company") renderCompanyDashboard();

  if (["opportunities", "company", "admin"].includes(page)) {
    void loadJobsFromServer(page);
  }

  if (page === "detail" && jobs.length === 0) {
    void loadJobsFromServer("detail");
  }

  if (["student", "my-applications", "company", "admin"].includes(page)) {
    void loadApplicationsFromServer(page);
  }

  // Start the scroll-reveal animation for the page that is now visible.
  initializeHomeScrollReveal(page);
}

function updateNavigation() {
  const loggedIn = Boolean(user);
  const role = user?.role || "guest";

  document.querySelectorAll(
    '#mainNav a[href="#login"], #mainNav a[href="#register"], ' +
    '#mainNav a[data-page="login"], #mainNav a[data-page="register"], ' +
    '#mainNav a[data-nav="login"], #mainNav a[data-nav="register"]'
  ).forEach(link => {
    link.classList.toggle("hidden", loggedIn);
  });

  $("loginNav")?.classList.toggle("hidden", loggedIn);
  $("registerNav")?.classList.toggle("hidden", loggedIn);
  $("logoutBtn")?.classList.toggle("hidden", !loggedIn);

  // Student navigation: Student dan Company boleh menggunakannya.
  const canUseStudent = loggedIn &&
    ["student", "company"].includes(role);

  document.querySelectorAll(
    '[data-nav="student"], [data-nav="my-applications"], [data-nav="profile"]'
  ).forEach(link => {
    link.classList.toggle("hidden", !canUseStudent);
  });

  // Company navigation hanya untuk Company yang sudah disetujui.
  document.querySelectorAll('[data-nav="company"]').forEach((link) => {
    link.classList.toggle("hidden", !loggedIn || role !== "company");
  });

  });

  // Admin navigation hanya untuk Admin.
  document.querySelectorAll('[data-nav="admin"]').forEach((link) => {
    link.classList.toggle("hidden", !loggedIn || role !== "admin");
  });

  // Tombol pendaftaran Company tetap tersedia bagi Student.
  document.querySelectorAll('[data-nav="company-register"]').forEach(link => {
    const verificationStatus = user?.companyVerificationStatus || "";
    link.classList.toggle(
      "hidden",
      !loggedIn ||
        role !== "student" ||
        verificationStatus === "pending",
    );
  });
}

function handleRoute() {
  const page = window.location.hash.replace("#", "") || "home";
  const role = user?.role || "guest";

  const protectedPages = [
    "student",
    "my-applications",
    "profile",
    "apply",
    "company-register",
    "company",
    "admin"
  ];

  if (protectedPages.includes(page) && !user) {
    go("login");
    return;
  }

  if (
    page === "company-register" &&
    (role !== "student" || user?.companyVerificationStatus === "pending")
  ) {
    go(role === "admin" ? "admin" : role === "company" ? "company" : "student");
    return;
  }

  // Admin hanya dapat masuk dashboard Admin.
  if (page === "admin" && role !== "admin") {
    go(role === "company" ? "company" : "student");
    return;
  }

  // Company Dashboard hanya untuk Company yang sudah approved.
  if (page === "company" && role !== "company") {
    go(role === "admin" ? "admin" : "student");
    return;
  }

  // Student dan Company boleh menggunakan fitur Student.
  const studentPages = [
    "student",
    "my-applications",
    "profile",
    "apply"
  ];

  if (studentPages.includes(page) &&
      !["student", "company"].includes(role)) {
    go(role === "admin" ? "admin" : "student");
    return;
  }

  go(validPages.includes(page) ? page : "not-found");
}

// Role sidebar navigation: keep each role inside its own workspace.
document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-role-section]");
  if (!link) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const sidebar = link.closest(".role-sidebar");
  sidebar
    ?.querySelectorAll(".role-side-link")
    .forEach((item) => item.classList.toggle("active", item === link));
  const key = link.dataset.roleSection;
  const targets = {
    overview: null,
    "company-applications": "adminModeration",
    "student-applications": "adminApplicationList",
    "internship-management": "adminJobList",
    "applicant-management": "companyApplicantList",
    "my-internships": "companyJobList",
    "user-management": "adminUserManagement",
    settings: link.closest(".admin-role-dashboard")
      ? "adminSettings"
      : "companySettings",
    "company-profile": "companyProfileSection",
    "verification-status": "companyVerificationSection",
  };
  const id = targets[key];
  if (id)
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  else if (key === "overview") window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("hashchange", handleRoute);

/* =========================================================
   4. AUTHENTICATION
========================================================= */

// Login and registration are handled by firebase-auth.js.
// Passwords are never stored in localStorage.

/* =========================================================
   5. FIREBASE AUTHENTICATION INTEGRATION
========================================================= */

window.addEventListener("interntrack:firebase-auth", async (event) => {
  const account = event.detail;

  if (!account || !account.uid || !account.email) return;

  jobs = jobs.filter((job) => job.approvalStatus === "published");
  applications = [];
  companyVerifications = [];
  jobsLoadVersion += 1;
  applicationsLoadVersion += 1;

  const previousUser = readStorage(STORAGE_KEYS.user, null);
  const sameUser = previousUser && previousUser.uid === account.uid;

  user = {
    uid: account.uid,
    name: account.name || previousUser?.name || "Student",
    email: account.email,
    photoURL: account.photoURL || "",
    role: ["student", "company", "admin"].includes(account.role)
      ? account.role
      : "student",
    provider: account.provider || "firebase",
    accountStatus: account.accountStatus || "active",
    companyId: account.companyId || null,
    companyName: account.companyName || "",
    companyIndustry: account.companyIndustry || "",
    companyVerificationStatus: account.companyVerificationStatus || "",
    companyVerificationNote: account.companyVerificationNote || "",
    program: sameUser ? previousUser.program || "" : "",
    bio: sameUser ? previousUser.bio || "" : "",
  };

  saveUser();
  updateNavigation();

  toast("Login successful. Welcome back!");

  const pendingDetail = sessionStorage.getItem("interntrack_pending_detail");
  const pendingJob = sessionStorage.getItem("interntrack_pending_job");
  const normalizedEmail = String(user.email || "").trim().toLowerCase();

  if (normalizedEmail === "nanab210706@gmail.com" || user.role === "admin") {
    sessionStorage.removeItem("interntrack_pending_detail");
    sessionStorage.removeItem("interntrack_pending_job");
    window.location.hash = "admin";
  } else {
    if (pendingDetail || pendingJob) {
      await loadJobsFromServer("opportunities");
    }

    if (pendingDetail && jobs.some((job) => job.id === pendingDetail)) {
      sessionStorage.removeItem("interntrack_pending_detail");
      sessionStorage.removeItem("interntrack_pending_job");
      openJobDetail(pendingDetail);
      return;
    }
    if (pendingJob && jobs.some((job) => job.id === pendingJob)) {
      sessionStorage.removeItem("interntrack_pending_job");
      sessionStorage.removeItem("interntrack_pending_detail");
      openApplicationForm(pendingJob);
      return;
    }

    sessionStorage.removeItem("interntrack_pending_detail");
    sessionStorage.removeItem("interntrack_pending_job");
    if (user.role === "company") {
      window.location.hash = "company";
    } else {
      window.location.hash = "student";
    }
  }
});

window.addEventListener("interntrack:auth-error", (event) => {
  toast(event.detail?.message || "Unable to synchronize your account.");
});

window.addEventListener("interntrack:firebase-logout", () => {
  user = null;
  jobs = [];
  applications = [];
  companyVerifications = [];
  applicationsLoadVersion += 1;
  jobsLoadVersion += 1;

  saveUser();
  updateNavigation();

  sessionStorage.removeItem("interntrack_pending_detail");
  sessionStorage.removeItem("interntrack_pending_job");

  toast("You have been logged out.");
  window.location.hash = "home";
});

/* =========================================================
   6. INTERNSHIP LISTINGS
========================================================= */
