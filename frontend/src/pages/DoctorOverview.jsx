
import { useEffect, useState } from "react";
import axios from "axios";

function DoctorOverview() {
    const [user, setUser] = useState({});
    const [patients, setPatients] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [recordCount, setRecordCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    useEffect(() => {
        async function fetchData() {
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
                    axios.get("http://localhost:5000/api/assignments/my-patients", { headers }),
                    axios.get("http://localhost:5000/api/health-records", { headers }),
                    axios.get("http://localhost:5000/api/appointments/doctor-appointments", { headers }),
                    axios.get("http://localhost:5000/api/auth/profile", { headers })
                ]);

                setPatients(patientsResponse.data);
                setRecordCount(recordsResponse.data.length);
                setAppointments(appointmentsResponse.data);
                setUser(profileResponse.data.user);

                localStorage.setItem("user", JSON.stringify(profileResponse.data.user));
            } catch (err) {
                console.error(err);
                setError("Unable to load dashboard data.");
            } finally {
                setLoading(false);
            }
        }

        if (token) fetchData();
    }, [token]);

    const pendingCount = appointments.filter(
        appointment => appointment.status === "pending"
    ).length;

    return (
        <>
            <header className="doctor-header">
                <div>
                    <p>DOCTOR WORKSPACE / OVERVIEW</p>
                    <h1>
                        Good day, Dr. {user.full_name?.split(" ")[0] || "Doctor"} 👋
                    </h1>
                    <span>Here's an overview of your medical workspace.</span>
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
                </div>
                <div className="doctor-welcome-icon">⚕</div>
            </section>

            {error && <p className="appointment-error">{error}</p>}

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

            <footer className="doctor-footer">
                <span>© 2026 MediVault</span>
                <span>SECURE · CONNECTED · PROFESSIONAL</span>
            </footer>
        </>
    );
}

export default DoctorOverview;
