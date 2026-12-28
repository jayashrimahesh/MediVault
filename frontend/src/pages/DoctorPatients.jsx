
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function DoctorPatients() {
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    useEffect(() => {
        async function fetchPatients() {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/assignments/my-patients",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setPatients(response.data);
            } catch (err) {
                console.error(err);
                setError("Unable to load patients.");
            } finally {
                setLoading(false);
            }
        }

        fetchPatients();
    }, [token]);

    return (
        <>
            <header className="doctor-header">
                <div>
                    <p>DOCTOR WORKSPACE / PATIENTS</p>
                    <h1>My Patients</h1>
                    <span>View patients assigned to you.</span>
                </div>
            </header>

            <section className="doctor-content-card">
                <div className="doctor-card-heading">
                    <div>
                        <h3>Assigned Patients</h3>
                        <p>Your patient list</p>
                    </div>
                    <span>♙</span>
                </div>

                {loading ? (
                    <div className="doctor-empty">
                        <h4>Loading patients...</h4>
                    </div>
                ) : error ? (
                    <div className="doctor-empty">
                        <h4>{error}</h4>
                    </div>
                ) : patients.length === 0 ? (
                    <div className="doctor-empty">
                        <div>♙</div>
                        <h4>No patients assigned yet</h4>
                        <p>Your assigned patients will appear here.</p>
                    </div>
                ) : (
                    <div className="doctor-patients-list">
                        {patients.map(patient => (
                            <div
                                className="doctor-patient-item"
                                key={patient.id}
                            >
                                <div className="doctor-avatar">
                                    {patient.full_name?.charAt(0)?.toUpperCase() || "P"}
                                </div>

                                <div>
                                    <h4>{patient.full_name}</h4>
                                    <p>{patient.email}</p>
                                    <small>
                                        Assigned: {new Date(patient.assigned_at).toLocaleDateString()}
                                    </small>
                                </div>

                                <button
                                    onClick={() =>
                                        navigate(`/doctor/patient/${patient.id}/records`)
                                    }
                                >
                                    View Records
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </>
    );
}

export default DoctorPatients;
