
const express = require("express");
const pool = require("../db");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

const router = express.Router();

// Create upload directory automatically
const uploadDirectory = path.join(
    __dirname,
    "..",
    "uploads",
    "health-records"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

// Configure file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, crypto.randomUUID() + extension);
    }
});

// Allow only PDF, JPG and PNG
const upload = multer({
    storage: storage,

    limits: {
        fileSize: 10 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only PDF, JPG and PNG files are allowed."));
        }
    }
});

// GET: View health records
router.get("/", verifyToken, async (req, res) => {
    try {
        let result;

        if (req.user.role === "patient") {
            result = await pool.query(
                `SELECT *
                 FROM health_records
                 WHERE patient_id = $1
                 ORDER BY created_at DESC`,
                [req.user.id]
            );
        } else if (req.user.role === "admin") {
            result = await pool.query(
                `SELECT *
                 FROM health_records
                 ORDER BY created_at DESC`
            );
        } else if (req.user.role === "doctor") {
            result = await pool.query(
                `SELECT hr.*, 
                        u.full_name AS patient_name,
                        u.email AS patient_email
                 FROM health_records hr
                 JOIN users u ON hr.patient_id = u.id
                 JOIN doctor_patient_assignments a
                    ON a.patient_id = hr.patient_id
                 WHERE a.doctor_id = $1
                 ORDER BY hr.created_at DESC`,
                [req.user.id]
            );
        } else {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        res.json(result.rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to fetch health records"
        });
    }
});

// GET: View records of one assigned patient (doctor only)
router.get(
    "/patient/:patientId",
    verifyToken,
    authorizeRole("doctor"),
    async (req, res) => {
        try {
            const patientId = Number(req.params.patientId);

            if (!Number.isInteger(patientId) || patientId <= 0) {
                return res.status(400).json({
                    message: "Invalid patient ID"
                });
            }

            const result = await pool.query(
                `SELECT hr.*,
                        u.full_name AS patient_name,
                        u.email AS patient_email
                 FROM health_records hr
                 JOIN users u ON hr.patient_id = u.id
                 JOIN doctor_patient_assignments a
                    ON a.patient_id = hr.patient_id
                 WHERE a.doctor_id = $1
                   AND a.patient_id = $2
                 ORDER BY hr.created_at DESC`,
                [req.user.id, patientId]
            );

            res.json(result.rows);

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Unable to fetch patient records"
            });
        }
    }
);

// POST: Add a health record with an optional document
router.post(
    "/",
    verifyToken,
    authorizeRole("patient"),
    upload.single("document"),
    async (req, res) => {
        try {
            const {
                record_title,
                record_type,
                description,
                record_date
            } = req.body;

            if (!record_title || !record_type) {
                if (req.file) fs.unlinkSync(req.file.path);

                return res.status(400).json({
                    message: "Record title and type are required"
                });
            }

            const filePath = req.file
                ? path.relative(
                    path.join(__dirname, ".."),
                    req.file.path
                ).replace(/\\/g, "/")
                : null;

            const result = await pool.query(
                `INSERT INTO health_records
                (
                    patient_id,
                    record_title,
                    record_type,
                    description,
                    record_date,
                    file_path,
                    original_file_name,
                    mime_type,
                    file_size
                )
                VALUES ($1, $2, $3, $4,
                        COALESCE($5, CURRENT_DATE),
                        $6, $7, $8, $9)
                RETURNING *`,
                [
                    req.user.id,
                    record_title,
                    record_type,
                    description || null,
                    record_date || null,
                    filePath,
                    req.file ? req.file.originalname : null,
                    req.file ? req.file.mimetype : null,
                    req.file ? req.file.size : null
                ]
            );

            res.status(201).json({
                message: "Health record added successfully",
                record: result.rows[0]
            });

        } catch (error) {
            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            console.error(error);
            res.status(500).json({
                message: "Unable to add health record"
            });
        }
    }
);

