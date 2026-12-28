
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./BookAppointment.css";

function BookAppointment() {
    const navigate = useNavigate();

    const [doctors, setDoctors] = useState([]);
    const [doctorId, setDoctorId] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [slots, setSlots] = useState([]);
    const [reason, setReason] = useState("");

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [loading, setLoading] = useState(true);
    const [slotsLoading, setSlotsLoading] = useState(false);

    const token = localStorage.getItem("token");

    function getTodayDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        async function fetchDoctors() {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/appointments/doctors",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setDoctors(response.data);
            } catch (err) {
                console.error(err);
                setError("Unable to load doctors.");
            } finally {
                setLoading(false);
            }
        }

        fetchDoctors();
    }, [navigate, token]);

    useEffect(() => {
        let isActive = true;

        async function fetchAvailableSlots() {
            setSlots([]);
            setTime("");
            setError("");

            if (!doctorId || !date) {
                setSlotsLoading(false);
                return;
            }

            setSlotsLoading(true);

            try {
                const response = await axios.get(
                    "http://localhost:5000/api/appointments/available-slots",
                    {
                        params: {
                            doctor_id: doctorId,
                            date: date
                        },
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (isActive) {
                    setSlots(response.data.slots || []);

                    if (!response.data.slots ||
                        response.data.slots.length === 0) {
                        setError("No available slots for this date. Please choose another date.");
                    }
                }
            } catch (err) {
                console.error(err);

                if (isActive) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load available time slots."
                    );
                }
            } finally {
                if (isActive) {
                    setSlotsLoading(false);
                }
            }
        }

        fetchAvailableSlots();

        return () => {
            isActive = false;
        };
    }, [doctorId, date, token]);

    async function handleBooking(e) {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!time) {
            setError("Please select an available time slot.");
            return;
        }

        try {
            await axios.post(
                "http://localhost:5000/api/appointments",
                {
                    doctor_id: doctorId,
                    appointment_date: date,
                    appointment_time: time,
                    reason: reason
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage("Appointment booked successfully!");

            setDoctorId("");
            setDate("");
            setTime("");
            setSlots([]);
            setReason("");

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Unable to book appointment."
            );
        }
    }

    return (
        <div className="appointment-page">

            <header className="appointment-header">
                <div>
                    <p>MEDIVAULT / BOOK APPOINTMENT</p>
                    <h1>Book an Appointment</h1>
                    <span>
                        Schedule a consultation with your doctor.
                    </span>
                </div>
            </header>

            <section className="appointment-form-card">

                <h2>Appointment Details</h2>

                <p className="appointment-subtitle">
                    Please provide the details below to request an appointment.
                </p>

                {message && (
                    <p className="appointment-success">{message}</p>
                )}

                {error && (
                    <p className="appointment-error">{error}</p>
                )}

                {loading ? (
                    <p>Loading doctors...</p>
                ) : doctors.length === 0 ? (
                    <p>No registered doctors are currently available.</p>
                ) : (
                    <form onSubmit={handleBooking}>

                        <label>Select Doctor</label>

                        <select
                            value={doctorId}
                            onChange={(e) => {
                                setDoctorId(e.target.value);
                                setTime("");
                                setMessage("");
                            }}
                            required
                        >
                            <option value="">Choose a doctor</option>

                            {doctors.map(doctor => (
                                <option key={doctor.id} value={doctor.id}>
                                    Dr. {doctor.full_name}
                                    {doctor.specialty
                                        ? ` - ${doctor.specialty}`
                                        : ""}
                                </option>
                            ))}
                        </select>

                        <label>Appointment Date</label>

                        <input
                            type="date"
                            value={date}
                            min={getTodayDate()}
                            onChange={(e) => {
                                setDate(e.target.value);
                                setTime("");
                                setMessage("");
                            }}
                            required
                        />

                        <label>Appointment Time</label>

                        <select
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            disabled={!doctorId || !date || slotsLoading || slots.length === 0}
                            required
                        >
                            <option value="">
                                {slotsLoading
                                    ? "Loading available slots..."
                                    : !doctorId || !date
                                        ? "Select doctor and date first"
                                        : slots.length === 0
                                            ? "No slots available"
                                            : "Choose an available time"}
                            </option>

                            {slots.map(slot => (
                                <option key={slot} value={slot}>
                                    {slot}
                                </option>
                            ))}
                        </select>

                        {slotsLoading && (
                            <p>Checking available time slots...</p>
                        )}

                        {!slotsLoading && doctorId && date && slots.length > 0 && (
                            <p>
                                {slots.length} available time slot(s).
                            </p>
                        )}

                        <label>Reason for Consultation</label>

                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Briefly describe your reason for booking..."
                            rows="4"
                        />

                        <button
                            type="submit"
                            disabled={slotsLoading || !time}
                        >
                            Book Appointment
                        </button>

                    </form>
                )}

            </section>
        </div>
    );
}

export default BookAppointment;
