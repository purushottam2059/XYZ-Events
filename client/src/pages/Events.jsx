
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./Events.css";

function Events() {
    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await api.get("/Events");
                setEvents(response.data.data || []);
            } catch (err) {
                setError("Unable to load events. Please try again.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    const categories = [
        "All",
        "TechnicalConference",
        "InternalTrainingProgram",
        "Workshop",
        "Webinar",
        "Hackathon",
        "CulturalEvent"
    ];

    const categoryLabels = {
        TechnicalConference: "Technical Conferences",
        InternalTrainingProgram: "Training Programs",
        Workshop: "Workshops",
        Webinar: "Webinars",
        Hackathon: "Hackathons",
        CulturalEvent: "Cultural Events"
    };

    const filteredEvents = events.filter((event) => {
        const matchesSearch =
            event.title?.toLowerCase().includes(search.toLowerCase()) ||
            event.description?.toLowerCase().includes(search.toLowerCase()) ||
            event.location?.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
            selectedCategory === "All" ||
            event.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    return (
        <>
            <Navbar />

            <div className="events-page">

                {/* Hero Section */}
                <section className="events-hero">
                    <div className="events-hero-content">
                        <span className="events-hero-badge">
                            ✨ EXPLORE. CONNECT. EXPERIENCE.
                        </span>

                        <h1>
                            Discover Events.
                            <br />
                            <span>Make Every Moment Count.</span>
                        </h1>

                        <p>
                            Find exciting conferences, workshops, hackathons
                            and cultural experiences. Your next opportunity
                            starts here.
                        </p>

                        <div className="events-hero-stats">
                            <div>
                                <strong>{events.length}+</strong>
                                <span>Available Events</span>
                            </div>

                            <div>
                                <strong>6</strong>
                                <span>Event Categories</span>
                            </div>

                            <div>
                                <strong>∞</strong>
                                <span>Possibilities</span>
                            </div>
                        </div>
                    </div>

                    <div className="events-hero-visual">
                        <div className="events-visual-circle"></div>

                        <div className="events-visual-card">
                            <span className="visual-card-icon">🎟️</span>
                            <h3>Your Next Experience</h3>
                            <p>Discover something extraordinary.</p>
                            <div className="visual-card-line"></div>

                            <div className="visual-card-bottom">
                                <span>Explore Events</span>
                                <span>→</span>
                            </div>
                        </div>

                        <div className="events-floating-icon floating-icon-one">
                            🚀
                        </div>

                        <div className="events-floating-icon floating-icon-two">
                            🎉
                        </div>
                    </div>
                </section>

                {/* Events Listing */}
                <section className="events-listing">

                    <div className="events-section-heading">
                        <div>
                            <span className="events-section-tag">
                                FIND YOUR NEXT EXPERIENCE
                            </span>

                            <h2>Explore All Events</h2>
                            <p>Something exciting is waiting for you.</p>
                        </div>

                        <span className="events-count">
                            {events.length} Events
                        </span>
                    </div>

                    {/* Search and Category Filters */}
                    <div className="events-filter-area">

                        <div className="events-search-box">
                            <span>🔍</span>

                            <input
                                type="text"
                                placeholder="Search by event name, description or location..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="events-category-filter">
                            <label htmlFor="eventCategory">
                                Filter by category
                            </label>

                            <div className="category-select-wrapper">
                                <span className="category-select-icon">
                                    ▦
                                </span>

                                <select
                                    id="eventCategory"
                                    value={selectedCategory}
                                    onChange={(e) =>
                                        setSelectedCategory(e.target.value)
                                    }
                                >
                                    {categories.map((category) => (
                                        <option
                                            key={category}
                                            value={category}
                                        >
                                            {category === "All"
                                                ? "All Categories"
                                                : categoryLabels[category]}
                                        </option>
                                    ))}
                                </select>

                                <span className="category-select-arrow">
                                    ⌄
                                </span>
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="events-message">
                            <div className="events-loader"></div>
                            <h2>Loading amazing events...</h2>
                            <p>
                                Please wait while we find experiences for you.
                            </p>
                        </div>
                    ) : error ? (
                        <div className="events-message events-error">
                            <span>⚠️</span>
                            <h2>Something went wrong</h2>
                            <p>{error}</p>
                        </div>
                    ) : filteredEvents.length === 0 ? (
                        <div className="events-message events-empty">
                            <span>🔎</span>
                            <h2>No Events Found</h2>

                            <p>
                                {events.length === 0
                                    ? "There are currently no published events available."
                                    : "Try changing your search or category filter."}
                            </p>

                            <button
                                onClick={() => {
                                    setSearch("");
                                    setSelectedCategory("All");
                                }}
                            >
                                Clear Filters
                            </button>
                        </div>
                    ) : (
                        <div className="events-grid">
                            {filteredEvents.map((event) => (
                                <div className="event-card" key={event.id}>

                                    <div className="event-card-top">
                                        <span className="event-brand">
                                            ✦ XYZ EVENTS
                                        </span>

                                        <span className="event-status">
                                            ● Published
                                        </span>
                                    </div>

                                    <div className="event-card-content">

                                        <span className="event-category">
                                            {categoryLabels[event.category] ||
                                                event.category}
                                        </span>

                                        <h2>{event.title}</h2>

                                        <p className="event-description">
                                            {event.description}
                                        </p>

                                        <div className="event-details">
                                            <p>
                                                <span>📍</span>
                                                {event.location}
                                            </p>

                                            <p>
                                                <span>📅</span>
                                                {new Date(
                                                    event.startDate
                                                ).toLocaleDateString("en-IN", {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric"
                                                })}
                                            </p>

                                            <p>
                                                <span>👥</span>
                                                Capacity: {event.capacity}
                                            </p>
                                        </div>

                                        <button
                                            className="event-btn"
                                            onClick={() =>
                                                navigate(`/events/${event.id}`)
                                            }
                                        >
                                            View Details
                                            <span>→</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                </section>
            </div>
        </>
    );
}

export default Events;
