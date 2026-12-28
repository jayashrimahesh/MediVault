
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function PaymentHistory() {
    const navigate = useNavigate();

    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    useEffect(() => {
        async function fetchPayments() {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/appointments/payments/my",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setPayments(response.data);

            } catch (err) {
                console.error(err);
                setError("Unable to load payment history.");

            } finally {
                setLoading(false);
            }
        }

        if (token) {
            fetchPayments();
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

    return (
        <div className="my-appointments-page">

            <header className="my-appointments-header">
                <div>
                    <p>MEDIVAULT / PATIENT PORTAL</p>
                    <h1>Payment History</h1>
                    <span>View your consultation transactions.</span>
                </div>
            </header>

            <section className="my-appointments-container">

                <div className="my-appointments-title">
                    <h2>Transaction History</h2>
                </div>

                {loading ? (
                    <p className="appointment-loading">
                        Loading payments...
                    </p>
                ) : error ? (
                    <p className="appointment-error">{error}</p>
                ) : payments.length === 0 ? (
                    <div className="no-appointments">
                        <h3>No payments yet</h3>
                        <p>Your payment transactions will appear here.</p>

                        <button onClick={() => navigate("/my-appointments")}>
                            View Appointments
                        </button>
                    </div>
                ) : (
                    <div className="appointment-list">

                        {payments.map(payment => (
                            <div
                                className="appointment-item"
                                key={payment.id}
                            >
                                <div>
                                    <h3>Dr. {payment.doctor_name}</h3>
                                    <p>
                                        Appointment: {formatDate(payment.appointment_date)}
                                    </p>
                                </div>

                                <div className="appointment-info">
                                    <span>Amount</span>
                                    <p>₹{Number(payment.amount).toFixed(2)}</p>
                                </div>

                                <div className="appointment-info">
                                    <span>Payment Method</span>
                                    <p>{payment.payment_method}</p>
                                </div>

                                <div className="appointment-status">
                                    <span>Payment Status</span>
                                    <p className={
                                        payment.payment_status === "SUCCESS"
                                            ? "payment-success"
                                            : "payment-failed"
                                    }>
                                        {payment.payment_status}
                                    </p>
                                </div>

                                <div className="appointment-reason">
                                    <span>Transaction ID</span>
                                    <p>{payment.transaction_id}</p>
                                </div>

                                <div className="appointment-info">
                                    <span>Payment Date</span>
                                    <p>{formatDate(payment.created_at)}</p>
                                </div>
                            </div>
                        ))}

                    </div>
                )}

            </section>
        </div>
    );
}

export default PaymentHistory;
