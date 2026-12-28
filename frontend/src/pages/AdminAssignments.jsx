import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AdminAssignments() {
    const navigate = useNavigate();

    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);

    const [patientId, setPatientId] = useState("");
    const [doctorId, setDoctorId] = useState("");

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    useEffect(() => {
        async function fetchUsers() {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/assignments/users",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setPatients(response.data.patients);
                setDoctors(response.data.doctors);

            } catch (err) {
                setError("Unable to load patients and doctors.");
            }
        }

        if (!token) {
            navigate("/login");
            return;
        }

        fetchUsers();
    }, []);

    async function handleAssign(e) {
        e.preventDefault();

        setMessage("");
        setError("");

        try {
            await axios.post(
                "http://localhost:5000/api/assignments",
                {
                    patient_id: Number(patientId),
                    doctor_id: Number(doctorId)
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage("Doctor assigned successfully!");

            setPatientId("");
            setDoctorId("");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to assign doctor."
            );
        }
    }

    return (
        <div className="health-records-page">

            <header className="records-header">
                <div>
                    <p>MEDIVAULT / ADMIN PORTAL</p>
                    <h1>Doctor Assignments</h1>
                    <span>
                        Assign doctors to registered patients.
                    </span>
                </div>

                <button onClick={() => navigate("/admin-dashboard")}>
                    Back to Dashboard
                </button>
            </header>

            <section className="records-form-card">
                <h2>Assign Doctor to Patient</h2>

                <form onSubmit={handleAssign}>

                    <label>Select Patient</label>

                    <select
                        value={patientId}
                        onChange={(e) => setPatientId(e.target.value)}
                        required
                    >
                        <option value="">Choose a patient</option>

                        {patients.map(patient => (
                            <option key={patient.id} value={patient.id}>
                                {patient.full_name} ({patient.email})
                            </option>
                        ))}
                    </select>

                    <label>Select Doctor</label>

                    <select
                        value={doctorId}
                        onChange={(e) => setDoctorId(e.target.value)}
                        required
                    >
                        <option value="">Choose a doctor</option>

                        {doctors.map(doctor => (
                            <option key={doctor.id} value={doctor.id}>
                                {doctor.full_name} - {doctor.specialty || "General"}
                            </option>
                        ))}
                    </select>

                    <button type="submit">
                        Assign Doctor
                    </button>

                </form>

                {message && (
                    <p className="success-message">{message}</p>
                )}

                {error && (
                    <p className="error-message">{error}</p>
                )}
            </section>

        </div>
    );
}

export default AdminAssignments;