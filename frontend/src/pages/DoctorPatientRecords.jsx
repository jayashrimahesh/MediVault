
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

function DoctorPatientRecords() {
    const { patientId } = useParams();
    const navigate = useNavigate();

    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        async function fetchRecords() {
            try {
                const response = await axios.get(
                    `http://localhost:5000/api/health-records/patient/${patientId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setRecords(response.data);
            } catch (err) {
                console.error(err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load patient records."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchRecords();
    }, [patientId, navigate]);

    return (
        <div className="health-records-page">
            <header className="records-header">
                <div>
                    <p>MEDIVAULT / DOCTOR PORTAL</p>
                    <h1>Patient Medical Records</h1>
                    <span>Review records of your assigned patient.</span>
                </div>

                <button onClick={() => navigate("/doctor-dashboard")}>
                    Back to Dashboard
                </button>
            </header>

            <section className="records-form-card">
                <h2>Medical History</h2>

                {loading ? (
                    <p>Loading records...</p>
                ) : error ? (
                    <p className="error-message">{error}</p>
                ) : records.length === 0 ? (
                    <p>No medical records available for this patient.</p>
                ) : (
                    <div className="doctor-patients-list">
                        {records.map(record => (
                            <div
                                className="doctor-patient-item"
                                key={record.id}
                            >
                                <div>
                                    <h4>{record.record_title}</h4>
                                    <p>{record.record_type}</p>
                                    <p>{record.description || "No description"}</p>
                                    <small>
                                        Date: {new Date(
                                            record.record_date
                                        ).toLocaleDateString()}
                                    </small>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default DoctorPatientRecords;
