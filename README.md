# XYZ Events – Event Booking and Management System

XYZ Events is a full-stack event booking and management application designed to simplify event creation, publishing, registration, booking management, and reporting.

The platform supports technical conferences, internal training programs, workshops, webinars, hackathons, and cultural events.

## Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Role-based access control.
- Three user roles: Participant, Organiser, and SuperAdmin.
- Profile management and password changes.

### Participant
- Browse and search published events.
- Filter events by category.
- View event details.
- Book events and join waitlists.
- Cancel bookings.
- View booking history and dashboard statistics.
- Receive in-app notifications.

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

### Additional Features
- Automatic waitlist promotion when a confirmed booking is cancelled.
- Notification management and unread notification counts.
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
├── .gitignore
├── README.md
└── XYZEvents.slnx
```

## Getting Started

### Prerequisites

Install:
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

Configure your SQL Server connection string in the backend configuration.

Ensure the database is available and configure credentials securely.

### 3. Configure Backend Secrets

Use .NET User Secrets for sensitive development settings, including:
- JWT signing key.
- Development seed-account passwords.

Never commit passwords, tokens, or secret keys to GitHub.

### 4. Run the Backend

From the project root:

```bash
dotnet restore
dotnet run --project src/XYZEvents.API --urls "http://localhost:5064"
```

Backend API:

`http://localhost:5064`

Swagger:

`http://localhost:5064/swagger`

### 5. Run the Frontend

Open a separate terminal:

```bash
cd client
npm install
npm run dev
```

Frontend:

`http://localhost:5173`

## User Roles

| Role | Responsibilities |
|---|---|
| Participant | Browse events and manage personal bookings |
| Organiser | Create events and manage event bookings |
| SuperAdmin | Manage users and access reports |

## Future Enhancements

- GitHub Actions CI/CD automation.
- Azure cloud deployment.
- Production environment configuration.
- Additional automated testing.
- Production monitoring and logging.

## Repository

GitHub: https://github.com/purushottam2059/XYZ-Events

## Author

XYZ Events Project

---

*XYZ Events – Simplifying Event Booking and Management.*
