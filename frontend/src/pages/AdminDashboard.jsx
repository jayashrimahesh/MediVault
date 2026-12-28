
import { useEffect, useState } from "react";
import axios from "axios";

function AdminDashboard() {
    const [stats, setStats] = useState({
        totalPatients: 0,
        totalDoctors: 0
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");

        axios.get("http://localhost:5000/api/auth/admin-stats", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            setStats(response.data);
        })
        .catch(error => {
            console.error("Failed to load admin statistics:", error);
        })
        .finally(() => {
            setLoading(false);
        });
    }, []);

    return (
        <>
            <section className="admin-welcome">
                <p>MEDIVAULT CONTROL CENTER</p>
                <h2>Welcome back, Administrator.</h2>
                <span>
                    Manage your healthcare platform from one place.
                </span>
            </section>

            <section className="admin-stats">
                <div className="admin-stat-card">
                    <span>Total Patients</span>
                    <h2>{loading ? "..." : stats.totalPatients}</h2>
                    <p>Registered users</p>
                </div>

                <div className="admin-stat-card">
                    <span>Total Doctors</span>
                    <h2>{loading ? "..." : stats.totalDoctors}</h2>
                    <p>Healthcare professionals</p>
                </div>

                <div className="admin-stat-card">
                    <span>Appointments</span>
                    <h2>--</h2>
                    <p>Platform appointments</p>
                </div>

                <div className="admin-stat-card">
                    <span>Health Records</span>
                    <h2>--</h2>
                    <p>Stored records</p>
                </div>
            </section>

            <section className="admin-content-grid">
                <div className="admin-content-card">
                    <h3>User Management</h3>
                    <p>
                        Monitor and manage patient and doctor accounts.
                    </p>
                    <span>Coming soon</span>
                </div>

                <div className="admin-content-card">
                    <h3>Appointment Management</h3>
                    <p>
                        View and oversee platform appointments.
                    </p>
                    <span>Coming soon</span>
                </div>

                <div className="admin-content-card">
                    <h3>Health Records</h3>
                    <p>
                        Monitor the health record management system.
                    </p>
                    <span>Coming soon</span>
                </div>

                <div className="admin-content-card">
                    <h3>Doctor Assignments</h3>
                    <p>
                        Assign registered patients to healthcare professionals.
                    </p>
                    <span>Use Doctor Assignments in the sidebar.</span>
                </div>

                <div className="admin-content-card">
                    <h3>System Settings</h3>
                    <p>
                        Manage platform configuration and access.
                    </p>
                    <span>Coming soon</span>
                </div>
            </section>
        </>
    );
}

export default AdminDashboard;
