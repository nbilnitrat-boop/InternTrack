
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  linkWithCredential,
  EmailAuthProvider,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

// ==========================================
// FIREBASE CONFIGURATION
// ==========================================

const firebaseConfig = {
  apiKey: "AIzaSyDGd2CVoLfHVanOuI4ZTAH5ui0w1toU2Bk",
  authDomain: "interntrack-3e8f7.firebaseapp.com",
  projectId: "interntrack-3e8f7",
  storageBucket: "interntrack-3e8f7.firebasestorage.app",
  messagingSenderId: "487769387227",
  appId: "1:487769387:web:865fc4e5c05c4e7ce15cfe",
};

// ==========================================
// INITIALIZE FIREBASE
// ==========================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});

// ==========================================
// AUTHENTICATION STATE
// ==========================================

let registrationPending = false;
let lastDispatchedUid = null;
let authSyncPromise = null;
let authSyncUid = null;

const AUTH_SYNC_URL = new URL("../api/auth-sync.php", import.meta.url).href;

// ==========================================
// DISPATCH AUTHENTICATION TO PHP BACKEND
// ==========================================

async function dispatchAuth(user) {
  if (!user) return;

  if (lastDispatchedUid === user.uid) return;

  // Prevent duplicate synchronization requests
  if (authSyncPromise && authSyncUid === user.uid) {
    return authSyncPromise;
  }

  authSyncUid = user.uid;

  const currentPromise = (async () => {
    const idToken = await user.getIdToken();

    const response = await fetch(AUTH_SYNC_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${idToken}`,
        "Content-Type": "application/json",
      },
    });

    const result = await response.json();

    if (!response.ok || !result.success || !result.user) {
      throw new Error(
        result.message || "Account synchronization failed."
      );
    }

    const account = result.user;

    lastDispatchedUid = user.uid;

    window.dispatchEvent(
      new CustomEvent("interntrack:firebase-auth", {
        detail: {
          uid: user.uid,
          name: account.full_name || user.displayName || "Student",
          email: account.email || user.email,
          photoURL: user.photoURL || "",
          role: account.role,
          accountStatus: account.account_status,
          companyId: account.company_id || null,
          companyName: account.company_name || "",
          companyIndustry: account.company_industry || "",
          companyVerificationStatus: account.verification_status || "",
          companyVerificationNote: account.verification_note || "",
          provider: user.providerData
            .map((item) => item.providerId)
            .join(","),
        },
      })
    );
  })();

  authSyncPromise = currentPromise;

  try {
    await currentPromise;
  } finally {
    if (authSyncPromise === currentPromise) {
      authSyncPromise = null;
      authSyncUid = null;
    }
  }
}

// ==========================================
// DISPATCH LOGOUT EVENT
// ==========================================

function dispatchLogout() {
  lastDispatchedUid = null;
  registrationPending = false;
  authSyncPromise = null;
  authSyncUid = null;

  window.dispatchEvent(
    new CustomEvent("interntrack:firebase-logout")
  );
}

// ==========================================
// GOOGLE LOGIN
// ==========================================

async function googleLogin() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    await dispatchAuth(result.user);
    return result.user;
  } catch (error) {
    console.error("Google Login Error:", error);
    throw error;
  }
}

// ==========================================
// GOOGLE REGISTER
// ==========================================
async function googleRegister() {
  try {
    registrationPending = false;

    // Open Google account selection
    const result = await signInWithPopup(auth, googleProvider);

    // Automatically synchronize the new account with PHP/MySQL
    await dispatchAuth(result.user);

    return result.user;

  } catch (error) {
    console.error("Google Register Error:", error);
    throw error;
  }
}

// ==========================================
// COMPLETE REGISTRATION
// ==========================================

async function completeRegistration(name, password, confirmPassword) {
  try {
    const currentUser = auth.currentUser;

    if (!password || !confirmPassword) {
      throw new Error("Please enter and confirm your password.");
    }

    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters.");
    }

    if (password !== confirmPassword) {
      throw new Error("Passwords do not match.");
    }

    let registeredUser;

    if (
      currentUser &&
      currentUser.providerData.some(
        (provider) => provider.providerId === "google.com"
      )
    ) {
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        password
      );

      const result = await linkWithCredential(
        currentUser,
        credential
      );

      registeredUser = result.user;
    } else {
      const emailInput = document.getElementById("regEmail");

      if (!emailInput?.value) {
        throw new Error("Please enter your email address.");
      }

      const result = await createUserWithEmailAndPassword(
        auth,
        emailInput.value.trim(),
        password
      );

      registeredUser = result.user;
    }

    if (name) {
      await updateProfile(registeredUser, {
        displayName: name,
      });
    }

    registrationPending = false;

    await dispatchAuth(registeredUser);

    return registeredUser;
  } catch (error) {
    console.error("Registration Error:", error);
    throw error;
  }
}

// ==========================================
// EMAIL LOGIN
// ==========================================

async function emailLogin(email, password) {
  try {
    registrationPending = false;

    const result = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    await dispatchAuth(result.user);

    return result.user;
  } catch (error) {
    console.error("Email Login Error:", error);
    throw error;
  }
}

// ==========================================
// FIREBASE LOGOUT
// ==========================================

async function firebaseLogout() {
  try {
    await signOut(auth);
    dispatchLogout();
  } catch (error) {
    console.error("Logout Error:", error);
    throw error;
  }
}

// ==========================================
// LOGOUT CONFIRMATION POPUP
// ==========================================

function showLogoutConfirmation() {
  if (document.getElementById("logoutConfirmOverlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "logoutConfirmOverlay";

  overlay.innerHTML = `
    <div class="logout-confirm-card">

      <div class="logout-icon">
        <span>↗</span>
      </div>

      <h2>Ready to leave?</h2>

      <p>
        Are you sure you want to log out
        of your InternTrack account?
      </p>

      <div class="logout-actions">

        <button
          type="button"
          id="cancelLogout"
          class="logout-cancel-btn"
        >
          Cancel
        </button>

        <button
          type="button"
          id="confirmLogout"
          class="logout-confirm-btn"
        >
          Yes, log out
        </button>

      </div>

    </div>
  `;

  document.body.appendChild(overlay);

  const closePopup = () => {
    overlay.remove();
  };

  document
    .getElementById("cancelLogout")
    .addEventListener("click", closePopup);

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      closePopup();
    }
  });

  document.addEventListener("keydown", function escapeHandler(event) {
    if (event.key === "Escape") {
      closePopup();
      document.removeEventListener("keydown", escapeHandler);
    }
  });

  
document
  .getElementById("confirmLogout")
  .addEventListener("click", async (event) => {
    const button = event.currentTarget;

    button.disabled = true;
    button.textContent = "Logging out...";

    try {
      await firebaseLogout();
      closePopup();
    } catch (error) {
      button.disabled = false;
      button.textContent = "Yes, log out";
      alert(error.message);
    }
  });

}

// ==========================================
// BUTTON EVENTS
// ==========================================

document.addEventListener("click", async (event) => {
  const target =
    event.target instanceof Element
      ? event.target
      : event.target?.parentElement;

  if (!target) return;

  const googleLoginButton = target.closest("#googleLoginBtn");
  const googleRegisterButton = target.closest("#googleRegisterBtn");
  const logoutButton = target.closest("#logoutBtn");

  if (googleLoginButton) {
    event.preventDefault();

    try {
      await googleLogin();
    } catch (error) {
      alert(error.message);
    }

    return;
  }

  if (googleRegisterButton) {
    event.preventDefault();

    try {
      await googleRegister();
    } catch (error) {
      alert(error.message);
    }

    return;
  }

  if (logoutButton) {
    event.preventDefault();
    showLogoutConfirmation();
  }
});

// ==========================================
// EMAIL LOGIN FORM
// ==========================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener(
    "submit",
    async (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();

      const email = document
        .getElementById("loginEmail")
        ?.value.trim();

      const password = document
        .getElementById("loginPassword")
        ?.value;

      try {
        await emailLogin(email, password);
      } catch (error) {
        alert(error.message);
      }
    },
    true
  );
}

// ==========================================
// REGISTRATION FORM
// ==========================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener(
    "submit",
    async (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();

      const name = document
        .getElementById("regName")
        ?.value.trim();

      const password = document
        .getElementById("regPassword")
        ?.value;

      const confirmPassword = document
        .getElementById("regConfirmPassword")
        ?.value;

      try {
        await completeRegistration(
          name,
          password,
          confirmPassword
        );
      } catch (error) {
        alert(error.message);
      }
    },
    true
  );
}

// ==========================================
// AUTH STATE LISTENER
// ==========================================

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    lastDispatchedUid = null;
    return;
  }

  if (registrationPending) return;
  if (lastDispatchedUid === user.uid) return;

  try {
    await dispatchAuth(user);
  } catch (error) {
    console.error("Authentication Sync Error:", error);

    window.dispatchEvent(
      new CustomEvent("interntrack:auth-error", {
        detail: {
          message: error.message,
        },
      })
    );
  }
});

// ==========================================
// EXPORT FUNCTIONS
// ==========================================

export {
  auth,
  googleLogin,
  googleRegister,
  completeRegistration,
  emailLogin,
  firebaseLogout,
};
window.firebaseAuth = auth;