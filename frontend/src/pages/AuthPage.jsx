import { useState } from "react";
import { Navigate } from "react-router";
import { useAuth } from "../auth/authContext";
import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";

function AuthPage() { 
    const { user, loading } = useAuth();
    const [mode, setMode ] = useState("login");
    const [notice, setNotice] = useState("");

    if (loading) {
        return <p>Loading...</p>;
    }

    if (user) {
        return <Navigate to="/" replace />;
    }

    function showRegister() {
        setNotice("");
        setMode("register");
    }

    function handleRegistered() {
        setNotice("Registration submitted. You can log in after the admin activates your account.");
        setMode("login");
    }

    return (
        <div data-mode={mode}>
            <h1>Document Control System</h1>

            <div style={{display: mode === "login" ? "block" : "none"}}>
                <LoginForm notice={notice} onSwitch={showRegister}/>
            </div>

            <div style={{display: mode === "register" ? "block" : "none"}}>
                <RegisterForm onRegistered={handleRegistered} onSwitch={() => setMode("login")}/>
            </div>
        </div>
    );
}

export default AuthPage;