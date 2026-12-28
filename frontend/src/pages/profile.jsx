
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function Profile() {
    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user") || "{}")
    );

    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [fullName, setFullName] = useState(user.full_name || "");

    useEffect(() => {
        async function fetchProfile() {
            try {
                const token = localStorage.getItem("token");

                const response = await axios.get(
                    "http://localhost:5000/api/auth/profile",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setUser(response.data.user);
                setFullName(response.data.user.full_name || "");

                localStorage.setItem(
                    "user",
                    JSON.stringify(response.data.user)
                );

            } catch (error) {
                console.error("Profile loading failed:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchProfile();
    }, []);

    function handleSave() {
        const updatedUser = { ...user, full_name: fullName };

        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setEditing(false);
    }

    if (loading) {
        return (
            <div className="profile-loading">
                Loading your profile...
            </div>
        );
    }

    return (
        <div className="profile-page">
            <div className="profile-container">

                <div className="profile-heading">
                    <div>
                        <span className="profile-eyebrow">
                            PERSONAL ACCOUNT
                        </span>

                        <h1>My Profile</h1>

                        <p>
                            Manage your personal information and account details.
                        </p>
                    </div>

                    <span className="profile-status">
                        <span></span> Account active
                    </span>
                </div>

                <section className="profile-hero">
                    <div className="profile-avatar-large">
                        {(user.full_name || "U").charAt(0).toUpperCase()}
                    </div>

                    <div className="profile-hero-info">
                        <h2>{user.full_name || "User"}</h2>
                        <p>{user.email}</p>

                        <span className="profile-role">
                            {user.role || "Patient"}
                        </span>
                    </div>

                    <div className="profile-hero-decoration">
                        ✚
                    </div>
                </section>

                <div className="profile-content-grid">

                    <section className="profile-info-card">
                        <div className="profile-card-heading">
                            <div>
                                <h3>Personal information</h3>
                                <p>Your basic account information.</p>
                            </div>

                            <button
                                className="profile-edit-button"
                                onClick={() => setEditing(!editing)}
                            >
                                {editing ? "Cancel" : "✎ Edit"}
                            </button>
                        </div>

                        <div className="profile-fields">

                            <div className="profile-field">
                                <label>FULL NAME</label>

                                {editing ? (
                                    <input
                                        value={fullName}
                                        onChange={(e) =>
                                            setFullName(e.target.value)
                                        }
                                    />
                                ) : (
                                    <strong>
                                        {user.full_name || "Not provided"}
                                    </strong>
                                )}
                            </div>

                            <div className="profile-field">
                                <label>EMAIL ADDRESS</label>
                                <strong>
                                    {user.email || "Not available"}
                                </strong>
                            </div>

                            <div className="profile-field">
                                <label>ACCOUNT ROLE</label>
                                <strong>{user.role || "Patient"}</strong>
                            </div>

                            <div className="profile-field">
                                <label>ACCOUNT ID</label>
                                <strong>MV-{user.id || "N/A"}</strong>
                            </div>

                        </div>

                        {editing && (
                            <button
                                className="profile-save-button"
                                onClick={handleSave}
                            >
                                Save changes →
                            </button>
                        )}
                    </section>

                    <aside className="profile-side-column">

                        <div className="profile-security-card">
                            <div className="security-icon">✧</div>

                            <h3>Account security</h3>

                            <p>
                                Your account is protected with
                                password-based authentication.
                            </p>

                            <div className="security-status">
                                <span></span> Authentication enabled
                            </div>
                        </div>

                        <div className="profile-quick-card">
                            <h3>Quick links</h3>

                            <Link to="/forgot-password">
                                <span>♙</span>
                                Change password
                                <span>→</span>
                            </Link>
                        </div>

                    </aside>
                </div>

                <footer className="profile-footer">
                    <span>© 2026 MediVault</span>
                    <span>YOUR HEALTH. YOUR RECORDS. YOUR CONTROL.</span>
                </footer>

            </div>
        </div>
    );
}

export default Profile;
