
import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./Home.css";

function Home() {
    const navigate = useNavigate();

    const categories = [
        {
            icon: "💻",
            title: "Technical Conferences",
            description: "Explore technology, innovation and industry trends."
        },
        {
            icon: "🎓",
            title: "Training Programs",
            description: "Learn new skills and grow your knowledge."
        },
        {
            icon: "🛠️",
            title: "Workshops",
            description: "Gain practical experience through interactive sessions."
        },
        {
            icon: "🌐",
            title: "Webinars",
            description: "Connect and learn from anywhere."
        },
        {
            icon: "🚀",
            title: "Hackathons",
            description: "Turn creative ideas into innovative solutions."
        },
        {
            icon: "🎭",
            title: "Cultural Events",
            description: "Celebrate creativity, talent and togetherness."
        }
    ];

    const features = [
        {
            icon: "🔍",
            title: "Discover Events",
            description: "Find exciting events that match your interests."
        },
        {
            icon: "🎟️",
            title: "Easy Booking",
            description: "Book your place with a simple and convenient process."
        },
        {
            icon: "🔔",
            title: "Stay Updated",
            description: "Get notifications about bookings and event updates."
        }
    ];

    return (
        <>
            <Navbar />

            <main className="home-page">

                {/* Hero Section */}
                <section className="hero">
                    <div className="hero-content">
                        <span className="hero-badge">
                            ✨ YOUR EVENT JOURNEY STARTS HERE
                        </span>

                        <h1>
                            Discover Events.
                            <br />
                            <span>Make Connections.</span>
                            <br />
                            Create Memories.
                        </h1>

                        <p>
                            Explore exciting experiences, connect with amazing
                            people and never miss an opportunity to learn,
                            celebrate and grow.
                        </p>

                        <div className="hero-highlights">
                            <div>
                                <span>🎯</span>
                                <p>Find Your Interest</p>
                            </div>

                            <div>
                                <span>🤝</span>
                                <p>Connect With People</p>
                            </div>

                            <div>
                                <span>🌟</span>
                                <p>Create Experiences</p>
                            </div>
                        </div>
                    </div>

                    <div className="hero-visual">
                        <div className="hero-circle hero-circle-one"></div>
                        <div className="hero-circle hero-circle-two"></div>

                        <div className="hero-main-card">
                            <div className="hero-card-icon">🎉</div>

                            <span className="hero-card-label">
                                SOMETHING EXCITING AWAITS
                            </span>

                            <h2>Every Event Has a Story.</h2>

                            <p>
                                Find your next opportunity to learn,
                                connect and experience something new.
                            </p>
                        </div>

                        <div className="floating-card floating-card-top">
                            <span>🚀</span>
                            <div>
                                <strong>Explore</strong>
                                <small>New Opportunities</small>
                            </div>
                        </div>

                        <div className="floating-card floating-card-bottom">
                            <span>✨</span>
                            <div>
                                <strong>Get Inspired</strong>
                                <small>Make Every Moment Count</small>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Categories Section */}
                <section className="categories-section">
                    <div className="section-heading">
                        <span>EXPLORE POSSIBILITIES</span>

                        <h2>Find Events That Match Your Passion</h2>

                        <p>
                            From technical learning to cultural celebrations,
                            discover experiences for every interest.
                        </p>
                    </div>

                    <div className="category-grid">
                        {categories.map((category, index) => (
                            <div
                                className="category-card"
                                key={index}
                                onClick={() => navigate("/events")}
                            >
                                <div className="category-icon">
                                    {category.icon}
                                </div>

                                <h3>{category.title}</h3>

                                <p>{category.description}</p>

                                <span className="category-arrow">
                                    Explore Events →
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Features Section */}
                <section className="features">
                    <div className="section-heading">
                        <span>WHY CHOOSE US?</span>

                        <h2>Everything You Need, In One Place</h2>

                        <p>
                            We make discovering and participating in events
                            simple, convenient and enjoyable.
                        </p>
                    </div>

                    <div className="feature-container">
                        {features.map((feature, index) => (
                            <div className="feature-card" key={index}>
                                <div className="feature-icon">
                                    {feature.icon}
                                </div>

                                <h3>{feature.title}</h3>

                                <p>{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </section>

            </main>
        </>
    );
}

export default Home;
