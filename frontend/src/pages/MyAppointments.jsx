
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./MyAppointments.css";

function MyAppointments() {
    const navigate = useNavigate();

    const [appointments, setAppointments] = useState([]);
    const [payments, setPayments] = useState({});
    const [reviews, setReviews] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancelError, setCancelError] = useState("");
    const [paymentError, setPaymentError] = useState("");
    const [rescheduleError, setRescheduleError] = useState("");
    const [reviewError, setReviewError] = useState("");

    const [cancellingId, setCancellingId] = useState(null);
    const [payingId, setPayingId] = useState(null);
    const [selectedPaymentId, setSelectedPaymentId] = useState(null);

    const [selectedReschedule, setSelectedReschedule] = useState(null);
    const [rescheduleDate, setRescheduleDate] = useState("");
    const [availableSlots, setAvailableSlots] = useState([]);
    const [selectedTime, setSelectedTime] = useState("");
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [rescheduling, setRescheduling] = useState(false);

    const [selectedReview, setSelectedReview] = useState(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewText, setReviewText] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);

    const token = localStorage.getItem("token");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    function getTodayString() {
        const today = new Date();

        return (
            today.getFullYear() + "-" +
            String(today.getMonth() + 1).padStart(2, "0") + "-" +
            String(today.getDate()).padStart(2, "0")
        );
    }

    async function fetchAppointments() {
        const response = await axios.get(
            "http://localhost:5000/api/appointments/my-appointments",
            { headers }
        );

        setAppointments(response.data);

        const paymentResults = await axios.get(
            "http://localhost:5000/api/appointments/payments/my",
            { headers }
        );

        const paymentMap = {};

        paymentResults.data.forEach(payment => {
            if (
                !paymentMap[payment.appointment_id] ||
                payment.payment_status === "SUCCESS"
            ) {
                paymentMap[payment.appointment_id] = payment;
            }
        });

        setPayments(paymentMap);

        const reviewResults = await axios.get(
            "http://localhost:5000/api/appointments/my-reviews",
            { headers }
        );

        const reviewMap = {};

        reviewResults.data.forEach(review => {
            reviewMap[review.appointment_id] = review;
        });

        setReviews(reviewMap);
    }

    useEffect(() => {
        async function loadData() {
            try {
                await fetchAppointments();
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

        if (token) {
            loadData();
        } else {
            navigate("/login");
        }
    }, [token, navigate]);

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

    async function cancelAppointment(id) {
        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmCancel) {
            return;
        }

        setCancelError("");
        setCancellingId(id);

        try {
            const response = await axios.put(
                `http://localhost:5000/api/appointments/${id}/cancel`,
                {},
                { headers }
            );

            setAppointments(previous =>
                previous.map(appointment =>
                    appointment.id === id
                        ? {
                            ...appointment,
                            ...response.data.appointment
                        }
                        : appointment
                )
            );

        } catch (err) {
            console.error(err);

            setCancelError(
                err.response?.data?.message ||
                "Unable to cancel appointment."
            );

        } finally {
            setCancellingId(null);
        }
    }

    // Open the rescheduling modal.
    function openReschedule(appointment) {
        setSelectedReschedule(appointment);
        setRescheduleDate("");
        setSelectedTime("");
        setAvailableSlots([]);
        setRescheduleError("");
    }

    // Fetch available slots when the patient selects a date.
    async function loadAvailableSlots(date) {
        setRescheduleDate(date);
        setSelectedTime("");
        setAvailableSlots([]);
        setRescheduleError("");

        if (!date || !selectedReschedule) {
            return;
        }

        setSlotsLoading(true);

        try {
            const response = await axios.get(
                "http://localhost:5000/api/appointments/available-slots",
                {
                    params: {
                        doctor_id: selectedReschedule.doctor_id,
                        date: date
                    },
                    headers
                }
            );

            setAvailableSlots(response.data.slots || []);

            if (response.data.slots.length === 0) {
                setRescheduleError(
                    "No available slots on this date. Please choose another date."
                );
            }

        } catch (err) {
            console.error(err);

            setRescheduleError(
                err.response?.data?.message ||
                "Unable to load available time slots."
            );

        } finally {
            setSlotsLoading(false);
        }
    }

    // Confirm the rescheduling request.
    async function confirmReschedule() {
        if (!selectedReschedule || !rescheduleDate || !selectedTime) {
            setRescheduleError("Please select a date and time.");
            return;
        }

        setRescheduleError("");
        setRescheduling(true);

        try {
            const response = await axios.put(
                `http://localhost:5000/api/appointments/${selectedReschedule.id}/reschedule`,
                {
                    appointment_date: rescheduleDate,
                    appointment_time: selectedTime
                },
                { headers }
            );

            setAppointments(previous =>
                previous.map(appointment =>
                    appointment.id === selectedReschedule.id
                        ? {
                            ...appointment,
                            ...response.data.appointment
                        }
                        : appointment
                )
            );

            setSelectedReschedule(null);
            setRescheduleDate("");
            setSelectedTime("");
            setAvailableSlots([]);

            alert("Appointment rescheduled successfully!");

        } catch (err) {
            console.error(err);

            setRescheduleError(
                err.response?.data?.message ||
                "Unable to reschedule appointment."
            );

        } finally {
            setRescheduling(false);
        }
    }

    async function makeDemoPayment(outcome) {
        if (!selectedPaymentId) {
            return;
        }

        setPaymentError("");
        setPayingId(selectedPaymentId);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/appointments/payments/demo",
                {
                    appointment_id: selectedPaymentId,
                    outcome
                },
                { headers }
            );

            setPayments(previous => ({
                ...previous,
                [selectedPaymentId]: response.data.payment
            }));

            setSelectedPaymentId(null);

            if (outcome === "success") {
                alert("Demo payment successful! ₹400 has been recorded.");
            } else {
                alert("Demo payment failed. You can try again.");
            }

        } catch (err) {
            console.error(err);

            setPaymentError(
                err.response?.data?.message ||
                "Unable to process payment."
            );

        } finally {
            setPayingId(null);
        }
    }

    // Open the review form.
    function openReview(appointment) {
        setSelectedReview(appointment);
        setReviewRating(5);
        setReviewText("");
        setReviewError("");
    }

    // Submit a review for a completed appointment.
    async function submitReview() {
        if (!selectedReview) {
            return;
        }

        if (reviewRating < 1 || reviewRating > 5) {
            setReviewError("Please select a rating between 1 and 5.");
            return;
        }

        setReviewError("");
        setSubmittingReview(true);

        try {
            const response = await axios.post(
                `http://localhost:5000/api/appointments/${selectedReview.id}/review`,
                {
                    rating: reviewRating,
                    review: reviewText
                },
                { headers }
            );

            const savedReview = response.data.review || {
                appointment_id: selectedReview.id,
                rating: reviewRating,
                review: reviewText
            };

            setReviews(previous => ({
                ...previous,
                [selectedReview.id]: savedReview
            }));

            setSelectedReview(null);
            setReviewText("");
            setReviewRating(5);

            alert("Thank you! Your review has been submitted.");

        } catch (err) {
            console.error(err);

            setReviewError(
                err.response?.data?.message ||
                "Unable to submit your review."
            );

        } finally {
            setSubmittingReview(false);
        }
    }

    return (
        <div className="my-appointments-page">

            <header className="my-appointments-header">
                <div>
                    <p>MEDIVAULT / PATIENT PORTAL</p>
                    <h1>My Appointments</h1>
                    <span>Manage and track your consultations.</span>
                </div>
            </header>

            <section className="my-appointments-container">

                <div className="my-appointments-title">
                    <h2>Appointment History</h2>

                    <button onClick={() => navigate("/book-appointment")}>
                        + Book Appointment
                    </button>
                </div>

                {cancelError && (
                    <p className="appointment-error">{cancelError}</p>
                )}

                {paymentError && (
                    <p className="appointment-error">{paymentError}</p>
                )}

                {loading ? (
                    <p className="appointment-loading">
                        Loading appointments...
                    </p>
                ) : error ? (
                    <p className="appointment-error">{error}</p>
                ) : appointments.length === 0 ? (
                    <div className="no-appointments">
                        <h3>No appointments yet</h3>
                        <p>Your booked appointments will appear here.</p>

                        <button onClick={() => navigate("/book-appointment")}>
                            Book Your First Appointment
                        </button>
                    </div>
                ) : (
                    <div className="appointment-list">

                        {appointments.map(appointment => {
                            const payment = payments[appointment.id];
                            const review = reviews[appointment.id];

                            return (
                                <div
                                    className="appointment-item"
                                    key={appointment.id}
                                >

                                    <div className="appointment-doctor">
                                        <div className="doctor-avatar">
                                            {appointment.doctor_name?.charAt(0).toUpperCase()}
                                        </div>

                                        <div>
                                            <h3>Dr. {appointment.doctor_name}</h3>
                                            <p>
                                                {appointment.specialty || "General Physician"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="appointment-info">
                                        <span>Date</span>
                                        <p>{formatDate(appointment.appointment_date)}</p>
                                    </div>

                                    <div className="appointment-info">
                                        <span>Time</span>
                                        <p>{formatTime(appointment.appointment_time)}</p>
                                    </div>

                                    <div className="appointment-status">
                                        <span>Appointment Status</span>
                                        <p className={`status-badge ${appointment.status}`}>
                                            {appointment.status}
                                        </p>
                                    </div>

                                    {appointment.reason && (
                                        <div className="appointment-reason">
                                            <span>Reason</span>
                                            <p>{appointment.reason}</p>
                                        </div>
                                    )}

                                    <div className="appointment-info">
                                        <span>Consultation Fee</span>
                                        <p>₹400</p>
                                    </div>

                                    <div className="appointment-info">
                                        <span>Payment Status</span>

                                        <p className={
                                            payment?.payment_status === "SUCCESS"
                                                ? "payment-success"
                                                : payment?.payment_status === "FAILED"
                                                    ? "payment-failed"
                                                    : "payment-pending"
                                        }>
                                            {payment?.payment_status || "NOT PAID"}
                                        </p>
                                    </div>

                                    {["pending", "approved"].includes(appointment.status) && (
                                        <div className="patient-appointment-actions">

                                            {payment?.payment_status !== "SUCCESS" && (
                                                <button
                                                    className="pay-appointment-btn"
                                                    disabled={payingId === appointment.id}
                                                    onClick={() => {
                                                        setPaymentError("");
                                                        setSelectedPaymentId(appointment.id);
                                                    }}
                                                >
                                                    Pay ₹400
                                                </button>
                                            )}

                                            <button
                                                className="reschedule-appointment-btn"
                                                onClick={() => openReschedule(appointment)}
                                            >
                                                Reschedule
                                            </button>

                                            <button
                                                className="cancel-appointment-btn"
                                                disabled={cancellingId === appointment.id}
                                                onClick={() =>
                                                    cancelAppointment(appointment.id)
                                                }
                                            >
                                                {cancellingId === appointment.id
                                                    ? "Cancelling..."
                                                    : "Cancel Appointment"}
                                            </button>

                                        </div>
                                    )}

                                    {payment?.payment_status === "SUCCESS" && (
                                        <p className="payment-success">
                                            ✓ Payment completed
                                        </p>
                                    )}

                                    {/* PATIENT REVIEW SECTION */}
                                    {appointment.status === "completed" && (
                                        <div className="patient-review-section">

                                            {review ? (
                                                <div className="submitted-review">
                                                    <span>Your Rating</span>

                                                    <p className="review-stars">
                                                        {"★".repeat(Number(review.rating))}
                                                        {"☆".repeat(5 - Number(review.rating))}
                                                    </p>

                                                    {review.review && (
                                                        <p>{review.review}</p>
                                                    )}

                                                    <span className="review-submitted-label">
                                                        ✓ Review submitted
                                                    </span>
                                                </div>
                                            ) : (
                                                <button
                                                    className="submit-review-btn"
                                                    onClick={() => openReview(appointment)}
                                                >
                                                    ★ Rate & Review Doctor
                                                </button>
                                            )}

                                        </div>
                                    )}

                                </div>
                            );
                        })}

                    </div>
                )}

            </section>

            {/* RESCHEDULE MODAL */}
            {selectedReschedule && (
                <div className="demo-payment-overlay">
                    <div className="demo-payment-modal reschedule-modal">

                        <h2>Reschedule Appointment</h2>

                        <p>
                            Dr. {selectedReschedule.doctor_name}
                        </p>

                        <label>Choose a new date</label>

                        <input
                            type="date"
                            min={getTodayString()}
                            value={rescheduleDate}
                            onChange={event =>
                                loadAvailableSlots(event.target.value)
                            }
                        />

                        {slotsLoading && (
                            <p>Loading available slots...</p>
                        )}

                        {rescheduleDate && !slotsLoading && availableSlots.length > 0 && (
                            <>
                                <label>Choose an available time</label>

                                <select
                                    value={selectedTime}
                                    onChange={event =>
                                        setSelectedTime(event.target.value)
                                    }
                                >
                                    <option value="">Select a time</option>

                                    {availableSlots.map(slot => (
                                        <option key={slot} value={slot}>
                                            {slot}
                                        </option>
                                    ))}
                                </select>
                            </>
                        )}

                        {rescheduleError && (
                            <p className="appointment-error">
                                {rescheduleError}
                            </p>
                        )}

                        <button
                            className="pay-appointment-btn"
                            disabled={
                                rescheduling ||
                                slotsLoading ||
                                !rescheduleDate ||
                                !selectedTime
                            }
                            onClick={confirmReschedule}
                        >
                            {rescheduling
                                ? "Rescheduling..."
                                : "Confirm Reschedule"}
                        </button>

                        <button
                            className="close-payment-btn"
                            disabled={rescheduling}
                            onClick={() => {
                                setSelectedReschedule(null);
                                setRescheduleError("");
                            }}
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}

            {/* DEMO PAYMENT MODAL */}
            {selectedPaymentId && (
                <div className="demo-payment-overlay">
                    <div className="demo-payment-modal">

                        <h2>Demo Checkout</h2>

                        <p>MEDIVAULT CONSULTATION</p>

                        <h1>₹400</h1>

                        <span>
                            This is a simulated payment. No real money will be charged.
                        </span>

                        {paymentError && (
                            <p className="appointment-error">{paymentError}</p>
                        )}

                        <button
                            className="pay-appointment-btn"
                            disabled={payingId !== null}
                            onClick={() => makeDemoPayment("success")}
                        >
                            {payingId
                                ? "Processing..."
                                : "Simulate Successful Payment"}
                        </button>

                        <button
                            className="cancel-appointment-btn"
                            disabled={payingId !== null}
                            onClick={() => makeDemoPayment("failed")}
                        >
                            Simulate Failed Payment
                        </button>

                        <button
                            className="close-payment-btn"
                            disabled={payingId !== null}
                            onClick={() => {
                                setSelectedPaymentId(null);
                                setPaymentError("");
                            }}
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}

            {/* REVIEW MODAL */}
            {selectedReview && (
                <div className="demo-payment-overlay">
                    <div className="demo-payment-modal review-modal">

                        <h2>Rate Your Doctor</h2>

                        <p>
                            Dr. {selectedReview.doctor_name}
                        </p>

                        <label>Your Rating</label>

                        <div className="review-rating-input">
                            {[1, 2, 3, 4, 5].map(star => (
                                <button
                                    key={star}
                                    type="button"
                                    className={
                                        star <= reviewRating
                                            ? "review-star active"
                                            : "review-star"
                                    }
                                    onClick={() => setReviewRating(star)}
                                >
                                    ★
                                </button>
                            ))}
                        </div>

                        <p className="review-rating-text">
                            {reviewRating} out of 5 stars
                        </p>

                        <label>Write your feedback (optional)</label>

                        <textarea
                            value={reviewText}
                            onChange={event => setReviewText(event.target.value)}
                            placeholder="Share your experience with the doctor..."
                            rows="4"
                            maxLength="1000"
                        />

                        {reviewError && (
                            <p className="appointment-error">
                                {reviewError}
                            </p>
                        )}

                        <button
                            className="pay-appointment-btn"
                            disabled={submittingReview}
                            onClick={submitReview}
                        >
                            {submittingReview
                                ? "Submitting..."
                                : "Submit Review"}
                        </button>

                        <button
                            className="close-payment-btn"
                            disabled={submittingReview}
                            onClick={() => {
                                setSelectedReview(null);
                                setReviewError("");
                            }}
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}

export default MyAppointments;
