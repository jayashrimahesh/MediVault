
import { useEffect, useState } from "react";
import axios from "axios";

function DoctorProfile() {
    const token = localStorage.getItem("token");

    const [user, setUser] = useState({});
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        full_name: "",
        email: "",
        specialty: ""
    });

    useEffect(() => {
        async function fetchProfile() {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/auth/profile",
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                setUser(response.data.user);
                localStorage.setItem("user", JSON.stringify(response.data.user));
            } catch (err) {
                console.error(err);
                setError("Unable to load profile.");
            }
        }

        fetchProfile();
    }, [token]);

    function startEditing() {
        setForm({
            full_name: user.full_name || "",
            email: user.email || "",
            specialty: user.specialty || ""
        });

        setMessage("");
        setError("");
        setEditing(true);
    }

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function saveProfile(e) {
        e.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        try {
            const response = await axios.put(
                "http://localhost:5000/api/auth/profile",
                form,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setUser(response.data.user);
            localStorage.setItem("user", JSON.stringify(response.data.user));
            setEditing(false);
            setMessage("Profile updated successfully!");
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message || "Unable to update profile."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <header className="doctor-header">
                <div>
                    <p>DOCTOR WORKSPACE / PROFILE</p>
                    <h1>My Profile</h1>
                    <span>Manage your professional information.</span>
                </div>
            </header>

            <section className="doctor-content-card doctor-profile-section">
                <div className="doctor-card-heading">
                    <div>
                        <h3>My Professional Profile</h3>
                        <p>Your registered account information</p>
                    </div>

                    {!editing && (
                        <button
                            className="doctor-edit-profile-btn"
                            onClick={startEditing}
                        >
                            ✎ Edit Profile
                        </button>
                    )}
                </div>

                {message && <p className="doctor-profile-success">{message}</p>}
                {error && <p className="doctor-profile-error">{error}</p>}

                {editing ? (
                    <form className="doctor-profile-form" onSubmit={saveProfile}>
                        <div>
                            <label>Full Name</label>
                            <input
                                name="full_name"
                                value={form.full_name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label>Medical Specialty</label>
                            <input
                                name="specialty"
                                value={form.specialty}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="doctor-profile-form-actions">
                            <button type="submit" disabled={loading}>
                                {loading ? "Saving..." : "Save Changes"}
                            </button>

                            <button
                                type="button"
                                onClick={() => setEditing(false)}
                                disabled={loading}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        <div className="doctor-profile-details">
                            <div className="doctor-profile-avatar">
                                {user.full_name?.charAt(0)?.toUpperCase() || "D"}
                            </div>

                            <div className="doctor-profile-info">
                                <h2>Dr. {user.full_name || "Doctor"}</h2>
                                <p>{user.specialty || "Medical Professional"}</p>
                            </div>
                        </div>

                        <div className="doctor-profile-grid">
                            <div>
                                <span>FULL NAME</span>
                                <p>{user.full_name || "Not available"}</p>
                            </div>

                            <div>
                                <span>EMAIL ADDRESS</span>
                                <p>{user.email || "Not available"}</p>
                            </div>

                            <div>
                                <span>MEDICAL SPECIALTY</span>
                                <p>{user.specialty || "Not specified"}</p>
                            </div>

                            <div>
                                <span>ACCOUNT ROLE</span>
                                <p>Doctor</p>
                            </div>
                        </div>

                        <p className="doctor-profile-note">
                            You can edit your professional details using the Edit Profile button.
                        </p>
                    </>
                )}
            </section>
        </>
    );
}

export default DoctorProfile;
