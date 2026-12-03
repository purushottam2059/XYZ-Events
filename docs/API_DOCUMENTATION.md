# XYZ Events – API Documentation

## 1. Overview

The XYZ Events REST API provides backend services for event management, event bookings, user authentication, notifications, profile management, and administrative reporting.

The API is developed using ASP.NET Core Web API with Entity Framework Core, SQL Server, ASP.NET Core Identity, and JWT authentication.

### Production API

**Base URL:**

`https://xyz-events-api-ecdzc3a7dce5f7gk.centralindia-01.azurewebsites.net/api`

**Example public endpoint:**

`GET /Events`

### Local Development API

`http://localhost:5064/api`

---

## 2. Authentication and Authorization

The application uses JSON Web Tokens (JWT) for authentication.

After successful login, the API returns a JWT token. Protected endpoints require the token in the HTTP Authorization header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Application Roles

| Role | Permissions |
|---|---|
| Participant | Browse events, book events, manage personal bookings, notifications and profile |
| Organiser | Create and manage own events, view organiser bookings |
| SuperAdmin | Access administrative reports, manage users and roles, and manage events |

### Authorization Summary

- Public endpoints do not require authentication.
- Authenticated endpoints require a valid JWT.
- Role-restricted endpoints require the appropriate application role.
- New registrations are automatically assigned the Participant role. Registration does not allow users to choose their own role.

---

## 3. API Endpoints

All endpoints use the `/api` base path.

### 3.1 Authentication APIs

Controller: `AuthController`

#### Register a new user

- **Method:** POST
- **Endpoint:** `/api/Auth/register`
- **Access:** Public

Request body:

```json
{
  "fullName": "Example Participant",
  "email": "participant@example.com",
  "password": "YourPassword"
}
```

Successful response: `200 OK`

The response contains a success message and registration data.

New users are assigned the Participant role automatically.

Possible responses:
- `200 OK` – Registration successful.
- `400 Bad Request` – Invalid input or registration failure.

#### Login

- **Method:** POST
- **Endpoint:** `/api/Auth/login`
- **Access:** Public

Request body:

```json
{
  "email": "participant@example.com",
  "password": "YourPassword"
}
```

Successful response: `200 OK`

The authentication response contains:

- Token
- User ID
- Full name
- Email
- Assigned roles

Possible responses:
- `200 OK` – Login successful.
- `401 Unauthorized` – Invalid login credentials.

---

### 3.2 Event Management APIs

Controller: `EventsController`

#### Get published events

- **Method:** GET
- **Endpoint:** `/api/Events`
- **Access:** Public

Optional query parameter:

`category` – Filters events by event category.

Example:

`GET /api/Events?category=Workshop`

Response: Published events with a success message.

#### Get event details

- **Method:** GET
- **Endpoint:** `/api/Events/{id}`
- **Access:** Public for published events; conditional access for non-published events.

Example:

`GET /api/Events/00000000-0000-0000-0000-000000000001`

Access rules for non-published events:

- SuperAdmin can view all events.
- Organisers can view their own events.
- Participants can view cancelled events when they have a booking for the event.
- Other users cannot access non-published event details.

Possible responses:
- `200 OK` – Event details retrieved.
- `404 Not Found` – Event not found or not accessible.
- `403 Forbidden` – Access denied in applicable authorization scenarios.

#### Create an event

- **Method:** POST
- **Endpoint:** `/api/Events`
- **Access:** Organiser, SuperAdmin

Request body:

```json
{
  "title": "Technology Workshop",
  "description": "An interactive technology workshop.",
  "category": "Workshop",
  "startDate": "2027-01-15T10:00:00+05:30",
  "endDate": "2027-01-15T16:00:00+05:30",
  "location": "Bhopal",
  "capacity": 100
}
```

The event is created as a Draft initially.

Possible responses:
- `201 Created` – Event created successfully.
- `400 Bad Request` – Invalid event details.
- `401 Unauthorized` – Authentication required.
- `403 Forbidden` – Insufficient permissions.

#### Get organiser events

- **Method:** GET
- **Endpoint:** `/api/Events/my-events`
- **Access:** Organiser, SuperAdmin

Returns events associated with the authenticated organiser account.

#### Publish an event

- **Method:** PUT
- **Endpoint:** `/api/Events/{id}/publish`
- **Access:** Organiser, SuperAdmin

Publishes an existing event.

