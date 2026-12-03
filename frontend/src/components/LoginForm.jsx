import { useAuth } from "../auth/authContext";
import { useNavigate } from "react-router";
import { useState } from "react";
import { usePrompt } from "../prompts/promptContext";

function LoginForm({ notice, onSwitch}) {
    const { login } = useAuth();
    const navigate = useNavigate();
    const { notify } = usePrompt();

    const [form, setForm] = useState({ username: "", password: "" });
    const [submitting, setSubmitting] = useState(false);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm({...form, [name]: value });
    }

    async function handleSubmit(e){
        e.preventDefault();
        setSubmitting(false);

        try {
            await login(form.username, form.password);
            navigate("/");
        }catch(err){
            if (err.status === 403) {
                notify.warning(err.message);
            }else{
                notify.error(err.message);
            }
        }finally{
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit = {handleSubmit}>
            <h2>Login</h2>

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