
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./EventDetails.css";

function EventDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const role = localStorage.getItem("role");
    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(`/Events/${id}`);

                setEvent(response.data.data);
            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load event details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchEvent();
    }, [id]);

    const handleBooking = async () => {
        if (!token) {
            navigate("/login");
            return;
        }

        if (role !== "Participant") {
            setMessage("Only participants can book events.");
            return;
        }

        try {
            setBookingLoading(true);
            setMessage("");

            const response = await api.post("/Bookings", null, {
                params: {
                    eventId: event.id
                }
            });

            setMessage(
                response.data.message || "Event booked successfully!"
            );
        } catch (err) {
            console.error(err);

            setMessage(
                err.response?.data?.message ||
                "Unable to book this event. Please try again."
            );
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="event-details-page">
                <Navbar />
                <div className="event-details-state">
                    <div className="event-details-loader"></div>
                    <h2>Loading event details...</h2>
                    <p>Please wait while we fetch the event information.</p>
                </div>
            </div>
        );
    }

    if (error || !event) {
        return (
            <div className="event-details-page">
                <Navbar />
                <div className="event-details-state">
                    <h2>Oops! Event not found</h2>
                    <p>{error || "The requested event is unavailable."}</p>

                    <button
                        className="event-back-button"
                        onClick={() => navigate("/events")}
                    >
                        ← Back to Events
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="event-details-page">
            <Navbar />

            <section className="event-details-hero">
                <div className="event-details-hero-content">
                    <button
                        className="event-back-button"
                        onClick={() => navigate("/events")}
                    >
                        ← Back to Events
                    </button>

                    <span className="event-details-category">
                        {event.category}
                    </span>

                    <h1>{event.title}</h1>

                    <p className="event-details-description">
                        {event.description}
                    </p>

                    <span className="event-details-status">
                        {event.status}
                    </span>
                </div>

                <div className="event-hero-decoration">
                    <div className="event-circle event-circle-one"></div>
                    <div className="event-circle event-circle-two"></div>
                    <div className="event-circle event-circle-three"></div>
                    <div className="event-hero-icon">✦</div>
                </div>
            </section>

            <main className="event-details-container">
                <div className="event-details-heading">
                    <span>EVENT OVERVIEW</span>
                    <h2>Event Information</h2>
                    <p>Everything you need to know before attending.</p>
                </div>

                <div className="event-information-grid">
                    <div className="event-information-card">
                        <div className="event-info-icon">📂</div>
                        <div>
                            <span>Category</span>
                            <h3>{event.category}</h3>
                        </div>
                    </div>

                    <div className="event-information-card">
                        <div className="event-info-icon">📍</div>
                        <div>
                            <span>Location</span>
                            <h3>{event.location}</h3>
                        </div>
                    </div>

                    <div className="event-information-card">
                        <div className="event-info-icon">🎟️</div>
                        <div>
                            <span>Total Capacity</span>
                            <h3>{event.capacity} Participants</h3>
                        </div>
                    </div>

                    <div className="event-information-card">
                        <div className="event-info-icon">📅</div>
                        <div>
                            <span>Start Date & Time</span>
                            <h3>
                                {new Date(event.startDate).toLocaleString()}
                            </h3>
                        </div>
                    </div>

                    <div className="event-information-card">
                        <div className="event-info-icon">⏰</div>
                        <div>
                            <span>End Date & Time</span>
                            <h3>
                                {new Date(event.endDate).toLocaleString()}
                            </h3>
                        </div>
                    </div>

                    <div className="event-information-card">
                        <div className="event-info-icon">✨</div>
                        <div>
                            <span>Event Status</span>
                            <h3>{event.status}</h3>
                        </div>
                    </div>
                </div>

                {event.status === "Published" && (
                    <section className="event-booking-section">
                        <div>
                            <span className="event-booking-label">
                                DON'T MISS OUT
                            </span>

                            <h2>Ready to be part of this event?</h2>

                            <p>
                                Reserve your spot and get ready for an
                                exciting experience with XYZ Events.
                            </p>
                        </div>

                        <div className="event-booking-actions">
                            {(!token || role === "Participant") && (
                                <button
                                    className="event-book-button"
                                    onClick={handleBooking}
                                    disabled={bookingLoading}
                                >
                                    {bookingLoading
                                        ? "Booking..."
                                        : !token
                                        ? "Login to Book"
                                        : "Book Event →"}
                                </button>
                            )}

                            {message && (
                                <p className="event-booking-message">
                                    {message}
                                </p>
                            )}

                            {token && role === "Participant" && (
                                <button
                                    className="event-my-bookings-button"
                                    onClick={() =>
                                        navigate("/my-bookings")
                                    }
                                >
                                    View My Bookings
                                </button>
                            )}
                        </div>
                    </section>
                )}

                {token && role === "Participant" &&
                    event.status !== "Published" && (
                    <section className="event-booking-section">
                        <div>
                            <span className="event-booking-label">
                                EVENT INFORMATION
                            </span>

                            <h2>This event is no longer available for booking.</h2>

                            <p>
                                You can still check your booking history
                                and notifications.
                            </p>
                        </div>

                        <div className="event-booking-actions">
                            <button
                                className="event-my-bookings-button"
                                onClick={() =>
                                    navigate("/my-bookings")
                                }
                            >
                                View My Bookings
                            </button>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

export default EventDetails;
