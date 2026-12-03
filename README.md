# XYZ Events – Event Booking and Management System

XYZ Events is a full-stack event booking and management platform designed to simplify event creation, publishing, registration, booking management, and reporting.

The platform supports technical conferences, internal training programs, workshops, webinars, hackathons, and cultural events.

## Live Application

- **Frontend:** https://gray-desert-0dfc2b200.3.azurestaticapps.net
- **Backend API:** https://xyz-events-api-ecdzc3a7dce5f7gk.centralindia-01.azurewebsites.net
- **GitHub Repository:** https://github.com/purushottam2059/XYZ-Events

## Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Role-based access control.
- Three user roles: Participant, Organiser, and SuperAdmin.
- Profile management.
- Secure backend authorization.

### Participant
- Browse and search published events.
- Filter events by category.
- View event details.
- Book events and join waitlists.
- Cancel bookings.
- View booking history and dashboard statistics.
- Receive and manage in-app notifications.

### Organiser
- Create, edit, and manage events.
- Save events as drafts.
- Publish and cancel events.
- View event-specific bookings.
- Monitor confirmed and waitlisted participants.
- Track booking statistics.

### SuperAdmin
- View application dashboard and statistics.
- Manage users and user roles.
- Access event and booking reports.
- Monitor platform activity.
- Manage user permissions.

### Additional Features
- Automatic waitlist promotion when a confirmed booking is cancelled.
- Notification management and unread notification counts.
- Registration and role-assignment safeguards.
- Protection against removing the last SuperAdmin.
- Form validation and error handling.
- Responsive user interface.
- Protected frontend routes and backend API authorization.

## Application Screenshots

### Home Page
![XYZ Events Home Page](screenshots/home.png)

### Events Page
![XYZ Events Listing](screenshots/events.png)

### SuperAdmin Dashboard
![SuperAdmin Dashboard](screenshots/admin-dashboard.png)

### Organiser Dashboard
![Organiser Dashboard](screenshots/organiser-dashboard.png)

### Participant Dashboard
![Participant Dashboard](screenshots/participant-dashboard.png)

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, HTML5, CSS3 |
| Routing | React Router |
| API Communication | Axios |
| Backend | C#, ASP.NET Core Web API (.NET 10) |
| Architecture | Clean Architecture |
| Authentication | ASP.NET Core Identity, JWT |
| ORM | Entity Framework Core |
| Database | Microsoft SQL Server |
| Version Control | Git, GitHub |
| CI/CD | GitHub Actions |
| Frontend Hosting | Azure Static Web Apps |
| Backend Hosting | Azure App Service |
| Database Hosting | Azure SQL Database |

## System Architecture

The application follows Clean Architecture and separates responsibilities into four backend projects.

```text
XYZ Events
│
├── React Frontend (Vite)
│       │
│       └── Axios HTTP Requests
│               │
│               ▼
├── ASP.NET Core Web API
│       │
│       ▼
├── Application Layer
│       │
│       ▼
