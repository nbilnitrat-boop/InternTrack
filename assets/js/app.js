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

function renderJobs() {
  const grid = $("jobGrid");
  if (!grid) return;

  const search = ($("searchInput")?.value || "").toLowerCase();
  const category = $("categoryFilter")?.value || "all";
  const type = $("typeFilter")?.value || "all";

  const filteredJobs = jobs
    .filter((job) => job.approvalStatus === "published")
    .filter((job) => {
      const matchesSearch = [
        job.title,
        job.company,
        job.category,
        job.location,
        job.description,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search);

      const matchesCategory = category === "all" || job.category === category;
      const matchesType = type === "all" || job.type === type;

      return matchesSearch && matchesCategory && matchesType;
    });

  const count = $("resultCount");

  if (count) {
    count.textContent = `${filteredJobs.length} opportunities`;
  }

  if (filteredJobs.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No opportunities found</h3>
        <p>Try another keyword or change your filters.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filteredJobs
    .map(
      (job) => `
        <article class="job-card">
          <div class="job-card-top">
            <span class="job-category">${escapeHTML(job.category)}</span>
            <span class="job-type">${escapeHTML(job.type)}</span>
          </div>

          <h3>${escapeHTML(job.title)}</h3>
          <p class="job-company">${escapeHTML(job.company)}</p>

          <div class="job-meta">
            <span>⌖ ${escapeHTML(job.location)}</span>
            <span>◷ ${escapeHTML(job.salary || "Not specified")}</span>
          </div>

          <div class="job-card-bottom">
            <span>Deadline: ${formatDate(job.deadline)}</span>

            <button
              type="button"
              class="btn btn-dark"
              data-action="view-job"
              data-id="${escapeHTML(job.id)}"
            >
              View details →
            </button>
          </div>
        </article>
      `,
    )
    .join("");
}

/* =========================================================
   7. INTERNSHIP DETAIL
========================================================= */

function openJobDetail(jobId) {
  const selectedJobId = String(jobId);

  sessionStorage.setItem(
    "interntrack_selected_job",
    selectedJobId
  );

  const job = jobs.find(
    (item) => String(item.id) === selectedJobId
  );

  if (!job) {
    toast("Internship opportunity not found.");
    return;
  }

  const detail = $("jobDetail");
  if (!detail) return;

  detail.innerHTML = `
    <a href="#opportunities" class="back-link">
      ← Back to opportunities
    </a>

    <div class="detail-card panel">
      <span class="eyebrow">${escapeHTML(job.category)}</span>

      <h1>${escapeHTML(job.title)}</h1>
      <h3>${escapeHTML(job.company)}</h3>

      <div class="job-meta">
        <span>${escapeHTML(job.location)}</span>
        <span>${escapeHTML(job.type)}</span>
        <span>${escapeHTML(job.salary || "Not specified")}</span>
      </div>

      <div class="detail-section">
        <h2>About the role</h2>
        <p>${escapeHTML(job.description)}</p>
      </div>

      <div class="detail-section">
        <h2>Requirements</h2>
        <p>${escapeHTML(job.requirements)}</p>
      </div>

      <div class="detail-section">
        <h2>Application deadline</h2>
        <p>${formatDate(job.deadline)}</p>
      </div>

      <button
        type="button"
        class="btn btn-dark"
        data-action="apply-job"
        data-id="${escapeHTML(job.id)}"
      >
        Apply for this role →
      </button>
    </div>
  `;

  if (window.location.hash !== "#detail") {
    window.location.hash = "detail";
  }
}

/* =========================================================
   8. APPLICATION FORM
========================================================= */

function openApplicationForm(jobId) {
  const job = jobs.find((item) => item.id === jobId);

  if (!job) return;

  if (!user) {
    sessionStorage.setItem("interntrack_pending_job", jobId);
    sessionStorage.removeItem("interntrack_pending_detail");

    toast("Please log in before applying.");
    window.location.hash = "login";
    return;
  }

  if (!["student", "company"].includes(user.role)) {
    toast("Please log in with a student account.");
    return;
  }

  const alreadyApplied = applications.some((application) => {
    return application.jobId === jobId && application.userId === user.uid;
  });

  if (alreadyApplied) {
    toast("You have already applied for this opportunity.");
    return;
  }

  $("applyJobId").value = job.id;

  // applyJobTitle is an <h2>, so use plain text instead of nested <h3>/<p>.
  $("applyJobTitle").textContent =
    `${job.title} — ${job.company} · ${job.location}`;

  $("applyName").value = user.name || "";
  $("applyEmail").value = user.email || "";
  $("applyAge").value = "";
  $("applyEducation").value = user.program || "";

  window.location.hash = "apply";
}

async function handleApplicationSubmit(event) {
  event.preventDefault();

  if (!user || !["student", "company"].includes(user.role)) {
    toast("Please log in with a Student or approved Company account.");
    window.location.hash = "login";
    return;
  }

  const jobId = $("applyJobId")?.value;
  const job = jobs.find((item) => item.id === jobId);

  if (!job) {
    toast("Internship opportunity not found.");
    return;
  }

  const alreadyApplied = applications.some((application) => {
    return application.jobId === jobId && application.userId === user.uid;
  });

  if (alreadyApplied) {
    toast("You have already applied for this opportunity.");
    return;
  }

  const form = $("applyForm");
  const submitButton = form.querySelector('button[type="submit"]');
  const resume = $("applyResume").files?.[0];

  if (!resume || resume.size > 2 * 1024 * 1024) {
    toast("Please attach a PDF CV no larger than 2 MB.");
    return;
  }

  const formData = new FormData();
  formData.set("internshipId", job.id);
  formData.set("studentName", $("applyName").value.trim());
  formData.set("age", $("applyAge").value);
  formData.set("phone", $("applyPhone").value.trim());
  formData.set("education", $("applyEducation").value.trim());
  formData.set("coverLetter", $("applyMessage").value.trim());
  formData.set("portfolioUrl", $("applyLink").value.trim());
  formData.set("resume", resume);

  try {
    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    const response = await fetch("../api/applications.php", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await getFirebaseIdToken()}`,
      },
      body: formData,
    });
    const result = await response.json();

    if (!response.ok || !result.success || !result.application) {
      throw new Error(result.message || "Unable to submit your application.");
    }

    applications.unshift({
      ...result.application,
      id: String(result.application.id),
      userId: String(result.application.userId),
    });
    form.reset();

    toast(result.message || "Your application has been submitted.");
    window.location.hash = "my-applications";
  } catch (error) {
    console.error("Application submission error:", error);
    toast(error.message || "Unable to submit your application.");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = "Submit application <span>→</span>";
  }
}

/* =========================================================
   9. STUDENT DASHBOARD
========================================================= */

function getStudentApplications() {
  if (!user) return [];

  return applications.filter((application) => {
    return application.userId === user.uid;
  });
}

function getJobById(jobId) {
  return jobs.find((job) => job.id === jobId);
}

function statusClass(status) {
  return String(status || "Submitted")
    .toLowerCase()
    .replace(/\s+/g, "-");
}

const applicationStatuses = [
  "submitted",
  "under_review",
  "accepted",
  "rejected",
];

function renderApplicationStatusOptions(currentStatus) {
  return applicationStatuses
    .map(
      (status) => `
        <option value="${status}" ${currentStatus === status ? "selected" : ""}>
          ${formatApplicationStatus(status)}
        </option>
      `,
    )
    .join("");
}

function formatApplicationStatus(status) {
  const labels = {
    submitted: "Submitted",
    under_review: "Under Review",
    accepted: "Accepted",
    rejected: "Rejected",
  };
  return labels[status] || "Submitted";
}

async function loadJobsFromServer(page) {
  const requestedByUid = user?.uid || "";
  const requestVersion = ++jobsLoadVersion;

  try {
    const headers = {};

    if (user) {
      headers.Authorization = `Bearer ${await getFirebaseIdToken()}`;
    }

    const response = await fetch("../api/jobs.php", { headers });
    const result = await response.json();

    if (!response.ok || !result.success || !Array.isArray(result.jobs)) {
      throw new Error(result.message || "Unable to load internships.");
    }

    if (
      (user?.uid || "") !== requestedByUid ||
      requestVersion !== jobsLoadVersion
    ) {
      return;
    }

    const serverJobs = result.jobs.map((job) => ({
      ...job,
      id: String(job.id),
      companyId: job.companyId ? String(job.companyId) : "",
      ownerUid: job.ownerUid ? String(job.ownerUid) : "",
      ownerEmail: job.ownerEmail || "",
      isServerManaged: true,
    }));

    jobs = serverJobs;

    if (window.location.hash.replace("#", "") !== page) return;

    if (page === "opportunities") renderJobs();
    if (page === "company") renderCompanyDashboard();
    if (page === "admin") renderAdminDashboard(false);

    if (page === "detail") {
      const selectedJobId = sessionStorage.getItem(
        "interntrack_selected_job"
      );

      if (selectedJobId) {
        openJobDetail(selectedJobId);
      }
    }

  } catch (error) {
    if (
      (user?.uid || "") !== requestedByUid ||
      requestVersion !== jobsLoadVersion
    ) {
      return;
    }

    console.error("Internship loading error:", error);

    jobs = [];

    if (page === "opportunities") renderJobs();
    if (page === "company") renderCompanyDashboard();
    if (page === "admin") renderAdminDashboard(false);

    toast(error.message || "Unable to load internships from the server.");
  }
}

async function loadApplicationsFromServer(page) {
  if (!user) return;

  const requestedByUid = user.uid;
  const requestVersion = ++applicationsLoadVersion;

  try {
    const scope = ["student", "my-applications"].includes(page)
      ? "?scope=mine"
      : "";
    const response = await fetch(`../api/applications.php${scope}`, {
      headers: {
        Authorization: `Bearer ${await getFirebaseIdToken()}`,
      },
    });
    const result = await response.json();

    if (
      !response.ok ||
      !result.success ||
      !Array.isArray(result.applications)
    ) {
      throw new Error(result.message || "Unable to load applications.");
    }

    if (
      user?.uid !== requestedByUid ||
      requestVersion !== applicationsLoadVersion
    ) {
      return;
    }

    applications = result.applications.map((application) => ({
      ...application,
      id: String(application.id),
      jobId: String(application.jobId),
      userId: String(application.userId),
      studentId: String(application.studentId),
      createdAt: String(application.createdAt || ""),
    }));

    if (window.location.hash.replace("#", "") !== page) return;
    if (page === "student") renderStudentDashboard();
    if (page === "my-applications") renderAllApplications();
    if (page === "company") renderCompanyDashboard();
    if (page === "admin") renderAdminDashboard(false);
  } catch (error) {
    if (user?.uid !== requestedByUid || requestVersion !== applicationsLoadVersion) {
      return;
    }

    console.error("Application loading error:", error);
    toast(error.message || "Unable to load applications from the server.");
  }
}

function renderStudentDashboard() {
  if (!user) return;

  const nameElement = $("studentName");

  if (nameElement) {
    nameElement.textContent = user.name || "there";
  }

  const mine = getStudentApplications();

  const countStatus = (status) => {
    return mine.filter((application) => {
      return application.status === status;
    }).length;
  };

  if ($("statTotal")) $("statTotal").textContent = mine.length;
  if ($("statReview"))
    $("statReview").textContent =
      countStatus("submitted") + countStatus("under_review");
  if ($("statInterview"))
    $("statInterview").textContent = countStatus("rejected");
  if ($("statAccepted"))
    $("statAccepted").textContent = countStatus("accepted");

  const container = $("recentApplications");
  if (!container) return;

  if (mine.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No applications yet</h3>
        <p>Explore internship opportunities and submit your first application.</p>
        <a href="#opportunities" class="btn btn-dark">
          Find internships →
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = mine
    .slice(0, 5)
    .map((application) => {
      const job = getJobById(application.jobId);
      const title = application.jobTitle || job?.title || "Internship";
      const company = application.companyName || job?.company || "Company";

      return `
        <div class="table-row">
          <div>
            <strong>${escapeHTML(title)}</strong>
            <small>${escapeHTML(company)}</small>
          </div>

          <span class="status-badge ${statusClass(application.status)}">
            ${escapeHTML(formatApplicationStatus(application.status))}
          </span>
          <button type="button" class="btn btn-light" data-action="messages" data-id="${escapeHTML(application.id)}">Messages</button>

          <small>${formatDate(String(application.createdAt || "").slice(0, 10))}</small>
        </div>
      `;
    })
    .join("");
}

function renderAllApplications() {
  if (!user) return;

  const mine = getStudentApplications();
  const container = $("allApplications");

  if ($("applicationCount")) {
    $("applicationCount").textContent =
      `${mine.length} application${mine.length === 1 ? "" : "s"}`;
  }

  if (!container) return;

  if (mine.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your application history is empty</h3>
        <p>Once you apply for an internship, it will appear here.</p>
        <a href="#opportunities" class="btn btn-dark">
          Explore internships →
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = mine
    .map((application) => {
      const job = getJobById(application.jobId);
      const title = application.jobTitle || job?.title || "Internship";
      const company = application.companyName || job?.company || "Company";

      return `
        <div class="table-row application-row">
          <div>
            <strong>${escapeHTML(title)}</strong>
            <small>${escapeHTML(company)}</small>
            <small>Submitted: ${formatDate(String(application.createdAt || "").slice(0, 10))}</small>

          </div>

          <span class="status-badge ${statusClass(application.status)}">
            ${escapeHTML(formatApplicationStatus(application.status))}
          </span>
          <button type="button" class="btn btn-light" data-action="messages" data-id="${escapeHTML(application.id)}">Messages</button>
        </div>
      `;
    })
    .join("");
}

/* =========================================================
   10. STUDENT PROFILE
========================================================= */

function renderProfile() {
  if (!user) return;

  if ($("profileName")) $("profileName").value = user.name || "";
  if ($("profileEmail")) $("profileEmail").value = user.email || "";
  if ($("profileProgram")) $("profileProgram").value = user.program || "";
  if ($("profileBio")) $("profileBio").value = user.bio || "";
}

async function handleProfileSave(event) {
  event.preventDefault();

  if (!user) return;

  const name = $("profileName").value.trim();
  if (!name || name.length > 150) {
    toast("Enter a valid full name.");
    return;
  }

  const button = $("profileForm").querySelector('button[type="submit"]');
  if (button) button.disabled = true;
  try {
    const response = await fetch("../api/profile.php", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await getFirebaseIdToken()}`,
      },
      body: JSON.stringify({ fullName: name }),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to update profile.");
    }

    user.name = result.fullName;
    user.program = $("profileProgram").value.trim();
    user.bio = $("profileBio").value.trim();
    saveUser();

    if ($("studentName")) {
      $("studentName").textContent = user.name;
    }
    toast(result.message || "Profile updated successfully.");
  } catch (error) {
    console.error("Profile update error:", error);
    toast(error.message || "Unable to update profile.");
  } finally {
    if (button) button.disabled = false;
  }
}

