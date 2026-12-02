
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./OrganiserDashboard.css";

function OrganiserDashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [stats, setStats] = useState({
        totalEvents: 0,
        publishedEvents: 0,
        cancelledEvents: 0,
        totalBookings: 0,
        confirmedBookings: 0,
        waitlistedBookings: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchOrganiserStats();
    }, []);

    const fetchOrganiserStats = async () => {
        try {
            const [eventsResponse, bookingsResponse] = await Promise.all([
                api.get("/Events/my-events"),
                api.get("/Bookings/organiser-bookings")
            ]);

            const events = eventsResponse.data.data || [];
            const bookings = bookingsResponse.data.data || [];

            setStats({
                totalEvents: events.length,

                publishedEvents: events.filter(
                    event => event.status === "Published"
                ).length,

                cancelledEvents: events.filter(
                    event => event.status === "Cancelled"
                ).length,

                totalBookings: bookings.length,

                confirmedBookings: bookings.filter(
                    booking => booking.status === "Confirmed"
                ).length,

                waitlistedBookings: bookings.filter(
                    booking => booking.status === "Waitlisted"
                ).length
            });

        } catch (err) {
            console.error("Dashboard error:", err);
            setError("Unable to load organiser statistics.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="organiser-dashboard">
            <Navbar />

            <div className="organiser-container">
                <h1>Welcome, {user.fullName || "Organiser"}!</h1>

                <p>
                    Manage your events and track registrations from one place.
                </p>

                {loading ? (
                    <p>Loading dashboard statistics...</p>
                ) : error ? (
                    <p className="admin-error">{error}</p>
                ) : (
                    <div className="organiser-stats">
                        {[
                            ["Total Events", stats.totalEvents],
                            ["Published Events", stats.publishedEvents],
                            ["Cancelled Events", stats.cancelledEvents],
                            ["Total Bookings", stats.totalBookings],
                            ["Confirmed Bookings", stats.confirmedBookings],
                            ["Waitlisted Bookings", stats.waitlistedBookings]
                        ].map(([label, value]) => (
                            <div className="organiser-stat-card" key={label}>
                                <h3>{label}</h3>
                                <p>{value}</p>
                            </div>
                        ))}
                    </div>
                )}

                <div className="organiser-cards">
                    <div className="organiser-card">
                        <h2>Create Event</h2>
                        <p>Create and publish new events for participants.</p>
                        <Link to="/organiser/create-event">
                            Create Event
                        </Link>
                    </div>

                    <div className="organiser-card">
                        <h2>My Events</h2>
                        <p>View, update and manage your events.</p>
                        <Link to="/organiser/events">
                            Manage Events
                        </Link>
                    </div>

                    <div className="organiser-card">
                        <h2>Bookings</h2>
                        <p>Track registrations for your events.</p>
                        <Link to="/organiser/bookings">
                            View Bookings
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default OrganiserDashboard;
