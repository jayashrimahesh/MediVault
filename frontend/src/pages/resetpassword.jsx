
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const passwordChecks = {
        length: newPassword.length >= 10,
        uppercase: /[A-Z]/.test(newPassword),
        lowercase: /[a-z]/.test(newPassword),
        number: /[0-9]/.test(newPassword),
        special: /[^A-Za-z0-9]/.test(newPassword)
    };

    const strength = Object.values(passwordChecks).filter(Boolean).length;

    const passwordsMatch =
        newPassword.length > 0 &&
        confirmPassword.length > 0 &&
        newPassword === confirmPassword;

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");

        if (!token) {
            setMessage("Invalid reset link. Request a new one.");
            return;
        }

        if (strength !== 5) {
            setMessage("Please meet all password requirements.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/auth/reset-password",
                {
                    token,
                    newPassword
                }
            );

            setMessage(response.data.message);

            setTimeout(() => {
                navigate("/login");
            }, 2000);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Password reset failed."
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
                        PROTECT WHAT MATTERS
                    </span>

                    <h1>
                        A fresh start,<br />
                        <span>with confidence.</span>
                    </h1>

                    <p>
                        Create a strong new password and
                        continue managing your healthcare
                        journey with peace of mind.
                    </p>

                    <div className="visual-orbit">
                        <div className="orbit orbit-one"></div>
                        <div className="orbit orbit-two"></div>

                        <div className="orbit-center">
                            <span>✓</span>
                        </div>

                        <div className="orbit-label label-one">
                            <span>✓</span> Protected
                        </div>

                        <div className="orbit-label label-two">
                            <span>✦</span> New beginning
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
                    <span>Password recovery</span>

                    <span className="secure-label">
                        <span className="secure-dot"></span>
                        Secure process
                    </span>
                </div>

                <div className="auth-form-container">

                    <div className="form-symbol">✧</div>

                    <h2>Create new password</h2>

                    <p className="form-description">
                        Choose a strong password to secure
                        your MediVault account.
                    </p>

                    <form onSubmit={handleSubmit}>

                        <label>New password</label>

                        <div className="premium-input">
                            <span>♙</span>

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Minimum 10 characters"
                                value={newPassword}
                                onChange={(e) =>
                                    setNewPassword(e.target.value)
                                }
                                minLength={10}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>

                        {newPassword && (
                            <div className="password-strength">
                                <div className="strength-bars">
                                    {[1, 2, 3, 4, 5].map((level) => (
                                        <span
                                            key={level}
                                            className={
                                                strength >= level
                                                    ? "strength-active"
                                                    : ""
                                            }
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

                        <label>Confirm new password</label>

                        <div className="premium-input">
                            <span>♙</span>

                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="Re-enter your password"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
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
                            {loading ? "Updating..." : "Update password"}
                            <span>→</span>
                        </button>

                    </form>

                    <div className="auth-divider">
                        <span>NEED HELP?</span>
                    </div>

                    <p className="signup-text">
                        <Link to="/login">← Back to sign in</Link>
                    </p>

                </div>

                <div className="auth-legal">
                    Your account security is important to us.
                </div>

            </section>

        </main>
    );
}

export default ResetPassword;
