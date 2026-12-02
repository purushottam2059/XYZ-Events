
import React, { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./EditEvent.css";

function EditEvent() {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const event = location.state?.event;

    const formatDate = (date) => {
        if (!date) return "";

        const d = new Date(date);
        const localDate = new Date(
            d.getTime() - d.getTimezoneOffset() * 60000
        );

        return localDate.toISOString().slice(0, 16);
    };

    const [formData, setFormData] = useState({
        title: event?.title || "",
        description: event?.description || "",
        category: event?.category || "Workshop",
        startDate: formatDate(event?.startDate),
        endDate: formatDate(event?.endDate),
        location: event?.location || "",
        capacity: event?.capacity || 1
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            !formData.title.trim() ||
            !formData.description.trim() ||
            !formData.location.trim()
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        const startDate = new Date(formData.startDate);
        const endDate = new Date(formData.endDate);

        if (
            isNaN(startDate.getTime()) ||
            isNaN(endDate.getTime()) ||
            endDate <= startDate
        ) {
            setError("End date must be later than start date.");
            return;
        }

        if (Number(formData.capacity) < 1) {
            setError("Capacity must be at least 1.");
            return;
        }

        setLoading(true);

        try {
            const payload = {
                title: formData.title.trim(),
                description: formData.description.trim(),
                category: formData.category,
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                location: formData.location.trim(),
                capacity: Number(formData.capacity)
            };

            await api.put(`/Events/${id}`, payload);

            setSuccess("Event updated successfully!");

            setTimeout(() => {
                navigate("/organiser/events");
            }, 1200);

        } catch (err) {
            console.error("Update Event Error:", err.response?.data || err);

            setError(
                err.response?.data?.message ||
                "Unable to update event."
            );
        } finally {
            setLoading(false);
        }
    };

    if (!event) {
        return (
            <div className="edit-event-page">
                <Navbar />

                <div className="edit-event-container">
                    <div className="edit-event-card">
                        <h2>Event information unavailable.</h2>

                        <button
                            type="button"
                            className="edit-event-submit"
                            onClick={() => navigate("/organiser/events")}
                        >
                            Back to My Events
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="edit-event-page">
            <Navbar />

            <div className="edit-event-container">
                <div className="edit-event-card">

                    <div className="edit-event-header">
                        <h1>Edit Event</h1>
                        <p>Update your event information and details.</p>
                    </div>

                    {error && (
                        <p className="edit-event-error">{error}</p>
                    )}

                    {success && (
                        <p className="edit-event-success">{success}</p>
                    )}

                    <form
                        className="edit-event-form"
                        onSubmit={handleSubmit}
                    >
                        <div className="edit-form-group">
                            <label htmlFor="title">Event Title</label>
                            <input
                                id="title"
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="edit-form-group">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="edit-form-group">
                            <label htmlFor="category">Category</label>
                            <select
                                id="category"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            >
                                <option value="TechnicalConference">
                                    Technical Conference
                                </option>
                                <option value="InternalTrainingProgram">
                                    Internal Training Program
                                </option>
                                <option value="Workshop">Workshop</option>
                                <option value="Webinar">Webinar</option>
                                <option value="Hackathon">Hackathon</option>
                                <option value="CulturalEvent">
                                    Cultural Event
                                </option>
                            </select>
                        </div>

                        <div className="edit-form-row">
                            <div className="edit-form-group">
                                <label htmlFor="startDate">Start Date</label>
                                <input
                                    id="startDate"
                                    type="datetime-local"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="edit-form-group">
                                <label htmlFor="endDate">End Date</label>
                                <input
                                    id="endDate"
                                    type="datetime-local"
                                    name="endDate"
                                    value={formData.endDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="edit-form-group">
                            <label htmlFor="location">Location</label>
                            <input
                                id="location"
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="edit-form-group">
                            <label htmlFor="capacity">Capacity</label>
                            <input
                                id="capacity"
                                type="number"
                                name="capacity"
                                min="1"
                                max="100000"
                                value={formData.capacity}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="edit-event-actions">
                            <button
                                type="submit"
                                className="edit-event-submit"
                                disabled={loading}
                            >
                                {loading ? "Updating..." : "Update Event"}
                            </button>

                            <button
                                type="button"
                                className="edit-event-back"
                                onClick={() => navigate("/organiser/events")}
                            >
                                Back to My Events
                            </button>
                        </div>
                    </form>

                </div>
            </div>
        </div>
    );
}

export default EditEvent;
