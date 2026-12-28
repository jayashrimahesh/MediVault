
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function DoctorRegister() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        password: "",
        specialty: "",
        registration_number: ""
    });

    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const password = formData.password;

    const passwordChecks = {
        length: password.length >= 10,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^A-Za-z0-9]/.test(password)
    };

    const strength = Object.values(passwordChecks).filter(Boolean).length;

    const passwordsMatch =
        password.length > 0 &&
        confirmPassword.length > 0 &&
        password === confirmPassword;

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");

        if (strength !== 5) {
            setMessage("Please create a strong password meeting all requirements.");
            return;
        }

        if (password !== confirmPassword) {
            setMessage("Passwords do not match. Please check your passwords.");
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/auth/register-doctor",
                formData
            );

            setMessage(response.data.message);

            setTimeout(() => {
                navigate("/login");
            }, 1200);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Doctor registration failed. Please try again."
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
                        MEDICAL PROFESSIONAL PORTAL
                    </span>

                    <h1>
                        Better care,<br />
                        <span>connected together.</span>
                    </h1>

                    <p>
                        Join MediVault as a healthcare professional
                        and manage your patient care journey securely.
                    </p>

                    <div className="visual-orbit">
                        <div className="orbit orbit-one"></div>
                        <div className="orbit orbit-two"></div>

                        <div className="orbit-center">
                            <span>✚</span>
                        </div>

                        <div className="orbit-label label-one">
                            <span>♥</span> Better care
                        </div>

                        <div className="orbit-label label-two">
                            <span>✧</span> Connected care
                        </div>
                    </div>
                </div>

                <div className="visual-bottom">
                    <span>SECURE · CONNECTED · PROFESSIONAL</span>
                    <span>© 2026 MediVault</span>
                </div>
            </section>

            <section className="auth-panel">

                <div className="auth-top">
                    <span>Doctor registration</span>

                    <span className="secure-label">
                        <span className="secure-dot"></span>
                        Secure registration
                    </span>
                </div>

                <div className="auth-form-container">

                    <div className="form-symbol">✦</div>

                    <h2>Join as a doctor</h2>

                    <p className="form-description">
                        Create your professional account on MediVault.
                    </p>

                    <form onSubmit={handleSubmit}>

                        <label>Full name</label>
                        <div className="premium-input">
                            <span>♙</span>
                            <input
                                type="text"
                                name="full_name"
                                placeholder="Enter your full name"
                                value={formData.full_name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <label>Email address</label>
                        <div className="premium-input">
                            <span>✉</span>
                            <input
                                type="email"
                                name="email"
                                placeholder="doctor@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <label>Medical specialty</label>
                        <div className="premium-input">
                            <span>⚕</span>
                            <input
                                type="text"
                                name="specialty"
                                placeholder="e.g. Cardiology"
                                value={formData.specialty}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <label>Medical registration number</label>
                        <div className="premium-input">
                            <span>№</span>
                            <input
                                type="text"
                                name="registration_number"
                                placeholder="Enter your registration number"
                                value={formData.registration_number}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <label>Create password</label>
                        <div className="premium-input">
                            <span>♙</span>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Minimum 10 characters"
                                value={formData.password}
                                onChange={handleChange}
                                minLength={10}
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

                        {password && (
                            <div className="password-strength">
                                <div className="strength-bars">
                                    {[1, 2, 3, 4, 5].map((level) => (
                                        <span
                                            key={level}
                                            className={strength >= level ? "strength-active" : ""}
                                        ></span>
                                    ))}
                                </div>

                                <p className={`strength-label strength-${strength}`}>
                                    {strength === 5
                                        ? "Strong password"
                                        : strength >= 3
                                        ? "Almost there"
                                        : "Weak password"}
                                </p>

                                <div className="password-requirements">
                                    <span className={passwordChecks.length ? "valid" : ""}>
                                        ✓ At least 10 characters
                                    </span>
                                    <span className={passwordChecks.uppercase ? "valid" : ""}>
                                        ✓ One uppercase letter
                                    </span>
                                    <span className={passwordChecks.lowercase ? "valid" : ""}>
                                        ✓ One lowercase letter
                                    </span>
                                    <span className={passwordChecks.number ? "valid" : ""}>
                                        ✓ One number
                                    </span>
                                    <span className={passwordChecks.special ? "valid" : ""}>
                                        ✓ One special character
                                    </span>
                                </div>
                            </div>
                        )}

                        <label>Confirm password</label>
                        <div className="premium-input">
                            <span>♙</span>
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="Re-enter your password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                {showConfirmPassword ? "Hide" : "Show"}
                            </button>
                        </div>

                        {confirmPassword && (
                            <p style={{
                                color: passwordsMatch ? "#16a34a" : "#dc2626",
                                fontSize: "13px",
                                marginTop: "6px"
                            }}>
                                {passwordsMatch
                                    ? "✓ Passwords match"
                                    : "✗ Passwords do not match"}
                            </p>
                        )}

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
                            {loading ? "Creating account..." : "Register as doctor"}
                            <span>→</span>
                        </button>

                    </form>

                    <div className="auth-divider">
                        <span>ALREADY REGISTERED?</span>
                    </div>

                    <p className="signup-text">
                        Already have an account?
                        <Link to="/login"> Sign in</Link>
                    </p>

                </div>

                <div className="auth-legal">
                    Doctor accounts may require professional credential verification.
                </div>

            </section>

        </main>
    );
}

export default DoctorRegister;
