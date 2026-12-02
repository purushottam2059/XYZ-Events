
import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./OrganiserBookings.css";

function OrganiserBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchParams] = useSearchParams();

    const eventId = searchParams.get("eventId");
    const eventTitle = searchParams.get("eventTitle");

    // Fetch Organiser Bookings
    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/Bookings/organiser-bookings"
            );

            setBookings(response.data.data || []);

        } catch (err) {
            console.error(
                "Fetch Organiser Bookings Error:",
                err.response?.data || err
            );

            setError(
                err.response?.data?.message ||
                "Unable to load bookings."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // Filter bookings for selected event
    const filteredBookings = eventId
        ? bookings.filter(
            (booking) => booking.eventId === eventId
        )
        : bookings;

    // Get selected event title
    const selectedEventTitle =
        filteredBookings.length > 0
            ? filteredBookings[0].eventTitle
            : eventTitle;

    // Separate bookings by status
    const confirmedBookings = filteredBookings.filter(
        (booking) =>
            booking.status?.toLowerCase() === "confirmed"
    );

    const waitlistedBookings = filteredBookings.filter(
        (booking) =>
            booking.status?.toLowerCase() === "waitlisted"
    );

    const cancelledBookings = filteredBookings.filter(
        (booking) =>
            booking.status?.toLowerCase() === "cancelled"
    );

    // Format individual booking count
    const formatBookingCount = (count) => {
        return `${count} ${count === 1 ? "Booking" : "Bookings"}`;
    };

    // Reusable Booking Table
    const renderBookingTable = (
        title,
        status,
        data,
        className
    ) => (
        <section className={`booking-section ${className}`}>

            {/* Section Header and Individual Count */}
            <div className="booking-section-header">
                <h2>{title}</h2>

                <span className="booking-section-count">
                    {formatBookingCount(data.length)}
                </span>
            </div>

            {/* Empty State */}
            {data.length === 0 ? (
                <div className="booking-section-empty">
                    No {status.toLowerCase()} bookings.
                </div>
            ) : (
                /* Booking Table */
                <div className="organiser-bookings-table-wrapper">

                    <table className="organiser-bookings-table">

                        <thead>
                            <tr>
                                {!eventId && <th>Event</th>}
                                <th>Participant</th>
                                <th>Email</th>
                                <th>Booking Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {data.map((booking) => (
                                <tr key={booking.bookingId}>

                                    {!eventId && (
                                        <td>{booking.eventTitle}</td>
                                    )}

                                    <td>
                                        {booking.participantName}
                                    </td>

                                    <td>
                                        {booking.participantEmail}
                                    </td>

                                    <td>
                                        {new Date(
                                            booking.bookedAtUtc
                                        ).toLocaleString()}
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>

                </div>
            )}
        </section>
    );

    return (
        <div className="organiser-bookings-page">
            <Navbar />

            <div className="organiser-bookings-container">

                {/* Header */}
                <div className="organiser-bookings-header">

                    <h1>
                        {eventId
                            ? "Event Bookings"
                            : "All Event Bookings"}
                    </h1>

                    <p>
                        {eventId
                            ? `Bookings for ${selectedEventTitle || "selected event"}`
                            : "View participants registered for your events."}
                    </p>

                    {eventId && (
                        <Link
                            to="/organiser/bookings"
                            className="all-bookings-link"
                        >
                            View All Event Bookings
                        </Link>
                    )}

                </div>

                {/* Loading */}
                {loading && (
                    <p>Loading bookings...</p>
                )}

                {/* Error */}
                {error && (
                    <p className="organiser-bookings-error">
                        {error}
                    </p>
                )}

                {/* Booking Tables */}
                {!loading && !error && (
                    <>
                        {filteredBookings.length === 0 ? (

                            /* No Bookings */
                            <div className="empty-bookings">

                                <h2>No Bookings Yet</h2>

                                <p>
                                    {eventId
                                        ? "No participants have booked this event yet."
                                        : "No participants have booked your events yet."}
                                </p>

                                {eventId && (
                                    <Link to="/organiser/bookings">
                                        View All Bookings
                                    </Link>
                                )}

                            </div>

                        ) : (

                            <>

                                {/* Confirmed Bookings */}
                                {renderBookingTable(
                                    "Confirmed Bookings",
                                    "Confirmed",
                                    confirmedBookings,
                                    "confirmed-section"
                                )}

                                {/* Waitlisted Bookings */}
                                {renderBookingTable(
                                    "Waitlisted Bookings",
                                    "Waitlisted",
                                    waitlistedBookings,
                                    "waitlisted-section"
                                )}

                                {/* Cancelled Bookings */}
                                {renderBookingTable(
                                    "Cancelled Bookings",
                                    "Cancelled",
                                    cancelledBookings,
                                    "cancelled-section"
                                )}

                            </>
                        )}
                    </>
                )}

            </div>
        </div>
    );
}

export default OrganiserBookings;
