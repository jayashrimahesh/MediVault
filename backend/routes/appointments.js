const express = require("express");
const router = express.Router();
const pool = require("../db");

const crypto = require("crypto");
const {
    verifyToken,
    authorizeRole
} = require("../middleware/authMiddleware");

// Convert HH:mm into minutes after midnight.
function timeToMinutes(time) {
    const parts = String(time).split(":");
    return Number(parts[0]) * 60 + Number(parts[1]);
}

// Get today's date in local server time.
function getTodayString() {
    const today = new Date();

    return (
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0")
    );
}

// Validate YYYY-MM-DD and return its weekday.
function getDateDetails(dateString) {
    if (
        typeof dateString !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
    ) {
        return null;
    }

    const date = new Date(`${dateString}T00:00:00`);

    if (
        Number.isNaN(date.getTime()) ||
        date.getFullYear() !== Number(dateString.slice(0, 4)) ||
        date.getMonth() + 1 !== Number(dateString.slice(5, 7)) ||
        date.getDate() !== Number(dateString.slice(8, 10))
    ) {
        return null;
    }

    return {
        date,
        dayOfWeek: date.getDay()
    };
}

// Check whether an appointment fits a schedule.
function appointmentFitsSchedule(appointment, schedule) {
    if (!schedule || schedule.is_available !== true) {
        return false;
    }

    const appointmentMinutes = timeToMinutes(
        appointment.appointment_time
    );

    const startMinutes = timeToMinutes(schedule.start_time);
    const endMinutes = timeToMinutes(schedule.end_time);
    const duration = Number(schedule.slot_duration);

    return (
        appointmentMinutes >= startMinutes &&
        appointmentMinutes + duration <= endMinutes &&
        (appointmentMinutes - startMinutes) % duration === 0
    );
}


