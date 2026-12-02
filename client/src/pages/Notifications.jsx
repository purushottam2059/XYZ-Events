
import React, { useEffect, useState } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./Notifications.css";

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

    // Notify Navbar to refresh its unread notification count
    const notifyNavbar = () => {
        window.dispatchEvent(new Event("notificationsUpdated"));
    };

    const fetchNotifications = async () => {
        try {
            const response = await api.get("/Notifications");

            const data = response.data.data || response.data;
            setNotifications(Array.isArray(data) ? data : []);

            setError("");
        } catch (err) {
            console.error(err);
            setError("Unable to load notifications.");
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.put(`/Notifications/${id}/read`);

            setNotifications(previous =>
                previous.map(notification =>
                    notification.id === id
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            // Immediately update Navbar badge
            notifyNavbar();

        } catch (err) {
            console.error(err);
            setError("Unable to mark notification as read.");
        }
    };

    const markAllAsRead = async () => {
        const unreadNotifications = notifications.filter(
            notification => !notification.isRead
        );

        if (unreadNotifications.length === 0) return;

        try {
            setActionLoading(true);
            setError("");

            for (const notification of unreadNotifications) {
                await api.put(`/Notifications/${notification.id}/read`);
            }

            setNotifications(previous =>
                previous.map(notification => ({
                    ...notification,
                    isRead: true
                }))
            );

            // Immediately update Navbar badge
            notifyNavbar();

        } catch (err) {
            console.error(err);
            setError(
                "Unable to mark all notifications as read. Please refresh and try again."
            );

            await fetchNotifications();

        } finally {
            setActionLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const unreadCount = notifications.filter(
        notification => !notification.isRead
    ).length;

    const getNotificationType = (type) => {
        switch (type) {
            case "BookingConfirmed":
                return "Booking Confirmed";
            case "Waitlisted":
                return "Waitlisted";
            case "BookingCancelled":
                return "Booking Cancelled";
            case "WaitlistPromoted":
                return "Waitlist Promoted";
            default:
                return type || "Event Update";
        }
    };

    return (
        <>
            <Navbar />

            <div className="notifications-page">
                <div className="notifications-container">

                    <div className="notifications-header">
                        <div>
                            <h1>My Notifications</h1>
                            <p>
                                Stay updated about your event activities.
                            </p>
                        </div>

                        {unreadCount > 0 && (
                            <button
                                className="mark-all-btn"
                                onClick={markAllAsRead}
                                disabled={actionLoading}
                            >
                                {actionLoading
                                    ? "Updating..."
                                    : "Mark All as Read"}
                            </button>
                        )}
                    </div>

                    <div className="notification-stats">
                        <div className="notification-stat-card">
                            <h3>Total Notifications</h3>
                            <p>{notifications.length}</p>
                        </div>

                        <div className="notification-stat-card">
                            <h3>Unread Notifications</h3>
                            <p>{unreadCount}</p>
                        </div>
                    </div>

                    {loading && (
                        <p>Loading notifications...</p>
                    )}

                    {error && (
                        <p className="notification-error">
                            {error}
                        </p>
                    )}

                    {!loading &&
                        notifications.length === 0 &&
                        !error && (
                            <div className="empty-notifications">
                                <h3>No notifications yet</h3>
                                <p>
                                    Your event updates will appear here.
                                </p>
                            </div>
                        )}

                    {!loading && notifications.length > 0 && (
                        <div className="notifications-list">
                            {notifications.map(notification => (
                                <div
                                    className={`notification-card ${
                                        notification.isRead
                                            ? "read"
                                            : "unread"
                                    }`}
                                    key={notification.id}
                                >
                                    <div className="notification-content">

                                        <div className="notification-title-row">
                                            <h3>{notification.title}</h3>

                                            <span
                                                className={`notification-type ${
                                                    notification.type?.toLowerCase()
                                                }`}
                                            >
                                                {getNotificationType(
                                                    notification.type
                                                )}
                                            </span>
                                        </div>

                                        <p>{notification.message}</p>

                                        <small>
                                            {notification.createdAtUtc
                                                ? new Date(
                                                    notification.createdAtUtc
                                                ).toLocaleString()
                                                : ""}
                                        </small>
                                    </div>

                                    <div className="notification-actions">
                                        {notification.isRead ? (
                                            <span className="read-label">
                                                Read
                                            </span>
                                        ) : (
                                            <>
                                                <span className="unread-label">
                                                    Unread
                                                </span>

                                                <button
                                                    onClick={() =>
                                                        markAsRead(
                                                            notification.id
                                                        )
                                                    }
                                                >
                                                    Mark as Read
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default Notifications;