/* =========================================================
   COMPANY DASHBOARD
========================================================= */

function renderCompanyDashboard() {
  if (user?.role !== "company") return;

  const companyJobs = jobs.filter(
    (job) => String(job.companyId || "") === String(user.companyId || ""),
  );
  const companyApplications = applications;

  if ($("companyJobs")) $("companyJobs").textContent = companyJobs.length;
  if ($("companyApplicants"))
    $("companyApplicants").textContent = companyApplications.length;
  if ($("companyReview"))
    $("companyReview").textContent = companyApplications.filter(
      (application) => ["submitted", "under_review"].includes(application.status),
    ).length;
  if ($("companyAccepted"))
    $("companyAccepted").textContent = companyApplications.filter(
      (application) => application.status === "accepted",
    ).length;

  const profile = $("companyProfileDetails");
  if (profile) {
    profile.innerHTML = `
      <div class="table-row"><strong>Company</strong><span>${escapeHTML(user.companyName || "Not set")}</span></div>
      <div class="table-row"><strong>Account</strong><span>${escapeHTML(user.email)}</span></div>
      <div class="table-row"><strong>Industry</strong><span>${escapeHTML(user.companyIndustry || "Not provided")}</span></div>
    `;
  }
  const verification = $("companyVerificationDetails");
  if (verification) {
    verification.innerHTML = `
      <p>Current status: <strong>${escapeHTML(user.companyVerificationStatus || "approved")}</strong></p>
      ${user.companyVerificationNote ? `<p>Admin note: ${escapeHTML(user.companyVerificationNote)}</p>` : ""}
    `;
  }
  const settings = $("companySettingsDetails");
  if (settings) {
    settings.innerHTML = `<p>Signed in as ${escapeHTML(user.name)} (${escapeHTML(user.email)}).</p><a class="btn btn-light" href="#profile">Open profile settings</a>`;
  }

  const jobBox = $("companyJobList");
  if (jobBox)
    jobBox.innerHTML = companyJobs.length
      ? companyJobs
          .map(
            (job) =>
              `<div class="admin-item"><div class="admin-item-info"><strong>${escapeHTML(job.title)}</strong><small>${escapeHTML(job.company)} · ${escapeHTML(job.location)}</small><small>Status: <b>${escapeHTML(job.approvalStatus)}</b></small></div><div class="admin-item-actions"><button type="button" class="btn btn-light" data-action="edit-job" data-id="${escapeHTML(job.id)}">Edit</button><button type="button" class="btn btn-light" data-action="delete-job" data-id="${escapeHTML(job.id)}">Delete</button></div></div>`,
          )
          .join("")
      : '<div class="empty-state"><h3>No internships submitted yet</h3><p>Your submitted opportunities will appear here.</p></div>';

  const appBox = $("companyApplicantList");
  if (appBox)
    appBox.innerHTML = companyApplications.length
      ? companyApplications
          .map((application) => renderApplicantCard(application))
          .join("")
      : '<div class="empty-state"><h3>No applicants yet</h3><p>Applications for your approved internships will appear here.</p></div>';
}