// ==========================================
// DOCTOR: GET OWN AVAILABILITY
// ==========================================
router.get(
    "/my-availability",
    verifyToken,
    authorizeRole("doctor"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT id, day_of_week, start_time, end_time,
                        slot_duration, is_available
                 FROM doctor_availability
                 WHERE doctor_id = $1
                 ORDER BY day_of_week`,
                [req.user.id]
            );

            res.json(result.rows);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to fetch doctor availability."
            });
        }
    }
);


// ==========================================
// DOCTOR: SAVE OR UPDATE WEEKLY AVAILABILITY
// ==========================================
router.put(
    "/my-availability",
    verifyToken,
    authorizeRole("doctor"),
    async (req, res) => {
        const { availability } = req.body;

        if (!Array.isArray(availability)) {
            return res.status(400).json({
                message: "Availability must be provided as an array."
            });
        }

        const days = new Set();

        for (const item of availability) {
            if (!item || typeof item !== "object") {
                return res.status(400).json({
                    message: "Invalid availability entry."
                });
            }

            const {
                day_of_week,
                start_time,
                end_time,
                slot_duration,
                is_available
            } = item;

            if (
                !Number.isInteger(day_of_week) ||
                day_of_week < 0 ||
                day_of_week > 6
            ) {
                return res.status(400).json({
                    message: "Invalid day of the week."
                });
            }

            if (days.has(day_of_week)) {
                return res.status(400).json({
                    message: "Each day can only be added once."
                });
            }

            days.add(day_of_week);

            if (
                typeof start_time !== "string" ||
                !/^([01]\d|2[0-3]):[0-5]\d$/.test(start_time) ||
                typeof end_time !== "string" ||
                !/^([01]\d|2[0-3]):[0-5]\d$/.test(end_time)
            ) {
                return res.status(400).json({
                    message: "Please provide valid start and end times."
                });
            }

            if (start_time >= end_time) {
                return res.status(400).json({
                    message: "End time must be later than start time."
                });
            }

            if (
                !Number.isInteger(slot_duration) ||
                slot_duration < 5 ||
                slot_duration > 240
            ) {
                return res.status(400).json({
                    message: "Slot duration must be between 5 and 240 minutes."
                });
            }

            if (
                is_available !== undefined &&
                typeof is_available !== "boolean"
            ) {
                return res.status(400).json({
                    message: "is_available must be true or false."
                });
            }
        }

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            const newSchedule = new Map();

            for (const item of availability) {
                newSchedule.set(item.day_of_week, {
                    start_time: item.start_time,
                    end_time: item.end_time,
                    slot_duration: item.slot_duration,
                    is_available: item.is_available !== undefined
                        ? item.is_available
                        : true
                });
            }

            const appointmentsResult = await client.query(
                `SELECT id,
                        appointment_date::text AS appointment_date,
                        appointment_time::text AS appointment_time
                 FROM appointments
                 WHERE doctor_id = $1
                 AND appointment_date >= CURRENT_DATE
                 AND status IN ('pending', 'approved')
                 ORDER BY appointment_date, appointment_time`,
                [req.user.id]
            );

            const conflicts = [];

            for (const appointment of appointmentsResult.rows) {
                const dateDetails = getDateDetails(
                    appointment.appointment_date
                );

                if (!dateDetails) {
                    continue;
                }

                const schedule = newSchedule.get(
                    dateDetails.dayOfWeek
                );

                if (!appointmentFitsSchedule(appointment, schedule)) {
                    conflicts.push({
                        appointment_id: appointment.id,
                        date: appointment.appointment_date,
                        time: String(
                            appointment.appointment_time
                        ).slice(0, 5)
                    });
                }
            }

            if (conflicts.length > 0) {
                await client.query("ROLLBACK");

                return res.status(409).json({
                    message:
                        "Your new availability conflicts with existing pending or approved appointments. Please handle these appointments before changing your schedule.",
                    conflicts
                });
            }

            await client.query(
                `DELETE FROM doctor_availability
                 WHERE doctor_id = $1`,
                [req.user.id]
            );

            for (const item of availability) {
                await client.query(
                    `INSERT INTO doctor_availability
                    (
                        doctor_id,
                        day_of_week,
                        start_time,
                        end_time,
                        slot_duration,
                        is_available
                    )
                    VALUES ($1, $2, $3, $4, $5, $6)`,
                    [
                        req.user.id,
                        item.day_of_week,
                        item.start_time,
                        item.end_time,
                        item.slot_duration,
                        item.is_available !== undefined
                            ? item.is_available
                            : true
                    ]
                );
            }

            await client.query("COMMIT");

            const result = await client.query(
                `SELECT id, day_of_week, start_time, end_time,
                        slot_duration, is_available
                 FROM doctor_availability
                 WHERE doctor_id = $1
                 ORDER BY day_of_week`,
                [req.user.id]
            );

            res.json({
                message: "Availability saved successfully.",
                availability: result.rows
            });

        } catch (error) {
            await client.query("ROLLBACK");

            console.error(error);

            res.status(500).json({
                message: "Unable to save doctor availability."
            });

        } finally {
            client.release();
        }
    }
);


// ==========================================
// PATIENT: GET AVAILABLE TIME SLOTS
// ==========================================
router.get(
    "/available-slots",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        try {
            const { doctor_id, date } = req.query;

            if (!doctor_id || !date) {
                return res.status(400).json({
                    message: "Doctor and appointment date are required."
                });
            }

            if (!/^\d{1,10}$/.test(String(doctor_id))) {
                return res.status(400).json({
                    message: "Invalid doctor."
                });
            }

            const dateDetails = getDateDetails(date);

            if (!dateDetails) {
                return res.status(400).json({
                    message: "Please provide a valid appointment date."
                });
            }

            if (date < getTodayString()) {
                return res.status(400).json({
                    message: "You cannot check availability for a past date."
                });
            }

            const doctor = await pool.query(
                `SELECT id
                 FROM users
                 WHERE id = $1 AND role = 'doctor'`,
                [doctor_id]
            );

            if (doctor.rows.length === 0) {
                return res.status(404).json({
                    message: "Doctor not found."
                });
            }

            const availabilityResult = await pool.query(
                `SELECT start_time, end_time, slot_duration
                 FROM doctor_availability
                 WHERE doctor_id = $1
                 AND day_of_week = $2
                 AND is_available = TRUE`,
                [doctor_id, dateDetails.dayOfWeek]
            );

            if (availabilityResult.rows.length === 0) {
                return res.json({
                    date,
                    doctor_id,
                    slots: []
                });
            }

            const schedule = availabilityResult.rows[0];

            const startMinutes = timeToMinutes(schedule.start_time);
            const endMinutes = timeToMinutes(schedule.end_time);
            const duration = Number(schedule.slot_duration);

            const bookedResult = await pool.query(
                `SELECT appointment_time
                 FROM appointments
                 WHERE doctor_id = $1
                 AND appointment_date = $2
                 AND status IN ('pending', 'approved')`,
                [doctor_id, date]
            );

            const bookedTimes = new Set(
                bookedResult.rows.map(appointment =>
                    String(appointment.appointment_time).slice(0, 5)
                )
            );

            const slots = [];

            const today = getTodayString();
            const currentMinutes =
                new Date().getHours() * 60 +
                new Date().getMinutes();

            for (
                let minutes = startMinutes;
                minutes + duration <= endMinutes;
                minutes += duration
            ) {
                const hours = Math.floor(minutes / 60);
                const mins = minutes % 60;

                const time =
                    String(hours).padStart(2, "0") +
                    ":" +
                    String(mins).padStart(2, "0");

                if (bookedTimes.has(time)) {
                    continue;
                }

                if (date === today && minutes <= currentMinutes) {
                    continue;
                }

                slots.push(time);
            }

            res.json({
                date,
                doctor_id,
                slots
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to fetch available time slots."
            });
        }
    }
);


// ==========================================
// PATIENT: BOOK AN APPOINTMENT
// ==========================================
router.post(
    "/",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        let client;
        let transactionStarted = false;

        try {
            const {
                doctor_id,
                appointment_date,
                appointment_time,
                reason
            } = req.body;

            if (!doctor_id || !appointment_date || !appointment_time) {
                return res.status(400).json({
                    message: "Doctor, date and time are required."
                });
            }

            if (!/^\d{1,10}$/.test(String(doctor_id))) {
                return res.status(400).json({
                    message: "Invalid doctor."
                });
            }

            if (
                typeof appointment_time !== "string" ||
                !/^([01]\d|2[0-3]):[0-5]\d$/.test(appointment_time)
            ) {
                return res.status(400).json({
                    message: "Please provide a valid appointment time."
                });
            }

            const dateDetails = getDateDetails(appointment_date);

            if (!dateDetails) {
                return res.status(400).json({
                    message: "Please provide a valid appointment date."
                });
            }

            if (appointment_date < getTodayString()) {
                return res.status(400).json({
                    message: "You cannot book an appointment for a past date."
                });
            }

            const doctor = await pool.query(
                `SELECT id
                 FROM users
                 WHERE id = $1 AND role = 'doctor'`,
                [doctor_id]
            );

            if (doctor.rows.length === 0) {
                return res.status(404).json({
                    message: "Doctor not found."
                });
            }

            const availabilityResult = await pool.query(
                `SELECT start_time, end_time, slot_duration
                 FROM doctor_availability
                 WHERE doctor_id = $1
                 AND day_of_week = $2
                 AND is_available = TRUE`,
                [doctor_id, dateDetails.dayOfWeek]
            );

            if (availabilityResult.rows.length === 0) {
                return res.status(400).json({
                    message: "This doctor is not available on the selected day."
                });
            }

            const schedule = availabilityResult.rows[0];

            const startMinutes = timeToMinutes(schedule.start_time);
            const endMinutes = timeToMinutes(schedule.end_time);
            const requestedMinutes = timeToMinutes(appointment_time);
            const duration = Number(schedule.slot_duration);

            if (
                requestedMinutes < startMinutes ||
                requestedMinutes + duration > endMinutes ||
                (requestedMinutes - startMinutes) % duration !== 0
            ) {
                return res.status(400).json({
                    message: "The selected time is not a valid appointment slot."
                });
            }

            if (appointment_date === getTodayString()) {
                const currentMinutes =
                    new Date().getHours() * 60 +
                    new Date().getMinutes();

                if (requestedMinutes <= currentMinutes) {
                    return res.status(400).json({
                        message: "You cannot book a time that has already passed."
                    });
                }
            }

            client = await pool.connect();

            await client.query("BEGIN");
            transactionStarted = true;

            await client.query(
                `SELECT pg_advisory_xact_lock($1::integer, hashtext($2))`,
                [Number(doctor_id), appointment_date]
            );

            const existingAppointment = await client.query(
                `SELECT id
                 FROM appointments
                 WHERE doctor_id = $1
                 AND appointment_date = $2
                 AND appointment_time = $3
                 AND status IN ('pending', 'approved')
                 LIMIT 1`,
                [doctor_id, appointment_date, appointment_time]
            );

            if (existingAppointment.rows.length > 0) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(409).json({
                    message: "This time slot is already booked. Please choose another slot."
                });
            }

            const result = await client.query(
                `INSERT INTO appointments
                (
                    patient_id,
                    doctor_id,
                    appointment_date,
                    appointment_time,
                    reason
                )
                VALUES ($1, $2, $3, $4, $5)
                RETURNING *`,
                [
                    req.user.id,
                    doctor_id,
                    appointment_date,
                    appointment_time,
                    reason || null
                ]
            );

            // Notify the doctor about the booking.
            const bookedAppointment = result.rows[0];

            await client.query(
                `INSERT INTO notifications
                    (user_id, message, type, appointment_id)
                 VALUES ($1, $2, $3, $4)`,
                [
                    Number(doctor_id),
                    `A new appointment request has been booked for ${appointment_date} at ${appointment_time}.`,
                    "appointment_booked",
                    bookedAppointment.id
                ]
            );

            await client.query("COMMIT");
            transactionStarted = false;

            res.status(201).json({
                message: "Appointment booked successfully.",
                appointment: bookedAppointment
            });

        } catch (error) {
            if (client && transactionStarted) {
                await client.query("ROLLBACK");
            }

            console.error(error);

            if (error.code === "23505") {
                return res.status(409).json({
                    message: "This appointment slot is already booked. Please choose another slot."
                });
            }

            res.status(500).json({
                message: "Unable to book appointment."
            });

        } finally {
            if (client) {
                client.release();
            }
        }
    }
);
// ==========================================
// PATIENT: VIEW OWN APPOINTMENTS
// ==========================================
router.get(
    "/my-appointments",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT a.*, u.full_name AS doctor_name, u.specialty
                 FROM appointments a
                 JOIN users u ON a.doctor_id = u.id
                 WHERE a.patient_id = $1
                 ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
                [req.user.id]
            );

            res.json(result.rows);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to fetch appointments."
            });
        }
    }
);


// ==========================================
// PATIENT: CANCEL OWN APPOINTMENT
// ==========================================
router.put(
    "/:id/cancel",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `UPDATE appointments
                 SET status = 'cancelled'
                 WHERE id = $1
                 AND patient_id = $2
                 AND status IN ('pending', 'approved')
                 RETURNING *`,
                [req.params.id, req.user.id]
            );

            if (result.rows.length === 0) {
                return res.status(400).json({
                    message: "Appointment cannot be cancelled. It may not exist or may already be completed, rejected or cancelled."
                });
            }

            res.json({
                message: "Appointment cancelled successfully.",
                appointment: result.rows[0]
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to cancel appointment."
            });
        }
    }
);


// ==========================================
// DOCTOR: VIEW APPOINTMENTS
// ==========================================
router.get(
    "/doctor-appointments",
    verifyToken,
    authorizeRole("doctor"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT a.*, u.full_name AS patient_name,
                        u.email AS patient_email
                 FROM appointments a
                 JOIN users u ON a.patient_id = u.id
                 WHERE a.doctor_id = $1
                 ORDER BY a.appointment_date ASC, a.appointment_time ASC`,
                [req.user.id]
            );

            res.json(result.rows);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to fetch appointments."
            });
        }
    }
);


