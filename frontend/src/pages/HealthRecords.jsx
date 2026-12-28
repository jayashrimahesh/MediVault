
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function HealthRecords() {
    const navigate = useNavigate();

    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [downloadingId, setDownloadingId] = useState(null);

    const [form, setForm] = useState({
        record_title: "",
        record_type: "Lab Report",
        description: "",
        record_date: ""
    });

    const token = localStorage.getItem("token");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setSelectedFile(null);

        setForm({
            record_title: "",
            record_type: "Lab Report",
            description: "",
            record_date: ""
        });
    };

    const fetchRecords = async () => {
        try {
            const response = await axios.get(
                "http://localhost:5000/api/health-records",
                config
            );

            setRecords(response.data);

        } catch (err) {
            setError("Unable to load health records.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        fetchRecords();
    }, []);

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    function handleFileChange(e) {
        const file = e.target.files[0];

        setError("");
        setMessage("");

        if (!file) {
            setSelectedFile(null);
            return;
        }

        const allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only PDF, JPG and PNG files are allowed.");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError("File size must not exceed 10 MB.");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        setSelectedFile(file);
    }

    async function handleSubmit(e) {
        e.preventDefault();

        setMessage("");
        setError("");

        try {
            if (editingId) {
                await axios.put(
                    `http://localhost:5000/api/health-records/${editingId}`,
                    {
                        ...form,
                        record_date: form.record_date || null
                    },
                    config
                );

                setMessage("Health record updated successfully!");

            } else {
                const formData = new FormData();

                formData.append("record_title", form.record_title);
                formData.append("record_type", form.record_type);
                formData.append("description", form.description);
                formData.append("record_date", form.record_date);

                if (selectedFile) {
                    formData.append("document", selectedFile);
                }

                await axios.post(
                    "http://localhost:5000/api/health-records",
                    formData,
                    config
                );

                setMessage("Health record and document uploaded successfully!");
            }

            resetForm();
            await fetchRecords();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save health record."
            );
        }
    }

    function handleEdit(record) {
        setEditingId(record.id);
        setSelectedFile(null);

        setForm({
            record_title: record.record_title,
            record_type: record.record_type,
            description: record.description || "",
            record_date: record.record_date
                ? String(record.record_date).slice(0, 10)
                : ""
        });

        setMessage("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    async function handleDelete(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this health record and its attached document?"
        );

        if (!confirmed) return;

        try {
            await axios.delete(
                `http://localhost:5000/api/health-records/${id}`,
                config
            );

            setMessage("Health record deleted successfully!");
            setError("");

            await fetchRecords();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete health record."
            );
        }
    }

    async function handleDownload(record) {
        setError("");
        setMessage("");
        setDownloadingId(record.id);

        try {
            const response = await axios.get(
                `http://localhost:5000/api/health-records/${record.id}/file`,
                {
                    ...config,
                    responseType: "blob"
                }
            );

            const fileURL = window.URL.createObjectURL(
                new Blob([response.data], {
                    type: record.mime_type || "application/octet-stream"
                })
            );

            const link = document.createElement("a");

            link.href = fileURL;
            link.download = record.original_file_name || "medical-document";

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(fileURL);

        } catch (err) {
            setError("Unable to download the document.");
            console.error(err);
        } finally {
            setDownloadingId(null);
        }
    }

    return (
        <div className="health-records-page">

            <header className="records-header">
                <div>
                    <p>MEDIVAULT / HEALTH RECORDS</p>
                    <h1>My Health Records</h1>
                    <span>
                        Manage and view your medical history in one place.
                    </span>
                </div>
            </header>

            <section className="records-form-card">

                <h2>
                    {editingId ? "Edit Medical Record" : "Add New Medical Record"}
                </h2>

                <p>
                    Enter your medical details and attach your document.
                </p>

                <form onSubmit={handleSubmit}>

                    <label>Record Title</label>

                    <input
                        type="text"
                        name="record_title"
                        placeholder="Example: Blood Test Report"
                        value={form.record_title}
                        onChange={handleChange}
                        required
                    />

                    <label>Record Type</label>

                    <select
                        name="record_type"
                        value={form.record_type}
                        onChange={handleChange}
                    >
                        <option>Lab Report</option>
                        <option>Prescription</option>
                        <option>Diagnosis</option>
                        <option>Scan Report</option>
                        <option>Other</option>
                    </select>

                    <label>Record Date</label>

                    <input
                        type="date"
                        name="record_date"
                        value={form.record_date}
                        onChange={handleChange}
                    />

                    <label>Description</label>

                    <textarea
                        name="description"
                        placeholder="Enter medical details..."
                        value={form.description}
                        onChange={handleChange}
                        rows="4"
                    />

                    {!editingId && (
                        <>
                            <label>Upload Medical Document</label>

                            <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleFileChange}
                            />

                            <small>
                                Accepted formats: PDF, JPG, PNG. Maximum size: 10 MB.
                            </small>

                            {selectedFile && (
                                <p>
                                    Selected: {selectedFile.name}
                                </p>
                            )}
                        </>
                    )}

                    {editingId && (
                        <p>
                            Editing record details will keep its existing document.
                        </p>
                    )}

                    <button type="submit">
                        {editingId ? "Update Health Record" : "Add Health Record"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                        >
                            Cancel Edit
                        </button>
                    )}

                </form>

                {message && (
                    <p className="success-message">{message}</p>
                )}

                {error && (
                    <p className="error-message">{error}</p>
                )}

            </section>

            <section className="records-list-section">

                <h2>Your Medical History</h2>

                {loading ? (
                    <p>Loading records...</p>
                ) : records.length === 0 ? (
                    <p>No health records available yet.</p>
                ) : (
                    <div className="records-grid">

                        {records.map(record => (
                            <div className="record-card" key={record.id}>

                                <span>{record.record_type}</span>

                                <h3>{record.record_title}</h3>

                                <p>
                                    {record.description || "No description provided."}
                                </p>

                                <small>
                                    Date: {record.record_date
                                        ? new Date(
                                            record.record_date
                                        ).toLocaleDateString()
                                        : "Not specified"}
                                </small>

                                <div className="record-document">

                                    {record.file_path ? (
                                        <>
                                            <p>
                                                <strong>Attached document:</strong>
                                                <br />
                                                {record.original_file_name}
                                            </p>

                                            <button
                                                type="button"
                                                disabled={downloadingId === record.id}
                                                onClick={() => handleDownload(record)}
                                            >
                                                {downloadingId === record.id
                                                    ? "Downloading..."
                                                    : "Download Document"}
                                            </button>
                                        </>
                                    ) : (
                                        <p>No document attached.</p>
                                    )}

                                </div>

                                <div className="record-actions">

                                    <button
                                        type="button"
                                        onClick={() => handleEdit(record)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleDelete(record.id)}
                                    >
                                        Delete
                                    </button>

                                </div>

                            </div>
                        ))}

                    </div>
                )}

            </section>

        </div>
    );
}

export default HealthRecords;