Possible responses:
- `200 OK` – Event published.
- `400 Bad Request` – Invalid event state or details.
- `403 Forbidden` – User is not authorized to perform the operation.

#### Update an event

- **Method:** PUT
- **Endpoint:** `/api/Events/{id}`
- **Access:** Organiser, SuperAdmin

Uses the same request fields as event creation:

- Title
- Description
- Category
- StartDate
- EndDate
- Location
- Capacity

Possible responses:
- `200 OK` – Event updated.
- `400 Bad Request` – Invalid request.
- `403 Forbidden` – User cannot update the event.

#### Cancel an event

- **Method:** PUT
- **Endpoint:** `/api/Events/{id}/cancel`
- **Access:** Organiser, SuperAdmin

Cancels an existing event.

Possible responses:
- `200 OK` – Event cancelled.
- `400 Bad Request` – Invalid event operation.
- `403 Forbidden` – User cannot cancel the event.

#### Delete a draft event

- **Method:** DELETE
- **Endpoint:** `/api/Events/{id}`
- **Access:** Organiser, SuperAdmin

Deletes an event subject to the service's draft-event and ownership rules.

Possible responses:
- `200 OK` – Event deleted.
- `400 Bad Request` – Invalid deletion request.
- `403 Forbidden` – User is not authorized.

---

### 3.3 Booking APIs

Controller: `BookingsController`

#### Book an event

- **Method:** POST
- **Endpoint:** `/api/Bookings`
- **Access:** Participant

Query parameter:

`eventId` – GUID of the event to book.

Example:

`POST /api/Bookings?eventId=00000000-0000-0000-0000-000000000001`

The participant ID is obtained from the authenticated user's JWT claims.

Successful response includes the booking details.

Possible responses:
- `200 OK` – Booking successful.
- `400 Bad Request` – Booking cannot be completed.
- `401 Unauthorized` – Authentication required.
- `403 Forbidden` – Participant role required.

#### Get my bookings

- **Method:** GET
- **Endpoint:** `/api/Bookings/my-bookings`
- **Access:** Participant

Returns the authenticated participant's booking history.

Possible responses:
- `200 OK` – Booking history retrieved.
- `401 Unauthorized` – Authentication required.
- `403 Forbidden` – Participant role required.

#### Cancel a booking

- **Method:** DELETE
- **Endpoint:** `/api/Bookings/{id}`
- **Access:** Participant

The booking ID is supplied as a GUID in the route.

Possible responses:
- `200 OK` – Booking cancelled.
- `400 Bad Request` – Cancellation cannot be completed.
- `401 Unauthorized` – Authentication required.
- `403 Forbidden` – Participant role required.

#### Get organiser bookings

- **Method:** GET
- **Endpoint:** `/api/Bookings/organiser-bookings`
- **Access:** Organiser, SuperAdmin

Returns booking information associated with the authenticated organiser.

Possible responses:
- `200 OK` – Booking information retrieved.
- `401 Unauthorized` – Authentication required.
- `403 Forbidden` – Insufficient permissions.

---

### 3.4 Notification APIs

Controller: `NotificationsController`

All notification endpoints require authentication.

#### Get my notifications

- **Method:** GET
- **Endpoint:** `/api/Notifications`
- **Access:** Authenticated users

Returns notifications associated with the authenticated user.

Possible responses:
- `200 OK` – Notifications retrieved.
- `401 Unauthorized` – Authentication required.

#### Mark notification as read

- **Method:** PUT
- **Endpoint:** `/api/Notifications/{id}/read`
- **Access:** Authenticated users

Marks the specified notification as read for its owner.

Possible responses:
- `200 OK` – Notification marked as read.
- `404 Not Found` – Notification not found or not accessible to the user.
- `401 Unauthorized` – Authentication required.

---

### 3.5 Profile APIs

Controller: `ProfileController`

All profile endpoints require authentication.

#### Get profile

- **Method:** GET
- **Endpoint:** `/api/Profile`
- **Access:** Authenticated users

Returns the current user's profile information, including:

- User ID
- Full name
- Email
- Phone number
- Account creation date
- Assigned roles

Possible responses:
- `200 OK` – Profile retrieved.
- `401 Unauthorized` – Authentication required.
- `404 Not Found` – User not found.

#### Update profile

- **Method:** PUT
- **Endpoint:** `/api/Profile`
- **Access:** Authenticated users

