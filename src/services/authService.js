import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";

/**
 * Format friendly user-readable messages from Firebase auth errors
 */
export const getAuthErrorMessage = (error) => {
  if (!error) return "An unexpected error occurred.";
  const code = error.code || "";
  switch (code) {
    case "auth/invalid-email":
      return "The email address is invalid.";
    case "auth/user-disabled":
      return "This user account has been disabled.";
    case "auth/user-not-found":
      return "No account found with this email.";
    case "auth/wrong-password":
      return "Incorrect password. Please try again.";
    case "auth/invalid-credential":
      return "Invalid email or password. Please verify and try again.";
    case "auth/email-already-in-use":
      return "An account with this email address already exists.";
    case "auth/weak-password":
      return "The password is too weak. Please use at least 6 characters.";
    case "auth/too-many-requests":
      return "Access to this account has been temporarily disabled due to many failed attempts. Try again later.";
    case "auth/network-request-failed":
      return "Network connection error. Please check your internet connectivity.";
    default:
      return error.message || "Authentication failed. Please try again.";
  }
};

/**
 * Log in user with email & password
 */
export const loginWithEmail = async (email, password) => {
  return await signInWithEmailAndPassword(auth, email.trim(), password);
};

/**
 * Register user with email & password and additional profile data
 */
export const registerWithEmail = async ({
  email,
  password,
  fullName,
  phone = "",
  village = "",
  district = "",
  state = "",
}) => {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  const user = userCredential.user;

  // Update displayName on Firebase User object
  if (fullName) {
    try {
      await updateProfile(user, { displayName: fullName });
    } catch (e) {
      console.warn("Could not update displayName on Firebase profile:", e);
    }
  }

  // Store additional profile info separately in localStorage for now (frontend architecture)
  const userProfile = {
    uid: user.uid,
    fullName: fullName || "",
    email: user.email,
    phone,
    village,
    district,
    state,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(`ruralbiz_profile_${user.uid}`, JSON.stringify(userProfile));

  return { user, profile: userProfile };
};

/**
 * Send password reset email
 */
export const resetUserPassword = async (email) => {
  return await sendPasswordResetEmail(auth, email.trim());
};

/**
 * Logout current user
 */
export const logoutUser = async () => {
  return await signOut(auth);
};

/**
 * Get cached profile for current user
 */
export const getUserProfile = (uid) => {
  if (!uid) return null;
  const stored = localStorage.getItem(`ruralbiz_profile_${uid}`);
  return stored ? JSON.parse(stored) : null;
};

/**
 * Update profile for current user
 */
export const saveUserProfile = (uid, data) => {
  if (!uid) return null;
  const existing = getUserProfile(uid) || {};
  const updated = { ...existing, ...data, updatedAt: new Date().toISOString() };
  localStorage.setItem(`ruralbiz_profile_${uid}`, JSON.stringify(updated));
  return updated;
};