/* =========================================================
   11. ADMIN DASHBOARD
========================================================= */

function renderAdminDashboard(loadVerifications = true) {
  if (user?.role !== "admin") return;

  const underReview = applications.filter((application) => {
    return ["submitted", "under_review"].includes(application.status);
  }).length;

  const accepted = applications.filter((application) => {
    return application.status === "accepted";
  }).length;

  if ($("adminJobs")) $("adminJobs").textContent = jobs.length;
  if ($("adminApps")) $("adminApps").textContent = applications.length;
  if ($("adminReview")) $("adminReview").textContent = underReview;
  if ($("adminAccepted")) $("adminAccepted").textContent = accepted;

  renderAdminApplications();
  renderAdminJobs();
  renderAdminModeration();
  if (loadVerifications) {
    loadCompanyVerificationsFromServer();
    loadAdminUsersFromServer();
  }
  const settings = $("adminSettingsDetails");
  if (settings) {
    settings.innerHTML = `<p>Signed in as ${escapeHTML(user.name)} (${escapeHTML(user.email)}).</p><p>Administrator access is assigned by the server to the configured Admin account.</p>`;
  }
}

async function loadAdminUsersFromServer() {
  if (user?.role !== "admin") return;
  try {
    const response = await fetch("../api/admin-users.php", {
      headers: {
        Authorization: `Bearer ${await getFirebaseIdToken()}`,
      },
    });
    const result = await response.json();
    if (!response.ok || !result.success || !Array.isArray(result.users)) {
      throw new Error(result.message || "Unable to load users.");
    }

    const container = $("adminUserList");
    if (!container) return;
    container.innerHTML = result.users.length
      ? result.users.map((account) => `
        <div class="table-row">
          <div><strong>${escapeHTML(account.fullName)}</strong><small>${escapeHTML(account.email)}</small></div>
          <span>${escapeHTML(account.role)}</span>
          <small>${escapeHTML(account.accountStatus)}</small>
        </div>
      `).join("")
      : '<p class="muted">No user accounts found.</p>';
  } catch (error) {
    console.error("Admin user loading error:", error);
    toast(error.message || "Unable to load users.");
  }
}

async function loadCompanyVerificationsFromServer() {
  if (user?.role !== "admin") return;
  try {
    const token = await getFirebaseIdToken();
    const response = await fetch("../api/company-verifications.php", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const result = await response.json();
    if (response.ok && result.success && Array.isArray(result.verifications)) {
      companyVerifications = result.verifications.map((v) => ({
        ...v,
        id: String(v.id),
        status: v.verification_status,
        accountEmail: v.account_email,
        companyName: v.company_name,
        description: v.company_description,
      }));
      renderAdminModeration();
    } else {
      throw new Error(result.message || "Unable to load company registrations.");
    }
  } catch (error) {
    console.error("Company registration loading error:", error);
    toast(error.message || "Unable to load company registrations.");
  }
}

/* ---------- Admin review cards (company verification & internship approval) ---------- */

function reviewMetaItem(label, value, fallback = "Not provided") {
  const text = String(value ?? "").trim();
  return `
    <div class="review-meta-item">
      <span>${escapeHTML(label)}</span>
      <strong>${escapeHTML(text || fallback)}</strong>
    </div>
  `;
}

function reviewWebsiteItem(label, value) {
  const text = String(value ?? "").trim();
  const safeLink = /^https?:\/\//i.test(text);
  return `
    <div class="review-meta-item">
      <span>${escapeHTML(label)}</span>
      <strong>${
        text && safeLink
          ? `<a href="${escapeHTML(text)}" target="_blank" rel="noopener noreferrer">${escapeHTML(text.replace(/^https?:\/\//i, "").replace(/\/$/, ""))}</a>`
          : escapeHTML(text || "Not provided")
      }</strong>
    </div>
  `;
}

function renderCompanyReviewCard(company) {
  const id = escapeHTML(company.id);
  const noteId = `companyNote-${id}`;

  return `
    <article class="review-card">
      <div class="review-head">
        <span class="review-avatar">${escapeHTML(getInitials(company.companyName))}</span>
        <div class="review-title">
          <h3>${escapeHTML(company.companyName)}</h3>
          <p>${escapeHTML(company.accountEmail)}</p>
        </div>
        <span class="review-badge">Pending review</span>
      </div>

      <div class="review-meta">
        ${reviewMetaItem("Industry", company.industry)}
        ${reviewMetaItem("Phone", company.phone)}
        ${reviewWebsiteItem("Website", company.website)}
      </div>

      <div class="review-desc">
        <span>Address</span>
        <p>${escapeHTML(company.address || "Not provided")}</p>
      </div>

      <div class="review-desc">
        <span>About the company</span>
        <p>${escapeHTML(company.description || "No description provided.")}</p>
      </div>

      <div class="review-note">
        <label for="${noteId}">Verification note <em>Optional</em></label>
        <textarea id="${noteId}" data-company-note="${id}" rows="3"
          placeholder="Add a short note for the company, e.g. reason for approval or rejection...">${escapeHTML(company.verification_note || "")}</textarea>
      </div>

      <div class="review-actions">
        <button type="button" class="review-btn review-btn-ghost"
          data-action="company-reject" data-id="${id}">Reject</button>
        <button type="button" class="review-btn review-btn-primary"
          data-action="company-approve" data-id="${id}">Approve company</button>
      </div>
    </article>
  `;
}

function renderJobReviewCard(job) {
  const id = escapeHTML(job.id);

  return `
    <article class="review-card">
      <div class="review-head">
        <span class="review-avatar">${escapeHTML(getInitials(job.company))}</span>
        <div class="review-title">
          <h3>${escapeHTML(job.title)}</h3>
          <p>${escapeHTML(job.company)}</p>
        </div>
        <span class="review-badge">Pending review</span>
      </div>

      <div class="review-meta">
        ${reviewMetaItem("Category", job.category)}
        ${reviewMetaItem("Work type", job.type)}
        ${reviewMetaItem("Location", job.location)}
        ${reviewMetaItem("Compensation", job.salary, "Not specified")}
        ${reviewMetaItem("Deadline", job.deadline ? formatDate(job.deadline) : "", "Not specified")}
        ${reviewMetaItem("Submitted by", job.ownerEmail, "Company")}
      </div>

      <div class="review-desc">
        <span>Job description</span>
        <p>${escapeHTML(job.description || "No description provided.")}</p>
      </div>

      <div class="review-desc">
        <span>Requirements</span>
        <p>${escapeHTML(job.requirements || "No requirements provided.")}</p>
      </div>

      <div class="review-actions">
        <button type="button" class="review-btn review-btn-ghost"
          data-action="job-reject" data-id="${id}">Reject</button>
        <button type="button" class="review-btn review-btn-primary"
          data-action="job-approve" data-id="${id}">Approve internship</button>
      </div>
    </article>
  `;
}

function renderAdminModeration() {
  const host = $("adminModeration");
  if (!host) return;
  const pendingCompanies = companyVerifications.filter((v) => v.status === "pending");
  const pendingJobs = jobs.filter((j) => j.approvalStatus === "pending");

  host.innerHTML = `
    <div class="dashboard-section">
      <div class="section-heading-row">
        <div>
          <span class="eyebrow">VERIFICATION</span>
          <h2>Company verification requests (${pendingCompanies.length})</h2>
        </div>
      </div>
      ${
        pendingCompanies.length
          ? pendingCompanies.map(renderCompanyReviewCard).join("")
          : '<div class="review-empty">No pending company verification.</div>'
      }
    </div>

    <div class="dashboard-section">
      <div class="section-heading-row">
        <div>
          <span class="eyebrow">INTERNSHIP REVIEW</span>
          <h2>Internship approval requests (${pendingJobs.length})</h2>
        </div>
      </div>
      ${
        pendingJobs.length
          ? pendingJobs.map(renderJobReviewCard).join("")
          : '<div class="review-empty">No internship awaiting approval.</div>'
      }
    </div>
  `;
}

async function moderateCompany(id, approved) {
  if (user?.role !== "admin") return;
  try {
    const token = await getFirebaseIdToken();
    const response = await fetch("../api/company-review.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        id: Number(id),
        decision: approved ? "approved" : "rejected",
        note: document.querySelector(`[data-company-note="${CSS.escape(String(id))}"]`)?.value.trim() || "",
      }),
    });
    const result = await response.json();
    if (!response.ok || !result.success)
      throw new Error(result.message || "Unable to review company.");
    await loadCompanyVerificationsFromServer();
    renderAdminDashboard();
    toast(result.message);
  } catch (error) {
    toast(error.message || "Company review failed.");
  }
}

async function moderateJob(id, approved) {
  if (user?.role !== "admin") return;
  const job = jobs.find((j) => j.id === id);
  if (!job) return;

  try {
    const response = await fetch("../api/job-review.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await getFirebaseIdToken()}`,
      },
      body: JSON.stringify({
        id: job.id,
        decision: approved ? "approved" : "rejected",
      }),
    });
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to review internship.");
    }

    job.approvalStatus = approved ? "published" : "rejected";
    renderAdminDashboard();
    renderJobs();
    toast(result.message);
  } catch (error) {
    console.error("Internship review error:", error);
    toast(error.message || "Unable to save internship review.");
  }
}

