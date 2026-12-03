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
├── Domain Layer
│
└── Infrastructure Layer
        │
        ├── ASP.NET Core Identity
        ├── Entity Framework Core
        └── SQL Server Database
```

### Backend Projects

| Project | Responsibility |
|---|---|
| XYZEvents.API | API controllers, authentication and HTTP requests |
| XYZEvents.Application | Application services, DTOs and business operations |
| XYZEvents.Domain | Core domain entities and business models |
| XYZEvents.Infrastructure | Database access, Identity and service implementations |

## Project Structure

```text
XYZ Events/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── ...
│
├── src/
│   ├── XYZEvents.API/
│   ├── XYZEvents.Application/
│   ├── XYZEvents.Domain/
│   └── XYZEvents.Infrastructure/
│
├── .github/
│   └── workflows/
│
├── screenshots/
├── .gitignore
├── README.md
└── XYZEvents.slnx
```

## Getting Started

### Prerequisites

Install the following:

- .NET 10 SDK
- Node.js and npm
- Microsoft SQL Server
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/purushottam2059/XYZ-Events.git
cd XYZ-Events
```

### 2. Configure the Database

- Configure your SQL Server connection string in the backend configuration.
- Ensure the database is available.
- Apply the required Entity Framework Core migrations if setting up a fresh database.
- Use secure configuration for database credentials.

### 3. Configure Backend Secrets

Use .NET User Secrets or environment variables for sensitive development settings, including:

- Database connection string.
- JWT signing key.
- JWT issuer and audience.
- Development seed-account passwords, if applicable.

Never commit passwords, access tokens, connection strings containing credentials, or secret keys to GitHub.

### 4. Run the Backend

From the project root:

```bash
dotnet restore
dotnet run --project src/XYZEvents.API --urls "http://localhost:5064"
```

Local backend:

`http://localhost:5064`

Swagger UI is available in the Development environment:

`http://localhost:5064/swagger`

### 5. Run the Frontend

Open a separate terminal:

```bash
cd client
npm install
npm run dev
```

Local frontend:

`http://localhost:5173`

Ensure the frontend API configuration points to your running backend.

## User Roles

| Role | Responsibilities |
|---|---|
| Participant | Browse events and manage personal bookings |
| Organiser | Create events and manage event bookings |
| SuperAdmin | Manage users and access reports |

## CI/CD and Deployment

The project uses GitHub Actions for automated build and deployment workflows.

- **CI workflow:** Builds and verifies the frontend and backend.
- **Azure Static Web Apps workflow:** Builds and deploys the React frontend.
- **Azure App Service workflow:** Builds and deploys the ASP.NET Core backend.

### Production Infrastructure

| Component | Hosting Service |
|---|---|
| React Frontend | Azure Static Web Apps |
| ASP.NET Core API | Azure App Service |
| Production Database | Azure SQL Database |
| Source Code | GitHub |
| Automation | GitHub Actions |

The frontend communicates with the deployed backend API over HTTPS.

## Future Enhancements

Potential improvements for future versions:

- Automated unit and integration testing.
- Email notifications and reminders.
- Advanced analytics and reporting.
- Enhanced application monitoring.
- Additional event management capabilities.

## Repository

GitHub: https://github.com/purushottam2059/XYZ-Events

## Author

XYZ Events Project

---

*XYZ Events – Simplifying Event Booking and Management.*
