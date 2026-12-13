import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import {
  loginWithEmail,
  registerWithEmail,
  resetUserPassword,
  logoutUser,
  getUserProfile,
  saveUserProfile,
  getAuthErrorMessage,
} from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for authentication state changes automatically (survives refresh)
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        const profile = getUserProfile(user.uid) || {
          uid: user.uid,
          fullName: user.displayName || "Rural Entrepreneur",
          email: user.email,
        };
        setUserProfile(profile);
      } else {
        setCurrentUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    return await loginWithEmail(email, password);
  };

  const register = async (userData) => {
    const res = await registerWithEmail(userData);
    setUserProfile(res.profile);
    return res;
  };

  const logout = async () => {
    await logoutUser();
  };

  const resetPassword = async (email) => {
    return await resetUserPassword(email);
  };

  const updateProfileData = (data) => {
    if (currentUser) {
      const updated = saveUserProfile(currentUser.uid, data);
      setUserProfile(updated);
      return updated;
    }
    return null;
  };

  const value = {
    currentUser,
    userProfile,
    loading,
    login,
    register,
    logout,
    resetPassword,
    updateProfileData,
    getAuthErrorMessage,
    isAuthenticated: !!currentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
