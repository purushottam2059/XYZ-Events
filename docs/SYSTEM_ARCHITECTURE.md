# XYZ Events – Technical Architecture

## 1. System Overview

XYZ Events is a full-stack event booking and management application. It allows participants to discover events and manage bookings, organisers to create and manage events, and SuperAdmins to oversee users and system reports.

The application follows a layered backend architecture based on Clean Architecture principles. The frontend is developed using React, the backend uses ASP.NET Core Web API, and SQL Server stores application data.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend API | ASP.NET Core Web API, .NET 10 |
| Backend Architecture | Clean Architecture |
| Authentication | ASP.NET Core Identity, JWT |
| Data Access | Entity Framework Core |
| Database | Microsoft SQL Server |
| Production Database | Azure SQL Database |
| API Communication | HTTP, REST, JSON |
| Source Control | Git, GitHub |
| CI/CD | GitHub Actions |
| Frontend Hosting | Azure Static Web Apps |
| Backend Hosting | Azure App Service |

## 3. High-Level System Architecture

```text
                     USERS
                       |
                       v
               REACT FRONTEND
                   (Vite)
                       |
                HTTP / JSON
                       |
                       v
              ASP.NET CORE WEB API
                       |
                       v
                 APPLICATION
              (DTOs and Use Cases)
                       |
                       v
                    DOMAIN
             (Entities and Enums)
                       ^
                       |
                INFRASTRUCTURE
           (Data, Identity, Services)
                       |
                       v
                  SQL SERVER
                       |
                       v
                 XYZEventsDB
```

The frontend communicates with the backend through REST API endpoints.

The API receives requests and processes them through the application layer. The application and domain layers contain application and business logic, while the infrastructure layer provides database access, identity implementation, and service implementations.

The backend uses dependency injection to connect the required services and infrastructure components.

## 4. Backend Project Structure

The backend solution consists of four separate projects.

### 4.1 XYZEvents.Domain

Contains the core business models and domain concepts.

**Actual folders:**

- `Entities/` – Contains the main business entities.
- `Enums/` – Contains enumeration types used throughout the application.

**Responsibilities:**

- Defines the core business entities.
- Represents event and booking-related concepts.
- Provides domain models independently of database implementation.

### 4.2 XYZEvents.Application

Contains application-level data transfer objects and application-related contracts.

**Actual folders:**

- `DTOs/Auth/` – Authentication-related data transfer objects.
- `DTOs/Bookings/` – Booking-related data transfer objects.
- `DTOs/Events/` – Event-related data transfer objects.

**Responsibilities:**

- Defines request and response DTOs.
- Organises application-level operations and contracts.
- Helps separate API data structures from domain entities.

### 4.3 XYZEvents.Infrastructure

Handles database access, identity implementation, and infrastructure services.

**Actual folders:**

- `Data/` – Database context and data-related configuration.
- `Data/Migrations/` – Entity Framework Core database migrations.
- `Identity/` – ASP.NET Core Identity-related implementation.
- `Services/` – Service implementations used by the application.

**Responsibilities:**

- Implements database connectivity through Entity Framework Core.
- Manages database entities and persistence.
- Provides identity and user management functionality.
- Implements application services that interact with infrastructure.

### 4.4 XYZEvents.API

Acts as the entry point for HTTP requests from the frontend.

**Actual folders:**

- `Controllers/` – Contains API controllers.
- `Extensions/` – Contains application configuration extensions.
- `Properties/` – Contains project launch and development configuration.

**Responsibilities:**

- Exposes REST API endpoints.
- Configures dependency injection.
- Configures authentication and authorization middleware.
- Configures Cross-Origin Resource Sharing (CORS).
- Processes incoming HTTP requests and returns JSON responses.

## 5. Frontend Architecture

The React frontend is maintained separately in the `client/` directory.

It communicates with the backend through Axios.

**Main responsibilities:**

- Rendering application pages and reusable UI components.
- Managing authentication state and JWT-based API requests.
- Providing participant, organiser, and SuperAdmin interfaces.
- Displaying event listings and event details.
- Managing bookings and cancellations.
- Displaying notifications and user profiles.
- Providing administration and reporting interfaces.
- Handling navigation and role-based route protection.

## 6. Authentication and Authorization Architecture

XYZ Events uses ASP.NET Core Identity and JSON Web Tokens (JWT) for authentication.

### Authentication Process

1. A user registers through the frontend.
2. The backend validates the registration information.
3. New accounts are assigned the Participant role by default.
4. The user logs in using their registered credentials.
5. The backend validates the credentials.
6. A JWT is generated and returned to the frontend.
7. The frontend stores the authentication token and attaches it to protected API requests.
8. The backend validates the token before allowing access to protected endpoints.

### User Roles

| Role | Responsibilities |
|---|---|
| Participant | Browse events, book events, manage bookings, and view notifications. |
| Organiser | Create, update, publish, and manage events and bookings. |
| SuperAdmin | Manage users, assign roles, and access administrative reports. |

Authorization is enforced on the backend using role-based authorization policies and controller attributes. Frontend route protection provides an additional navigation safeguard.

## 7. Database Architecture

The application uses Microsoft SQL Server for persistent data storage.

The database stores information related to:

- User accounts and identity.
- Application roles.
- Events.
- Event bookings.
- Notifications.

Entity Framework Core is used for database operations and migrations.

The production environment uses Azure SQL Database, configured separately from the local development database.

## 8. Production Hosting Architecture

The production application is deployed using Microsoft Azure.

| Component | Azure Service |
|---|---|
| React frontend | Azure Static Web Apps |
| ASP.NET Core backend | Azure App Service |
| Production database | Azure SQL Database |
| Source code repository | GitHub |
| Build and deployment automation | GitHub Actions |

### Production Application URLs

**Frontend:**

https://gray-desert-0dfc2b200.3.azurestaticapps.net

**Backend – Published Events API:**

https://xyz-events-api-ecdzc3a7dce5f7gk.centralindia-01.azurewebsites.net/api/Events

The frontend communicates with the deployed backend through HTTPS requests. The backend connects to the production database using its configured connection string.

Sensitive configuration values are maintained in the hosting environment rather than committed to the source code repository.

## 9. CI/CD Architecture

GitHub Actions automates the application's build and deployment workflows.

The CI workflow performs:

- Frontend dependency installation.
- Frontend production build.
- Backend dependency restoration.
- Backend compilation.

Separate deployment workflows handle:

- Backend deployment to Azure App Service.
- Frontend deployment to Azure Static Web Apps.

The workflows are integrated with the GitHub repository and support automated deployment when changes are pushed to the configured branch.

## 10. Architecture Benefits

### Separation of Concerns
Each backend project has a defined responsibility, making the application easier to understand and maintain.

### Maintainability
The layered structure helps organise changes within the appropriate project.

### Security
ASP.NET Core Identity, JWT authentication, and role-based authorization protect application operations.

### Scalability
The frontend, backend, and database are deployed as separate components.

### Reliability
SQL Server provides persistent data storage, while application validation and authorization help protect data operations.

### Automation
GitHub Actions automates build and deployment workflows, reducing repetitive manual work.

---

**Document:** XYZ Events – Technical Architecture  
**Backend Framework:** .NET 10  
**Frontend Framework:** React + Vite  
**Database:** SQL Server / Azure SQL Database  
**Deployment Platform:** Microsoft Azure