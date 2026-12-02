using Microsoft.EntityFrameworkCore;
using XYZEvents.Domain.Enums;
using XYZEvents.Infrastructure.Data;

namespace XYZEvents.Infrastructure.Services;

public class ReportService
{
    private readonly AppDbContext _context;

    public ReportService(AppDbContext context)
    {
        _context = context;
    }

    // Get overall event and booking statistics
    public async Task<object> GetDashboardSummaryAsync()
    {
        var totalEvents = await _context.Events.CountAsync();

        var publishedEvents = await _context.Events.CountAsync(
            e => e.Status == EventStatus.Published);

        var cancelledEvents = await _context.Events.CountAsync(
            e => e.Status == EventStatus.Cancelled);

        var completedEvents = await _context.Events.CountAsync(
            e => e.Status == EventStatus.Completed);

        var totalBookings = await _context.Bookings.CountAsync();

        var confirmedBookings = await _context.Bookings.CountAsync(
            b => b.Status == BookingStatus.Confirmed);

        var waitlistedBookings = await _context.Bookings.CountAsync(
            b => b.Status == BookingStatus.Waitlisted);

        var cancelledBookings = await _context.Bookings.CountAsync(
            b => b.Status == BookingStatus.Cancelled);

        return new
        {
            TotalEvents = totalEvents,
            PublishedEvents = publishedEvents,
            CancelledEvents = cancelledEvents,
            CompletedEvents = completedEvents,
            TotalBookings = totalBookings,
            ConfirmedBookings = confirmedBookings,
            WaitlistedBookings = waitlistedBookings,
            CancelledBookings = cancelledBookings
        };
    }

    // Get event-wise booking report
    public async Task<object> GetEventBookingReportAsync()
    {
        var report = await _context.Events
            .AsNoTracking()
            .Select(e => new
            {
                EventId = e.Id,
                EventTitle = e.Title,
                Category = e.Category.ToString(),
                Status = e.Status.ToString(),
                Capacity = e.Capacity,

                TotalBookings = _context.Bookings.Count(
                    b => b.EventId == e.Id),

                ConfirmedBookings = _context.Bookings.Count(
                    b => b.EventId == e.Id &&
                         b.Status == BookingStatus.Confirmed),

                WaitlistedBookings = _context.Bookings.Count(
                    b => b.EventId == e.Id &&
                         b.Status == BookingStatus.Waitlisted),

                CancelledBookings = _context.Bookings.Count(
                    b => b.EventId == e.Id &&
                         b.Status == BookingStatus.Cancelled)
            })
            .OrderBy(e => e.EventTitle)
            .ToListAsync();

        return report;
    }

    // Get event details with optional status filter
    public async Task<object> GetEventsAsync(EventStatus? status)
    {
        var query = _context.Events
            .AsNoTracking()
            .AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(e => e.Status == status.Value);
        }

        var events = await query
            .OrderBy(e => e.Title)
            .Select(e => new
            {
                EventId = e.Id,
                EventTitle = e.Title,
                Description = e.Description,
                Category = e.Category.ToString(),
                StartDate = e.StartDate,
                EndDate = e.EndDate,
                Location = e.Location,
                Capacity = e.Capacity,
                Status = e.Status.ToString(),
                CreatedAtUtc = e.CreatedAtUtc
            })
            .ToListAsync();

        return events;
    }

    // Get booking details with optional status filter
    public async Task<object> GetBookingsAsync(BookingStatus? status)
    {
        var query = _context.Bookings
            .AsNoTracking()
            .Join(
                _context.Events.AsNoTracking(),
                booking => booking.EventId,
                eventItem => eventItem.Id,
                (booking, eventItem) => new
                {
                    Booking = booking,
                    Event = eventItem
                })
            .Join(
                _context.Users.AsNoTracking(),
                item => item.Booking.ParticipantId,
                user => user.Id,
                (item, user) => new
                {
                    item.Booking,
                    item.Event,
                    ParticipantName = user.FullName,
                    ParticipantEmail = user.Email
                });

        if (status.HasValue)
        {
            query = query.Where(
                item => item.Booking.Status == status.Value);
        }

        var bookings = await query
            .OrderByDescending(item => item.Booking.BookedAtUtc)
            .Select(item => new
            {
                BookingId = item.Booking.Id,
                EventId = item.Event.Id,
                EventTitle = item.Event.Title,
                EventCategory = item.Event.Category.ToString(),
                EventStartDate = item.Event.StartDate,
                ParticipantId = item.Booking.ParticipantId,
                ParticipantName = item.ParticipantName,
                ParticipantEmail = item.ParticipantEmail,
                BookedAtUtc = item.Booking.BookedAtUtc,
                Status = item.Booking.Status.ToString()
            })
            .ToListAsync();

        return bookings;
    }
}