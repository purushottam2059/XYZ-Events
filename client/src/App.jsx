
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";

import CreateEvent from "./pages/CreateEvent";
import OrganiserDashboard from "./pages/OrganiserDashboard";
import Notifications from "./pages/Notifications";
import MyBookings from "./pages/MyBookings";
import ParticipantDashboard from "./pages/ParticipantDashboard";
import Register from "./pages/Register";
import Login from "./pages/Login";
import MyEvents from "./pages/MyEvents";
import EditEvent from "./pages/EditEvent";
import OrganiserBookings from "./pages/OrganiserBookings";
import AdminDashboard from "./pages/AdminDashboard";
import UserManagement from "./pages/UserManagement";
import Profile from "./pages/Profile";
import AdminReports from "./pages/AdminReports";

import Home from "./pages/Home";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/events" element={<Events />} />
                <Route path="/events/:id" element={<EventDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Participant Routes */}
                <Route
                    path="/participant/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["Participant"]}>
                            <ParticipantDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-bookings"
                    element={
                        <ProtectedRoute allowedRoles={["Participant"]}>
                            <MyBookings />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/notifications"
                    element={
                        <ProtectedRoute allowedRoles={["Participant", "Organiser", "SuperAdmin"]}>
                            <Notifications />
                        </ProtectedRoute>
                    }
                />

                {/* Organiser Routes */}
                <Route
                    path="/organiser/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["Organiser"]}>
                            <OrganiserDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/organiser/create-event"
                    element={
                        <ProtectedRoute allowedRoles={["Organiser"]}>
                            <CreateEvent />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/organiser/events"
                    element={
                        <ProtectedRoute allowedRoles={["Organiser"]}>
                            <MyEvents />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/organiser/edit-event/:id"
                    element={
                        <ProtectedRoute allowedRoles={["Organiser"]}>
                            <EditEvent />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/organiser/bookings"
                    element={
                        <ProtectedRoute allowedRoles={["Organiser"]}>
                            <OrganiserBookings />
                        </ProtectedRoute>
                    }
                />

                {/* SuperAdmin Routes */}
                <Route
                    path="/admin/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["SuperAdmin"]}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/users"
                    element={
                        <ProtectedRoute allowedRoles={["SuperAdmin"]}>
                            <UserManagement />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/reports"
                    element={
                        <ProtectedRoute allowedRoles={["SuperAdmin"]}>
                            <AdminReports />
                        </ProtectedRoute>
                    }
                />

                {/* Shared Authenticated Route */}
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute allowedRoles={["Participant", "Organiser", "SuperAdmin"]}>
                            <Profile />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
