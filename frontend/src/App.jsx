import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/resetpassword";
import HealthRecords from "./pages/HealthRecords";
import AdminAssignments from "./pages/AdminAssignments";
import BookAppointment from "./pages/BookAppointment";
import PaymentHistory from "./pages/PaymentHistory";

import DoctorPatientRecords from "./pages/DoctorPatientRecords";
import DoctorRegister from "./pages/DoctorRegister";
import DoctorAvailability from "./pages/DoctorAvailability";
import DoctorOverview from "./pages/DoctorOverview";
import DoctorPatients from "./pages/DoctorPatients";
import DoctorAppointments from "./pages/DoctorAppointments";
import DoctorProfile from "./pages/DoctorProfile";
import DoctorReviews from "./pages/DoctorReviews";

import AdminDashboard from "./pages/AdminDashboard";
import AdminSection from "./pages/AdminSection";

import Login from "./pages/login";
import Register from "./pages/register";
import Dashboard from "./pages/dashboard";
import Profile from "./pages/profile";
import MyAppointments from "./pages/MyAppointments";
import LandingPage from "./pages/LandingPage";

import PatientLayout from "./components/PatientLayout";
import DoctorLayout from "./components/DoctorLayout";
import AdminLayout from "./components/AdminLayout";

function ProtectedRoute({ children, allowedRole }) {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!token || !user) return <Navigate to="/login" />;

    if (allowedRole && user.role !== allowedRole) {
        return <Navigate to="/login" />;
    }

    return children;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/register" element={<Register />} />
                <Route path="/doctor-register" element={<DoctorRegister />} />
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Patient Routes */}
                <Route
                    element={
                        <ProtectedRoute allowedRole="patient">
                            <PatientLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/my-appointments" element={<MyAppointments />} />
                    <Route path="/book-appointment" element={<BookAppointment />} />
                    <Route path="/health-records" element={<HealthRecords />} />
                    <Route path="/payment-history" element={<PaymentHistory />} />
                    <Route path="/profile" element={<Profile />} />
                </Route>

                {/* Doctor Routes */}
                <Route
                    element={
                        <ProtectedRoute allowedRole="doctor">
                            <DoctorLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="/doctor-dashboard" element={<DoctorOverview />} />
                    <Route path="/doctor/patients" element={<DoctorPatients />} />
                    <Route path="/doctor/appointments" element={<DoctorAppointments />} />
                    <Route path="/doctor/reviews" element={<DoctorReviews />} />
                    <Route path="/doctor-availability" element={<DoctorAvailability />} />
                    <Route path="/doctor/profile" element={<DoctorProfile />} />
                    <Route
                        path="/doctor/patient/:patientId/records"
                        element={<DoctorPatientRecords />}
                    />
                </Route>

                {/* Admin Routes */}
                <Route
                    element={
                        <ProtectedRoute allowedRole="admin">
                            <AdminLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="/admin-dashboard" element={<AdminDashboard />} />
                    <Route path="/admin-users" element={<AdminSection />} />
                    <Route path="/admin-appointments" element={<AdminSection />} />
                    <Route path="/admin-records" element={<AdminSection />} />
                    <Route path="/admin-assignments" element={<AdminAssignments />} />
                    <Route path="/admin-settings" element={<AdminSection />} />
                </Route>

                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;