
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./ParticipantDashboard.css";

function ParticipantDashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const response = await api.get("/Bookings/my-bookings");
                const data = response.data.data || response.data;
                setBookings(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Error fetching bookings:", err);
                setError("Unable to load booking statistics.");
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, []);

    const totalBookings = bookings.length;

    const confirmedBookings = bookings.filter(
        booking => booking.status === "Confirmed"
    ).length;

    const waitlistedBookings = bookings.filter(
        booking => booking.status === "Waitlisted"
    ).length;

    const cancelledBookings = bookings.filter(
        booking => booking.status === "Cancelled"
    ).length;

    const upcomingEvents = bookings
        .filter(booking =>
            booking.status === "Confirmed" &&
            new Date(booking.eventStartDate) >= new Date() &&
            booking.eventStatus === "Published"
        )
        .sort((a, b) =>
            new Date(a.eventStartDate) - new Date(b.eventStartDate)
        );

    return (
        <>
            <Navbar />

            <div className="dashboard-page">
                <div className="dashboard-header">
                    <h1>Welcome, {user.fullName || "Participant"}!</h1>
                    <p>Manage your events and bookings from one place.</p>
                </div>

                <div className="participant-stats">
                    <div className="participant-stat-card">
                        <h3>Total Bookings</h3>
                        <p>{loading ? "..." : totalBookings}</p>
                    </div>

                    <div className="participant-stat-card">
                        <h3>Confirmed</h3>
                        <p>{loading ? "..." : confirmedBookings}</p>
                    </div>

                    <div className="participant-stat-card">
                        <h3>Waitlisted</h3>
                        <p>{loading ? "..." : waitlistedBookings}</p>
                    </div>

                    <div className="participant-stat-card">
                        <h3>Cancelled</h3>
                        <p>{loading ? "..." : cancelledBookings}</p>
                    </div>
                </div>

                {error && <p className="dashboard-error">{error}</p>}

                <div className="upcoming-events-section">
                    <h2>Upcoming Events</h2>
                    <p>Events you are registered for.</p>

                    {loading ? (
                        <p>Loading upcoming events...</p>
                    ) : upcomingEvents.length === 0 ? (
                        <p className="no-upcoming-events">
                            You have no upcoming confirmed events.
                        </p>
                    ) : (
                        <div className="upcoming-events-grid">
                            {upcomingEvents.map(booking => (
                                <div
                                    className="upcoming-event-card"
                                    key={booking.id}
                                >
                                    <h3>{booking.eventTitle}</h3>

                                    <p>
                                        <strong>Category:</strong>{" "}
                                        {booking.eventCategory}
                                    </p>

                                    <p>
                                        <strong>Date:</strong>{" "}
                                        {new Date(
                                            booking.eventStartDate
                                        ).toLocaleString()}
                                    </p>

                                    <p>
                                        <strong>Location:</strong>{" "}
                                        {booking.eventLocation}
                                    </p>

                                    <span className="upcoming-event-status">
                                        {booking.status}
                                    </span>

                                    <button
                                        onClick={() =>
                                            navigate(
                                                `/events/${booking.eventId}`
                                            )
                                        }
                                    >
                                        View Event
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="dashboard-grid">
                    <div className="dashboard-card">
                        <h2>Explore Events</h2>
                        <p>Discover upcoming events and exciting experiences.</p>
                        <button onClick={() => navigate("/events")}>
                            Browse Events
                        </button>
                    </div>

                    <div className="dashboard-card">
                        <h2>My Bookings</h2>
                        <p>View and manage your event registrations.</p>
                        <button onClick={() => navigate("/my-bookings")}>
                            View Bookings
                        </button>
                    </div>

                    <div className="dashboard-card">
                        <h2>Notifications</h2>
                        <p>Stay updated about your event activities.</p>
                        <button onClick={() => navigate("/notifications")}>
                            View Notifications
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

export default ParticipantDashboard;
