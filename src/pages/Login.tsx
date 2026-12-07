
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import "./Login.css";

export default function Login() {
  const {
    user,
    loading: authLoading,
    login,
    register,
    loginWithGoogle,
  } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (authLoading) {
    return <div className="auth-loading">Loading...</div>;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleEmailSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      if (isRegister) {
        await register(email, password);
      } else {
        await login(email, password);
      }
    } catch (err: unknown) {
      const firebaseError = err as { code?: string };

      switch (firebaseError.code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
          setError("Incorrect email or password.");
          break;

        case "auth/email-already-in-use":
          setError("This email is already registered.");
          break;

        case "auth/weak-password":
          setError("Password must be at least 6 characters.");
          break;

        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;

        case "auth/user-not-found":
          setError("No account found with this email.");
          break;

        case "auth/too-many-requests":
          setError("Too many attempts. Please try again later.");
          break;

        default:
          setError("Authentication failed. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setBusy(true);

    try {
      await loginWithGoogle();
    } catch (err: unknown) {
      const firebaseError = err as { code?: string };

      if (
        firebaseError.code ===
        "auth/popup-closed-by-user"
      ) {
        setError("Google login was cancelled.");
      } else {
        setError("Google login failed. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <img
  src="/travelmate-logo.png"
  alt="TravelMate Logo"
  className="login-logo"
/>

          <div>
            <h1>TravelMate</h1>
            <p>Expense Manager</p>
          </div>
        </div>

        <h2>
          {isRegister ? "Create Account" : "Welcome Back"}
        </h2>

        <p className="login-subtitle">
          {isRegister
            ? "Create your TravelMate account"
            : "Sign in to manage your travel expenses"}
        </p>

        <form onSubmit={handleEmailSubmit}>
          <label htmlFor="email">Email Address</label>

          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={
              isRegister
                ? "new-password"
                : "current-password"
            }
            minLength={6}
            required
          />

          {error && (
            <div className="login-error">
              {error}
            </div>
          )}

          <button
            className="login-submit"
            type="submit"
            disabled={busy}
          >
            {busy
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Login"}
          </button>
        </form>

        <div className="login-divider">
          <span>OR</span>
        </div>

        <button
          className="google-login"
          onClick={handleGoogleLogin}
          disabled={busy}
          type="button"
        >
          <span className="google-icon">G</span>
          Continue with Google
        </button>

        <p className="login-switch">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
          >
            {isRegister ? " Login" : " Create Account"}
          </button>
        </p>
      </div>
    </div>
  );
}
