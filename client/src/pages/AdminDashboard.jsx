
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./AdminDashboard.css";

function AdminDashboard() {
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedCard, setSelectedCard] = useState(null);
    const [details, setDetails] = useState([]);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState("");

    const detailsRef = useRef(null);

    const redirectToLogin = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");

        navigate("/login", { replace: true });
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        if (!localStorage.getItem("token")) {
            redirectToLogin();
            return;
        }

        try {
            const response = await api.get("/Reports/dashboard");

            console.log("Dashboard Response:", response.data);

            setDashboard(response.data?.data ?? response.data);

        } catch (err) {
            console.error("Dashboard Error:", err);

            if (err.response?.status === 401) {
                redirectToLogin();
                return;
            }

            setError(
                err.response?.data?.message ||
                "Failed to load dashboard statistics."
            );
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleString();
    };

    const handleCardClick = async (card) => {
        setSelectedCard(card);
        setDetails([]);
        setDetailsError("");
        setDetailsLoading(true);

        try {
            const endpoint =
                card.type === "events"
                    ? "/Reports/events"
                    : "/Reports/bookings";

            const params = card.status
                ? { status: card.status }
                : {};

            const response = await api.get(endpoint, { params });

            const result = response.data?.data ?? response.data;

            if (!Array.isArray(result)) {
                throw new Error("Unexpected API response format.");
            }

            setDetails(result);

        } catch (err) {
            console.error("Details Fetch Error:", err);

            if (err.response?.status === 401) {
                redirectToLogin();
                return;
            }

            setDetailsError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load details."
            );
        } finally {
            setDetailsLoading(false);
        }

        setTimeout(() => {
            detailsRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }, 100);
    };

    const handleCloseDetails = () => {
        setSelectedCard(null);
        setDetails([]);
        setDetailsError("");
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="admin-dashboard-page">
                    <p>Loading dashboard...</p>
                </div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <Navbar />
                <div className="admin-dashboard-page">
                    <p className="admin-error">{error}</p>
                </div>
            </>
        );
    }

    const statCards = [
        {
            label: "Total Events",
            value: dashboard?.totalEvents,
            type: "events",
            status: null
        },
        {
            label: "Published Events",
            value: dashboard?.publishedEvents,
            type: "events",
            status: "Published"
        },
        {
            label: "Cancelled Events",
            value: dashboard?.cancelledEvents,
            type: "events",
            status: "Cancelled"
        },
        {
            label: "Completed Events",
            value: dashboard?.completedEvents,
            type: "events",
            status: "Completed"
        },
        {
            label: "Total Bookings",
            value: dashboard?.totalBookings,
            type: "bookings",
            status: null
        },
        {
            label: "Confirmed Bookings",
            value: dashboard?.confirmedBookings,
            type: "bookings",
            status: "Confirmed"
        },
        {
            label: "Waitlisted Bookings",
            value: dashboard?.waitlistedBookings,
            type: "bookings",
            status: "Waitlisted"
        },
        {
            label: "Cancelled Bookings",
            value: dashboard?.cancelledBookings,
            type: "bookings",
            status: "Cancelled"
        }
    ];

    return (
        <>
            <Navbar />

            <div className="admin-dashboard-page">
                <div className="admin-dashboard-container">

                    <div className="admin-dashboard-header">
                        <h1>SuperAdmin Dashboard</h1>
                        <p>Overview of events and bookings.</p>
                    </div>

                    <div className="dashboard-stats">
                        {statCards.map((card) => (
                            <div
                                className={`stat-card ${
                                    selectedCard?.label === card.label
                                        ? "stat-card-selected"
                                        : ""
                                }`}
                                key={card.label}
                                role="button"
                                tabIndex={0}
                                onClick={() => handleCardClick(card)}
                                onKeyDown={(e) => {
                                    if (
                                        e.key === "Enter" ||
                                        e.key === " "
                                    ) {
                                        e.preventDefault();
                                        handleCardClick(card);
                                    }
                                }}
                                title={`Click to view ${card.label}`}
                            >
                                <h3>{card.label}</h3>
                                <p>{card.value ?? 0}</p>
                                <span className="stat-card-hint">
                                    Click to view details
                                </span>
                            </div>
                        ))}
                    </div>

                    {selectedCard && (
                        <div
                            className="dashboard-details-section"
                            ref={detailsRef}
                        >
                            <div className="dashboard-details-header">
                                <div>
                                    <h2>{selectedCard.label}</h2>
                                    <p>
                                        Detailed records for{" "}
                                        {selectedCard.label.toLowerCase()}.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="close-details-button"
                                    onClick={handleCloseDetails}
                                >
                                    Close
                                </button>
                            </div>

                            {detailsLoading && (
                                <p className="details-message">
                                    Loading details...
                                </p>
                            )}

                            {detailsError && (
                                <p className="admin-error">
                                    {detailsError}
                                </p>
                            )}

                            {!detailsLoading &&
                                !detailsError &&
                                details.length === 0 && (
                                    <div className="details-empty">
                                        <h3>No Records Found</h3>
                                        <p>
                                            There are currently no records
                                            available for this category.
                                        </p>
                                    </div>
                                )}

                            {!detailsLoading &&
                                !detailsError &&
                                details.length > 0 && (
                                    <div className="dashboard-details-table-wrapper">
                                        <table className="dashboard-details-table">
                                            {selectedCard.type === "events" ? (
                                                <>
                                                    <thead>
                                                        <tr>
                                                            <th>Event Title</th>
                                                            <th>Category</th>
                                                            <th>Start Date</th>
                                                            <th>End Date</th>
                                                            <th>Location</th>
                                                            <th>Capacity</th>
                                                            <th>Status</th>
                                                            <th>Description</th>
                                                        </tr>
                                                    </thead>

                                                    <tbody>
                                                        {details.map((event) => (
                                                            <tr key={event.eventId}>
                                                                <td>{event.eventTitle}</td>
                                                                <td>{event.category}</td>
                                                                <td>{formatDate(event.startDate)}</td>
                                                                <td>{formatDate(event.endDate)}</td>
                                                                <td>{event.location}</td>
                                                                <td>{event.capacity}</td>
                                                                <td>
                                                                    <span className={`details-status status-${event.status?.toLowerCase()}`}>
                                                                        {event.status}
                                                                    </span>
                                                                </td>
                                                                <td>{event.description || "N/A"}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </>
                                            ) : (
                                                <>
                                                    <thead>
                                                        <tr>
                                                            <th>Event Title</th>
                                                            <th>Category</th>
                                                            <th>Participant Name</th>
                                                            <th>Participant Email</th>
                                                            <th>Booking Date</th>
                                                            <th>Status</th>
                                                        </tr>
                                                    </thead>

                                                    <tbody>
                                                        {details.map((booking) => (
                                                            <tr key={booking.bookingId}>
                                                                <td>{booking.eventTitle}</td>
                                                                <td>{booking.eventCategory}</td>
                                                                <td>{booking.participantName}</td>
                                                                <td>{booking.participantEmail}</td>
                                                                <td>{formatDate(booking.bookedAtUtc)}</td>
                                                                <td>
                                                                    <span className={`details-status status-${booking.status?.toLowerCase()}`}>
                                                                        {booking.status}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </>
                                            )}
                                        </table>
                                    </div>
                                )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default AdminDashboard;
