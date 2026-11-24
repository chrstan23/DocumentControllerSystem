import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/authContext";

function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ username: "", password: "" });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
    }

    async function handleSubmit(e){
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            await login(form.username, form.password);
            navigate("/");
        }catch(err) {
            setError(err.message);
        }finally{
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Login</h2>

            <div>
                <label>Username</label>
                <input name="username" value={form.username} onChange={handleChange} maxLength={50} autoComplete="username" required/>
            </div>

            <div>
                <label>Password</label>
                <input type="password" name="password" value={form.password} onChange={handleChange} maxLength={100} autoComplete="current-password" required/>
            </div>

            {error && <p>{error}</p>}

            <button type="submit" disabled={submitting}>
                {submitting ? "Loggin in..." : "Login"}
            </button>
        </form>
    );
}

export default LoginPage;