// ==========================================
// DOCTOR: UPDATE APPOINTMENT STATUS
// ==========================================
router.put(
    "/:id/status",
    verifyToken,
    authorizeRole("doctor"),
    async (req, res) => {
        let client;
        let transactionStarted = false;

        try {
            const { status } = req.body;

            if (!["approved", "rejected", "cancelled", "completed"].includes(status)) {
                return res.status(400).json({
                    message: "Invalid appointment status."
                });
            }

            client = await pool.connect();
            await client.query("BEGIN");
            transactionStarted = true;

            // A pending appointment can be approved, rejected or cancelled.
            // An approved appointment can be marked as completed.
            const result = await client.query(
                `UPDATE appointments
                 SET status = $1
                 WHERE id = $2
                 AND doctor_id = $3
                 AND (
                    (status = 'pending' AND $1 IN ('approved', 'rejected', 'cancelled'))
                    OR
                    (status = 'approved' AND $1 = 'completed')
                 )
                 RETURNING *`,
                [status, req.params.id, req.user.id]
            );

            if (result.rows.length === 0) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(404).json({
                    message: "Appointment not found or cannot be changed to this status."
                });
            }

            const appointment = result.rows[0];

            // Notify the patient about approval, rejection or completion.
            if (["approved", "rejected", "completed"].includes(status)) {
                let message;

                if (status === "completed") {
                    message = `Your appointment on ${appointment.appointment_date} at ${appointment.appointment_time} has been marked as completed. You can now submit a review.`;
                } else {
                    message = `Your appointment on ${appointment.appointment_date} at ${appointment.appointment_time} has been ${status}.`;
                }

                await client.query(
                    `INSERT INTO notifications
                        (user_id, message, type, appointment_id)
                     VALUES ($1, $2, $3, $4)`,
                    [
                        appointment.patient_id,
                        message,
                        `appointment_${status}`,
                        appointment.id
                    ]
                );
            }

            await client.query("COMMIT");
            transactionStarted = false;

            res.json({
                message: "Appointment status updated.",
                appointment
            });

        } catch (error) {
            if (client && transactionStarted) {
                await client.query("ROLLBACK");
            }

            console.error("Update appointment status error:", error);

            res.status(500).json({
                message: "Unable to update appointment."
            });

        } finally {
            if (client) {
                client.release();
            }
        }
    }
);