function renderAdminApplications() {
  const container = $("adminApplicationList");
  if (!container) return;

  if (applications.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No applications yet</h3>
        <p>Student submissions will appear here.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = applications
    .map((application) => renderApplicantCard(application))
    .join("");
}

function renderAdminJobs() {
  const container = $("adminJobList");
  if (!container) return;

  if (jobs.length === 0) {
    container.innerHTML = "<p>No internship listings available.</p>";
    return;
  }

  container.innerHTML = jobs
    .map(
      (job) => `
        <div class="admin-item">
          <div class="admin-item-info">
            <strong>${escapeHTML(job.title)}</strong>
            <small>
              ${escapeHTML(job.company)}
              · ${escapeHTML(job.category)}
            </small>
            <small>
              ${escapeHTML(job.type)}
              · ${escapeHTML(job.location)}
            </small>
            <small>Status: ${escapeHTML(job.approvalStatus)}</small>
          </div>

          <div class="admin-item-actions">
            <button type="button" class="btn btn-light" data-action="edit-job" data-id="${escapeHTML(job.id)}">Edit</button>
            <button type="button" class="btn btn-light" data-action="delete-job" data-id="${escapeHTML(job.id)}">Delete</button>
          </div>
        </div>
      `,
    )
    .join("");
}

/* =========================================================
   12. ADMIN ACTIONS
========================================================= */

const statusNotes = {
  submitted: "Application received",
  under_review: "Being evaluated",
  accepted: "Offer extended",
  rejected: "Not moving forward",
};

function renderStatusControl(application) {
  const current = applicationStatuses.includes(application.status)
    ? application.status
    : "submitted";
  const id = escapeHTML(application.id);

  return `
    <div class="status-select" data-status-select>
      <span class="status-caption">Status</span>
      <button type="button" class="status-trigger" data-status-trigger
        aria-haspopup="listbox" aria-expanded="false"
        aria-label="Change application status">
        <span class="status-dot is-${current}"></span>
        <span class="status-current">${escapeHTML(formatApplicationStatus(current))}</span>
        <svg class="status-chevron" viewBox="0 0 24 24" width="16" height="16"
          fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6"/>
        </svg>
      </button>
      <div class="status-menu" role="listbox" hidden>
        ${applicationStatuses
          .map(
            (status) => `
              <button type="button" role="option"
                class="status-option ${status === current ? "is-current" : ""}"
                aria-selected="${status === current}"
                data-status-option data-id="${id}" data-status="${status}">
                <span class="status-dot is-${status}"></span>
                <span class="status-option-copy">
                  ${escapeHTML(formatApplicationStatus(status))}
                  <small>${escapeHTML(statusNotes[status] || "")}</small>
                </span>
                ${
                  status === current
                    ? `<svg class="status-check" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>`
                    : ""
                }
              </button>
            `,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderApplicantCard(application) {
  const job = getJobById(application.jobId);
  const title = application.jobTitle || job?.title || "Internship";
  const showCompany = user?.role === "admin";
  const company = application.companyName || job?.company || "";
  const applied = formatDate(String(application.createdAt || "").slice(0, 10));

  return `
    <div class="admin-item applicant-card">
      <div class="admin-item-info">
        <strong>${escapeHTML(application.studentName)}</strong>
        <small>
          ${escapeHTML(application.studentEmail)} ·
          <b>${escapeHTML(title)}</b>${showCompany && company ? ` · ${escapeHTML(company)}` : ""}
        </small>
        <small>
          Age ${escapeHTML(application.age)} ·
          ${escapeHTML(application.education)} ·
          ${escapeHTML(application.phone)} ·
          Applied ${applied}
        </small>
        ${
          application.message
            ? `<p class="applicant-note">${escapeHTML(application.message)}</p>`
            : ""
        }
        <div class="applicant-links">
          ${
            application.portfolio
              ? `<a class="applicant-link" href="${escapeHTML(application.portfolio)}" target="_blank" rel="noopener noreferrer">Portfolio</a>`
              : ""
          }
          ${
            application.resumeName
              ? `<button type="button" class="applicant-link" data-action="download-cv" data-id="${escapeHTML(application.id)}">Download CV</button>`
              : ""
          }
        </div>
      </div>

      <div class="admin-item-actions applicant-actions">
        ${renderStatusControl(application)}
        <button type="button" class="btn btn-light applicant-message-btn"
          data-action="messages" data-id="${escapeHTML(application.id)}">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none"
            stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
            stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>
          </svg>
          Messages
        </button>
      </div>
    </div>
  `;
}

function closeStatusMenus() {
  document.querySelectorAll("[data-status-select].is-open").forEach((select) => {
    select.classList.remove("is-open", "opens-up");
    select.querySelector(".status-menu")?.setAttribute("hidden", "");
    select
      .querySelector("[data-status-trigger]")
      ?.setAttribute("aria-expanded", "false");
  });
}

document.addEventListener("click", (event) => {
  const target =
    event.target instanceof Element ? event.target : event.target?.parentElement;
  if (!target) return;

  const option = target.closest("[data-status-option]");
  if (option) {
    const { id, status } = option.dataset;
    const application = applications.find(
      (item) => String(item.id) === String(id),
    );
    closeStatusMenus();

    if (!application || application.status === status) return;

    if (
      status === "rejected" &&
      !window.confirm("Reject this applicant? You can change the status again later.")
    ) {
      return;
    }

    void updateApplicationStatus(id, status);
    return;
  }

  const trigger = target.closest("[data-status-trigger]");
  if (trigger) {
    const select = trigger.closest("[data-status-select]");
    const wasOpen = select.classList.contains("is-open");
    closeStatusMenus();

    if (!wasOpen) {
      const menu = select.querySelector(".status-menu");
      menu.removeAttribute("hidden");
      select.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");

      if (menu.getBoundingClientRect().bottom > window.innerHeight - 12) {
        select.classList.add("opens-up");
      }
    }
    return;
  }

  if (!target.closest("[data-status-select]")) closeStatusMenus();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeStatusMenus();
});

async function updateApplicationStatus(applicationId, status) {
  if (!["admin", "company"].includes(user?.role)) return;

  const application = applications.find((item) => {
    return String(item.id) === String(applicationId);
  });

  if (!application) return;

  try {
    const result = await sendApplicationUpdate({
      id: applicationId,
      status,
    });

    application.status = status;
    if (user?.role === "admin") renderAdminDashboard();
    else renderCompanyDashboard();
    toast(result.message || "Application status updated.");
  } catch (error) {
    console.error("Application status update error:", error);
    if (user?.role === "admin") renderAdminApplications();
    else renderCompanyDashboard();
    toast(error.message || "Unable to update application status.");
  }
}

async function sendApplicationUpdate(payload) {
  const response = await fetch("../api/application-status.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${await getFirebaseIdToken()}`,
    },
    body: JSON.stringify(payload),
  });
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to update application.");
  }

  return result;
}

