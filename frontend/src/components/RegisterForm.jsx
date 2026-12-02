import { useState } from "react";
import LookupSelect from "./LookupSelect";
import { USER_SECTION_ITEMS } from "../UserSection";
import { register } from "../api/api";

const emptyForm = {
    employeeId: "",
    username: "",
    password: "",
    confirmPassword: "",
    fullName: "",
    section: "",
};

function RegistrationForm ({ onRegistered, onSwitch }){
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false);

    function handleChange(e) {
        const {name, value } = e.target;
        setForm({...form, [name]: value });
    }

    async function handleSubmit(e){
        e.preventDefault();
        setError("");

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setSubmitting(true);
        try{
            await register({
                employeeId: form.employeeId,
                username: form.username.trim(),
                password: form.password,
                fullname: form.fullName.trim(),
                section: form.section,
            });
            setForm(emptyForm);
            onRegistered();
        }catch (err){
            setError(err.message);
        }finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Register</h2>

            <div>
                <label>Employee Id</label>
                <input 
                    name="employeeId"
                    value={form.employeeId}
                    onChange={handleChange}
                    maxLength={5}
                    pattern="\d{5}"
                    title="Last 5 digit of your ID number"
                    inputMode="numeric"
                    required
                />
            </div>

            <div>
                <label>Username</label>
                <input 
                    name="username" 
                    value={form.username}
                    onChange={handleChange}
                    minLength={3}
                    maxLength={50}
                    pattern="[A-Za-z0-9._\-]+"
                    title="Letters, numbers, dots, underscores and hypens only"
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
                    minLength={2}
                    maxLength={100}
                    autoComplete="new-password"
                    required
                 />
            </div>

            <div>
                <label>Confirm Password</label>
                <input
                type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    maxLength={100}
                    autoComplete="new-password"
                    required
                
                />
            </div>

            <div>
                <label>Name</label>
                <input 
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    maxLength={100}
                    pattern="[A-Z]\. [A-Za-zÑñ][A-Za-zÑñ' \-]*"
                    title="First initial, then last name."
                    placeholder="J. Doe"
                    required
                />
            </div>

            <div>
                <label>Section</label>
                <LookupSelect 
                    name="section"
                    items={USER_SECTION_ITEMS}
                    value={form.section}
                    onChange={handleChange}
                    placeholder="-- Select section --"
                />
            </div>

            {error && <p>{error}</p>}

            <button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Register"}
            </button>

            <p>
                Already have an account? {" "}
                <button type="button" onClick={onSwitch}>
                    Back to login
                </button>
            </p>
        </form>
    );
}

export default RegistrationForm;