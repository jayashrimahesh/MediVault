
import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [resetLink, setResetLink] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();

        setLoading(true);
        setMessage("");
        setResetLink("");

        try {
            const response = await axios.post(
                "http://localhost:5000/api/auth/forgot-password",
                { email }
            );

            setMessage(response.data.message);
            setResetLink(response.data.resetLink || "");

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to process your request."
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
                        YOUR SECURITY MATTERS
                    </span>

                    <h1>
                        Your account,<br />
                        <span>always yours.</span>
                    </h1>

                    <p>
                        We make account recovery simple
                        while keeping your personal health
                        information protected.
                    </p>

                    <div className="visual-orbit">
                        <div className="orbit orbit-one"></div>
                        <div className="orbit orbit-two"></div>

                        <div className="orbit-center">
                            <span>✧</span>
                        </div>

                        <div className="orbit-label label-one">
                            <span>✓</span> Secure access
                        </div>

                        <div className="orbit-label label-two">
                            <span>✦</span> Account recovery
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
                    <span>Account recovery</span>

                    <span className="secure-label">
                        <span className="secure-dot"></span>
                        Secure process
                    </span>
                </div>

                <div className="auth-form-container">

                    <div className="form-symbol">↗</div>

                    <h2>Forgot your password?</h2>

                    <p className="form-description">
                        It happens. Enter your registered email
                        address and we'll help you regain access.
                    </p>

                    <form onSubmit={handleSubmit}>

                        <label>Email address</label>

                        <div className="premium-input">
                            <span>✉</span>

                            <input
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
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
                            {loading ? "Processing..." : "Send reset link"}
                            <span>→</span>
                        </button>

                    </form>

                    {resetLink && (
                        <div className="auth-reset-link">
                            <p>Development reset link:</p>
                            <a href={resetLink}>
                                Continue to reset password →
                            </a>
                        </div>
                    )}

                    <div className="auth-divider">
                        <span>REMEMBERED YOUR PASSWORD?</span>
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

export default ForgotPassword;
