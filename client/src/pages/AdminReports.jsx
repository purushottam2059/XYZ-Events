
import React, { useEffect, useState } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./AdminReports.css";

function AdminReports() {
    const [dashboard, setDashboard] = useState(null);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            const [dashboardResponse, reportResponse] = await Promise.all([
                api.get("/Reports/dashboard"),
                api.get("/Reports/event-bookings")
            ]);

            setDashboard(
                dashboardResponse.data.data || dashboardResponse.data
            );

            setReports(
                Array.isArray(reportResponse.data)
                    ? reportResponse.data
                    : reportResponse.data.data || []
            );

        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Unable to load event reports."
            );
        } finally {
            setLoading(false);
        }
    };

    const bookingStats = [
        {
            label: "Confirmed Bookings",
            value: dashboard?.confirmedBookings ?? 0,
            color: "#2563eb"
        },
        {
            label: "Waitlisted Bookings",
            value: dashboard?.waitlistedBookings ?? 0,
            color: "#7c3aed"
        },
        {
            label: "Cancelled Bookings",
            value: dashboard?.cancelledBookings ?? 0,
            color: "#94a3b8"
        }
    ];

    const totalBookingTypes = bookingStats.reduce(
        (total, item) => total + item.value,
        0
    );

    if (loading) {
        return (
            <div className="admin-reports-page">
                <Navbar />
                <p>Loading reports...</p>
            </div>
        );
    }

    return (
        <div className="admin-reports-page">
            <Navbar />

            <div className="admin-reports-container">
                <div className="admin-reports-header">
                    <h1>Admin Reports</h1>
                    <p>
                        Overview of event statistics and booking performance.
                    </p>
                </div>

                {error && (
                    <div className="report-error">{error}</div>
                )}

                {!error && dashboard && (
                    <>
                        {/* Summary Statistics */}

                        <div className="report-stats">
                            {[
                                {
                                    label: "Total Events",
                                    value: dashboard.totalEvents,
                                    icon: "📅"
                                },
                                {
                                    label: "Total Bookings",
                                    value: dashboard.totalBookings,
                                    icon: "🎟️"
                                },
                                {
                                    label: "Confirmed Bookings",
                                    value: dashboard.confirmedBookings,
                                    icon: "✅"
                                },
                                {
                                    label: "Cancelled Bookings",
                                    value: dashboard.cancelledBookings,
                                    icon: "❌"
                                }
                            ].map((stat) => (
                                <div className="report-stat-card" key={stat.label}>
                                    <div className="report-stat-icon">
                                        {stat.icon}
                                    </div>

                                    <div>
                                        <h3>{stat.label}</h3>
                                        <p>{stat.value ?? 0}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Booking Distribution */}

                        <section className="booking-chart-section">

                            <div className="booking-section-heading">
                                <div>
                                    <h2>Booking Distribution</h2>
                                    <p>
                                        Breakdown of bookings by their current status.
                                    </p>
                                </div>

                                <div className="booking-total">
                                    <span>Total Bookings</span>
                                    <strong>{totalBookingTypes}</strong>
                                </div>
                            </div>

                            {totalBookingTypes === 0 ? (
                                <p className="no-reports">
                                    No booking statistics available.
                                </p>
                            ) : (
                                <div className="booking-chart">
                                    {bookingStats.map((item) => {
                                        const percentage =
                                            (item.value / totalBookingTypes) * 100;

                                        return (
                                            <div
                                                className="chart-item"
                                                key={item.label}
                                            >
                                                <div className="chart-label">

                                                    <div className="chart-label-info">
                                                        <span
                                                            className="chart-dot"
                                                            style={{
                                                                backgroundColor: item.color
                                                            }}
                                                        ></span>

                                                        <span>{item.label}</span>
                                                    </div>

                                                    <strong>
                                                        {item.value} ({percentage.toFixed(1)}%)
                                                    </strong>

                                                </div>

                                                <div className="chart-bar-background">
                                                    <div
                                                        className="chart-bar"
                                                        style={{
                                                            width: `${percentage}%`,
                                                            backgroundColor: item.color
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        {/* Event Booking Reports */}

                        <section className="report-table-section">
                            <h2>Event Booking Reports</h2>
                            <p>
                                Detailed booking statistics for every event.
                            </p>

                            {reports.length === 0 ? (
                                <p className="no-reports">
                                    No event reports available.
                                </p>
                            ) : (
                                <div className="report-table-container">
                                    <table className="report-table">
                                        <thead>
                                            <tr>
                                                <th>Event Name</th>
                                                <th>Category</th>
                                                <th>Status</th>
                                                <th>Capacity</th>
                                                <th>Total Bookings</th>
                                                <th>Confirmed</th>
                                                <th>Waitlisted</th>
                                                <th>Cancelled</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {reports.map((report) => (
                                                <tr key={report.eventId}>
                                                    <td>{report.eventTitle}</td>
                                                    <td>{report.category}</td>
                                                    <td>{report.status}</td>
                                                    <td>{report.capacity}</td>
                                                    <td>{report.totalBookings ?? 0}</td>
                                                    <td>{report.confirmedBookings ?? 0}</td>
                                                    <td>{report.waitlistedBookings ?? 0}</td>
                                                    <td>{report.cancelledBookings ?? 0}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </div>
    );
}

export default AdminReports;
