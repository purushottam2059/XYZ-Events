
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./CreateEvent.css";

function CreateEvent() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "TechnicalConference",
        startDate: "",
        endDate: "",
        location: "",
        capacity: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            // Validate event dates
            const startDate = new Date(formData.startDate);
            const endDate = new Date(formData.endDate);

            if (endDate <= startDate) {
                setError("End date and time must be after the start date and time.");
                return;
            }

            // Prepare API request
            const payload = {
                title: formData.title.trim(),
                description: formData.description.trim(),
                category: formData.category,
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                location: formData.location.trim(),
                capacity: Number(formData.capacity)
            };

            console.log("Create Event Payload:", payload);

            const response = await api.post("/Events", payload);

            console.log("Create Event Response:", response.data);

            setSuccess("Event created successfully!");

            setTimeout(() => {
                navigate("/organiser/events");
            }, 1200);

        } catch (err) {
            console.error(
                "Create Event Error:",
                err.response?.data || err
            );

            const responseData = err.response?.data;

            const validationErrors = responseData?.errors
                ? Object.values(responseData.errors).flat().join(" ")
                : "";

            setError(
                responseData?.message ||
                responseData?.detail ||
                validationErrors ||
                "Unable to create event. Please check your details."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-event-page">
            <Navbar />

            <div className="create-event-container">
                <h1>Create New Event</h1>
                <p>Fill in the details to create your event.</p>

                <form onSubmit={handleSubmit} className="create-event-form">

                    <label>Event Title</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Enter event title"
                        maxLength="200"
                        required
                    />

                    <label>Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Describe your event"
                        rows="4"
                        required
                    />

                    <label>Event Category</label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                    >
                        <option value="TechnicalConference">
                            Technical conferences
                        </option>
                        <option value="InternalTrainingProgram">
                            Internal training programs
                        </option>
                        <option value="Workshop">Workshops</option>
                        <option value="Webinar">Webinars</option>
                        <option value="Hackathon">Hackathons</option>
                        <option value="CulturalEvent">Cultural events</option>
                    </select>

                    <label>Start Date and Time</label>
                    <input
                        type="datetime-local"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleChange}
                        required
                    />

                    <label>End Date and Time</label>
                    <input
                        type="datetime-local"
                        name="endDate"
                        value={formData.endDate}
                        onChange={handleChange}
                        min={formData.startDate || undefined}
                        required
                    />

                    <label>Event Location</label>
                    <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="Enter event location"
                        maxLength="300"
                        required
                    />

                    <label>Maximum Capacity</label>
                    <input
                        type="number"
                        name="capacity"
                        value={formData.capacity}
                        onChange={handleChange}
                        placeholder="Enter maximum participants"
                        min="1"
                        required
                    />

                    {error && <p className="form-error">{error}</p>}
                    {success && <p className="form-success">{success}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Creating Event..." : "Create Event"}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default CreateEvent;
