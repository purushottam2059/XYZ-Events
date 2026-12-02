
import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Navbar.css";

function Navbar() {
    const navigate = useNavigate();

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (!token) {
            setUnreadCount(0);
            return;
        }

        let isMounted = true;

        const fetchUnreadNotifications = async () => {
            try {
                const response = await api.get("/Notifications");
                const data = response.data.data || response.data;

                if (isMounted && Array.isArray(data)) {
                    const unread = data.filter(
                        notification => !notification.isRead
                    );

                    setUnreadCount(unread.length);
                }
            } catch (error) {
                console.error(
                    "Error fetching notification count:",
                    error
                );
            }
        };

        // Fetch count when Navbar loads
        fetchUnreadNotifications();

        // Listen for notification updates from Notifications page
        window.addEventListener(
            "notificationsUpdated",
            fetchUnreadNotifications
        );

        // Periodic refresh as a backup
        const interval = setInterval(
            fetchUnreadNotifications,
            30000
        );

        return () => {
            isMounted = false;

            window.removeEventListener(
                "notificationsUpdated",
                fetchUnreadNotifications
            );

            clearInterval(interval);
        };
    }, [token]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        navigate("/login");
    };

    const getLinkClass = ({ isActive }) =>
        isActive ? "nav-link active" : "nav-link";

    return (
        <nav className="navbar">
            <div
                className="navbar-logo"
                onClick={() => navigate("/")}
            >
                <span className="logo-icon">✦</span>
                <span>XYZ Events</span>
            </div>

            <div className="navbar-links">
                <NavLink to="/" end className={getLinkClass}>
                    Home
                </NavLink>

                <NavLink to="/events" className={getLinkClass}>
                    Events
                </NavLink>

                {!token ? (
                    <NavLink
                        to="/login"
                        className="register-btn"
                    >
                        Get Started <span>→</span>
                    </NavLink>
                ) : (
                    <>
                        {role === "Participant" && (
                            <>
                                <NavLink
                                    to="/participant/dashboard"
                                    className={getLinkClass}
                                >
                                    Dashboard
                                </NavLink>

                                <NavLink
                                    to="/my-bookings"
                                    className={getLinkClass}
                                >
                                    My Bookings
                                </NavLink>

                                <NavLink
                                    to="/notifications"
                                    className={getLinkClass}
                                >
                                    Notifications

                                    {unreadCount > 0 && (
                                        <span className="notification-count">
                                            {unreadCount > 99
                                                ? "99+"
                                                : unreadCount}
                                        </span>
                                    )}
                                </NavLink>
                            </>
                        )}

                        {role === "Organiser" && (
                            <>
                                <NavLink
                                    to="/organiser/dashboard"
                                    className={getLinkClass}
                                >
                                    Dashboard
                                </NavLink>

                                <NavLink
                                    to="/organiser/events"
                                    className={getLinkClass}
                                >
                                    My Events
                                </NavLink>
                            </>
                        )}

                        {role === "SuperAdmin" && (
                            <>
                                <NavLink
                                    to="/admin/dashboard"
                                    className={getLinkClass}
                                >
                                    Dashboard
                                </NavLink>

                                <NavLink
                                    to="/admin/reports"
                                    className={getLinkClass}
                                >
                                    Reports
                                </NavLink>

                                <NavLink
                                    to="/admin/users"
                                    className={getLinkClass}
                                >
                                    User Management
                                </NavLink>
                            </>
                        )}

                        <NavLink
                            to="/profile"
                            className={getLinkClass}
                        >
                            My Profile
                        </NavLink>

                        <button
                            type="button"
                            className="logout-btn"
                            onClick={handleLogout}
                        >
                            <span>↪</span> Logout
                        </button>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