// ==========================================
// PATIENT: GET REGISTERED DOCTORS
// ==========================================
router.get(
    "/doctors",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT id, full_name, email, specialty
                 FROM users
                 WHERE role = 'doctor'
                 ORDER BY full_name ASC`
            );

            res.json(result.rows);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to fetch doctors."
            });
        }
    }
);

// ==========================================
// PATIENT / DOCTOR: GET OWN NOTIFICATIONS
// ==========================================
router.get(
    "/notifications",
    verifyToken,
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT id, message, type, is_read,
                        appointment_id, created_at
                 FROM notifications
                 WHERE user_id = $1
                 ORDER BY created_at DESC`,
                [req.user.id]
            );

            res.json(result.rows);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to fetch notifications."
            });
        }
    }
);


// ==========================================
// PATIENT / DOCTOR: MARK NOTIFICATION AS READ
// ==========================================
router.put(
    "/notifications/:id/read",
    verifyToken,
    async (req, res) => {
        try {
            const result = await pool.query(
                `UPDATE notifications
                 SET is_read = TRUE
                 WHERE id = $1
                 AND user_id = $2
                 RETURNING *`,
                [req.params.id, req.user.id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Notification not found."
                });
            }

            res.json({
                message: "Notification marked as read.",
                notification: result.rows[0]
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to update notification."
            });
        }
    }
);