async function downloadApplicationCv(applicationId) {
  try {
    const response = await fetch(
      `../api/application-cv.php?id=${encodeURIComponent(applicationId)}`,
      {
        headers: {
          Authorization: `Bearer ${await getFirebaseIdToken()}`,
        },
      },
    );

    if (!response.ok) {
      const result = await response.json();
      throw new Error(result.message || "Unable to download the CV.");
    }

    const file = await response.blob();
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CV.pdf";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error("CV download error:", error);
    toast(error.message || "Unable to download the CV.");
  }
}

function messageClockLabel(value) {
  if (!value) return "";
  const date = new Date(String(value).replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function messageDayKey(value) {
  const date = new Date(String(value || "").replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return "unknown";
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function messageDayLabel(value) {
  const date = new Date(String(value || "").replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return "";

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (messageDayKey(value) === messageDayKey(today.toISOString())) {
    return "Today";
  }
  if (
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  ) {
    return "Yesterday";
  }
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name) {
  const parts = String(name || "?").trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0]);
  return (letters.join("") || "?").toUpperCase();
}

function isOwnMessage(message) {
  return (
    message.isMine === true ||
    Boolean(message.senderUid && message.senderUid === user.uid) ||
    Boolean(message.senderEmail && message.senderEmail === user.email) ||
    String(message.senderName || "").trim() === String(user.name || "").trim()
  );
}

function renderMessageThread(messages) {
  if (!messages.length) {
    return `
      <div class="msg-empty">
        <span class="msg-empty-icon">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none"
            stroke="currentColor" stroke-width="1.6" stroke-linecap="round"
            stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="3"/>
            <path d="m4 7 8 6 8-6"/>
          </svg>
        </span>
        <strong>No messages yet</strong>
        <p>Send the first message to start the conversation.</p>
      </div>
    `;
  }

  let html = "";
  let previous = null;

  messages.forEach((message) => {
    const mine = isOwnMessage(message);
    const dayKey = messageDayKey(message.createdAt);
    const newDay = !previous || messageDayKey(previous.createdAt) !== dayKey;
    const newGroup =
      newDay ||
      isOwnMessage(previous) !== mine ||
      String(previous.senderName) !== String(message.senderName);

    if (newDay) {
      html += `<div class="msg-day"><span>${escapeHTML(messageDayLabel(message.createdAt))}</span></div>`;
    }

    html += `
      <div class="msg-item ${mine ? "is-mine" : "is-theirs"} ${newGroup ? "is-first" : ""}">
        ${
          newGroup
            ? `<span class="msg-meta"><b>${escapeHTML(mine ? "You" : message.senderName)}</b>${escapeHTML(messageClockLabel(message.createdAt))}</span>`
            : ""
        }
        <p class="msg-bubble" title="${escapeHTML(messageClockLabel(message.createdAt))}">${escapeHTML(message.message)}</p>
      </div>
    `;

    previous = message;
  });

  return html;
}

async function openApplicationMessages(applicationId) {
  if (!user) {
    toast("Please log in to view application messages.");
    return;
  }

  const application = applications.find(
    (item) => String(item.id) === String(applicationId),
  );
  const contextName =
    application?.studentName || application?.jobTitle || "Application";
  const contextSub =
    application?.studentName && application?.jobTitle
      ? application.jobTitle
      : application?.companyName || "";
  const statusKey = application?.status || "";

  showModal(`
    <div class="msg-panel">
      <header class="msg-header">
        <span class="msg-avatar">${escapeHTML(getInitials(contextName))}</span>
        <div class="msg-header-copy">
          <h2>${escapeHTML(contextName)}</h2>
          <p>
            ${contextSub ? `<span>${escapeHTML(contextSub)}</span>` : ""}
            ${
              statusKey
                ? `<span class="msg-status is-${escapeHTML(statusKey)}">${escapeHTML(formatApplicationStatus(statusKey))}</span>`
                : ""
            }
          </p>
        </div>
      </header>

      <div class="msg-thread" id="applicationMessageList" aria-live="polite">
        <p class="msg-state">Loading messages...</p>
      </div>

      <form class="msg-composer" id="applicationMessageForm">
        <div class="msg-field">
          <textarea id="applicationMessageText" rows="1" maxlength="5000"
            placeholder="Write a message..." aria-label="Message" required></textarea>
          <button type="submit" class="msg-send" aria-label="Send message">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round"
              stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6"/>
            </svg>
          </button>
        </div>
        <span class="msg-hint">Enter to send · Shift + Enter for a new line</span>
      </form>
    </div>
  `);

  const list = $("applicationMessageList");
  const input = $("applicationMessageText");

  input?.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
  });
  input?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      $("applicationMessageForm")?.requestSubmit();
    }
  });

  try {
    const response = await fetch(
      `../api/application-messages.php?application_id=${encodeURIComponent(applicationId)}`,
      {
        headers: {
          Authorization: `Bearer ${await getFirebaseIdToken()}`,
        },
      },
    );
    const result = await response.json();
    if (!response.ok || !result.success || !Array.isArray(result.messages)) {
      throw new Error(result.message || "Unable to load messages.");
    }

    if (list) {
      list.innerHTML = renderMessageThread(result.messages);
      list.scrollTop = list.scrollHeight;
    }
  } catch (error) {
    console.error("Application messages loading error:", error);
    if (list) {
      list.innerHTML = `<p class="msg-state">${escapeHTML(error.message || "Unable to load messages.")}</p>`;
    }
  }

  input?.focus();

  $("applicationMessageForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = $("applicationMessageForm").querySelector('button[type="submit"]');
    const message = $("applicationMessageText").value.trim();
    if (!message) return;

    try {
      submit.disabled = true;
      const response = await fetch("../api/application-messages.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${await getFirebaseIdToken()}`,
        },
        body: JSON.stringify({ applicationId, message }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to send message.");
      }
      toast(result.message || "Message sent.");
      await openApplicationMessages(applicationId);
    } catch (error) {
      console.error("Application message send error:", error);
      toast(error.message || "Unable to send message.");
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}

function addJob(initialJob = null) {
  if (!["admin", "company"].includes(user?.role)) return;

  const isEditing = Boolean(initialJob);

  showModal(`
    <div class="job-upload" id="jobUpload">
      <button type="button" class="job-upload-toggle" id="jobUploadToggle"
        aria-expanded="false">
        <span class="job-upload-copy">
          <strong>${isEditing ? "Edit internship" : "Create an internship"}</strong>
          <small>Click to ${isEditing ? "edit" : "add"} opportunity details</small>
        </span>
        <span class="job-upload-icon" id="jobUploadIcon">＋</span>
      </button>

      <div class="job-upload-details" id="jobUploadDetails" hidden>
        <form id="addJobForm" class="job-upload-form">
          <div class="job-upload-section">
            <span class="job-upload-label">01 — BASIC INFORMATION</span>

            <label class="job-field" for="newJobTitle">
              Job title <em>Required</em>
              <input id="newJobTitle" maxlength="120"
                placeholder="e.g. UI/UX Design Intern" required>
            </label>

            <div class="job-upload-grid">
              <label class="job-field" for="newJobCompany">
                Company name <em>Required</em>
                <input id="newJobCompany" maxlength="120"
                  placeholder="Company name" required>
              </label>

              <label class="job-field" for="newJobCategory">
                Category
                <select id="newJobCategory">
                  <option>Technology</option>
                  <option>Business</option>
                  <option>Design</option>
                  <option>Marketing</option>
                </select>
              </label>
            </div>
          </div>

          <div class="job-upload-section">
            <span class="job-upload-label">02 — WORK ARRANGEMENT</span>

            <div class="job-upload-grid">
              <label class="job-field" for="newJobType">
                Work type
                <select id="newJobType">
                  <option>On-site</option>
                  <option>Hybrid</option>
                  <option>Remote</option>
                </select>
              </label>

              <label class="job-field" for="newJobLocation">
                Location <em>Required</em>
                <input id="newJobLocation" placeholder="e.g. Jakarta" required>
              </label>

              <label class="job-field" for="newJobSalary">
                Compensation
                <input id="newJobSalary"
                  placeholder="e.g. Rp2.000.000 / month or Unpaid">
              </label>

              <label class="job-field" for="newJobDeadline">
                Application deadline <em>Required</em>
                <input id="newJobDeadline" type="date" required>
              </label>
            </div>
          </div>

          <div class="job-upload-section">
            <span class="job-upload-label">03 — ROLE DETAILS</span>

            <label class="job-field" for="newJobDescription">
              Job description <em>Required</em>
              <textarea id="newJobDescription" rows="4"
                placeholder="Describe the responsibilities and daily tasks..."
                required></textarea>
            </label>

            <label class="job-field" for="newJobRequirements">
              Requirements <em>Required</em>
              <textarea id="newJobRequirements" rows="4"
                placeholder="List skills, qualifications and criteria..."
                required></textarea>
            </label>
          </div>

          <div class="job-upload-footer">
            <button type="button" class="job-upload-cancel" id="jobUploadCancel">
              Cancel
            </button>
            <button type="submit" class="job-upload-submit" id="jobUploadSubmit">
              ${isEditing ? "Save changes" : "Publish internship"} <span>→</span>
            </button>
          </div>
        </form>
      </div>

      <div class="job-upload-progress" id="jobUploadProgress" hidden>
        <div class="job-progress-copy">
          <strong id="jobProgressTitle">Sending internship...</strong>
          <span id="jobProgressText">Please wait while we save your data.</span>
        </div>
        <svg class="job-progress-wave" viewBox="0 0 500 30"
          preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 15 Q12 3 25 15 T50 15 T75 15 T100 15 T125 15 T150 15 T175 15 T200 15 T225 15 T250 15 T275 15 T300 15 T325 15 T350 15 T375 15 T400 15 T425 15 T450 15 T475 15 T500 15"/>
        </svg>
      </div>
    </div>
  `);

  const $ = (id) => document.getElementById(id);
  const form = $("addJobForm");
  const toggle = $("jobUploadToggle");
  const details = $("jobUploadDetails");
  const progress = $("jobUploadProgress");
  const cancel = $("jobUploadCancel");
  const submit = $("jobUploadSubmit");

  $("newJobTitle").value = initialJob?.title || "";
  $("newJobCompany").value =
    user.role === "company" ? user.companyName : initialJob?.company || "";
  $("newJobCompany").readOnly = user.role === "company";
  $("newJobCategory").value = initialJob?.category || "Technology";
  $("newJobType").value = initialJob?.type || "On-site";
  $("newJobLocation").value = initialJob?.location || "";
  $("newJobSalary").value = initialJob?.salary || "";
  $("newJobDescription").value = initialJob?.description || "";
  $("newJobRequirements").value = initialJob?.requirements || "";
  $("newJobDeadline").value = initialJob?.deadline || "";

  if (!isEditing) {
    $("newJobDeadline").min = new Date().toISOString().slice(0, 10);
  }

  function setExpanded(expanded) {
    details.hidden = !expanded;
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.classList.toggle("is-expanded", expanded);
    $("jobUploadIcon").textContent = expanded ? "−" : "＋";
  }

  toggle.addEventListener("click", () => {
    setExpanded(details.hidden);
  });

  cancel.addEventListener("click", () => {
    setExpanded(false);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const newJob = {
      ...(isEditing ? { id: initialJob.id } : {}),
      title: $("newJobTitle").value.trim(),
      company: $("newJobCompany").value.trim(),
      category: $("newJobCategory").value,
      type: $("newJobType").value,
      location: $("newJobLocation").value.trim(),
      salary: $("newJobSalary").value.trim() || "Not specified",
      description: $("newJobDescription").value.trim(),
      requirements: $("newJobRequirements").value.trim(),
      deadline: $("newJobDeadline").value,
    };

    try {
      submit.disabled = true;
      submit.textContent = "Sending...";

      setExpanded(false);
      progress.hidden = false;
      $("jobProgressTitle").textContent = "Sending internship...";
      $("jobProgressText").textContent = "Saving your opportunity securely.";

      const response = await fetch("../api/jobs.php", {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${await getFirebaseIdToken()}`,
        },
        body: JSON.stringify(newJob),
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.job) {
        throw new Error(result.message || "Unable to submit internship.");
      }

      const savedJob = {
        ...result.job,
        id: String(result.job.id),
        companyId: result.job.companyId ? String(result.job.companyId) : "",
        isServerManaged: true,
      };

      if (isEditing) {
        jobs = jobs.map((job) => job.id === savedJob.id ? savedJob : job);
      } else {
        jobs.unshift(savedJob);
      }

      const upload = $("jobUpload");
      upload.classList.add("is-success");
      $("jobProgressTitle").textContent = "Internship successfully added!";
      $("jobProgressText").textContent = "Your opportunity has been saved.";

      setTimeout(() => {
        closeModal();

        if (user?.role === "company") renderCompanyDashboard();
        else renderAdminDashboard();

        renderJobs();
        toast(result.message || "Internship successfully added!");
      }, 1600);

    } catch (error) {
      console.error("Internship submission error:", error);

      progress.hidden = true;
      setExpanded(true);
      submit.disabled = false;
      submit.textContent = isEditing ? "Save changes →" : "Publish internship →";

      toast(error.message || "Unable to submit internship.");
    }
  });
}

async function deleteJob(jobId) {
  if (!["admin", "company"].includes(user?.role)) return;

  const confirmed = window.confirm(
    "Are you sure you want to remove this opportunity?",
  );

  if (!confirmed) return;

  const job = jobs.find((item) => item.id === jobId);
  if (!job) return;

  try {
    const response = await fetch("../api/jobs.php", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await getFirebaseIdToken()}`,
      },
      body: JSON.stringify({ id: jobId }),
    });
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to remove internship.");
    }
  } catch (error) {
    console.error("Internship removal error:", error);
    toast(error.message || "Unable to remove internship.");
    return;
  }

  jobs = jobs.filter((item) => item.id !== jobId);
  if (user?.role === "admin") renderAdminDashboard();
  else renderCompanyDashboard();
  renderJobs();
  toast("Internship deleted.");
}

/* =========================================================
   14. CHANGE EVENTS
========================================================= */

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const id = el.dataset.id;
  if (el.dataset.action === "company-approve") moderateCompany(id, true);
  if (el.dataset.action === "company-reject") moderateCompany(id, false);
  if (el.dataset.action === "job-approve") moderateJob(id, true);
  if (el.dataset.action === "job-reject") moderateJob(id, false);
  if (el.dataset.action === "delete-job") void deleteJob(id);
  if (el.dataset.action === "messages") void openApplicationMessages(id);
  if (el.dataset.action === "edit-job") {
    const job = jobs.find((item) => item.id === id);
    if (job) addJob(job);
  }
  if (el.dataset.action === "apply-job") openApplicationForm(id);
  if (el.dataset.action === "download-cv") {
    void downloadApplicationCv(id);
  }
});

