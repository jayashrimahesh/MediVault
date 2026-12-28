const express = require("express");
const pool = require("../db");
const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

const router = express.Router();

// Assign a patient to a doctor
router.post(
    "/",
    verifyToken,
    authorizeRole("admin"),
    async (req, res) => {
        try {
            const { patient_id, doctor_id } = req.body;

            if (!patient_id || !doctor_id) {
                return res.status(400).json({
                    message: "Patient ID and Doctor ID are required"
                });
            }

            // Verify patient
            const patient = await pool.query(
                "SELECT id FROM users WHERE id = $1 AND role = 'patient'",
                [patient_id]
            );

            // Verify doctor
            const doctor = await pool.query(
                "SELECT id FROM users WHERE id = $1 AND role = 'doctor'",
                [doctor_id]
            );

            if (patient.rows.length === 0) {
                return res.status(404).json({
                    message: "Patient not found"
                });
            }

            if (doctor.rows.length === 0) {
                return res.status(404).json({
                    message: "Doctor not found"
                });
            }

            const result = await pool.query(
                `INSERT INTO doctor_patient_assignments
                (patient_id, doctor_id)
                VALUES ($1, $2)
                ON CONFLICT (patient_id)
                DO UPDATE SET
                    doctor_id = EXCLUDED.doctor_id,
                    assigned_at = CURRENT_TIMESTAMP
                RETURNING *`,
                [patient_id, doctor_id]
            );

            res.status(201).json({
                message: "Doctor assigned successfully",
                assignment: result.rows[0]
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Unable to assign doctor"
            });
        }
    }
);
// GET: Fetch all patients and doctors (Admin only)
router.get(
    "/users",
    verifyToken,
    authorizeRole("admin"),
    async (req, res) => {
        try {
            const patients = await pool.query(
                `SELECT id, full_name, email
                 FROM users
                 WHERE role = 'patient'
                 ORDER BY full_name`
            );

            const doctors = await pool.query(
                `SELECT id, full_name, email, specialty
                 FROM users
                 WHERE role = 'doctor'
                 ORDER BY full_name`
            );

            res.json({
                patients: patients.rows,
                doctors: doctors.rows
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to fetch users"
            });
        }
    }
);
// GET: View patients assigned to the logged-in doctor
router.get(
    "/my-patients",
    verifyToken,
    authorizeRole("doctor"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT
                    u.id,
                    u.full_name,
                    u.email,
                    a.assigned_at
                 FROM doctor_patient_assignments a
                 JOIN users u ON a.patient_id = u.id
                 WHERE a.doctor_id = $1
                 ORDER BY a.assigned_at DESC`,
                [req.user.id]
            );

            res.json(result.rows);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to fetch assigned patients"
            });
        }
    }
);
module.exports = router;