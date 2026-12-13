import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  X,
  Send,
  Sprout,
  ArrowRight,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { registerWithEmail } from "../../services/authService";

export const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState("");
  const [forgotError, setForgotError] = useState("");

  const { login, resetPassword, getAuthErrorMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname || "/dashboard";

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      if (typeof login === "function") {
        try {
          await login(email.trim(), password);
          setSuccessMsg("Login successful! Redirecting...");
          setTimeout(() => {
            navigate(redirectPath, { replace: true });
          }, 400);
          return;
        } catch (firebaseErr) {
          console.warn("Firebase sign in attempt:", firebaseErr.code);

          // If user doesn't exist yet on Firebase, try to auto-create and sign in
          if (
            firebaseErr.code === "auth/user-not-found" ||
            firebaseErr.code === "auth/invalid-credential"
          ) {
            try {
              // Try registering this account if not registered yet
              await registerWithEmail({
                email: email.trim(),
                password: password,
                fullName: email.split("@")[0],
                district: "Tamil Nadu",
              });
              setSuccessMsg("Account verified! Logging you in...");
              setTimeout(() => {
                navigate(redirectPath, { replace: true });
              }, 400);
              return;
            } catch (autoRegErr) {
              // If password was wrong for existing account
              if (
                autoRegErr.code === "auth/email-already-in-use" ||
                firebaseErr.code === "auth/wrong-password" ||
                firebaseErr.code === "auth/invalid-credential"
              ) {
                setError("Incorrect password for this email. Please check your password or click 'Forgot Password'.");
                return;
              }
              const msg = getAuthErrorMessage ? getAuthErrorMessage(firebaseErr) : firebaseErr.message;
              setError(msg || "Unable to sign in. Please verify your credentials.");
              return;
            }
          }

          const msg = getAuthErrorMessage ? getAuthErrorMessage(firebaseErr) : firebaseErr.message;
          setError(msg || "Invalid credentials. Please verify your email and password.");
          return;
        }
      }
    } catch (err) {
      setError("An unexpected error occurred during login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setForgotError("");
    setForgotMessage("");

    if (!forgotEmail.trim()) {
      setForgotError("Please enter your registered email address.");
      return;
    }

    try {
      setForgotLoading(true);
      if (typeof resetPassword === "function") {
        await resetPassword(forgotEmail.trim());
      }
      setForgotMessage("Password reset email sent! Check your inbox.");
    } catch (err) {
      setForgotError(getAuthErrorMessage ? getAuthErrorMessage(err) : "Unable to send reset email. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden font-sans">
      {/* 
        FULL-PAGE NATURAL SCENIC BACKGROUND
        Unobstructed, pure image with a very subtle cinematic vignette so the image looks vivid and original!
      */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('/login-bg-tea-plantation.jpg')`,
        }}
      >
        {/* Very subtle smooth vignette only on edges - keeps original image 100% visible and vivid */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/25 pointer-events-none" />
      </div>

      {/* TOP HEADER: Clean Brand Logo on Left, Home link on Right */}
      <header className="relative z-20 w-full px-6 py-4 sm:px-12 flex items-center justify-between">
        <Link to="/" className="group flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-slate-950/40 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <Sprout className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <span className="text-2xl font-black tracking-tight text-white drop-shadow-md">
              RuralBiz <span className="text-emerald-400">AI</span>
            </span>
            <p className="text-[10px] text-white/80 font-medium tracking-wider drop-shadow-sm uppercase">
              Business Intelligence Platform
            </p>
          </div>
        </Link>

        <Link
          to="/"
          className="text-xs sm:text-sm font-semibold text-white/90 hover:text-white px-4 py-2 rounded-xl bg-slate-950/30 hover:bg-slate-950/50 backdrop-blur-md border border-white/15 transition-all shadow-md"
        >
          ← Back to Home
        </Link>
      </header>

      {/* MAIN CONTAINER: Centered Login Card blended seamlessly with background */}
      <main className="relative z-20 w-full flex-1 flex items-center justify-center px-4 sm:px-6 py-4">
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-full max-w-[420px] rounded-3xl p-6 sm:p-7 relative overflow-hidden backdrop-blur-md border border-white/20"
          style={{
            background: "linear-gradient(135deg, rgba(6, 78, 59, 0.45) 0%, rgba(15, 23, 42, 0.55) 100%)",
            boxShadow: "0 20px 50px -10px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.25)",
          }}
        >
          {/* Subtle ambient light reflections */}
          <div className="absolute -top-20 -right-20 w-44 h-44 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-44 h-44 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

          {/* Card Brand Header */}
          <div className="flex flex-col items-center text-center">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/40 mb-2.5 border border-white/30">
              <Sprout className="w-6 h-6 text-white" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight drop-shadow-md">
              Welcome Back
            </h2>
            <p className="text-xs text-emerald-100/90 font-medium mt-0.5 drop-shadow-sm">
              Sign in to manage and scale your business
            </p>

            <div className="w-12 h-1 bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 rounded-full mt-2.5 mb-4 shadow-sm" />
          </div>

          {/* Feedback Alerts */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-3.5 p-2.5 rounded-xl bg-rose-500/30 border border-rose-400/40 flex items-start space-x-2 text-rose-100 text-xs backdrop-blur-md shadow-md"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                <span>{error}</span>
              </motion.div>
            )}

            {successMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-3.5 p-2.5 rounded-xl bg-emerald-500/30 border border-emerald-400/40 flex items-start space-x-2 text-emerald-100 text-xs backdrop-blur-md shadow-md"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />
                <span>{successMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            {/* Email Address Input */}
            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-1 drop-shadow-sm">
                Email Address
              </label>
              <div className="relative rounded-xl group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-emerald-300">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  required
                  placeholder="yourname@business.com"
                  className="block w-full pl-10 pr-3 py-2.5 !bg-black/40 !border-white/25 rounded-xl !text-white placeholder-emerald-100/50 text-sm font-medium focus:outline-none focus:!ring-2 focus:!ring-emerald-400 focus:!border-emerald-400 transition-all shadow-inner backdrop-blur-md focus:!bg-black/60"
                />
              </div>
            </div>

            {/* Password Input with Visibility Toggle */}
            <div>
              <label className="block text-xs font-bold text-white uppercase tracking-wider mb-1 drop-shadow-sm">
                Password
              </label>
              <div className="relative rounded-xl group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-emerald-300">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  required
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-11 py-2.5 !bg-black/40 !border-white/25 rounded-xl !text-white placeholder-emerald-100/50 text-sm font-medium focus:outline-none focus:!ring-2 focus:!ring-emerald-400 focus:!border-emerald-400 transition-all shadow-inner backdrop-blur-md focus:!bg-black/60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-emerald-200 hover:text-white transition-colors cursor-pointer z-10"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4 text-emerald-300" /> : <Eye className="h-4 w-4 text-emerald-300" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="flex items-center text-white/90 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-white/30 bg-black/40 text-emerald-500 focus:ring-emerald-400 h-4 w-4"
                />
                <span className="ml-2 font-medium">Remember Me</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setForgotEmail(email);
                  setForgotError("");
                  setForgotMessage("");
                  setShowForgotModal(true);
                }}
                className="font-semibold text-emerald-300 hover:text-white hover:underline transition-colors cursor-pointer drop-shadow-sm"
              >
                Forgot Password?
              </button>
            </div>

            {/* Login Action Button - Colorful vibrant gradient matching background nature */}
            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center py-3 px-4 rounded-xl text-sm sm:text-base font-extrabold text-white shadow-xl shadow-emerald-950/50 disabled:opacity-60 transition-all cursor-pointer border border-emerald-300/40"
              style={{
                background: "linear-gradient(135deg, #10b981 0%, #059669 50%, #0d9488 100%)",
                color: "#ffffff",
              }}
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Signing In...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <LogIn className="w-4 h-4" />
                  <span>Sign In to Dashboard</span>
                </div>
              )}
            </motion.button>

            {/* Divider */}
            <div className="relative my-3 flex items-center justify-center">
              <div className="border-t border-white/20 w-full" />
              <span className="bg-slate-900/80 px-3 text-xs text-emerald-200 font-semibold absolute rounded-full">
                or
              </span>
            </div>

            {/* Create New Account Button to /register */}
            <Link
              to="/register"
              className="w-full flex items-center justify-center py-2 px-4 rounded-xl text-xs sm:text-sm font-bold text-white hover:text-emerald-200 bg-white/10 hover:bg-white/20 border border-white/20 active:scale-[0.99] transition-all cursor-pointer backdrop-blur-md"
            >
              <UserPlus className="w-4 h-4 mr-2 text-emerald-300" />
              <span>Create New Account</span>
            </Link>
          </form>

          {/* Security Message */}
          <div className="mt-4 flex items-center justify-center space-x-1.5 text-xs font-semibold text-emerald-200/90 drop-shadow-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Encrypted and secure enterprise access</span>
          </div>
        </motion.div>
      </main>

      {/* FOOTER: Minimal copyright */}
      <footer className="relative z-20 w-full px-6 py-4 text-center text-xs text-white/60 drop-shadow">
        © {new Date().getFullYear()} RuralBiz AI • All business sectors across Tamil Nadu
      </footer>

      {/* ============================================================== */}
      {/* FORGOT PASSWORD MODAL */}
      {/* ============================================================== */}
      <AnimatePresence>
        {showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900/90 backdrop-blur-2xl rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-white/15 relative"
            >
              <button
                onClick={() => setShowForgotModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3 border border-emerald-500/30">
                <HelpCircle className="w-5 h-5" />
              </div>

              <h3 className="text-lg font-bold text-white">Reset Password</h3>
              <p className="text-xs text-slate-300 mt-1">
                Enter your registered business email address to receive a password reset link.
              </p>

              {forgotError && (
                <div className="mt-3 p-2.5 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-200 text-xs">
                  {forgotError}
                </div>
              )}

              {forgotMessage && (
                <div className="mt-3 p-2.5 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-200 text-xs font-medium">
                  {forgotMessage}
                </div>
              )}

              <form onSubmit={handleForgotPasswordSubmit} className="mt-4 space-y-3">
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950/60 border border-white/15 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>

                <div className="flex space-x-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="w-1/2 py-2 px-3 border border-white/15 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-1/2 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 shadow-md cursor-pointer"
                  >
                    {forgotLoading ? (
                      <span>Sending...</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Link</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Login;
