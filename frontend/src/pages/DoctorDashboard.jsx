
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function DoctorDashboard() {
    const navigate = useNavigate();

    const [user, setUser] = useState({});
    const [patients, setPatients] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [recordCount, setRecordCount] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [appointmentError, setAppointmentError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const [editingProfile, setEditingProfile] = useState(false);
    const [profileForm, setProfileForm] = useState({
        full_name: "",
        email: "",
        specialty: ""
    });
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileMessage, setProfileMessage] = useState("");
    const [profileError, setProfileError] = useState("");

    const token = localStorage.getItem("token");

    useEffect(() => {
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
            navigate("/login");
            return;
        }

        try {
            setUser(JSON.parse(storedUser));
        } catch {
            navigate("/login");
            return;
        }

        async function fetchDashboardData() {
            const headers = {
                Authorization: `Bearer ${token}`
            };

            try {
                const [
                    patientsResponse,
                    recordsResponse,
                    appointmentsResponse,
                    profileResponse
                ] = await Promise.all([
                    axios.get(
                        "http://localhost:5000/api/assignments/my-patients",
                        { headers }
                    ),
                    axios.get(
                        "http://localhost:5000/api/health-records",
                        { headers }
                    ),
                    axios.get(
                        "http://localhost:5000/api/appointments/doctor-appointments",
                        { headers }
                    ),
                    axios.get(
                        "http://localhost:5000/api/auth/profile",
                        { headers }
                    )
                ]);

                setPatients(patientsResponse.data);
                setRecordCount(recordsResponse.data.length);
                setAppointments(appointmentsResponse.data);

                setUser(profileResponse.data.user);
                localStorage.setItem(
                    "user",
                    JSON.stringify(profileResponse.data.user)
                );

            } catch (err) {
                console.error(err);
                setError("Unable to load dashboard data.");
            } finally {
                setLoading(false);
            }
        }

        fetchDashboardData();
    }, [navigate, token]);

    function logout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    }

    async function updateAppointmentStatus(id, status) {
        setAppointmentError("");
        setUpdatingId(id);

        try {
            const response = await axios.put(
                `http://localhost:5000/api/appointments/${id}/status`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setAppointments(previous =>
                previous.map(appointment =>
                    appointment.id === id
                        ? { ...appointment, ...response.data.appointment }
                        : appointment
                )
            );

        } catch (err) {
            console.error(err);
            setAppointmentError(
                err.response?.data?.message ||
                "Unable to update appointment status."
            );
        } finally {
            setUpdatingId(null);
        }
    }

    function startEditingProfile() {
        setProfileForm({
            full_name: user.full_name || "",
            email: user.email || "",
            specialty: user.specialty || ""
        });

        setProfileMessage("");
        setProfileError("");
        setEditingProfile(true);
    }

    function cancelEditingProfile() {
        setEditingProfile(false);
        setProfileError("");
        setProfileMessage("");
    }

    function handleProfileChange(e) {
        const { name, value } = e.target;

        setProfileForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function saveProfile(e) {
        e.preventDefault();

        setProfileError("");
        setProfileMessage("");
        setProfileLoading(true);

        try {
            const response = await axios.put(
                "http://localhost:5000/api/auth/profile",
                profileForm,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedUser = response.data.user;

            setUser(updatedUser);

            localStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            setEditingProfile(false);
            setProfileMessage("Profile updated successfully!");

        } catch (err) {
            console.error(err);

            setProfileError(
                err.response?.data?.message ||
                "Unable to update your profile."
            );
        } finally {
            setProfileLoading(false);
        }
    }

    function formatDate(date) {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC"
        });
    }

    function formatTime(time) {
        return time ? time.slice(0, 5) : "--";
    }

    const pendingCount = appointments.filter(
        appointment => appointment.status === "pending"
    ).length;

    return (
        <div className="doctor-dashboard">

            <aside className="doctor-sidebar">

                <div className="doctor-brand">
                    <span>✚</span> medivault
                </div>

                <div className="doctor-profile">
                    <div className="doctor-avatar">
                        {user.full_name?.charAt(0)?.toUpperCase() || "D"}
                    </div>

                    <div>
                        <h3>Dr. {user.full_name || "Doctor"}</h3>
                        <p>{user.specialty || "Medical Professional"}</p>
                    </div>
                </div>

                <p className="doctor-menu-title">WORKSPACE</p>

                <nav className="doctor-nav">
                    <a href="#overview" className="doctor-nav-active">
                        ▦ Dashboard
                    </a>

                    <a href="#patients">♙ My Patients</a>

                    <a href="#appointments">▣ Appointments</a>

                    <a
                        href="/doctor-availability"
                        onClick={e => {
                            e.preventDefault();
                            navigate("/doctor-availability");
                        }}
                    >
                        ◷ Manage Availability
                    </a>

                    <a href="#profile">⚙ My Profile</a>
                </nav>

                <div className="doctor-sidebar-bottom">
                    <div className="doctor-support">
                        <span>✦</span>
                        <h4>Need assistance?</h4>
                        <p>Manage your care workspace with MediVault.</p>
                    </div>

                    <button onClick={logout} className="doctor-logout">
                        ↪ Sign out
                    </button>
                </div>

            </aside>

            <main className="doctor-main" id="overview">

                <header className="doctor-header">
                    <div>
                        <p>DOCTOR WORKSPACE / OVERVIEW</p>

                        <h1>
                            Good day, Dr. {user.full_name?.split(" ")[0] || "Doctor"} 👋
                        </h1>

                        <span>
                            Here's an overview of your medical workspace.
                        </span>
                    </div>

                    <div className="doctor-header-right">
                        <div className="doctor-status">
                            <span></span> Account active
                        </div>

                        <div className="doctor-header-avatar">
                            {user.full_name?.charAt(0)?.toUpperCase() || "D"}
                        </div>
                    </div>
                </header>

                <section className="doctor-welcome">
                    <div>
                        <span>YOUR PROFESSIONAL SPACE</span>

                        <h2>
                            Better care starts with<br />
                            connected information.
                        </h2>

                        <p>
                            Keep track of your patients, appointments and medical records in one place.
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/doctor-availability")}
                            style={{
                                marginTop: "18px",
                                padding: "11px 18px",
                                border: "none",
                                borderRadius: "8px",
                                background: "#6366f1",
                                color: "white",
                                cursor: "pointer"
                            }}
                        >
                            Manage Availability
                        </button>
                    </div>

                    <div className="doctor-welcome-icon">⚕</div>
                </section>

                {/* DASHBOARD STATISTICS */}

                <section className="doctor-stats">

                    <div className="doctor-stat-card">
                        <span>♙</span>
                        <p>TOTAL PATIENTS</p>
                        <h2>{loading ? "..." : patients.length}</h2>
                        <small>Patients assigned to you</small>
                    </div>

                    <div className="doctor-stat-card">
                        <span>▣</span>
                        <p>APPOINTMENTS</p>
                        <h2>{loading ? "..." : appointments.length}</h2>
                        <small>{pendingCount} pending requests</small>
                    </div>

                    <div className="doctor-stat-card">
                        <span>▤</span>
                        <p>MEDICAL RECORDS</p>
                        <h2>{loading ? "..." : recordCount}</h2>
                        <small>Records across your assigned patients</small>
                    </div>

                </section>

                {/* PATIENTS AND APPOINTMENTS */}

                <section className="doctor-content-grid">

                    <div className="doctor-content-card" id="patients">

                        <div className="doctor-card-heading">
                            <div>
                                <h3>My Patients</h3>
                                <p>Patients assigned to you</p>
                            </div>

                            <span>♙</span>
                        </div>

                        {loading ? (
                            <div className="doctor-empty">
                                <h4>Loading patients...</h4>
                            </div>
                        ) : error ? (
                            <div className="doctor-empty">
                                <h4>{error}</h4>
                            </div>
                        ) : patients.length === 0 ? (
                            <div className="doctor-empty">
                                <div>♙</div>
                                <h4>No patients assigned yet</h4>
                                <p>Your assigned patients will appear here.</p>
                            </div>
                        ) : (
                            <div className="doctor-patients-list">

                                {patients.map(patient => (
                                    <div
                                        className="doctor-patient-item"
                                        key={patient.id}
                                    >
                                        <div className="doctor-avatar">
                                            {patient.full_name?.charAt(0)?.toUpperCase()}
                                        </div>

                                        <div>
                                            <h4>{patient.full_name}</h4>
                                            <p>{patient.email}</p>
                                            <small>
                                                Assigned: {new Date(patient.assigned_at).toLocaleDateString()}
                                            </small>
                                        </div>

                                        <button
                                            onClick={() =>
                                                navigate(`/doctor/patient/${patient.id}/records`)
                                            }
                                        >
                                            View Records
                                        </button>

                                    </div>
                                ))}

                            </div>
                        )}

                    </div>

                    {/* APPOINTMENTS */}

                    <div className="doctor-content-card" id="appointments">

                        <div className="doctor-card-heading">
                            <div>
                                <h3>Appointment Requests</h3>
                                <p>Review and manage patient bookings</p>
                            </div>

                            <span>▣</span>
                        </div>

                        {appointmentError && (
                            <p className="appointment-error">
                                {appointmentError}
                            </p>
                        )}

                        {loading ? (
                            <div className="doctor-empty">
                                <h4>Loading appointments...</h4>
                            </div>
                        ) : appointments.length === 0 ? (
                            <div className="doctor-empty">
                                <div>◷</div>
                                <h4>No appointment requests</h4>
                                <p>Patient bookings will appear here.</p>
                            </div>
                        ) : (
                            <div className="doctor-patients-list">

                                {appointments.map(appointment => (
                                    <div
                                        className="doctor-patient-item"
                                        key={appointment.id}
                                    >

                                        <div className="doctor-avatar">
                                            {appointment.patient_name?.charAt(0)?.toUpperCase() || "P"}
                                        </div>

                                        <div className="doctor-appointment-details">
                                            <h4>{appointment.patient_name}</h4>

                                            <p>
                                                {formatDate(appointment.appointment_date)}
                                                {" · "}
                                                {formatTime(appointment.appointment_time)}
                                            </p>

                                            <small>
                                                Reason: {appointment.reason || "Not specified"}
                                            </small>

                                            <p className={`status-badge ${appointment.status}`}>
                                                {appointment.status}
                                            </p>

                                            {appointment.status === "pending" && (
                                                <div className="doctor-appointment-actions">

                                                    <button
                                                        disabled={updatingId === appointment.id}
                                                        onClick={() =>
                                                            updateAppointmentStatus(
                                                                appointment.id,
                                                                "approved"
                                                            )
                                                        }
                                                    >
                                                        {updatingId === appointment.id
                                                            ? "Updating..."
                                                            : "Approve"}
                                                    </button>

                                                    <button
                                                        disabled={updatingId === appointment.id}
                                                        onClick={() =>
                                                            updateAppointmentStatus(
                                                                appointment.id,
                                                                "rejected"
                                                            )
                                                        }
                                                    >
                                                        Reject
                                                    </button>

                                                </div>
                                            )}

                                        </div>

                                    </div>
                                ))}

                            </div>
                        )}

                    </div>

                </section>

                {/* DOCTOR PROFILE */}

                <section className="doctor-content-card doctor-profile-section" id="profile">

                    <div className="doctor-card-heading">
                        <div>
                            <h3>My Professional Profile</h3>
                            <p>Your registered account information</p>
                        </div>

                        <button
                            className="doctor-edit-profile-btn"
                            onClick={startEditingProfile}
                            disabled={editingProfile}
                        >
                            ✎ Edit Profile
                        </button>
                    </div>

                    {profileMessage && (
                        <p className="doctor-profile-success">
                            {profileMessage}
                        </p>
                    )}

                    {profileError && (
                        <p className="doctor-profile-error">
                            {profileError}
                        </p>
                    )}

                    {editingProfile ? (

                        <form
                            className="doctor-profile-form"
                            onSubmit={saveProfile}
                        >

                            <div>
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="full_name"
                                    value={profileForm.full_name}
                                    onChange={handleProfileChange}
                                    required
                                />
                            </div>

                            <div>
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={profileForm.email}
                                    onChange={handleProfileChange}
                                    required
                                />
                            </div>

                            <div>
                                <label>Medical Specialty</label>
                                <input
                                    type="text"
                                    name="specialty"
                                    value={profileForm.specialty}
                                    onChange={handleProfileChange}
                                    required
                                />
                            </div>

                            <div className="doctor-profile-form-actions">

                                <button
                                    type="submit"
                                    disabled={profileLoading}
                                >
                                    {profileLoading
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>

                                <button
                                    type="button"
                                    onClick={cancelEditingProfile}
                                    disabled={profileLoading}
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

                <footer className="doctor-footer">
                    <span>© 2026 MediVault</span>
                    <span>SECURE · CONNECTED · PROFESSIONAL</span>
                </footer>

            </main>
        </div>
    );
}

export default DoctorDashboard;
