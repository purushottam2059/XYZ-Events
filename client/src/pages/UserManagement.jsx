
import React, { useEffect, useRef, useState } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./UserManagement.css";

function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);
    const [message, setMessage] = useState("");

    const userDetailsRef = useRef(null);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/Users", {
                params: {
                    search: search || undefined,
                    role: role || undefined
                }
            });

            setUsers(response.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load users.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [search, role]);

    // Automatically scroll to user details when selected
    useEffect(() => {
        if (selectedUser && userDetailsRef.current) {
            userDetailsRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    }, [selectedUser]);

    const viewUser = async (id) => {
        try {
            setError("");
            setMessage("");

            const response = await api.get(`/Users/${id}`);
            setSelectedUser(response.data.data);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load user details.");
        }
    };

    const updateRole = async (id, newRole) => {
        try {
            await api.put(`/Users/${id}/role`, {
                role: newRole
            });

            setMessage("User role updated successfully.");
            setSelectedUser(null);
            await fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update user role.");
        }
    };

    return (
        <div className="user-management">
            <Navbar />

            <div className="user-management-container">
                <h1>User Management</h1>
                <p>View and manage registered users and their roles.</p>

                {message && <div className="success-message">{message}</div>}
                {error && <div className="error-message">{error}</div>}

                <div className="user-filters">
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                    >
                        <option value="">All Roles</option>
                        <option value="SuperAdmin">SuperAdmin</option>
                        <option value="Organiser">Organiser</option>
                        <option value="Participant">Participant</option>
                    </select>
                </div>

                {loading ? (
                    <p>Loading users...</p>
                ) : users.length === 0 ? (
                    <p>No users found.</p>
                ) : (
                    <div className="users-table-wrapper">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>Full Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Role</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id}>
                                        <td>{user.fullName}</td>
                                        <td>{user.email}</td>
                                        <td>{user.phoneNumber || "N/A"}</td>
                                        <td>
                                            {user.roles?.join(", ") || "No role"}
                                        </td>
                                        <td>
                                            <button onClick={() => viewUser(user.id)}>
                                                View / Manage
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {selectedUser && (
                    <div
                        className="user-details-card"
                        ref={userDetailsRef}
                    >
                        <h2>User Details</h2>

                        <p><strong>Name:</strong> {selectedUser.fullName}</p>
                        <p><strong>Email:</strong> {selectedUser.email}</p>
                        <p><strong>Phone:</strong> {selectedUser.phoneNumber || "N/A"}</p>
                        <p><strong>Current Role:</strong> {selectedUser.roles?.join(", ")}</p>

                        <label>Change User Role</label>

                        <select
                            value={selectedUser.roles?.[0] || ""}
                            onChange={(e) => updateRole(selectedUser.id, e.target.value)}
                        >
                            <option value="Participant">Participant</option>
                            <option value="Organiser">Organiser</option>
                            <option value="SuperAdmin">SuperAdmin</option>
                        </select>

                        <button onClick={() => setSelectedUser(null)}>
                            Close
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default UserManagement;
