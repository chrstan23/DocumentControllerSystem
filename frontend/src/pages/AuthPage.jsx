import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { useAuth } from "../auth/authContext";
import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";
import { usePrompt } from "../prompts/promptContext";

function AuthPage() {
  const { user, loading } = useAuth();
  const { notify } = usePrompt();
  const [mode, setMode] = useState("login");

  // Show a message if we arrived here because the session ended
  useEffect(() => {
    if (sessionStorage.getItem("sessionEnded")) {
      sessionStorage.removeItem("sessionEnded");
      notify.warning("Your session has ended. Please log in again.");
    }
  }, [notify]);

  if (loading) {
    return <p>Loading...</p>;
  }

  // Already logged in: go to the dashboard
  if (user) {
    return <Navigate to="/" replace />;
  }

  function handleRegistered() {
    notify.success("Registration submitted. You can log in after the admin activates your account.");
    setMode("login");
  }

  return (
    <div data-mode={mode}>
      <h1>Document Control System</h1>

      {/* Both forms stay on the page so a CSS transition can animate between them later */}
      <div style={{ display: mode === "login" ? "block" : "none" }}>
        <LoginForm onSwitch={() => setMode("register")} />
      </div>

      <div style={{ display: mode === "register" ? "block" : "none" }}>
        <RegisterForm onRegistered={handleRegistered} onSwitch={() => setMode("login")} />
      </div>
    </div>
  );
}

export default AuthPage;