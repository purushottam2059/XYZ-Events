
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./MyEvents.css";

function MyEvents() {
    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const redirectToLogin = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");

        navigate("/login", { replace: true });
    };

    // Fetch Organiser Events
    const fetchMyEvents = async () => {
        if (!localStorage.getItem("token")) {
            redirectToLogin();
            return false;
        }

        try {
            setError("");

            const response = await api.get("/Events/my-events");
            const fetchedEvents = response.data.data || [];

            setEvents(fetchedEvents);

            console.log("My Events API Response:", fetchedEvents);

            return true;
        } catch (err) {
            console.error(
                "Fetch My Events Error:",
                err.response?.data || err
            );

            if (err.response?.status === 401) {
                redirectToLogin();
                return false;
            }

            setError(
                err.response?.data?.message ||
                "Unable to load your events."
            );

            return false;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyEvents();
    }, []);

    // Edit Event
    const handleEdit = (event) => {
        navigate(`/organiser/edit-event/${event.id}`, {
            state: { event }
        });
    };

    // View Bookings
    const handleViewBookings = (event) => {
        navigate(
            `/organiser/bookings?eventId=${encodeURIComponent(
                event.id
            )}&eventTitle=${encodeURIComponent(event.title)}`
        );
    };

    // Publish Event
    const handlePublish = async (eventId) => {
        setActionLoading(eventId);
        setError("");
        setSuccess("");

        try {
            const response = await api.put(
                `/Events/${eventId}/publish`
            );

            setSuccess(
                response.data.message ||
                "Event published successfully!"
            );

            await fetchMyEvents();
        } catch (err) {
            console.error("Publish Event Error:", err);

            if (err.response?.status === 401) {
                redirectToLogin();
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to publish event."
            );
        } finally {
            setActionLoading("");
        }
    };

    // Cancel Event
    const handleCancel = async (eventId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this event?"
        );

        if (!confirmed) return;

        setActionLoading(eventId);
        setError("");
        setSuccess("");

        try {
            const response = await api.put(
                `/Events/${eventId}/cancel`
            );

            setSuccess(
                response.data.message ||
                "Event cancelled successfully!"
            );

            await fetchMyEvents();
        } catch (err) {
            console.error("Cancel Event Error:", err);

            if (err.response?.status === 401) {
                redirectToLogin();
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to cancel event."
            );
        } finally {
            setActionLoading("");
        }
    };

    // Delete Draft Event
    const handleDelete = async (eventId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this draft event? This action cannot be undone."
        );

        if (!confirmed) return;

        setActionLoading(eventId);
        setError("");
        setSuccess("");

        try {
            const response = await api.delete(
                `/Events/${eventId}`
            );

            console.log("Delete API Response:", response.data);

            setEvents((previousEvents) =>
                previousEvents.filter(
                    (event) => event.id !== eventId
                )
            );

            setSuccess(
                response.data.message ||
                "Event deleted successfully!"
            );

            await fetchMyEvents();
        } catch (err) {
            console.error("Delete Event Error:", err);

            if (err.response?.status === 401) {
                redirectToLogin();
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to delete event."
            );

            await fetchMyEvents();
        } finally {
            setActionLoading("");
        }
    };

    const getStatusClass = (status) => {
        return status?.toLowerCase() || "unknown";
    };

    return (
        <div className="my-events-page">
            <Navbar />

            <div className="my-events-container">

                <div className="my-events-header">
                    <div>
                        <h1>My Events</h1>
                        <p>
                            Manage the events you have created.
                        </p>
                    </div>

                    <Link
                        to="/organiser/create-event"
                        className="create-event-btn"
                    >
                        + Create Event
                    </Link>
                </div>

                {error && (
                    <p className="my-events-error">{error}</p>
                )}

                {success && (
                    <p className="my-events-success">{success}</p>
                )}

                {loading && (
                    <p>Loading your events...</p>
                )}

                {!loading && !error && events.length === 0 && (
                    <div className="empty-events">
                        <h2>No Events Yet</h2>
                        <p>
                            You haven't created any events yet.
                        </p>

                        <Link to="/organiser/create-event">
                            Create Your First Event
                        </Link>
                    </div>
                )}

                {!loading && events.length > 0 && (
                    <div className="my-events-grid">

                        {events.map((event) => (
                            <div
                                className="my-event-card"
                                key={event.id}
                            >
                                <div className="my-event-card-header">
                                    <h2>{event.title}</h2>

                                    <span
                                        className={`event-status ${getStatusClass(
                                            event.status
                                        )}`}
                                    >
                                        {event.status}
                                    </span>
                                </div>

                                <p className="my-event-description">
                                    {event.description}
                                </p>

                                <div className="my-event-details">
                                    <p>
                                        <strong>Category:</strong>{" "}
                                        {event.category}
                                    </p>

                                    <p>
                                        <strong>Location:</strong>{" "}
                                        {event.location}
                                    </p>

                                    <p>
                                        <strong>Start:</strong>{" "}
                                        {new Date(
                                            event.startDate
                                        ).toLocaleString()}
                                    </p>

                                    <p>
                                        <strong>End:</strong>{" "}
                                        {new Date(
                                            event.endDate
                                        ).toLocaleString()}
                                    </p>

                                    <p>
                                        <strong>Capacity:</strong>{" "}
                                        {event.capacity}
                                    </p>
                                </div>

                                {["draft", "published"].includes(
                                    event.status?.toLowerCase()
                                ) && (
                                    <button
                                        className="edit-event-btn"
                                        onClick={() => handleEdit(event)}
                                    >
                                        Edit Event
                                    </button>
                                )}

                                {event.status?.toLowerCase() === "draft" && (
                                    <>
                                        <button
                                            className="publish-event-btn"
                                            onClick={() =>
                                                handlePublish(event.id)
                                            }
                                            disabled={
                                                actionLoading === event.id
                                            }
                                        >
                                            {actionLoading === event.id
                                                ? "Publishing..."
                                                : "Publish Event"}
                                        </button>

                                        <button
                                            className="delete-event-btn"
                                            onClick={() =>
                                                handleDelete(event.id)
                                            }
                                            disabled={
                                                actionLoading === event.id
                                            }
                                        >
                                            {actionLoading === event.id
                                                ? "Deleting..."
                                                : "Delete Draft"}
                                        </button>
                                    </>
                                )}

                                {event.status?.toLowerCase() === "published" && (
                                    <>
                                        <button
                                            className="cancel-event-btn"
                                            onClick={() =>
                                                handleCancel(event.id)
                                            }
                                            disabled={
                                                actionLoading === event.id
                                            }
                                        >
                                            {actionLoading === event.id
                                                ? "Cancelling..."
                                                : "Cancel Event"}
                                        </button>

                                        <button
                                            type="button"
                                            className="view-bookings-btn"
                                            onClick={() =>
                                                handleViewBookings(event)
                                            }
                                        >
                                            <span>View Bookings</span>
                                            <span className="view-bookings-arrow">
                                                →
                                            </span>
                                        </button>
                                    </>
                                )}
                            </div>
                        ))}

                    </div>
                )}

            </div>
        </div>
    );
}

export default MyEvents;