// ==========================================
// PATIENT / DOCTOR: MARK ALL NOTIFICATIONS AS READ
// ==========================================
router.put(
    "/notifications/read-all",
    verifyToken,
    async (req, res) => {
        try {
            await pool.query(
                `UPDATE notifications
                 SET is_read = TRUE
                 WHERE user_id = $1
                 AND is_read = FALSE`,
                [req.user.id]
            );

            res.json({
                message: "All notifications marked as read."
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to update notifications."
            });
        }
    }
);


// ==========================================
// PATIENT: MAKE A DEMO PAYMENT
// ==========================================
router.post(
    "/payments/demo",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        const { appointment_id, outcome } = req.body;

        if (
            !Number.isInteger(Number(appointment_id)) ||
            Number(appointment_id) <= 0
        ) {
            return res.status(400).json({
                message: "Valid appointment ID is required."
            });
        }

        if (!["success", "failed"].includes(outcome)) {
            return res.status(400).json({
                message: "Invalid demo payment outcome."
            });
        }

        let client;
        let transactionStarted = false;

        try {
            client = await pool.connect();

            await client.query("BEGIN");
            transactionStarted = true;

            const appointmentResult = await client.query(
                `SELECT id, patient_id, status
                 FROM appointments
                 WHERE id = $1
                 AND patient_id = $2
                 FOR UPDATE`,
                [appointment_id, req.user.id]
            );

            if (appointmentResult.rows.length === 0) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(404).json({
                    message: "Appointment not found."
                });
            }

            const appointment = appointmentResult.rows[0];

            if (!["pending", "approved"].includes(appointment.status)) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(400).json({
                    message: "Payment is not available for this appointment."
                });
            }

            const existingPayment = await client.query(
                `SELECT id
                 FROM payments
                 WHERE appointment_id = $1
                 AND patient_id = $2
                 AND payment_status = 'SUCCESS'
                 LIMIT 1`,
                [appointment_id, req.user.id]
            );

            if (existingPayment.rows.length > 0) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(409).json({
                    message: "This appointment has already been paid."
                });
            }

            const paymentStatus =
                outcome === "success" ? "SUCCESS" : "FAILED";

            const transactionId =
                "DEMO-" + crypto.randomUUID();

            const paymentResult = await client.query(
                `INSERT INTO payments
                (
                    appointment_id,
                    patient_id,
                    amount,
                    payment_method,
                    payment_status,
                    transaction_id
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING *`,
                [
                    appointment_id,
                    req.user.id,
                    400,
                    "DEMO",
                    paymentStatus,
                    transactionId
                ]
            );

            await client.query("COMMIT");
            transactionStarted = false;

            res.status(201).json({
                message: outcome === "success"
                    ? "Demo payment successful."
                    : "Demo payment failed.",
                payment: paymentResult.rows[0]
            });

        } catch (error) {
            if (client && transactionStarted) {
                await client.query("ROLLBACK");
            }

            console.error("Demo payment error:", error);

            res.status(500).json({
                message: "Unable to process demo payment."
            });

        } finally {
            if (client) {
                client.release();
            }
        }
    }
);


