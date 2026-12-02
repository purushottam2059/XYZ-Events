
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);

    const handleRegisterNavigation = () => {
        setIsLeaving(true);

        setTimeout(() => {
            navigate("/register");
        }, 350);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await api.post("/Auth/login", {
                email,
                password
            });

            const data = response.data.data;
            const userRole = data.roles?.[0];

            localStorage.setItem("token", data.token);
            localStorage.setItem("role", userRole);
            localStorage.setItem("user", JSON.stringify(data));

            if (
                userRole === "SuperAdmin" ||
                userRole === "Organiser" ||
                userRole === "Participant"
            ) {
                navigate("/");
            } else {
                setError(
                    "User role not found. Please contact the administrator."
                );
            }

        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Login failed. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`login-page ${isLeaving ? "page-exit" : ""}`}>

            {/* LEFT SIDE - EVENT SHOWCASE */}

            <section className="login-showcase">

                <div className="showcase-orb orb-one"></div>
                <div className="showcase-orb orb-two"></div>
                <div className="showcase-grid"></div>

                <div className="showcase-content">

                    <div className="showcase-brand">
                        <span className="showcase-logo">✦</span>
                        <span>XYZ Events</span>
                    </div>

                    <div className="showcase-tagline">
                        <span></span>
                        MORE THAN JUST EVENTS
                    </div>

                    <h1>
                        Discover.
                        <br />
                        Connect.
                        <br />
                        <span>Experience.</span>
                    </h1>

                    <p className="showcase-description">
                        Step into a world of opportunities. Explore exciting
                        events, discover new ideas and create memories that
                        stay with you.
                    </p>

                    <div className="featured-event">

                        <div className="featured-top">
                            <span>FEATURED EXPERIENCES</span>
                            <span className="live-dot">● EXPLORE</span>
                        </div>

                        <div className="event-visual">
                            <div className="visual-circle circle-large"></div>
                            <div className="visual-circle circle-small"></div>
                            <div className="visual-ring"></div>

                            <div className="visual-center">
                                <span>✦</span>
                            </div>

                            <div className="visual-floating visual-one">💻</div>
                            <div className="visual-floating visual-two">🚀</div>
                            <div className="visual-floating visual-three">🎭</div>

                            <div className="visual-caption">
                                <span>CREATE</span>
                                <strong>YOUR NEXT BIG MOMENT</strong>
                            </div>
                        </div>

                        <div className="featured-bottom">
                            <div>
                                <h3>Something exciting awaits.</h3>
                                <p>Find your next experience with XYZ Events.</p>
                            </div>
                            <div className="featured-arrow">↗</div>
                        </div>

                    </div>

                    <div className="showcase-categories">
                        <span>TECH CONFERENCES</span>
                        <span>HACKATHONS</span>
                        <span>WORKSHOPS</span>
                        <span>CULTURAL EVENTS</span>
                    </div>

                    <div className="showcase-footer">
                        Your journey. Your community. Your experiences.
                    </div>

                </div>
            </section>

            {/* RIGHT SIDE - LOGIN */}

            <section className="login-panel">

                <div className="login-card">

                    <div className="login-mobile-brand">
                        <span className="showcase-logo">✦</span>
                        <span>XYZ Events</span>
                    </div>

                    <div className="login-welcome-icon">
                        <span>👋</span>
                    </div>

                    <div className="login-heading">
                        <span className="login-overline">WELCOME BACK</span>
                        <h2>Welcome Back!</h2>
                        <p>Login to continue your journey with XYZ Events.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="login-input-group">
                            <label htmlFor="login-email">Email Address</label>

                            <div className="login-input-wrapper">
                                <span>✉</span>
                                <input
                                    id="login-email"
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="login-input-group">
                            <label htmlFor="login-password">Password</label>

                            <div className="login-input-wrapper">
                                <span>🔒</span>
                                <input
                                    id="login-password"
                                    type="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <p className="login-error">{error}</p>
                        )}

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={loading}
                        >
                            {loading ? "Logging in..." : "Login"}
                            {!loading && <span> →</span>}
                        </button>

                    </form>

                    <div className="login-register-link">
                        <p>
                            Don't have an account?{" "}
                            <button
                                type="button"
                                onClick={handleRegisterNavigation}
                            >
                                Create an account
                            </button>
                        </p>
                    </div>

                    <div className="login-divider">
                        <span></span>
                        <p>YOUR EVENT JOURNEY STARTS HERE</p>
                        <span></span>
                    </div>

                    <p className="login-security">
                        <span>✦</span> Welcome to the XYZ Events community
                    </p>

                </div>

                <div className="login-panel-footer">
                    © 2026 XYZ Events. All rights reserved.
                </div>

            </section>

        </div>
    );
}

export default Login;