document.addEventListener("change", (event) => {
  const element = event.target;

  if (element.matches('[data-action="update-status"]')) {
    updateApplicationStatus(element.dataset.id, element.value);
  }
});

/* =========================================================
   15. FORM EVENT LISTENERS
========================================================= */

async function getFirebaseIdToken() {
  const currentUser = window.firebaseAuth?.currentUser;

  if (!currentUser) {
    throw new Error("Please log in first.");
  }

  return await currentUser.getIdToken();
}

async function handleCompanyRegister(event) {
  event.preventDefault();

  if (!user || user.role !== "student") {
    toast(user
      ? "Only Student accounts can submit a company registration."
      : "Please log in before submitting company registration.");
    if (!user) window.location.hash = "login";
    return;
  }

  const form = $("companyRegisterForm");
  const submitButton = form.querySelector('button[type="submit"]');

  const formData = {
    companyName: $("companyName").value.trim(),
    phone: $("companyPhone").value.trim(),
    website: $("companyWebsite").value.trim(),
    industry: $("companyIndustry").value.trim(),
    address: $("companyAddress").value.trim(),
    description: $("companyDescription").value.trim(),
  };

  try {
    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    const response = await fetch("../api/company-register.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await getFirebaseIdToken()}`,
      },
      body: JSON.stringify(formData),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Registration failed.");
    }

    user.role = "student";
    user.companyName = formData.companyName;
    user.companyIndustry = formData.industry;
    user.companyVerificationStatus = "pending";
    user.companyVerificationNote = "";
    saveUser();
    updateNavigation();
    toast(result.message || "Company registration submitted for Admin review.");
    form.reset();
    window.location.hash = "student";
  } catch (error) {
    console.error("Company registration error:", error);
    toast(error.message || "Unable to submit registration.");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = "Submit registration <span>→</span>";
  }
}