// ==========================================
// PATIENT: VIEW PAYMENT FOR AN APPOINTMENT
// ==========================================
router.get(
    "/payments/appointment/:appointmentId",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT p.*
                 FROM payments p
                 JOIN appointments a
                    ON p.appointment_id = a.id
                 WHERE p.appointment_id = $1
                 AND a.patient_id = $2
                 ORDER BY p.created_at DESC
                 LIMIT 1`,
                [req.params.appointmentId, req.user.id]
                            );

            res.json(result.rows[0] || null);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to fetch payment details."
            });
        }
    }
);


// ==========================================
// PATIENT: VIEW ALL OWN PAYMENTS
// ==========================================
router.get(
    "/payments/my",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT p.*, a.appointment_date,
                        a.appointment_time,
                        u.full_name AS doctor_name
                 FROM payments p
                 JOIN appointments a
                    ON p.appointment_id = a.id
                 JOIN users u
                    ON a.doctor_id = u.id
                 WHERE p.patient_id = $1
                 ORDER BY p.created_at DESC`,
                [req.user.id]
            );

            res.json(result.rows);

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: "Unable to fetch payment history."
            });
        }
    }
);


// ==========================================
// PATIENT: RESCHEDULE OWN APPOINTMENT
// ==========================================
router.put(
    "/:id/reschedule",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        let client;
        let transactionStarted = false;

        try {
            const { appointment_date, appointment_time } = req.body;
            const appointmentId = req.params.id;

            if (!/^\d{1,10}$/.test(appointmentId)) {
                return res.status(400).json({
                    message: "Invalid appointment ID."
                });
            }

            if (!appointment_date || !appointment_time) {
                return res.status(400).json({
                    message: "New appointment date and time are required."
                });
            }

            if (
                typeof appointment_time !== "string" ||
                !/^([01]\d|2[0-3]):[0-5]\d$/.test(appointment_time)
            ) {
                return res.status(400).json({
                    message: "Please provide a valid appointment time."
                });
            }

            const dateDetails = getDateDetails(appointment_date);

            if (!dateDetails) {
                return res.status(400).json({
                    message: "Please provide a valid appointment date."
                });
            }

            if (appointment_date < getTodayString()) {
                return res.status(400).json({
                    message: "You cannot reschedule to a past date."
                });
            }

            client = await pool.connect();

            await client.query("BEGIN");
            transactionStarted = true;

            // Confirm that this appointment belongs to the patient.
            const appointmentResult = await client.query(
                `SELECT id, patient_id, doctor_id, status
                 FROM appointments
                 WHERE id = $1 AND patient_id = $2
                 FOR UPDATE`,
                [appointmentId, req.user.id]
            );

            if (appointmentResult.rows.length === 0) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(404).json({
                    message: "Appointment not found."
                });
            }

            const appointment = appointmentResult.rows[0];

            if (!["pending", "approved"].includes(appointment.status)) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(400).json({
                    message: "Only pending or approved appointments can be rescheduled."
                });
            }

            // Prevent booking and rescheduling conflicts for this doctor and date.
            await client.query(
                `SELECT pg_advisory_xact_lock($1::integer, hashtext($2))`,
                [Number(appointment.doctor_id), appointment_date]
            );

            // Check the doctor's availability on the new date.
            const availabilityResult = await client.query(
                `SELECT start_time, end_time, slot_duration
                 FROM doctor_availability
                 WHERE doctor_id = $1
                 AND day_of_week = $2
                 AND is_available = TRUE`,
                [appointment.doctor_id, dateDetails.dayOfWeek]
            );

            if (availabilityResult.rows.length === 0) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(400).json({
                    message: "The doctor is not available on the selected day."
                });
            }

            const schedule = availabilityResult.rows[0];

            const startMinutes = timeToMinutes(schedule.start_time);
            const endMinutes = timeToMinutes(schedule.end_time);
            const requestedMinutes = timeToMinutes(appointment_time);
            const duration = Number(schedule.slot_duration);

            if (
                requestedMinutes < startMinutes ||
                requestedMinutes + duration > endMinutes ||
                (requestedMinutes - startMinutes) % duration !== 0
            ) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(400).json({
                    message: "The selected time is not a valid appointment slot."
                });
            }

            if (appointment_date === getTodayString()) {
                const currentMinutes =
                    new Date().getHours() * 60 +
                    new Date().getMinutes();

                if (requestedMinutes <= currentMinutes) {
                    await client.query("ROLLBACK");
                    transactionStarted = false;

                    return res.status(400).json({
                        message: "You cannot reschedule to a time that has already passed."
                    });
                }
            }

            // Check whether another active appointment occupies this slot.
            const existingAppointment = await client.query(
                `SELECT id
                 FROM appointments
                 WHERE doctor_id = $1
                 AND appointment_date = $2
                 AND appointment_time = $3
                 AND status IN ('pending', 'approved')
                 AND id != $4
                 LIMIT 1`,
                [
                    appointment.doctor_id,
                    appointment_date,
                    appointment_time,
                    appointmentId
                ]
            );

            if (existingAppointment.rows.length > 0) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(409).json({
                    message: "This time slot is already booked. Please choose another time."
                });
            }

            // Update the existing appointment.
            const updatedResult = await client.query(
                `UPDATE appointments
                 SET appointment_date = $1,
                     appointment_time = $2
                 WHERE id = $3
                 AND patient_id = $4
                 RETURNING *`,
                [
                    appointment_date,
                    appointment_time,
                    appointmentId,
                    req.user.id
                ]
            );

            const updatedAppointment = updatedResult.rows[0];

            // Notify the doctor about the rescheduled appointment.
            await client.query(
                `INSERT INTO notifications
                    (user_id, message, type, appointment_id)
                 VALUES ($1, $2, $3, $4)`,
                [
                    appointment.doctor_id,
                    `An appointment has been rescheduled to ${appointment_date} at ${appointment_time}.`,
                    "appointment_rescheduled",
                    appointmentId
                ]
            );

            await client.query("COMMIT");
            transactionStarted = false;

            res.json({
                message: "Appointment rescheduled successfully.",
                appointment: updatedAppointment
            });

        } catch (error) {
            if (client && transactionStarted) {
                await client.query("ROLLBACK");
            }

            console.error("Reschedule appointment error:", error);

            res.status(500).json({
                message: "Unable to reschedule appointment."
            });

        } finally {
            if (client) {
                client.release();
            }
        }
    }
);
// ==========================================
// PATIENT: SUBMIT A REVIEW FOR A COMPLETED APPOINTMENT
// ==========================================
router.post(
    "/:id/review",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        try {
            const appointmentId = req.params.id;
            const { rating, review } = req.body;

            if (!/^\d{1,10}$/.test(appointmentId)) {
                return res.status(400).json({
                    message: "Invalid appointment ID."
                });
            }

            if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
                return res.status(400).json({
                    message: "Rating must be between 1 and 5."
                });
            }

            if (
                review !== undefined &&
                review !== null &&
                typeof review !== "string"
            ) {
                return res.status(400).json({
                    message: "Review must be text."
                });
            }

            if (typeof review === "string" && review.length > 1000) {
                return res.status(400).json({
                    message: "Review cannot exceed 1000 characters."
                });
            }

            const appointmentResult = await pool.query(
                `SELECT id, patient_id, doctor_id, status
                 FROM appointments
                 WHERE id = $1 AND patient_id = $2`,
                [appointmentId, req.user.id]
            );

            if (appointmentResult.rows.length === 0) {
                return res.status(404).json({
                    message: "Appointment not found."
                });
            }

            const appointment = appointmentResult.rows[0];

            if (appointment.status !== "completed") {
                return res.status(400).json({
                    message: "You can review only completed appointments."
                });
            }

            const result = await pool.query(
                `INSERT INTO doctor_reviews
                    (appointment_id, patient_id, doctor_id, rating, review)
                 VALUES ($1, $2, $3, $4, $5)
                 RETURNING *`,
                [
                    appointment.id,
                    req.user.id,
                    appointment.doctor_id,
                    rating,
                    typeof review === "string" ? review.trim() || null : null
                ]
            );

            res.status(201).json({
                message: "Thank you. Your review has been submitted.",
                review: result.rows[0]
            });

        } catch (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    message: "You have already reviewed this appointment."
                });
            }

            console.error("Submit review error:", error);

            res.status(500).json({
                message: "Unable to submit your review."
            });
        }
    }
);


