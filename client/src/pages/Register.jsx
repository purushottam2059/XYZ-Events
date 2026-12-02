
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Register.css";

function Register() {
    const navigate = useNavigate();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);

    const handleLoginNavigation = () => {
        setIsLeaving(true);

        setTimeout(() => {
            navigate("/login");
        }, 350);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await api.post("/Auth/register", {
                fullName,
                email,
                password,
                role: "Participant"
            });

            setSuccess("Registration successful! Redirecting to login...");

            setTimeout(() => {
                setIsLeaving(true);

                setTimeout(() => {
                    navigate("/login");
                }, 350);
            }, 1200);

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`register-page ${isLeaving ? "page-exit" : ""}`}>

            {/* REGISTRATION FORM */}

            <div className="register-card">

                <div className="register-logo">
                    <span>✦</span> XYZ Events
                </div>

                <div className="register-heading">
                    <span className="register-tag">GET STARTED TODAY</span>
                    <h1>Create Your Account</h1>
                    <p>
                        Join our community and start exploring amazing
                        experiences.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="register-form-group">
                        <label htmlFor="fullName">Full Name</label>
                        <input
                            id="fullName"
                            type="text"
                            placeholder="Enter your full name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="register-form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="Enter your email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="register-form-group">
                        <label htmlFor="password">Password</label>

                        <div className="password-input-wrapper">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="register-error">{error}</p>
                    )}

                    {success && (
                        <p className="register-success">{success}</p>
                    )}

                    <button
                        type="submit"
                        className="register-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Create Account →"}
                    </button>

                </form>

                <p className="login-link">
                    Already have an account?{" "}
                    <span onClick={handleLoginNavigation}>
                        Login
                    </span>
                </p>

                <div className="register-footer">
                    © 2026 XYZ Events. All rights reserved.
                </div>

            </div>

            {/* COMPANY ADVERTISEMENT PANEL */}

            <div className="register-advertisement">

                <div className="ad-decoration ad-decoration-one"></div>
                <div className="ad-decoration ad-decoration-two"></div>

                <div className="ad-content">

                    <span className="ad-badge">
                        ✨ WELCOME TO XYZ EVENTS
                    </span>

                    <h2>
                        Discover More.
                        <br />
                        <span>Experience More.</span>
                    </h2>

                    <p className="ad-description">
                        Your next great experience is just one registration
                        away. Discover opportunities, connect with people
                        and make every moment count.
                    </p>

                    <div className="ad-event-card">
                        <div className="ad-event-icon">🎤</div>
                        <div>
                            <strong>Technical Conferences</strong>
                            <p>Learn. Innovate. Connect.</p>
                        </div>
                    </div>

                    <div className="ad-event-card">
                        <div className="ad-event-icon">🚀</div>
                        <div>
                            <strong>Hackathons & Workshops</strong>
                            <p>Build skills and explore ideas.</p>
                        </div>
                    </div>

                    <div className="ad-event-card">
                        <div className="ad-event-icon">🎭</div>
                        <div>
                            <strong>Cultural Experiences</strong>
                            <p>Celebrate creativity and talent.</p>
                        </div>
                    </div>

                    <div className="ad-bottom-message">
                        <span>🌟</span>
                        <p>Your journey. Your community. Your experiences.</p>
                    </div>

                </div>

                <div className="ad-floating-icon ad-floating-one">🎉</div>
                <div className="ad-floating-icon ad-floating-two">✨</div>

            </div>

        </div>
    );
}

export default Register;
