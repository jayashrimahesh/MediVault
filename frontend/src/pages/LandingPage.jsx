
import { Link } from "react-router-dom";
import "./LandingPage.css";

function LandingPage() {
    return (
        <div className="landing-page">
            <nav className="landing-navbar">
                <Link to="/" className="landing-logo">
                    Medi<span>Vault</span>
                </Link>

                <div className="landing-nav-links">
                    <a href="#features">Features</a>
                    <Link to="/login" className="nav-login">Login</Link>
                    <Link to="/register" className="nav-register">
                        Get Started
                    </Link>
                </div>
            </nav>

            <main>
                <section className="landing-hero">
                    <div className="hero-content">
                        <p className="hero-tag">YOUR HEALTH, ONE PLACE</p>

                        <h1>
                            Better healthcare
                            <br />
                            starts with <span>MediVault.</span>
                        </h1>

                        <p className="hero-description">
                            Manage your medical records, book appointments,
                            and stay connected with your healthcare providers
                            through one secure platform.
                        </p>

                        <div className="hero-buttons">
                            <Link to="/register" className="hero-primary-btn">
                                Create Account
                            </Link>

                            <Link to="/login" className="hero-secondary-btn">
                                Login
                            </Link>
                        </div>

                        <p className="hero-note">
                            Simple. Organized. Accessible.
                        </p>
                    </div>

                    <div className="hero-visual">
                        <div className="visual-glow"></div>

                        <div className="health-card">
                            <div className="health-card-top">
                                <div>
                                    <p className="card-label">MEDIVAULT</p>
                                    <h3>Your health overview</h3>
                                </div>
                                <div className="health-icon">✚</div>
                            </div>

                            <div className="health-card-item">
                                <div className="item-icon records-icon">▤</div>
                                <div>
                                    <strong>Medical Records</strong>
                                    <p>Keep your reports organized</p>
                                </div>
                            </div>

                            <div className="health-card-item">
                                <div className="item-icon appointment-icon">▦</div>
                                <div>
                                    <strong>Appointments</strong>
                                    <p>Manage your visits easily</p>
                                </div>
                            </div>

                            <div className="health-card-item">
                                <div className="item-icon profile-icon">♡</div>
                                <div>
                                    <strong>Health Profile</strong>
                                    <p>Your healthcare information</p>
                                </div>
                            </div>

                            <div className="card-footer">
                                <span className="status-dot"></span>
                                Your healthcare, connected
                            </div>
                        </div>
                    </div>
                </section>

                <section className="landing-features" id="features">
                    <div className="section-heading">
                        <p className="hero-tag">WHAT YOU CAN DO</p>
                        <h2>Healthcare management, made simpler.</h2>
                        <p>
                            Everything you need to manage your healthcare
                            journey in one place.
                        </p>
                    </div>

                    <div className="feature-grid">
                        <div className="feature-card">
                            <div className="feature-icon">▤</div>
                            <h3>Medical Records</h3>
                            <p>
                                Upload, organize, and access your medical
                                documents whenever you need them.
                            </p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">▦</div>
                            <h3>Appointment Booking</h3>
                            <p>
                                Find doctors and manage your appointment
                                requests from one convenient place.
                            </p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">♡</div>
                            <h3>Connected Care</h3>
                            <p>
                                Stay connected with your healthcare providers
                                and keep your health information organized.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="landing-cta">
                    <h2>Take control of your healthcare journey.</h2>
                    <p>
                        Get started with MediVault and keep your healthcare
                        information organized.
                    </p>
                    <Link to="/register" className="hero-primary-btn">
                        Get Started
                    </Link>
                </section>
            </main>

            <footer className="landing-footer">
                <Link to="/" className="landing-logo">
                    Medi<span>Vault</span>
                </Link>
                <p>© 2026 MediVault. All rights reserved.</p>
            </footer>
        </div>
    );
}

export default LandingPage;
