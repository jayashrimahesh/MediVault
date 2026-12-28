
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Dashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [records, setRecords] = useState([]);
    const [loadingRecords, setLoadingRecords] = useState(true);
    const [recordError, setRecordError] = useState("");

    const [appointments, setAppointments] = useState([]);
    const [loadingAppointments, setLoadingAppointments] = useState(true);
    const [appointmentError, setAppointmentError] = useState("");

    useEffect(() => {
        async function fetchRecords() {
            try {
                const token = localStorage.getItem("token");

                const response = await axios.get(
                    "http://localhost:5000/api/health-records",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setRecords(response.data);
            } catch (error) {
                console.error("Error fetching medical records:", error);
                setRecordError("Unable to load medical records.");
            } finally {
                setLoadingRecords(false);
            }
        }

        async function fetchAppointments() {
            try {
                const token = localStorage.getItem("token");

                const response = await axios.get(
                    "http://localhost:5000/api/appointments/my-appointments",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setAppointments(response.data);
            } catch (error) {
                console.error("Error fetching appointments:", error);
                setAppointmentError("Unable to load appointments.");
            } finally {
                setLoadingAppointments(false);
            }
        }

        fetchRecords();
        fetchAppointments();
    }, []);

    function handleGlowMove(e) {
        const card = e.target.closest(".glow-card");

        if (!card) return;

        const rect = card.getBoundingClientRect();

        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        card.style.setProperty("--mouse-x", `${x}%`);
        card.style.setProperty("--mouse-y", `${y}%`);
    }

    const today = new Date();

    const todayString =
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    const upcomingAppointments = appointments.filter((appointment) => {
        const appointmentDate = String(
            appointment.appointment_date
        ).slice(0, 10);

        return (
            appointmentDate >= todayString &&
            ["pending", "approved"].includes(appointment.status)
        );
    });

    return (
        <div onMouseMove={handleGlowMove}>

            <header className="dashboard-header">

                <div>
                    <span className="dashboard-date">
                        YOUR PERSONAL HEALTH SPACE
                    </span>
                    <h1>Dashboard</h1>
                </div>

                <div className="dashboard-user glow-card">

                    <div className="header-avatar">
                        {(user.full_name || "U").charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>{user.full_name || "User"}</strong>
                        <span>Patient account</span>
                    </div>

                </div>

            </header>

            <section className="dashboard-welcome glow-card">

                <div className="welcome-content">

                    <span className="welcome-tag">
                        <span></span> YOUR HEALTH, IN ONE PLACE
                    </span>

                    <h2>
                        Good to see you,{" "}
                        {user.full_name?.split(" ")[0] || "there"}.
                    </h2>

                    <p>
                        Stay informed, stay organised, and take
                        control of your healthcare journey.
                    </p>

                    <div className="welcome-actions">

                        <button
                            onClick={() => navigate("/profile")}
                            className="welcome-button"
                        >
                            View your profile <span>→</span>
                        </button>

                        <button
                            onClick={() => navigate("/book-appointment")}
                            className="welcome-button"
                        >
                            Book appointment <span>＋</span>
                        </button>

                        <button
                            onClick={() => navigate("/my-appointments")}
                            className="welcome-button"
                        >
                            My appointments <span>→</span>
                        </button>

                    </div>
                </div>

                <div className="welcome-decoration">
                    <div className="welcome-circle circle-one"></div>
                    <div className="welcome-circle circle-two"></div>
                    <div className="welcome-medical-icon">✚</div>
                </div>

            </section>

            <section className="dashboard-section" id="health">

                <div className="section-heading">
                    <div>
                        <h2>Your health overview</h2>
                        <p>A quick look at your healthcare activity.</p>
                    </div>
                </div>

                <div className="overview-grid">

                    <div className="overview-card glow-card">

                        <div className="overview-top">
                            <span className="overview-icon teal">▣</span>
                            <span className="overview-label">
                                APPOINTMENTS
                            </span>
                        </div>

                        <h3>
                            {loadingAppointments
                                ? "..."
                                : upcomingAppointments.length}
                        </h3>

                        <p>Upcoming appointments</p>

                    </div>

                    <div className="overview-card glow-card">

                        <div className="overview-top">
                            <span className="overview-icon purple">▤</span>
                            <span className="overview-label">
                                MEDICAL RECORDS
                            </span>
                        </div>

                        <h3>
                            {loadingRecords ? "..." : records.length}
                        </h3>

                        <p>Saved health documents</p>

                    </div>

                    <div className="overview-card glow-card">

                        <div className="overview-top">
                            <span className="overview-icon orange">♡</span>
                            <span className="overview-label">
                                HEALTH PROFILE
                            </span>
                        </div>

                        <h3>Active</h3>
                        <p>Your account is ready</p>

                    </div>

                </div>
            </section>

            <div className="dashboard-lower-grid">

                {/* UPCOMING APPOINTMENTS */}

                <section
                    className="dashboard-content-card glow-card"
                    id="appointments"
                >

                    <div className="content-card-heading">
                        <div>
                            <h2>Upcoming appointments</h2>
                            <p>Keep track of your scheduled visits.</p>
                        </div>

                        <span className="heading-icon">▣</span>
                    </div>

                    <div className="upcoming-appointments-list">

                        {loadingAppointments ? (

                            <div className="empty-state">
                                <strong>Loading appointments...</strong>
                            </div>

                        ) : appointmentError ? (

                            <div className="empty-state">
                                <strong>{appointmentError}</strong>
                            </div>

                        ) : upcomingAppointments.length === 0 ? (

                            <div className="empty-state">
                                <div className="empty-icon">▣</div>
                                <strong>No upcoming appointments</strong>
                                <p>
                                    Your scheduled appointments will
                                    appear here.
                                </p>
                            </div>

                        ) : (

                            upcomingAppointments
                                .slice()
                                .sort((a, b) => {
                                    const dateA = String(a.appointment_date).slice(0, 10);
                                    const dateB = String(b.appointment_date).slice(0, 10);

                                    return dateA.localeCompare(dateB);
                                })
                                .slice(0, 3)
                                .map((appointment) => (

                                    <div
                                        className="recent-record-item"
                                        key={appointment.id}
                                    >

                                        <div className="overview-icon teal">
                                            ▣
                                        </div>

                                        <div className="recent-record-details">

                                            <strong>
                                                Dr. {appointment.doctor_name}
                                            </strong>

                                            <p>
                                                {appointment.specialty || "Doctor"}
                                            </p>

                                            <p>
                                                {String(appointment.appointment_date).slice(0, 10)}
                                                {" • "}
                                                {String(appointment.appointment_time).slice(0, 5)}
                                            </p>

                                            <span>
                                                Status: {appointment.status}
                                            </span>

                                        </div>

                                    </div>

                                ))

                        )}

                        <div className="appointment-actions">

                            <button
                                className="welcome-button"
                                onClick={() => navigate("/book-appointment")}
                            >
                                Book an appointment →
                            </button>

                            <button
                                className="welcome-button"
                                onClick={() => navigate("/my-appointments")}
                            >
                                View all appointments →
                            </button>

                        </div>

                    </div>

                </section>

                {/* RECENT MEDICAL RECORDS */}

                <section
                    className="dashboard-content-card glow-card"
                    id="records"
                >

                    <div className="content-card-heading">
                        <div>
                            <h2>Recent medical records</h2>
                            <p>Your healthcare documents in one place.</p>
                        </div>

                        <span className="heading-icon">▤</span>
                    </div>

                    <div className="recent-records-list">

                        {loadingRecords ? (

                            <div className="empty-state">
                                <strong>Loading medical records...</strong>
                            </div>

                        ) : recordError ? (

                            <div className="empty-state">
                                <strong>{recordError}</strong>

                                <button
                                    className="welcome-button"
                                    onClick={() => window.location.reload()}
                                >
                                    Try again
                                </button>
                            </div>

                        ) : records.length === 0 ? (

                            <div className="empty-state">
                                <div className="empty-icon">▤</div>
                                <strong>No records uploaded</strong>
                                <p>
                                    Your medical records will appear here.
                                </p>

                                <button
                                    className="welcome-button"
                                    onClick={() => navigate("/health-records")}
                                >
                                    Upload a medical record →
                                </button>
                            </div>

                        ) : (

                            <>
                                {records.slice(0, 3).map((record) => (

                                    <div
                                        className="recent-record-item"
                                        key={record.id}
                                    >

                                        <div className="overview-icon purple">
                                            ▤
                                        </div>

                                        <div className="recent-record-details">

                                            <strong>
                                                {record.record_title}
                                            </strong>

                                            <p>
                                                {record.record_type} •{" "}
                                                {record.record_date
                                                    ? new Date(
                                                        record.record_date
                                                    ).toLocaleDateString()
                                                    : "Date not available"}
                                            </p>

                                            {record.original_file_name && (
                                                <span>
                                                    {record.original_file_name}
                                                </span>
                                            )}

                                        </div>

                                    </div>

                                ))}

                                <button
                                    className="welcome-button"
                                    onClick={() => navigate("/health-records")}
                                >
                                    View all medical records →
                                </button>
                            </>

                        )}

                    </div>

                </section>

            </div>

            <footer className="dashboard-footer">
                <span>© 2026 MediVault</span>
                <span>
                    YOUR HEALTH. YOUR RECORDS. YOUR CONTROL.
                </span>
            </footer>

        </div>
    );
}

export default Dashboard;
