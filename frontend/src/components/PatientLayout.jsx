
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

function PatientLayout() {
    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    const unreadCount = notifications.filter(
        notification => !notification.is_read
    ).length;

    const fetchNotifications = async () => {
        try {
            const response = await axios.get(
                "http://localhost:5000/api/appointments/notifications",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setNotifications(response.data);
        } catch (error) {
            console.error("Error fetching notifications:", error);
        }
    };

    useEffect(() => {
        if (token) {
            fetchNotifications();

            const interval = setInterval(fetchNotifications, 15000);

            return () => clearInterval(interval);
        }
    }, [token]);

    const markAsRead = async (id) => {
        try {
            await axios.put(
                `http://localhost:5000/api/appointments/notifications/${id}/read`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            fetchNotifications();
        } catch (error) {
            console.error("Error marking notification as read:", error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await axios.put(
                "http://localhost:5000/api/appointments/notifications/read-all",
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            fetchNotifications();
        } catch (error) {
            console.error("Error marking notifications as read:", error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <div className="dashboard-layout dark-dashboard">

            <aside className="dashboard-sidebar">

                <div className="dashboard-brand">
                    <h2>MediVault</h2>
                </div>

                <div className="dashboard-nav">
                    <p className="nav-heading">WORKSPACE</p>

                    <NavLink to="/dashboard" end className={({ isActive }) =>
                        `nav-item ${isActive ? "active" : ""}`
                    }>
                        Overview
                    </NavLink>

                    <NavLink to="/my-appointments" className={({ isActive }) =>
                        `nav-item ${isActive ? "active" : ""}`
                    }>
                        My Appointments
                    </NavLink>

                    <NavLink to="/book-appointment" className={({ isActive }) =>
                        `nav-item ${isActive ? "active" : ""}`
                    }>
                        Book Appointment
                    </NavLink>

                    <NavLink to="/health-records" className={({ isActive }) =>
                        `nav-item ${isActive ? "active" : ""}`
                    }>
                        Medical Records
                    </NavLink>

                    <NavLink to="/payment-history" className={({ isActive }) =>
                        `nav-item ${isActive ? "active" : ""}`
                    }>
                        Payment History
                    </NavLink>

                    <NavLink to="/profile" className={({ isActive }) =>
                        `nav-item ${isActive ? "active" : ""}`
                    }>
                        My Profile
                    </NavLink>
                </div>

                <div className="sidebar-bottom">

                    <div className="sidebar-help">
                        <p>Need help?</p>
                        <span>Contact support</span>
                    </div>

                    <button
                        className="sidebar-logout"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>

                </div>

            </aside>

            <main className="dashboard-main">

                <div style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    position: "relative",
                    marginBottom: "20px"
                }}>
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        style={{
                            position: "relative",
                            background: "#151c2c",
                            color: "#ffffff",
                            border: "1px solid #29364d",
                            borderRadius: "10px",
                            padding: "10px 16px",
                            cursor: "pointer",
                            fontSize: "16px"
                        }}
                    >
                        🔔 Notifications

                        {unreadCount > 0 && (
                            <span style={{
                                background: "#ef4444",
                                color: "white",
                                borderRadius: "50%",
                                padding: "2px 7px",
                                marginLeft: "8px",
                                fontSize: "12px"
                            }}>
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {showNotifications && (
                        <div style={{
                            position: "absolute",
                            top: "48px",
                            right: 0,
                            width: "320px",
                            maxHeight: "400px",
                            overflowY: "auto",
                            background: "#151c2c",
                            border: "1px solid #29364d",
                            borderRadius: "12px",
                            padding: "16px",
                            zIndex: 1000,
                            color: "white",
                            boxShadow: "0 8px 25px rgba(0,0,0,0.3)"
                        }}>
                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: "12px"
                            }}>
                                <strong>Notifications</strong>

                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllAsRead}
                                        style={{
                                            background: "transparent",
                                            color: "#60a5fa",
                                            border: "none",
                                            cursor: "pointer"
                                        }}
                                    >
                                        Mark all read
                                    </button>
                                )}
                            </div>

                            {notifications.length === 0 ? (
                                <p style={{ color: "#9ca3af" }}>
                                    No notifications yet.
                                </p>
                            ) : (
                                notifications.map(notification => (
                                    <div
                                        key={notification.id}
                                        onClick={() => {
                                            if (!notification.is_read) {
                                                markAsRead(notification.id);
                                            }
                                        }}
                                        style={{
                                            padding: "12px",
                                            marginBottom: "8px",
                                            borderRadius: "8px",
                                            background: notification.is_read
                                                ? "#1e293b"
                                                : "#263752",
                                            cursor: notification.is_read
                                                ? "default"
                                                : "pointer",
                                            borderLeft: notification.is_read
                                                ? "none"
                                                : "3px solid #60a5fa"
                                        }}
                                    >
                                        <p style={{
                                            margin: 0,
                                            fontSize: "13px",
                                            lineHeight: "1.5"
                                        }}>
                                            {notification.message}
                                        </p>

                                        <small style={{ color: "#9ca3af" }}>
                                            {new Date(
                                                notification.created_at
                                            ).toLocaleString()}
                                        </small>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>

                <Outlet />

            </main>

        </div>
    );
}

export default PatientLayout;