Request body:

```json
{
  "fullName": "Updated User Name",
  "phoneNumber": "9876543210"
}
```

Full name is required. Phone number is optional.

Possible responses:
- `200 OK` – Profile updated.
- `400 Bad Request` – Invalid profile data or update failure.
- `401 Unauthorized` – Authentication required.
- `404 Not Found` – User not found.

#### Change password

- **Method:** PUT
- **Endpoint:** `/api/Profile/change-password`
- **Access:** Authenticated users

Request body:

```json
{
  "currentPassword": "CurrentPassword",
  "newPassword": "NewPassword"
}
```

Possible responses:
- `200 OK` – Password changed.
- `400 Bad Request` – Missing fields or password validation failure.
- `401 Unauthorized` – Authentication required.
- `404 Not Found` – User not found.

---

### 3.6 Administrative Reporting APIs

Controller: `ReportsController`

All reporting endpoints require the SuperAdmin role.

#### Get dashboard summary

- **Method:** GET
- **Endpoint:** `/api/Reports/dashboard`
- **Access:** SuperAdmin

Returns administrative dashboard statistics.

Possible response: `200 OK`

#### Get event booking report

- **Method:** GET
- **Endpoint:** `/api/Reports/event-bookings`
- **Access:** SuperAdmin

Returns event-wise booking report information.

Possible response: `200 OK`

#### Get events report

- **Method:** GET
- **Endpoint:** `/api/Reports/events`
- **Access:** SuperAdmin

Optional query parameter:

`status` – Filters events by event status.

Example:

`GET /api/Reports/events?status=Cancelled`

Possible responses:
- `200 OK` – Event report retrieved.
- `400 Bad Request` – Invalid event status.
- `401 Unauthorized` – Authentication required.
- `403 Forbidden` – SuperAdmin role required.

#### Get bookings report

- **Method:** GET
- **Endpoint:** `/api/Reports/bookings`
- **Access:** SuperAdmin

Optional query parameter:

`status` – Filters bookings by booking status.

Example:

`GET /api/Reports/bookings?status=Confirmed`

Possible responses:
- `200 OK` – Booking report retrieved.
- `400 Bad Request` – Invalid booking status.
- `401 Unauthorized` – Authentication required.
- `403 Forbidden` – SuperAdmin role required.

---

### 3.7 User Management APIs

Controller: `UsersController`

All user management endpoints require the SuperAdmin role.

#### Get all users

- **Method:** GET
- **Endpoint:** `/api/Users`
- **Access:** SuperAdmin

Optional query parameters:

- `search` – Searches user full name or email.
- `role` – Filters users by assigned role.

Example:

`GET /api/Users?search=test&role=Participant`

Response includes user ID, full name, email, phone number, creation date, and roles.

Possible responses:
- `200 OK` – Users retrieved.
- `401 Unauthorized` – Authentication required.
- `403 Forbidden` – SuperAdmin role required.

#### Get user by ID

- **Method:** GET
- **Endpoint:** `/api/Users/{id}`
- **Access:** SuperAdmin

Returns the details of a specific user.

Possible responses:
- `200 OK` – User details retrieved.
- `401 Unauthorized` – Authentication required.
- `403 Forbidden` – SuperAdmin role required.
- `404 Not Found` – User not found.

#### Update user role

- **Method:** PUT
- **Endpoint:** `/api/Users/{id}/role`
- **Access:** SuperAdmin

Request body:

```json
{
  "role": "Organiser"
}
```

Supported application roles:

- Participant
- Organiser
- SuperAdmin

Security protections include:

- Preventing an administrator from removing their own SuperAdmin role.
- Preventing demotion of the last remaining SuperAdmin.
- Validating the requested role.
- Restoring previous roles if assigning the new role fails.

Possible responses:
- `200 OK` – Role updated successfully.
- `400 Bad Request` – Invalid role or role update rejected.
- `401 Unauthorized` – Authentication required.
- `403 Forbidden` – SuperAdmin role required.
- `404 Not Found` – User not found.
- `500 Internal Server Error` – Role assignment and restoration both failed.

---

## 4. Endpoint Summary

