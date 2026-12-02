
using Microsoft.EntityFrameworkCore;
using XYZEvents.Application.DTOs.Events;
using XYZEvents.Domain.Entities;
using XYZEvents.Domain.Enums;
using XYZEvents.Infrastructure.Data;

namespace XYZEvents.Infrastructure.Services;

public class EventService
{
    private readonly AppDbContext _context;
    private readonly NotificationService _notificationService;

    public EventService(
        AppDbContext context,
        NotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    // Create a new event
    public async Task<Event> CreateEventAsync(
        CreateEventRequest request,
        string organizerId)
    {
        if (string.IsNullOrWhiteSpace(organizerId))
            throw new ArgumentException("Organizer identity is required.");

        if (request.EndDate <= request.StartDate)
            throw new ArgumentException("End date must be later than start date.");

        if (request.StartDate <= DateTimeOffset.UtcNow)
            throw new ArgumentException("Event start date must be in the future.");

        if (request.Capacity <= 0)
            throw new ArgumentException("Capacity must be greater than zero.");

        var newEvent = new Event
        {
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Category = request.Category,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            Location = request.Location.Trim(),
            Capacity = request.Capacity,
            Status = EventStatus.Draft,
            OrganizerId = organizerId,
            CreatedAtUtc = DateTimeOffset.UtcNow
        };

        await _context.Events.AddAsync(newEvent);
        await _context.SaveChangesAsync();

        return newEvent;
    }

    // Get all published events
    public async Task<List<Event>> GetPublishedEventsAsync(
        EventCategory? category = null)
    {
        var query = _context.Events
            .AsNoTracking()
            .Where(e => e.Status == EventStatus.Published);

        if (category.HasValue)
            query = query.Where(e => e.Category == category.Value);

        return await query
            .OrderBy(e => e.StartDate)
            .ToListAsync();
    }

    // Get a specific event by ID
    public async Task<Event?> GetEventByIdAsync(Guid eventId)
    {
        return await _context.Events
            .AsNoTracking()
            .FirstOrDefaultAsync(e => e.Id == eventId);
    }

    // Check whether a participant has a booking record for an event
    public async Task<bool> HasParticipantBookingAsync(
        Guid eventId,
        string participantId)
    {
        return await _context.Bookings
            .AnyAsync(b =>
                b.EventId == eventId &&
                b.ParticipantId == participantId);
    }

    // Get all events created by a specific organiser
    public async Task<List<Event>> GetOrganizerEventsAsync(
        string organizerId)
    {
        if (string.IsNullOrWhiteSpace(organizerId))
            throw new ArgumentException("Organizer identity is required.");

        return await _context.Events
            .AsNoTracking()
            .Where(e => e.OrganizerId == organizerId)
            .OrderByDescending(e => e.CreatedAtUtc)
            .ToListAsync();
    }

    // Publish an event
    public async Task<Event> PublishEventAsync(
        Guid eventId,
        string organizerId)
    {
        var existingEvent = await _context.Events
            .FirstOrDefaultAsync(e => e.Id == eventId);

        if (existingEvent == null)
            throw new ArgumentException("Event not found.");

        if (existingEvent.OrganizerId != organizerId)
            throw new UnauthorizedAccessException(
                "You can only publish your own events.");

        if (existingEvent.Status != EventStatus.Draft)
            throw new ArgumentException("Only draft events can be published.");

        if (existingEvent.StartDate <= DateTimeOffset.UtcNow)
            throw new ArgumentException("Past events cannot be published.");

        existingEvent.Status = EventStatus.Published;

        await _context.SaveChangesAsync();
        return existingEvent;
    }

    // Update an existing event
    public async Task<Event> UpdateEventAsync(
        Guid eventId,
        UpdateEventRequest request,
        string organizerId)
    {
        var existingEvent = await _context.Events
            .FirstOrDefaultAsync(e => e.Id == eventId);

        if (existingEvent == null)
            throw new ArgumentException("Event not found.");

        if (existingEvent.OrganizerId != organizerId)
            throw new UnauthorizedAccessException(
                "You can only update your own events.");

        if (existingEvent.Status == EventStatus.Cancelled ||
            existingEvent.Status == EventStatus.Completed)
            throw new ArgumentException(
                "Cancelled or completed events cannot be updated.");

        if (request.EndDate <= request.StartDate)
            throw new ArgumentException("End date must be later than start date.");

        if (request.StartDate <= DateTimeOffset.UtcNow)
            throw new ArgumentException("Event start date must be in the future.");

        if (request.Capacity <= 0)
            throw new ArgumentException("Capacity must be greater than zero.");

        var confirmedBookings = await _context.Bookings
            .CountAsync(b =>
                b.EventId == eventId &&
                b.Status == BookingStatus.Confirmed);

        if (request.Capacity < confirmedBookings)
            throw new ArgumentException(
                "Capacity cannot be less than confirmed bookings.");

        existingEvent.Title = request.Title.Trim();
        existingEvent.Description = request.Description.Trim();
        existingEvent.Category = request.Category;
        existingEvent.StartDate = request.StartDate;
        existingEvent.EndDate = request.EndDate;
        existingEvent.Location = request.Location.Trim();
        existingEvent.Capacity = request.Capacity;

        await _context.SaveChangesAsync();
        return existingEvent;
    }

    // Cancel an existing event
    public async Task<Event> CancelEventAsync(
        Guid eventId,
        string organizerId)
    {
        var existingEvent = await _context.Events
            .FirstOrDefaultAsync(e => e.Id == eventId);

        if (existingEvent == null)
            throw new ArgumentException("Event not found.");

        if (existingEvent.OrganizerId != organizerId)
            throw new UnauthorizedAccessException(
                "You can only cancel your own events.");

        if (existingEvent.Status == EventStatus.Cancelled)
            throw new ArgumentException("Event is already cancelled.");

        if (existingEvent.Status == EventStatus.Completed)
            throw new ArgumentException("Completed events cannot be cancelled.");

        existingEvent.Status = EventStatus.Cancelled;

        var participants = await _context.Bookings
            .Where(b =>
                b.EventId == eventId &&
                (b.Status == BookingStatus.Confirmed ||
                 b.Status == BookingStatus.Waitlisted))
            .Select(b => b.ParticipantId)
            .Distinct()
            .ToListAsync();

        await _context.SaveChangesAsync();

        foreach (var participantId in participants)
        {
            await _notificationService.CreateNotificationAsync(
                participantId,
                "Event Cancelled",
                $"The event '{existingEvent.Title}' has been cancelled by the organiser.",
                "EventCancelled");
        }

        return existingEvent;
    }

    // Delete a draft event
    public async Task<bool> DeleteEventAsync(
        Guid eventId,
        string userId,
        bool isSuperAdmin = false)
    {
        var existingEvent = await _context.Events
            .FirstOrDefaultAsync(e => e.Id == eventId);

        if (existingEvent == null)
            throw new ArgumentException("Event not found.");

        if (!isSuperAdmin && existingEvent.OrganizerId != userId)
            throw new UnauthorizedAccessException(
                "You can only delete your own events.");

        if (existingEvent.Status != EventStatus.Draft)
            throw new ArgumentException(
                "Only draft events can be deleted.");

        var hasBookings = await _context.Bookings
            .AnyAsync(b => b.EventId == eventId);

        if (hasBookings)
            throw new ArgumentException(
                "Events with booking records cannot be deleted.");

        _context.Events.Remove(existingEvent);
        await _context.SaveChangesAsync();

        return true;
    }
}
