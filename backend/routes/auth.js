
const crypto = require("crypto");
const { verifyToken, authorizeRole } = require("../middleware/authMiddleware");
const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../db");

const router = express.Router();

// Check password strength
function isStrongPassword(password) {
    return (
        typeof password === "string" &&
        password.length >= 10 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password)
    );
}


// Register a new patient
router.post("/register", async (req, res) => {
    try {
        const { full_name, email, password } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!isStrongPassword(password)) {
            return res.status(400).json({
                message: "Password must contain at least 10 characters, one uppercase letter, one lowercase letter, one number and one special character."
            });
        }

        const existingUser = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email.toLowerCase().trim()]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (full_name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, full_name, email, role`,
            [
                full_name.trim(),
                email.toLowerCase().trim(),
                hashedPassword
            ]
        );

        res.status(201).json({
            message: "Registration successful",
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error"
        });
    }
});


// Register a doctor
router.post("/register-doctor", async (req, res) => {
    try {
        const {
            full_name,
            email,
            password,
            specialty,
            registration_number
        } = req.body;

        if (
            !full_name ||
            !email ||
            !password ||
            !specialty ||
            !registration_number
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!isStrongPassword(password)) {
            return res.status(400).json({
                message: "Password must contain at least 10 characters, one uppercase letter, one lowercase letter, one number and one special character."
            });
        }

        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email.toLowerCase().trim()]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users
            (full_name, email, password_hash, role, specialty, registration_number)
            VALUES ($1, $2, $3, 'doctor', $4, $5)
            RETURNING id, full_name, email, role, specialty`,
            [
                full_name.trim(),
                email.toLowerCase().trim(),
                hashedPassword,
                specialty.trim(),
                registration_number.trim()
            ]
        );

        res.status(201).json({
            message: "Doctor registration successful",
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// Login an existing user
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email.toLowerCase().trim()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        const isMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = require("jsonwebtoken").sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error"
        });
    }
});


// Get user profile
router.get("/profile", verifyToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email, role, specialty
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile fetched successfully",
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error"
        });
    }
});


// Update doctor profile
router.put(
    "/profile",
    verifyToken,
    authorizeRole("doctor"),
    async (req, res) => {
        try {
            const { full_name, email, specialty } = req.body;

            if (!full_name || !email || !specialty) {
                return res.status(400).json({
                    message: "All fields are required"
                });
            }

            const cleanName = full_name.trim();
            const cleanEmail = email.toLowerCase().trim();
            const cleanSpecialty = specialty.trim();

            if (!cleanName || !cleanEmail || !cleanSpecialty) {
                return res.status(400).json({
                    message: "Fields cannot be empty"
                });
            }

            const existingUser = await pool.query(
                `SELECT id FROM users
                 WHERE email = $1 AND id != $2`,
                [cleanEmail, req.user.id]
            );

            if (existingUser.rows.length > 0) {
                return res.status(409).json({
                    message: "Email already registered"
                });
            }

            const result = await pool.query(
                `UPDATE users
                 SET full_name = $1,
                     email = $2,
                     specialty = $3
                 WHERE id = $4
                 RETURNING id, full_name, email, role, specialty`,
                [
                    cleanName,
                    cleanEmail,
                    cleanSpecialty,
                    req.user.id
                ]
            );

            res.status(200).json({
                message: "Profile updated successfully",
                user: result.rows[0]
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Unable to update profile"
            });
        }
    }
);


// Forgot Password API
router.post("/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const result = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email.toLowerCase().trim()]
        );

        if (result.rows.length === 0) {
            return res.status(200).json({
                message: "If the account exists, a reset link has been generated."
            });
        }

        // Generate a secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Hash token before storing it
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Token expires after 15 minutes
        await pool.query(
            `UPDATE users
             SET reset_token = $1,
                 reset_token_expiry = NOW() + INTERVAL '15 minutes'
             WHERE id = $2`,
            [hashedToken, result.rows[0].id]
        );

        // Development-only reset link
        const resetLink =
            `http://localhost:5173/reset-password?token=${resetToken}`;

        res.status(200).json({
            message: "Password reset link generated successfully",
            resetLink
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// Reset Password API
router.post("/reset-password", async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({
                message: "Token and new password are required"
            });
        }

        // Enforce all five password requirements
        if (!isStrongPassword(newPassword)) {
            return res.status(400).json({
                message: "Password must contain at least 10 characters, one uppercase letter, one lowercase letter, one number and one special character."
            });
        }

        // Hash the received token
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find valid and unexpired token
        const result = await pool.query(
            `SELECT id FROM users
             WHERE reset_token = $1
             AND reset_token_expiry > NOW()`,
            [hashedToken]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                message: "Invalid or expired reset link."
            });
        }

        const userId = result.rows[0].id;

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password and invalidate reset token
        const updateResult = await pool.query(
            `UPDATE users
             SET password_hash = $1,
                 reset_token = NULL,
                 reset_token_expiry = NULL
             WHERE id = $2
             AND reset_token = $3
             AND reset_token_expiry > NOW()
             RETURNING id`,
            [hashedPassword, userId, hashedToken]
        );

        if (updateResult.rows.length === 0) {
            return res.status(400).json({
                message: "Invalid or expired reset link."
            });
        }

        res.status(200).json({
            message: "Password reset successful."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// Doctor-only test route
router.get(
    "/doctor-access",
    verifyToken,
    authorizeRole("doctor"),
    (req, res) => {
        res.json({
            message: "Doctor access granted!",
            doctor: req.user
        });
    }
);


// Admin-only test route
router.get(
    "/admin-access",
    verifyToken,
    authorizeRole("admin"),
    (req, res) => {
        res.json({
            message: "Admin access granted!",
            admin: req.user
        });
    }
);


// Admin dashboard statistics
router.get(
    "/admin-stats",
    verifyToken,
    authorizeRole("admin"),
    async (req, res) => {
        try {
            const patientResult = await pool.query(
                "SELECT COUNT(*) FROM users WHERE role = 'patient'"
            );

            const doctorResult = await pool.query(
                "SELECT COUNT(*) FROM users WHERE role = 'doctor'"
            );

            res.json({
                totalPatients: Number(patientResult.rows[0].count),
                totalDoctors: Number(doctorResult.rows[0].count)
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Unable to fetch admin statistics"
            });
        }
    }
);

module.exports = router;