| Controller | Endpoint | Method | Access |
|---|---|---|---|
| Auth | `/api/Auth/register` | POST | Public |
| Auth | `/api/Auth/login` | POST | Public |
| Events | `/api/Events` | GET | Public |
| Events | `/api/Events/{id}` | GET | Conditional |
| Events | `/api/Events` | POST | Organiser, SuperAdmin |
| Events | `/api/Events/my-events` | GET | Organiser, SuperAdmin |
| Events | `/api/Events/{id}/publish` | PUT | Organiser, SuperAdmin |
| Events | `/api/Events/{id}` | PUT | Organiser, SuperAdmin |
| Events | `/api/Events/{id}/cancel` | PUT | Organiser, SuperAdmin |
| Events | `/api/Events/{id}` | DELETE | Organiser, SuperAdmin |
| Bookings | `/api/Bookings` | POST | Participant |
| Bookings | `/api/Bookings/my-bookings` | GET | Participant |
| Bookings | `/api/Bookings/{id}` | DELETE | Participant |
| Bookings | `/api/Bookings/organiser-bookings` | GET | Organiser, SuperAdmin |
| Notifications | `/api/Notifications` | GET | Authenticated |
| Notifications | `/api/Notifications/{id}/read` | PUT | Authenticated |
| Profile | `/api/Profile` | GET | Authenticated |
| Profile | `/api/Profile` | PUT | Authenticated |
| Profile | `/api/Profile/change-password` | PUT | Authenticated |
| Reports | `/api/Reports/dashboard` | GET | SuperAdmin |
| Reports | `/api/Reports/event-bookings` | GET | SuperAdmin |
| Reports | `/api/Reports/events` | GET | SuperAdmin |
| Reports | `/api/Reports/bookings` | GET | SuperAdmin |
| Users | `/api/Users` | GET | SuperAdmin |
| Users | `/api/Users/{id}` | GET | SuperAdmin |
| Users | `/api/Users/{id}/role` | PUT | SuperAdmin |

**Total: 26 endpoint actions.**

---

## 5. Common HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request completed successfully |
| 201 | Resource created successfully |
| 400 | Invalid request or business rule validation failure |
| 401 | Authentication required or invalid credentials |
| 403 | Authenticated user does not have permission |
| 404 | Requested resource not found or not accessible |
| 500 | Unexpected server-side error |

Actual status codes depend on the individual endpoint and its business logic.

---

## 6. Data Formats and Validation

- Request and response bodies use JSON.
- Event and booking identifiers use GUID values.
- Event dates use `DateTimeOffset` values.
- Event categories and statuses are represented as strings in the database.
- Booking statuses are represented as strings in the database.
- Event titles are limited to 200 characters.
- Event locations are limited to 300 characters.
- Event capacity must be between 1 and 100,000.
- Event descriptions are required.
- Event start and end dates are required.
- Password requirements are enforced by ASP.NET Core Identity.

The exact accepted enum values are defined in the project's `XYZEvents.Domain.Enums` namespace.

---

## 7. Technology and Implementation

| Component | Technology |
|---|---|
| API framework | ASP.NET Core Web API |
| Runtime | .NET 10 |
| Authentication | ASP.NET Core Identity |
| Authorization | Role-based authorization |
| Token authentication | JWT Bearer |
| ORM | Entity Framework Core |
| Database | Microsoft SQL Server / Azure SQL |
| Data format | JSON |
| Hosting | Azure App Service |

---

## 8. Production Deployment

The production API is hosted on Azure App Service.

**API Base URL:**

`https://xyz-events-api-ecdzc3a7dce5f7gk.centralindia-01.azurewebsites.net/api`

The frontend is hosted separately using Azure Static Web Apps.

**Frontend URL:**

`https://gray-desert-0dfc2b200.3.azurestaticapps.net`

The API connects to the production Azure SQL database through its configured connection string.

GitHub Actions is used for automated build and deployment workflows.

---

## 9. Developer Notes

1. Use the production base URL for production API requests and the local base URL for local development.
2. Include a valid JWT in the Authorization header when calling protected endpoints.
3. Do not expose JWT tokens, passwords, or database credentials in source control.
4. Registration always assigns the Participant role.
5. Role changes must be performed through the SuperAdmin user management API.
6. Organisers can manage events subject to ownership and service-level business rules.
7. Participants can manage only their own bookings and profile.
8. Use the endpoint-specific response structure when integrating the API with the frontend.

---

**Project:** XYZ Events

**Documentation:** API Documentation

**Backend:** ASP.NET Core Web API (.NET 10)

**Hosting:** Microsoft Azure