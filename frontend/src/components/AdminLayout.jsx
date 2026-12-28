
import { NavLink, Outlet, useNavigate } from "react-router-dom";

function AdminLayout() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    }

    return (
        <div className="admin-dashboard">
            <aside className="admin-sidebar">
                <h2>MediVault<span>.</span></h2>

                <p className="admin-label">ADMIN PORTAL</p>

                <nav>
                    <NavLink to="/admin-dashboard" end>
                        Overview
                    </NavLink>

                    <NavLink to="/admin-users">
                        User Management
                    </NavLink>

                    <NavLink to="/admin-appointments">
                        Appointments
                    </NavLink>

                    <NavLink to="/admin-records">
                        Health Records
                    </NavLink>

                    <NavLink to="/admin-assignments">
                        Doctor Assignments
                    </NavLink>

                    <NavLink to="/admin-settings">
                        Settings
                    </NavLink>
                </nav>

                <button onClick={handleLogout}>
                    Logout
                </button>
            </aside>

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <p>ADMINISTRATION</p>
                        <h1>Admin Workspace</h1>
                    </div>

                    <div className="admin-profile">
                        <div className="admin-avatar">A</div>
                        <span>{user?.full_name || "Administrator"}</span>
                    </div>
                </header>

                <Outlet />
            </main>
        </div>
    );
}

export default AdminLayout;
