
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./DoctorAvailability.css";

const DAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];

function DoctorAvailability() {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    const [availability, setAvailability] = useState(
        DAYS.map((day, index) => ({
            day_of_week: index,
            day_name: day,
            start_time: "09:00",
            end_time: "17:00",
            slot_duration: 30,
            is_available: false
        }))
    );

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchAvailability() {
            try {
                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await axios.get(
                    "http://localhost:5000/api/appointments/my-availability",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setAvailability(previous =>
                    previous.map(day => {
                        const saved = response.data.find(
                            item => item.day_of_week === day.day_of_week
                        );

                        if (!saved) return day;

                        return {
                            ...day,
                            start_time: String(saved.start_time).slice(0, 5),
                            end_time: String(saved.end_time).slice(0, 5),
                            slot_duration: saved.slot_duration,
                            is_available: saved.is_available
                        };
                    })
                );

            } catch (err) {
                console.error(err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load availability."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchAvailability();
    }, [navigate, token]);

    function updateDay(index, field, value) {
        setAvailability(previous =>
            previous.map((day, i) =>
                i === index ? { ...day, [field]: value } : day
            )
        );
    }

    async function handleSave(e) {
        e.preventDefault();

        setMessage("");
        setError("");

        const activeDays = availability.filter(
            day => day.is_available
        );

        if (activeDays.length === 0) {
            setError("Please select at least one available day.");
            return;
        }

        for (const day of activeDays) {
            if (day.start_time >= day.end_time) {
                setError(
                    `End time must be later than start time on ${day.day_name}.`
                );
                return;
            }
        }

        setSaving(true);

        try {
            const payload = availability.map(day => ({
                day_of_week: day.day_of_week,
                start_time: day.start_time,
                end_time: day.end_time,
                slot_duration: Number(day.slot_duration),
                is_available: day.is_available
            }));

            await axios.put(
                "http://localhost:5000/api/appointments/my-availability",
                { availability: payload },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage("Your weekly availability has been saved!");

        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Unable to save availability."
            );
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <div className="availability-page">Loading availability...</div>;
    }

    return (
        <div className="availability-page">
            <header className="availability-header">
                <div>
                    <p>MEDIVAULT / DOCTOR PORTAL</p>
                    <h1>My Availability</h1>
                    <span>Set your weekly consultation schedule.</span>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/doctor-dashboard")}
                >
                    Back to Dashboard
                </button>
            </header>

            <section className="availability-card">
                <h2>Weekly Schedule</h2>

                <p className="availability-subtitle">
                    Enable the days you accept appointments and set your
                    consultation hours.
                </p>

                {message && (
                    <p className="availability-success">{message}</p>
                )}

                {error && (
                    <p className="availability-error">{error}</p>
                )}

                <form onSubmit={handleSave}>
                    <div className="availability-list">
                        {availability.map((day, index) => (
                            <div
                                className={`availability-day ${
                                    day.is_available ? "active-day" : ""
                                }`}
                                key={day.day_of_week}
                            >
                                <div className="availability-day-heading">
                                    <label className="day-toggle">
                                        <input
                                            type="checkbox"
                                            checked={day.is_available}
                                            onChange={e =>
                                                updateDay(
                                                    index,
                                                    "is_available",
                                                    e.target.checked
                                                )
                                            }
                                        />

                                        <strong>{day.day_name}</strong>
                                    </label>

                                    <span className={
                                        day.is_available
                                            ? "day-status available"
                                            : "day-status unavailable"
                                    }>
                                        {day.is_available
                                            ? "Available"
                                            : "Unavailable"}
                                    </span>
                                </div>

                                {day.is_available && (
                                    <div className="availability-fields">
                                        <div>
                                            <label>Start Time</label>
                                            <input
                                                type="time"
                                                value={day.start_time}
                                                onChange={e =>
                                                    updateDay(
                                                        index,
                                                        "start_time",
                                                        e.target.value
                                                    )
                                                }
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label>End Time</label>
                                            <input
                                                type="time"
                                                value={day.end_time}
                                                onChange={e =>
                                                    updateDay(
                                                        index,
                                                        "end_time",
                                                        e.target.value
                                                    )
                                                }
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label>Slot Duration</label>
                                            <select
                                                value={day.slot_duration}
                                                onChange={e =>
                                                    updateDay(
                                                        index,
                                                        "slot_duration",
                                                        Number(e.target.value)
                                                    )
                                                }
                                            >
                                                <option value={15}>15 minutes</option>
                                                <option value={30}>30 minutes</option>
                                                <option value={45}>45 minutes</option>
                                                <option value={60}>60 minutes</option>
                                            </select>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <button
                        type="submit"
                        className="save-availability-btn"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save Availability"}
                    </button>
                </form>
            </section>
        </div>
    );
}

export default DoctorAvailability;
