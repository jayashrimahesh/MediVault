
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [selectedRole, setSelectedRole] = useState("patient");
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const response = await axios.post(
                "http://localhost:5000/api/auth/login",
                formData
            );

            const user = response.data.user;

            if (user.role !== selectedRole) {
                setMessage(
                    `This account is not registered as a ${selectedRole}. Please select the correct login portal.`
                );
                return;
            }

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(user));

            if (user.role === "patient") {
                navigate("/dashboard");
            } else if (user.role === "doctor") {
                navigate("/doctor-dashboard");
            } else if (user.role === "admin") {
                navigate("/admin-dashboard");
            } else {
                setMessage("Invalid account role.");
                localStorage.removeItem("token");
                localStorage.removeItem("user");
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to sign in. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="premium-auth">

            <section className="auth-visual">
                <div className="visual-glow"></div>

                <Link to="/login" className="brand">
                    <span className="brand-icon">✚</span>
                    <span>medivault</span>
                </Link>

                <div className="visual-content">
                    <span className="eyebrow">
                        YOUR HEALTH. ONE SECURE PLACE.
                    </span>

                    <h1>
                        Healthcare,<br />
                        <span>reimagined.</span>
                    </h1>

                    <p>
                        Your medical journey deserves a smarter,
                        simpler and more connected experience.
                    </p>

                    <div className="visual-orbit">
                        <div className="orbit orbit-one"></div>
                        <div className="orbit orbit-two"></div>

                        <div className="orbit-center">
                            <span>✚</span>
                        </div>

                        <div className="orbit-label label-one">
                            <span>♥</span> Your health
                        </div>

                        <div className="orbit-label label-two">
                            <span>✧</span> Your records
                        </div>
                    </div>
                </div>

                <div className="visual-bottom">
                    <span>SECURE · CONNECTED · PERSONAL</span>
                    <span>© 2026 MediVault</span>
                </div>
            </section>

            <section className="auth-panel">

                <div className="auth-top">
                    <span>Welcome back</span>

                    <span className="secure-label">
                        <span className="secure-dot"></span>
                        Secure access
                    </span>
                </div>

                <div className="auth-form-container">

                    <div className="form-symbol">✦</div>

                    <h2>Access your portal</h2>

                    <p className="form-description">
                        Select your account type to continue.
                    </p>

                    <div className="role-selector">

                        <button
                            type="button"
                            className={`role-option ${selectedRole === "patient" ? "role-active" : ""}`}
                            onClick={() => {
                                setSelectedRole("patient");
                                setMessage("");
                            }}
                        >
                            <span>♙</span>
                            Patient
                        </button>

                        <button
                            type="button"
                            className={`role-option ${selectedRole === "doctor" ? "role-active" : ""}`}
                            onClick={() => {
                                setSelectedRole("doctor");
                                setMessage("");
                            }}
                        >
                            <span>⚕</span>
                            Doctor
                        </button>

                        <button
                            type="button"
                            className={`role-option ${selectedRole === "admin" ? "role-active" : ""}`}
                            onClick={() => {
                                setSelectedRole("admin");
                                setMessage("");
                            }}
                        >
                            <span>⌘</span>
                            Admin
                        </button>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <label>Email address</label>

                        <div className="premium-input">
                            <span>✉</span>
                            <input
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="password-heading">
                            <label>Password</label>
                            <Link to="/forgot-password">
                                Forgot password?
                            </Link>
                        </div>

                        <div className="premium-input">
                            <span>♙</span>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>

                        {message && (
                            <div className="auth-error">
                                {message}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Signing in..."
                                : `Sign in as ${selectedRole}`}
                            <span>→</span>
                        </button>

                    </form>

                    <div className="auth-divider">
                        <span>NEW TO MEDIVAULT?</span>
                    </div>

                    <p className="signup-text">
                        Don't have an account?
                        <Link to="/register"> Create account</Link>
                    </p>

                </div>

                <div className="auth-legal">
                    By continuing, you agree to our
                    <a href="#terms"> Terms of Service</a> and
                    <a href="#privacy"> Privacy Policy</a>.
                </div>

            </section>

        </main>
    );
}

export default Login;
