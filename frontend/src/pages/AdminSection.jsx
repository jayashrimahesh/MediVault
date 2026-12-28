
import { useLocation } from "react-router-dom";

function AdminSection() {
    const location = useLocation();

    const pages = {
        "/admin-users": {
            title: "User Management",
            description: "View and manage registered patients and doctors."
        },
        "/admin-appointments": {
            title: "Appointment Management",
            description: "Monitor and manage appointments across MediVault."
        },
        "/admin-records": {
            title: "Health Records",
            description: "Oversee the platform's health record management."
        },
        "/admin-settings": {
            title: "System Settings",
            description: "Manage platform configuration and access."
        }
    };

    const page = pages[location.pathname];

    return (
        <section className="admin-welcome">
            <p>MEDIVAULT ADMINISTRATION</p>
            <h2>{page?.title || "Admin Workspace"}</h2>
            <span>{page?.description}</span>
        </section>
    );
}

export default AdminSection;
