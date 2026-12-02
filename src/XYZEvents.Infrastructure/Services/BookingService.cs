
using XYZEvents.Application.DTOs.Bookings;
using Microsoft.EntityFrameworkCore;
using XYZEvents.Domain.Entities;
using XYZEvents.Domain.Enums;
using XYZEvents.Infrastructure.Data;

namespace XYZEvents.Infrastructure.Services;

public class BookingService
{
    private readonly AppDbContext _context;
    private readonly NotificationService _notificationService;

    public BookingService(
        AppDbContext context,
        NotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    // Book an event or join its waitlist
    public async Task<(bool Success, string Message, Booking? Data)>
        BookEventAsync(Guid eventId, string participantId)
    {
        var eventItem = await _context.Events
            .FirstOrDefaultAsync(e => e.Id == eventId);

        if (eventItem == null)
            return (false, "Event not found.", null);

        if (eventItem.Status != EventStatus.Published)
            return (false, "This event is not available for booking.", null);

        var existingBooking = await _context.Bookings
            .FirstOrDefaultAsync(b =>
                b.EventId == eventId &&
                b.ParticipantId == participantId &&
                b.Status != BookingStatus.Cancelled);

        if (existingBooking != null)
            return (false, "You already have an active booking for this event.", null);

        var confirmedCount = await _context.Bookings
            .CountAsync(b =>
                b.EventId == eventId &&
                b.Status == BookingStatus.Confirmed);

        var booking = new Booking
        {
            EventId = eventId,
            ParticipantId = participantId,
            BookedAtUtc = DateTimeOffset.UtcNow,
            Status = confirmedCount < eventItem.Capacity
                ? BookingStatus.Confirmed
                : BookingStatus.Waitlisted
        };

        _context.Bookings.Add(booking);
        await _context.SaveChangesAsync();

        // Send booking notification
        if (booking.Status == BookingStatus.Confirmed)
        {
            await _notificationService.CreateNotificationAsync(
                participantId,
                "Booking Confirmed",
                $"Your booking for '{eventItem.Title}' has been confirmed.",
                "BookingConfirmed");
        }
        else
        {
            await _notificationService.CreateNotificationAsync(
                participantId,
                "Added to Waitlist",
                $"'{eventItem.Title}' is full. You have been added to the waitlist.",
                "Waitlisted");
        }

        return booking.Status == BookingStatus.Confirmed
            ? (true, "Event booked successfully.", booking)
            : (true, "Event is full. You have been added to the waitlist.", booking);
    }

    // Cancel a booking
    public async Task<(bool Success, string Message)> CancelBookingAsync(
        Guid bookingId, string participantId)
    {
        var booking = await _context.Bookings
            .FirstOrDefaultAsync(b =>
                b.Id == bookingId &&
                b.ParticipantId == participantId);

        if (booking == null)
            return (false, "Booking not found.");

        if (booking.Status == BookingStatus.Cancelled)
            return (false, "This booking is already cancelled.");

        var eventItem = await _context.Events
            .FirstOrDefaultAsync(e => e.Id == booking.EventId);

        if (eventItem == null)
            return (false, "Associated event not found.");

        bool wasConfirmed = booking.Status == BookingStatus.Confirmed;

        booking.Status = BookingStatus.Cancelled;

        Booking? promotedBooking = null;

        // Promote the oldest waitlisted participant
        if (wasConfirmed)
        {
            promotedBooking = await _context.Bookings
                .Where(b =>
                    b.EventId == booking.EventId &&
                    b.Status == BookingStatus.Waitlisted)
                .OrderBy(b => b.BookedAtUtc)
                .FirstOrDefaultAsync();

            if (promotedBooking != null)
            {
                promotedBooking.Status = BookingStatus.Confirmed;
            }
        }

        await _context.SaveChangesAsync();

        // Notify the participant who cancelled
        await _notificationService.CreateNotificationAsync(
            participantId,
            "Booking Cancelled",
            $"Your booking for '{eventItem.Title}' has been cancelled.",
            "BookingCancelled");

        // Notify promoted participant
        if (promotedBooking != null)
        {
            await _notificationService.CreateNotificationAsync(
                promotedBooking.ParticipantId,
                "Booking Confirmed",
                $"A place is now available! Your waitlisted booking for '{eventItem.Title}' has been confirmed.",
                "WaitlistPromoted");
        }

        return (true, "Booking cancelled successfully.");
    }

    // View a participant's booking history with event details
    public async Task<List<BookingHistoryResponse>> GetMyBookingsAsync(
        string participantId)
    {
        return await (
            from booking in _context.Bookings
            join eventItem in _context.Events
                on booking.EventId equals eventItem.Id
            where booking.ParticipantId == participantId
            orderby booking.BookedAtUtc descending
            select new BookingHistoryResponse
            {
                Id = booking.Id,
                EventId = booking.EventId,
                EventTitle = eventItem.Title,
                EventCategory = eventItem.Category.ToString(),
                EventDescription = eventItem.Description,
                EventLocation = eventItem.Location,
                EventStartDate = eventItem.StartDate,
                EventStatus = eventItem.Status.ToString(),
                BookedAtUtc = booking.BookedAtUtc,
                Status = booking.Status.ToString()
            }
        ).ToListAsync();
    }

    // Get bookings for all events created by an organiser
    public async Task<List<OrganiserBookingResponse>>
        GetOrganiserBookingsAsync(string organiserId)
    {
        return await (
            from booking in _context.Bookings
            join eventItem in _context.Events
                on booking.EventId equals eventItem.Id
            join user in _context.Users
                on booking.ParticipantId equals user.Id
            where eventItem.OrganizerId == organiserId
            orderby booking.BookedAtUtc descending
            select new OrganiserBookingResponse
            {
                BookingId = booking.Id,
                EventId = eventItem.Id,
                EventTitle = eventItem.Title,
                ParticipantId = user.Id,
                ParticipantName = user.FullName,
                ParticipantEmail = user.Email ?? string.Empty,
                BookedAtUtc = booking.BookedAtUtc,
                Status = booking.Status.ToString()
            }
        ).ToListAsync();
    }
}
