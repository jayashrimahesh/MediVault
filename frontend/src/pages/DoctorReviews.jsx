import { useEffect, useState } from "react";
import "./DoctorReviews.css";

function DoctorReviews() {
    const [summary, setSummary] = useState({
        total_reviews: 0,
        average_rating: 0
    });

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/appointments/doctor-reviews",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to fetch reviews."
                );
            }

            setSummary(data.summary || {
                total_reviews: 0,
                average_rating: 0
            });

            setReviews(data.reviews || []);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const formatTime = (time) => {
        if (!time) return "N/A";

        const parts = String(time).slice(0, 5).split(":");
        let hours = Number(parts[0]);
        const minutes = parts[1];

        const period = hours >= 12 ? "PM" : "AM";

        hours = hours % 12 || 12;

        return `${hours}:${minutes} ${period}`;
    };

    if (loading) {
        return (
            <div className="doctor-reviews-page">
                <p className="reviews-loading">Loading reviews...</p>
            </div>
        );
    }

    return (
        <div className="doctor-reviews-page">

            <div className="doctor-reviews-header">
                <div>
                    <h1>Patient Reviews</h1>
                    <p>View ratings and feedback from your patients.</p>
                </div>
            </div>

            {error && (
                <div className="reviews-error">
                    {error}
                </div>
            )}

            <div className="reviews-summary">

                <div className="review-summary-card">
                    <span className="summary-label">
                        Average Rating
                    </span>

                    <h2>
                        {Number(summary.average_rating).toFixed(1)}
                        <span className="rating-star"> ★</span>
                    </h2>

                    <p>Overall patient rating</p>
                </div>

                <div className="review-summary-card">
                    <span className="summary-label">
                        Total Reviews
                    </span>

                    <h2>{summary.total_reviews}</h2>

                    <p>Reviews received from patients</p>
                </div>

            </div>

            <div className="reviews-list-section">

                <h2>Recent Feedback</h2>

                {reviews.length === 0 ? (
                    <div className="no-reviews">
                        <div className="no-reviews-icon">★</div>
                        <h3>No reviews yet</h3>
                        <p>
                            Patient reviews will appear here after
                            they complete appointments and submit feedback.
                        </p>
                    </div>
                ) : (
                    <div className="doctor-reviews-list">

                        {reviews.map((item) => (
                            <div
                                className="doctor-review-card"
                                key={item.id}
                            >
                                <div className="review-card-top">

                                    <div>
                                        <h3>{item.patient_name}</h3>

                                        <p className="review-appointment-date">
                                            Appointment: {formatDate(item.appointment_date)}
                                            {" "}at{" "}
                                            {formatTime(item.appointment_time)}
                                        </p>
                                    </div>

                                    <span className="review-rating">
                                        {"★".repeat(item.rating)}
                                        {"☆".repeat(5 - item.rating)}
                                    </span>

                                </div>

                                <div className="review-text">
                                    {item.review ? (
                                        item.review
                                    ) : (
                                        <span className="empty-review">
                                            No written feedback provided.
                                        </span>
                                    )}
                                </div>

                                <p className="review-submitted-date">
                                    Submitted on {formatDate(item.created_at)}
                                </p>

                            </div>
                        ))}

                    </div>
                )}

            </div>

        </div>
    );
}

export default DoctorReviews;