// ==========================================
// PATIENT: VIEW OWN REVIEWS
// ==========================================
router.get(
    "/my-reviews",
    verifyToken,
    authorizeRole("patient"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT r.id, r.appointment_id, r.doctor_id,
                        r.rating, r.review, r.created_at,
                        a.appointment_date, a.appointment_time,
                        u.full_name AS doctor_name, u.specialty
                 FROM doctor_reviews r
                 JOIN appointments a ON r.appointment_id = a.id
                 JOIN users u ON r.doctor_id = u.id
                 WHERE r.patient_id = $1
                 ORDER BY r.created_at DESC`,
                [req.user.id]
            );

            res.json(result.rows);

        } catch (error) {
            console.error("Fetch patient reviews error:", error);

            res.status(500).json({
                message: "Unable to fetch your reviews."
            });
        }
    }
);


// ==========================================
// DOCTOR: VIEW OWN RATINGS AND REVIEWS
// ==========================================
router.get(
    "/doctor-reviews",
    verifyToken,
    authorizeRole("doctor"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT r.id, r.appointment_id, r.rating, r.review,
                        r.created_at, a.appointment_date,
                        a.appointment_time,
                        u.full_name AS patient_name
                 FROM doctor_reviews r
                 JOIN appointments a ON r.appointment_id = a.id
                 JOIN users u ON r.patient_id = u.id
                 WHERE r.doctor_id = $1
                 ORDER BY r.created_at DESC`,
                [req.user.id]
            );

            const summaryResult = await pool.query(
                `SELECT COUNT(*)::integer AS total_reviews,
                        COALESCE(ROUND(AVG(rating)::numeric, 1), 0) AS average_rating
                 FROM doctor_reviews
                 WHERE doctor_id = $1`,
                [req.user.id]
            );

            res.json({
                summary: summaryResult.rows[0],
                reviews: result.rows
            });

        } catch (error) {
            console.error("Fetch doctor reviews error:", error);

            res.status(500).json({
                message: "Unable to fetch doctor reviews."
            });
        }
    }
);


module.exports = router;