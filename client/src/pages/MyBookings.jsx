
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./MyBookings.css";

function MyBookings() {
    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState("");

    const redirectToLogin = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");

        navigate("/login", { replace: true });
    };

    const fetchBookings = async () => {
        // Check authentication before making the API request
        if (!localStorage.getItem("token")) {
            redirectToLogin();
            return;
        }

        try {
            setError("");

            const response = await api.get("/Bookings/my-bookings");
            const data = response.data.data || response.data;

            setBookings(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Fetch bookings error:", err);

            if (err.response?.status === 401) {
                redirectToLogin();
                return;
            }

            setError("Unable to load your bookings.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleCancelBooking = async (bookingId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (!confirmed) return;

        try {
            setActionLoading(bookingId);

            await api.delete(`/Bookings/${bookingId}`);

            await fetchBookings();
        } catch (err) {
            console.error("Cancellation error:", err);

            if (err.response?.status === 401) {
                redirectToLogin();
                return;
            }

            alert(
                err.response?.data?.message ||
                "Unable to cancel this booking."
            );
        } finally {
            setActionLoading("");
        }
    };

    const activeBookings = bookings.filter(
        (booking) =>
            booking.status === "Confirmed" ||
            booking.status === "Waitlisted"
    );

    const cancelledBookings = bookings.filter(
        (booking) => booking.status === "Cancelled"
    );

    const renderBookingCard = (booking, showCancelButton) => (
        <div className="booking-card" key={booking.id}>
            <div className="booking-card-header">
                <h2>{booking.eventTitle}</h2>

                <span
                    className={`booking-status ${booking.status?.toLowerCase()}`}
                >
                    {booking.status}
                </span>
            </div>

            <span className="booking-category">
                {booking.eventCategory}
            </span>

            <p className="booking-description">
                {booking.eventDescription}
            </p>

            <div className="booking-details">
                <p>
                    <strong>Event Date:</strong>{" "}
                    {new Date(booking.eventStartDate).toLocaleString()}
                </p>

                <p>
                    <strong>Location:</strong>{" "}
                    {booking.eventLocation}
                </p>

                <p>
                    <strong>Booked On:</strong>{" "}
                    {new Date(booking.bookedAtUtc).toLocaleString()}
                </p>
            </div>

            <div className="booking-actions">
                <button
                    className="view-event-btn"
                    onClick={() =>
                        navigate(`/events/${booking.eventId}`)
                    }
                >
                    View Event
                </button>

                {showCancelButton && (
                    <button
                        className="cancel-booking-btn"
                        disabled={actionLoading === booking.id}
                        onClick={() => handleCancelBooking(booking.id)}
                    >
                        {actionLoading === booking.id
                            ? "Cancelling..."
                            : "Cancel Booking"}
                    </button>
                )}
            </div>
        </div>
    );

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="bookings-page">
                    <h2>Loading bookings...</h2>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />

            <div className="bookings-page">
                <div className="bookings-header">
                    <h1>My Bookings</h1>
                    <p>View and manage your event registrations.</p>
                </div>

                {error && (
                    <p className="bookings-error">{error}</p>
                )}

                {!error && bookings.length === 0 && (
                    <div className="empty-bookings">
                        <h2>No Bookings Yet</h2>
                        <p>You haven't booked any events yet.</p>

                        <button onClick={() => navigate("/events")}>
                            Explore Events
                        </button>
                    </div>
                )}

                {!error && bookings.length > 0 && (
                    <>
                        <section className="booking-section">
                            <div className="booking-section-header">
                                <h2>Active Bookings</h2>
                                <span>{activeBookings.length} Bookings</span>
                            </div>

                            {activeBookings.length > 0 ? (
                                <div className="bookings-grid">
                                    {activeBookings.map((booking) =>
                                        renderBookingCard(booking, true)
                                    )}
                                </div>
                            ) : (
                                <div className="empty-bookings">
                                    <h3>No Active Bookings</h3>
                                    <p>
                                        You don't have any confirmed or
                                        waitlisted bookings.
                                    </p>
                                    <button
                                        onClick={() => navigate("/events")}
                                    >
                                        Explore Events
                                    </button>
                                </div>
                            )}
                        </section>

                        <section className="booking-section">
                            <div className="booking-section-header">
                                <h2>Booking History</h2>
                                <span>
                                    {cancelledBookings.length} Cancelled
                                </span>
                            </div>

                            {cancelledBookings.length > 0 ? (
                                <div className="bookings-grid">
                                    {cancelledBookings.map((booking) =>
                                        renderBookingCard(booking, false)
                                    )}
                                </div>
                            ) : (
                                <div className="empty-bookings">
                                    <h3>No Cancelled Bookings</h3>
                                    <p>
                                        Your cancelled bookings will appear here.
                                    </p>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </>
    );
}

export default MyBookings;
