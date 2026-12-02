
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./Profile.css";

function Profile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);

    const [formData, setFormData] = useState({
        fullName: "",
        phoneNumber: ""
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    // Check authentication before loading profile
    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login", { replace: true });
            return;
        }

        fetchProfile();
    }, [navigate]);

    const fetchProfile = async () => {
        try {
            const response = await api.get("/Profile");
            const data = response.data.data;

            setProfile(data);

            setFormData({
                fullName: data.fullName || "",
                phoneNumber: data.phoneNumber || ""
            });

            setError("");

        } catch (err) {
            console.error(err);

            // Redirect if authentication is invalid or expired
            if (err.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                localStorage.removeItem("role");

                navigate("/login", { replace: true });
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to load profile."
            );

        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        try {
            setSaving(true);

            await api.put("/Profile", {
                fullName: formData.fullName,
                phoneNumber: formData.phoneNumber
            });

            setMessage("Profile updated successfully.");
            await fetchProfile();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        setPasswordMessage("");
        setPasswordError("");

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError(
                "New password and confirm password do not match."
            );
            return;
        }

        if (
            !passwordData.currentPassword.trim() ||
            !passwordData.newPassword ||
            !passwordData.confirmPassword
        ) {
            setPasswordError("Please fill in all password fields.");
            return;
        }

        try {
            setChangingPassword(true);

            const response = await api.put(
                "/Profile/change-password",
                {
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword
                }
            );

            setPasswordMessage(
                response.data.message ||
                "Password changed successfully."
            );

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

        } catch (err) {
            const errors = err.response?.data?.errors;

            setPasswordError(
                Array.isArray(errors)
                    ? errors.join(", ")
                    : err.response?.data?.message ||
                      "Unable to change password."
            );
        } finally {
            setChangingPassword(false);
        }
    };

    // Prevent profile content from rendering while redirecting
    if (!localStorage.getItem("token")) {
        return null;
    }

    if (loading) {
        return <p>Loading profile...</p>;
    }

    if (!profile) {
        return (
            <div className="profile-page">
                <Navbar />
                <p>{error || "Profile information unavailable."}</p>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <Navbar />

            <div className="profile-container">
                <h1>My Profile</h1>
                <p>View and manage your account information.</p>

                <div className="profile-card">
                    <h2>Personal Information</h2>

                    {message && (
                        <div className="profile-success">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="profile-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                        />

                        <label>Email Address</label>
                        <input
                            type="email"
                            value={profile.email || ""}
                            disabled
                        />

                        <label>Phone Number</label>
                        <input
                            type="tel"
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                        />

                        <label>Account Role</label>
                        <input
                            type="text"
                            value={profile.roles?.join(", ") || ""}
                            disabled
                        />

                        <button type="submit" disabled={saving}>
                            {saving ? "Saving..." : "Update Profile"}
                        </button>
                    </form>
                </div>

                <div className="profile-card password-card">
                    <h2>Change Password</h2>

                    {passwordMessage && (
                        <div className="profile-success">
                            {passwordMessage}
                        </div>
                    )}

                    {passwordError && (
                        <div className="profile-error">
                            {passwordError}
                        </div>
                    )}

                    <form onSubmit={handlePasswordSubmit}>
                        <label>Current Password</label>
                        <input
                            type="password"
                            name="currentPassword"
                            value={passwordData.currentPassword}
                            onChange={handlePasswordChange}
                            required
                        />

                        <label>New Password</label>
                        <input
                            type="password"
                            name="newPassword"
                            value={passwordData.newPassword}
                            onChange={handlePasswordChange}
                            required
                        />

                        <label>Confirm New Password</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={passwordData.confirmPassword}
                            onChange={handlePasswordChange}
                            required
                        />

                        <button
                            type="submit"
                            disabled={changingPassword}
                        >
                            {changingPassword
                                ? "Changing Password..."
                                : "Change Password"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Profile;
