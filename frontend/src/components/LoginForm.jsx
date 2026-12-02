import { useAuth } from "../auth/authContext";
import { useNavigate } from "react-router";
import { useState } from "react";

function LoginForm({ notice, onSwitch}) {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ username: "", password: "" });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm({...form, [name]: value });
    }

    async function handleSubmit(e){
        e.preventDefault();
        setError("");
        setSubmitting(false);

        try {
            await login(form.username, form.password);
            navigate("/");
        }catch(err){
            setError(err.message);
        }finally{
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit = {handleSubmit}>
            <h2>Login</h2>

            {notice && <p>{notice}</p>}

            <div>
                <label>Username</label>
                <input 
                    name = "username"
                    value={form.username}
                    onChange={handleChange}
                    maxLength={50}
                    autoComplete="username"
                    required
                />
            </div>
            <div>
                <label>Password</label>
                <input 
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    maxLength={100}
                    autoCapitalize="current-password"
                    required
                />
            </div>

                {error && <p>{error}</p>}

                <button type="submit" disabled={submitting}>
                    {submitting ? "Logging in..." : "Login"}
                </button>

                <p>
                    No account yet?{" "}
                    <button type="button" onClick={onSwitch}>
                        Register
                    </button>
                </p>
        </form>
    );
}

export default LoginForm;