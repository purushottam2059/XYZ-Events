# XYZ Events – Database Architecture

## 1. Database Overview

XYZ Events uses Microsoft SQL Server as its relational database management system.

Entity Framework Core is used as the Object-Relational Mapper (ORM) to interact with the database. It manages database operations, entity mapping, and schema migrations.

The application uses ASP.NET Core Identity for user accounts and role management.

### Database Environments

| Environment | Database |
|---|---|
| Local development | XYZEventsDB |
| Production | XYZEventsDB_Production |
| Production hosting | Azure SQL Database |

The local and production databases are configured separately.

## 2. Database Architecture

The database contains four main application entity types:

- ApplicationUser
- Event
- Booking
- Notification

ASP.NET Core Identity also manages its own supporting tables for users, roles, claims, logins, and related authentication data.

### Database Context

The application's database context is:

`AppDbContext`

Source file:

`src/XYZEvents.Infrastructure/Data/ApplicationDbContext.cs`

The context inherits from:

`IdentityDbContext<ApplicationUser>`

This allows the application to use ASP.NET Core Identity together with its custom application entities.

The following DbSets are registered:

```csharp
public DbSet<Event> Events => Set<Event>();

public DbSet<Booking> Bookings => Set<Booking>();

public DbSet<Notification> Notifications => Set<Notification>();
```

## 3. Main Database Entities

### 3.1 ApplicationUser

Source file:

`src/XYZEvents.Infrastructure/Identity/ApplicationUser.cs`

The `ApplicationUser` class extends ASP.NET Core Identity's `IdentityUser`.

| Property | Description |
|---|---|
| Id | Unique user identifier inherited from IdentityUser |
| UserName | Username inherited from IdentityUser |
| Email | User email inherited from IdentityUser |
| PasswordHash | Hashed password managed by Identity |
| FullName | Full name of the user |
| CreatedAtUtc | Account creation timestamp |

Additional Identity properties are managed by the ASP.NET Core Identity framework.

### 3.2 Event

Source file:

`src/XYZEvents.Domain/Entities/Event.cs`

The Event entity stores information about events created and managed by organisers.

| Property | Data type | Description |
|---|---|---|
| Id | Guid | Primary key |
| Title | string | Event title |
| Description | string | Event description |
| Category | EventCategory | Event category |
| StartDate | DateTimeOffset | Event start date and time |
| EndDate | DateTimeOffset | Event end date and time |
| Location | string | Event location |
| Capacity | int | Maximum event capacity |
| Status | EventStatus | Current event status |
| OrganizerId | string | Identifier of the organiser |
| CreatedAtUtc | DateTimeOffset | Event creation timestamp |

**Database configuration:**

- `Id` is the entity identifier.
- `Title` is required and limited to 200 characters.
- `Location` is required and limited to 300 characters.
- `Category` is stored as a string.
- `Status` is stored as a string.

### 3.3 Booking

Source file:

`src/XYZEvents.Domain/Entities/Booking.cs`

The Booking entity stores information about participant bookings for events.

| Property | Data type | Description |
|---|---|---|
| Id | Guid | Primary key |
| EventId | Guid | Identifier of the booked event |
| ParticipantId | string | Identifier of the participant |
| BookedAtUtc | DateTimeOffset | Booking creation timestamp |
| Status | BookingStatus | Current booking status |

**Database configuration:**

- `Id` is the entity identifier.
- `Status` is stored as a string.
- `EventId` is configured as a foreign key referencing the Event entity.
- Event deletion is restricted when related bookings exist.

### 3.4 Notification

Source file:

`src/XYZEvents.Domain/Entities/Notification.cs`

The Notification entity stores messages and notification information for users.

| Property | Data type | Description |
|---|---|---|
| Id | Guid | Primary key |
| UserId | string | Identifier of the notification recipient |
| Title | string | Notification title |
| Message | string | Notification message |
| Type | string | Notification category |
| IsRead | bool | Indicates whether the notification has been read |
| CreatedAtUtc | DateTimeOffset | Notification creation timestamp |

**Database configuration:**

- `UserId` is required and limited to 450 characters.
- `Title` is required and limited to 200 characters.
- `Message` is required and limited to 1,000 characters.
- `Type` is required and limited to 50 characters.
- `IsRead` defaults to false.
- A composite index is configured on `UserId` and `CreatedAtUtc`.

## 4. Entity Relationships

### 4.1 Event and Booking

An event can have multiple bookings.

Each booking is associated with one event through `EventId`.

**Relationship:** One-to-Many

```text
EVENT
  |
  | 1
  |
  |------------------<
  |
  | Many
BOOKING
```

The relationship is explicitly configured in `AppDbContext`:

```csharp
modelBuilder.Entity<Event>()
    .HasMany<Booking>()
    .WithOne()
    .HasForeignKey(b => b.EventId)
    .OnDelete(DeleteBehavior.Restrict);
```

The `Restrict` delete behavior prevents deletion of an event while related bookings exist.

