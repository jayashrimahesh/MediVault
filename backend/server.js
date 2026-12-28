
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const healthRecordsRoutes = require("./routes/healthRecords");
const assignmentsRoutes = require("./routes/assignments");
const appointmentsRoutes = require("./routes/appointments");

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/health-records", healthRecordsRoutes);
app.use("/api/assignments", assignmentsRoutes);
app.use("/api/appointments", appointmentsRoutes);

app.get("/", (req, res) => {
    res.send("Health Record Manager Backend is running!");
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});