// GET: Securely view or download a document
router.get(
    "/:id/file",
    verifyToken,
    async (req, res) => {
        try {
            const recordId = Number(req.params.id);

            if (!Number.isInteger(recordId) || recordId <= 0) {
                return res.status(400).json({
                    message: "Invalid record ID"
                });
            }

            const result = await pool.query(
                `SELECT *
                 FROM health_records
                 WHERE id = $1`,
                [recordId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Health record not found"
                });
            }

            const record = result.rows[0];

            if (req.user.role === "patient") {
                if (Number(record.patient_id) !== Number(req.user.id)) {
                    return res.status(403).json({
                        message: "Access denied"
                    });
                }
            } else if (req.user.role === "doctor") {
                const assignment = await pool.query(
                    `SELECT 1
                     FROM doctor_patient_assignments
                     WHERE doctor_id = $1
                       AND patient_id = $2`,
                    [req.user.id, record.patient_id]
                );

                if (assignment.rows.length === 0) {
                    return res.status(403).json({
                        message: "You are not assigned to this patient"
                    });
                }
            } else if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Access denied"
                });
            }

            if (!record.file_path) {
                return res.status(404).json({
                    message: "No document attached to this record"
                });
            }

            const fileLocation = path.resolve(
                __dirname,
                "..",
                record.file_path
            );

            if (!fileLocation.startsWith(uploadDirectory + path.sep)) {
                return res.status(400).json({
                    message: "Invalid document location"
                });
            }

            if (!fs.existsSync(fileLocation)) {
                return res.status(404).json({
                    message: "Document file not found"
                });
            }

            res.setHeader(
                "Content-Type",
                record.mime_type || "application/octet-stream"
            );

            res.setHeader(
                "X-Content-Type-Options",
                "nosniff"
            );

            res.setHeader(
                "Content-Disposition",
                "attachment; filename=\"document\""
            );

            res.sendFile(fileLocation);

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Unable to access document"
            });
        }
    }
);

// PUT: Update a health record (patient only)
router.put(
    "/:id",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        try {
            const recordId = Number(req.params.id);

            if (!Number.isInteger(recordId) || recordId <= 0) {
                return res.status(400).json({
                    message: "Invalid record ID"
                });
            }

            const {
                record_title,
                record_type,
                description,
                record_date
            } = req.body;

            if (!record_title || !record_type) {
                return res.status(400).json({
                    message: "Record title and type are required"
                });
            }

            const result = await pool.query(
                `UPDATE health_records
                 SET record_title = $1,
                     record_type = $2,
                     description = $3,
                     record_date = COALESCE($4, record_date)
                 WHERE id = $5 AND patient_id = $6
                 RETURNING *`,
                [
                    record_title,
                    record_type,
                    description || null,
                    record_date || null,
                    recordId,
                    req.user.id
                ]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Record not found"
                });
            }

            res.json({
                message: "Health record updated successfully",
                record: result.rows[0]
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Unable to update health record"
            });
        }
    }
);

// DELETE: Delete a health record and its document
router.delete(
    "/:id",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        try {
            const recordId = Number(req.params.id);

            if (!Number.isInteger(recordId) || recordId <= 0) {
                return res.status(400).json({
                    message: "Invalid record ID"
                });
            }

            const result = await pool.query(
                `DELETE FROM health_records
                 WHERE id = $1 AND patient_id = $2
                 RETURNING *`,
                [recordId, req.user.id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Record not found"
                });
            }

            if (result.rows[0].file_path) {
                const fileLocation = path.resolve(
                    __dirname,
                    "..",
                    result.rows[0].file_path
                );

                if (
                    fileLocation.startsWith(uploadDirectory + path.sep) &&
                    fs.existsSync(fileLocation)
                ) {
                    fs.unlinkSync(fileLocation);
                }
            }

            res.json({
                message: "Health record deleted successfully"
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Unable to delete health record"
            });
        }
    }
);

// Handle Multer upload errors
router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        return res.status(400).json({
            message: error.code === "LIMIT_FILE_SIZE"
                ? "File size must not exceed 10 MB"
                : error.message
        });
    }

    if (error) {
        return res.status(400).json({
            message: error.message
        });
    }

    next();
});

module.exports = router;