### 4.2 User and Booking

The Booking entity stores `ParticipantId`, which identifies the participant associated with the booking.

Conceptually, one participant can have multiple bookings.

**Logical relationship:** One-to-Many

The provided `AppDbContext` does not explicitly configure a foreign-key relationship between `ParticipantId` and the Identity user table.

### 4.3 User and Event

The Event entity stores `OrganizerId`, which identifies the organiser responsible for the event.

Conceptually, one organiser can manage multiple events.

**Logical relationship:** One-to-Many

The provided `AppDbContext` does not explicitly configure a foreign-key relationship between `OrganizerId` and the Identity user table.

### 4.4 User and Notification

The Notification entity stores `UserId`, identifying the intended notification recipient.

Conceptually, one user can receive multiple notifications.

**Logical relationship:** One-to-Many

The provided `AppDbContext` configures the `UserId` property and its index but does not explicitly configure an Identity foreign-key relationship.

## 5. Identity Database Tables

Because `AppDbContext` inherits from `IdentityDbContext<ApplicationUser>`, ASP.NET Core Identity manages the authentication and authorization tables.

The standard Identity schema includes:

| Table | Purpose |
|---|---|
| AspNetUsers | Stores user account information |
| AspNetRoles | Stores application roles |
| AspNetUserRoles | Associates users with roles |
| AspNetUserClaims | Stores user claims |
| AspNetRoleClaims | Stores role claims |
| AspNetUserLogins | Stores external login information |
| AspNetUserTokens | Stores authentication-related tokens |

The application uses the following roles:

- Participant
- Organiser
- SuperAdmin

## 6. Database Constraints and Indexes

The application configures several database rules through Entity Framework Core.

| Entity | Property | Configuration |
|---|---|---|
| Event | Title | Required, maximum 200 characters |
| Event | Location | Required, maximum 300 characters |
| Event | Category | Stored as string |
| Event | Status | Stored as string |
| Booking | Status | Stored as string |
| Booking | EventId | Foreign key to Event |
| Booking | Event relationship | Delete restricted |
| Notification | UserId | Required, maximum 450 characters |
| Notification | Title | Required, maximum 200 characters |
| Notification | Message | Required, maximum 1,000 characters |
| Notification | Type | Required, maximum 50 characters |
| Notification | UserId + CreatedAtUtc | Composite index |

## 7. Entity Framework Core Migrations

Entity Framework Core migrations are used to manage changes to the database schema.

Migration files are located in:

`src/XYZEvents.Infrastructure/Data/Migrations/`

The project's migration files include:

| Migration | Purpose indicated by its name |
|---|---|
| InitialCreate | Initial database schema |
| AddIdentity | Identity-related schema changes |
| AddNotifications | Notification-related schema changes |
| AddNotificationsTable | Notification table-related schema changes |

The migration directory also contains:

`AppDbContextModelSnapshot.cs`

This snapshot represents the current EF Core model used for migration comparisons.

### Migration Commands

To inspect available migrations:

```powershell
dotnet ef migrations list --project src/XYZEvents.Infrastructure --startup-project src/XYZEvents.API
```

To create a new migration:

```powershell
dotnet ef migrations add MigrationName --project src/XYZEvents.Infrastructure --startup-project src/XYZEvents.API
```

To apply pending migrations:

```powershell
dotnet ef database update --project src/XYZEvents.Infrastructure --startup-project src/XYZEvents.API
```

Database migrations should be reviewed and tested before being applied to production.

## 8. Database Connection and Configuration

The application retrieves its database connection through configuration.

The backend uses the connection string named:

`DefaultConnection`

The API registers the database context through dependency injection.

The connection configuration is maintained separately for local development and production.

Production database credentials are configured in Azure App Service settings and should never be committed to GitHub.

## 9. Production Database Architecture

The production database is hosted using Azure SQL Database.

| Component | Configuration |
|---|---|
| Azure Resource Group | XYZEvents-RG |
| SQL Server | xyz-events-sql-server |
| Production Database | XYZEventsDB_Production |
| Hosting Platform | Azure SQL Database |

The deployed ASP.NET Core API connects to the production database using its configured connection string.

The local development database remains separate from the production database.

## 10. Database Design Benefits

### Data Organisation
Separate entities organise users, events, bookings, and notifications.

### Data Integrity
Entity Framework Core configuration defines required fields, key relationships, and deletion behaviour.

### Identity Integration
ASP.NET Core Identity provides user account and role management.

### Maintainability
Migrations provide a structured approach to database schema changes.

### Performance
The notification composite index supports queries involving the recipient and notification creation time.

### Environment Separation
Separate local and production databases help isolate development activities from live application data.

---

**Document:** XYZ Events – Database Architecture  
**Database:** Microsoft SQL Server / Azure SQL Database  
**ORM:** Entity Framework Core  
**Identity Framework:** ASP.NET Core Identity  
**Backend:** ASP.NET Core Web API (.NET 10)