using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using XYZEvents.Domain.Enums;
using XYZEvents.Infrastructure.Services;

namespace XYZEvents.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "SuperAdmin")]
public class ReportsController : ControllerBase
{
    private readonly ReportService _reportService;

    public ReportsController(ReportService reportService)
    {
        _reportService = reportService;
    }

    // GET: api/Reports/dashboard
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboardSummary()
    {
        var summary =
            await _reportService.GetDashboardSummaryAsync();

        return Ok(summary);
    }

    // GET: api/Reports/event-bookings
    [HttpGet("event-bookings")]
    public async Task<IActionResult> GetEventBookingReport()
    {
        var report =
            await _reportService.GetEventBookingReportAsync();

        return Ok(report);
    }

    // GET: api/Reports/events
    // GET: api/Reports/events?status=Cancelled
    [HttpGet("events")]
    public async Task<IActionResult> GetEvents(
        [FromQuery] string? status = null)
    {
        EventStatus? eventStatus = null;

        if (!string.IsNullOrWhiteSpace(status))
        {
            if (!Enum.TryParse<EventStatus>(
                    status, true, out var parsedStatus) ||
                !Enum.IsDefined(typeof(EventStatus), parsedStatus))
            {
                return BadRequest(new
                {
                    message = "Invalid event status."
                });
            }

            eventStatus = parsedStatus;
        }

        var events =
            await _reportService.GetEventsAsync(eventStatus);

        return Ok(events);
    }

    // GET: api/Reports/bookings
    // GET: api/Reports/bookings?status=Confirmed
    [HttpGet("bookings")]
    public async Task<IActionResult> GetBookings(
        [FromQuery] string? status = null)
    {
        BookingStatus? bookingStatus = null;

        if (!string.IsNullOrWhiteSpace(status))
        {
            if (!Enum.TryParse<BookingStatus>(
                    status, true, out var parsedStatus) ||
                !Enum.IsDefined(typeof(BookingStatus), parsedStatus))
            {
                return BadRequest(new
                {
                    message = "Invalid booking status."
                });
            }

            bookingStatus = parsedStatus;
        }

        var bookings =
            await _reportService.GetBookingsAsync(bookingStatus);

        return Ok(bookings);
    }
}