
import React from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ allowedRoles, children }) {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(role)) {
        switch (role) {
            case "Participant":
                return <Navigate to="/participant/dashboard" replace />;

            case "Organiser":
                return <Navigate to="/organiser/dashboard" replace />;

            case "SuperAdmin":
                return <Navigate to="/admin/dashboard" replace />;

            default:
                return <Navigate to="/login" replace />;
        }
    }

    return children;
}

export default ProtectedRoute;
