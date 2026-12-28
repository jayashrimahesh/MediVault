import { useEffect, useState } from "react";
import axios from "axios";

function DoctorAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const token = localStorage.getItem("token");

    async function fetchAppointments() {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                "http://localhost:5000/api/appointments/doctor-appointments",
                {
                    headers: {
                        Authorization: "Bearer " + token
                    }
                }
            );

            setAppointments(response.data);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Unable to load appointments."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchAppointments();
    }, []);

    async function updateAppointmentStatus(id, status) {
        setError("");
        setUpdatingId(id);

        try {
            const response = await axios.put(
                "http://localhost:5000/api/appointments/" + id + "/status",
                { status: status },
                {
                    headers: {
                        Authorization: "Bearer " + token
                    }
                }
            );

            setAppointments(previous =>
                previous.map(appointment =>
                    appointment.id === id
                        ? {
                            ...appointment,
                            ...(response.data.appointment || {}),
                            status: status
                        }
                        : appointment
                )
            );
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Unable to update appointment status."
            );
        } finally {
            setUpdatingId(null);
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

    return (
        <>
            <header className="doctor-header">
                <div>
                    <p>DOCTOR WORKSPACE / APPOINTMENTS</p>
                    <h1>Appointments</h1>
                    <span>Review and manage patient bookings.</span>
                </div>
            </header>

            <section className="doctor-content-card">
                <div className="doctor-card-heading">
                    <div>
                        <h3>Appointment Requests</h3>
                        <p>All your patient bookings</p>
                    </div>
                    <span>▣</span>
                </div>

                {error && (
                    <p className="appointment-error">{error}</p>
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

                                    <p className={"status-badge " + appointment.status}>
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

                                    {appointment.status === "approved" && (
                                        <div className="doctor-appointment-actions">
                                            <button
                                                disabled={updatingId === appointment.id}
                                                onClick={() =>
                                                    updateAppointmentStatus(
                                                        appointment.id,
                                                        "completed"
                                                    )
                                                }
                                            >
                                                {updatingId === appointment.id
                                                    ? "Updating..."
                                                    : "Mark as Completed"}
                                            </button>
                                        </div>
                                    )}

                                    {appointment.status === "completed" && (
                                        <p className="status-badge completed">
                                            Appointment Completed
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </>
    );
}

export default DoctorAppointments;