// Login and registration are handled by firebase-auth.js.
// Do not add duplicate login/register listeners here.

$("modalClose")?.addEventListener("click", closeModal);
$("modalBackdrop")?.addEventListener("click", closeModal);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

$("companyRegisterForm")?.addEventListener("submit", handleCompanyRegister);

$("applyForm")?.addEventListener("submit", handleApplicationSubmit);
$("profileForm")?.addEventListener("submit", handleProfileSave);
$("addJobBtn")?.addEventListener("click", () => addJob());
$("companyAddJobBtn")?.addEventListener("click", () => addJob());

// View internship details
document.addEventListener("click", function (event) {
  const target =
    event.target instanceof Element
      ? event.target
      : event.target?.parentElement;

  if (!target) return;

  const viewButton = target.closest('button[data-action="view-job"]');

  if (!viewButton) return;

  event.preventDefault();

  const jobId = viewButton.dataset.id;

  if (!jobId) {
    console.error("Job ID is missing!");
    return;
  }

  openJobDetail(jobId);
});

/* =========================================================
   FILTER DROPDOWNS (visual layer over the native selects)
========================================================= */

function enhanceFilterSelect(select) {
  if (!select || select.dataset.enhanced === "true") return;
  select.dataset.enhanced = "true";

  const wrap = document.createElement("div");
  wrap.className = "filter-select";
  wrap.setAttribute("data-filter-select", "");
  select.parentNode.insertBefore(wrap, select);
  wrap.appendChild(select);

  // The native select stays in the page as the source of truth,
  // so search and filter logic keeps working unchanged.
  select.classList.add("select-native");
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "filter-trigger";
  trigger.setAttribute("data-filter-trigger", "");
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute(
    "aria-label",
    select.getAttribute("aria-label") || "Filter",
  );
  trigger.innerHTML = `
    <span class="filter-current"></span>
    <svg class="filter-chevron" viewBox="0 0 24 24" width="16" height="16"
      fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6"/>
    </svg>
  `;

  const menu = document.createElement("div");
  menu.className = "filter-menu";
  menu.setAttribute("role", "listbox");
  menu.hidden = true;

  wrap.append(trigger, menu);

  function sync() {
    const current = select.value;
    const selected = select.options[select.selectedIndex];

    trigger.querySelector(".filter-current").textContent = selected
      ? selected.text
      : "";
    wrap.classList.toggle("has-value", current !== "all");

    menu.innerHTML = Array.from(select.options)
      .map((option) => {
        const isCurrent = option.value === current;
        return `
          <button type="button" role="option"
            class="filter-option ${isCurrent ? "is-current" : ""}"
            aria-selected="${isCurrent}"
            data-filter-option data-value="${escapeHTML(option.value)}">
            ${escapeHTML(option.text)}
            ${
              isCurrent
                ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>`
                : ""
            }
          </button>
        `;
      })
      .join("");
  }

  wrap.syncFilter = sync;
  sync();
}

function closeFilterMenus() {
  document.querySelectorAll("[data-filter-select].is-open").forEach((wrap) => {
    wrap.classList.remove("is-open", "opens-up");
    const menu = wrap.querySelector(".filter-menu");
    if (menu) menu.hidden = true;
    wrap
      .querySelector("[data-filter-trigger]")
      ?.setAttribute("aria-expanded", "false");
  });
}

document.addEventListener("click", (event) => {
  const target =
    event.target instanceof Element ? event.target : event.target?.parentElement;
  if (!target) return;

  const option = target.closest("[data-filter-option]");
  if (option) {
    const wrap = option.closest("[data-filter-select]");
    const select = wrap.querySelector("select");
    const trigger = wrap.querySelector("[data-filter-trigger]");

    select.value = option.dataset.value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    wrap.syncFilter?.();
    closeFilterMenus();
    trigger?.focus();
    return;
  }

  const trigger = target.closest("[data-filter-trigger]");
  if (trigger) {
    const wrap = trigger.closest("[data-filter-select]");
    const wasOpen = wrap.classList.contains("is-open");
    closeFilterMenus();

    if (!wasOpen) {
      const menu = wrap.querySelector(".filter-menu");
      menu.hidden = false;
      wrap.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");

      if (menu.getBoundingClientRect().bottom > window.innerHeight - 12) {
        wrap.classList.add("opens-up");
      }
    }
    return;
  }

  if (!target.closest("[data-filter-select]")) closeFilterMenus();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    const open = document.querySelector("[data-filter-select].is-open");
    closeFilterMenus();
    open?.querySelector("[data-filter-trigger]")?.focus();
    return;
  }

  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

  const wrap =
    event.target instanceof Element
      ? event.target.closest("[data-filter-select]")
      : null;
  if (!wrap) return;

  event.preventDefault();

  if (!wrap.classList.contains("is-open")) {
    wrap.querySelector("[data-filter-trigger]").click();
  }

  const items = Array.from(wrap.querySelectorAll("[data-filter-option]"));
  if (!items.length) return;

  const index = items.indexOf(document.activeElement);
  let next;

  if (event.key === "ArrowDown") {
    next = index < 0 ? 0 : (index + 1) % items.length;
  } else {
    next = index < 0 ? items.length - 1 : (index - 1 + items.length) % items.length;
  }

  items[next].focus();
});

document.querySelectorAll(".filter-row select").forEach(enhanceFilterSelect);

/* =========================================================
   16. SEARCH AND FILTER
========================================================= */

$("searchInput")?.addEventListener("input", renderJobs);
$("categoryFilter")?.addEventListener("change", renderJobs);
$("typeFilter")?.addEventListener("change", renderJobs);

/* =========================================================
   17. FLOATING GLASS PILL NAVIGATION
========================================================= */

const mobileToggle = $("mobileToggle");
const mainNav = $("mainNav");
const siteHeader = document.querySelector(".site-header");

function handleNavbarScroll() {
  if (!siteHeader) return;

  const isScrolled = window.scrollY > 100;

  siteHeader.classList.toggle("is-scrolled", isScrolled);

  // Close the mobile dropdown when the navbar becomes compact.
  if (isScrolled) {
    closeMobileNav();
  }
}

window.addEventListener("scroll", handleNavbarScroll, {
  passive: true,
});

handleNavbarScroll();

/* Mobile menu toggle */

if (mobileToggle && mainNav) {
  mobileToggle.setAttribute("aria-expanded", "false");
  mobileToggle.setAttribute("aria-label", "Open navigation menu");

  mobileToggle.addEventListener("click", (event) => {
    event.stopPropagation();

    // Do not open the dropdown while the navbar is compact.
    if (siteHeader?.classList.contains("is-scrolled")) {
      return;
    }

    const isOpen = mainNav.classList.toggle("open");

    mobileToggle.setAttribute("aria-expanded", String(isOpen));
    mobileToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu",
    );

    mobileToggle.innerHTML = isOpen ? "&times;" : "&#9776;";
  });

  // Close menu after selecting a navigation link.
  mainNav.querySelectorAll("[data-nav]").forEach((link) => {
    link.addEventListener("click", closeMobileNav);
  });

  // Close menu when clicking outside the navbar.
  document.addEventListener("click", (event) => {
    if (
      !mainNav.contains(event.target) &&
      !mobileToggle.contains(event.target)
    ) {
      closeMobileNav();
    }
  });

  // Close menu with Escape key.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileNav();
    }
  });
}

/* =========================================================
   17. INTERNTRACK — PAGE-AWARE REPEATABLE SCROLL REVEAL
========================================================= */

let activeRevealObserver = null;
let activeRevealMutationObserver = null;

function initializeHomeScrollReveal(page) {
  // Disconnect the previous page observer.
  if (activeRevealObserver) {
    activeRevealObserver.disconnect();
    activeRevealObserver = null;
  }

  if (activeRevealMutationObserver) {
    activeRevealMutationObserver.disconnect();
    activeRevealMutationObserver = null;
  }

  const root = $(`page-${page}`);
  if (!root) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reduceMotion) {
    root.querySelectorAll(".it-reveal").forEach((element) => {
      element.classList.add("it-visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // Add when entering the viewport.
        // Remove when leaving so it can animate again.
        entry.target.classList.toggle("it-visible", entry.isIntersecting);
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -30px 0px",
    },
  );

  activeRevealObserver = observer;

  const prepared = new WeakSet();

  function reveal(element, direction = "it-from-bottom", delay = 0) {
    if (!element || prepared.has(element)) return;

    prepared.add(element);

    element.classList.remove(
      "it-visible",
      "it-from-bottom",
      "it-from-left",
      "it-from-right",
      "it-from-scale",
      "it-from-tilt",
    );

    element.classList.add("it-reveal", direction);
    element.style.setProperty("--it-delay", `${delay}ms`);

    observer.observe(element);
  }

  function sequence(selector, direction, stagger = 120) {
    root.querySelectorAll(selector).forEach((element, index) => {
      reveal(element, direction, index * stagger);
    });
  }

  if (page === "home") {
    sequence(".trust-inner > *", "it-from-bottom", 90);
    sequence(".section-heading .eyebrow", "it-from-left", 0);
    sequence(".section-heading h2", "it-from-left", 120);
    sequence(".section-heading > p", "it-from-right", 180);
    sequence(".feature-grid .feature-card", "it-from-bottom", 170);
    sequence(".steps-grid > div", "it-from-scale", 150);
    sequence(".cta-inner > *", "it-from-bottom", 150);
  }

  if (page === "about") {
    sequence(".page-hero .eyebrow", "it-from-bottom", 0);
    sequence(".page-hero h1", "it-from-left", 120);
    sequence(".page-hero .lead", "it-from-right", 180);

    sequence(".about-image", "it-from-left", 0);
    sequence(".about-copy", "it-from-right", 100);
    sequence(".about-points > div", "it-from-right", 120);

    sequence(".section-heading .eyebrow", "it-from-left", 0);
    sequence(".section-heading h2", "it-from-left", 120);
    sequence(".section-heading > p", "it-from-right", 180);

    sequence(".steps-grid > div", "it-from-tilt", 150);
    sequence(".cta-inner > *", "it-from-bottom", 150);
  }

  if (page === "opportunities") {
    sequence(".page-top .eyebrow", "it-from-left", 0);
    sequence(".page-top h1", "it-from-left", 120);
    sequence(".page-top .lead", "it-from-right", 180);
    sequence(".filter-row", "it-from-bottom", 0);
    sequence(".results-head", "it-from-bottom", 100);

    // Job cards can be recreated whenever search/filter changes.
    function observeJobCards() {
      root.querySelectorAll(".job-card").forEach((card, index) => {
        reveal(card, "it-from-bottom", (index % 3) * 130);
      });
    }

    observeJobCards();

    const jobGrid = $("jobGrid");

    if (jobGrid && "MutationObserver" in window) {
      activeRevealMutationObserver = new MutationObserver(() => {
        observeJobCards();
      });

      activeRevealMutationObserver.observe(jobGrid, {
        childList: true,
        subtree: true,
      });
    }
  }

  console.log(`InternTrack: ${page} reveal initialized.`);
}

/* =========================================================
   OPPORTUNITIES — POINTER SPOTLIGHT / 3D
========================================================= */

if (!window.__internTrackPointerReady) {
  window.__internTrackPointerReady = true;

  const canHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;

  if (canHover) {
    document.addEventListener("pointermove", (event) => {
      if (!(event.target instanceof Element)) return;

      const card = event.target.closest("#page-opportunities .job-card");

      if (!card) return;

      const rect = card.getBoundingClientRect();

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const tiltX = (0.5 - y / rect.height) * 3;
      const tiltY = (x / rect.width - 0.5) * 3;

      card.style.setProperty("--pointer-x", `${x}px`);
      card.style.setProperty("--pointer-y", `${y}px`);
      card.style.setProperty("--tilt-x", `${tiltX}deg`);
      card.style.setProperty("--tilt-y", `${tiltY}deg`);
    });

    document.addEventListener("pointerout", (event) => {
      if (!(event.target instanceof Element)) return;

      const card = event.target.closest("#page-opportunities .job-card");

      if (!card) return;

      if (
        event.relatedTarget instanceof Node &&
        card.contains(event.relatedTarget)
      )
        return;

      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    });
  }
}

/* =========================================================
   18. SESSION RECOVERY AND STARTUP
========================================================= */
function initializeApp() {
  closeModal();
  updateNavigation();
  handleRoute();
  renderJobs();
  handleNavbarScroll();

  console.log("InternTrack application initialized.");
}

/* FIX: NAVIGATION LINK CLICK */

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');

  if (!link) return;

  const page = link.dataset.page || link.getAttribute("href").slice(1);

  if (!validPages.includes(page)) return;

  event.preventDefault();

  if (window.location.hash === `#${page}`) {
    handleRoute();
  } else {
    window.location.hash = page;
  }
});

initializeApp();
