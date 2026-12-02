
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using XYZEvents.Infrastructure.Services;

namespace XYZEvents.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BookingsController : ControllerBase
{
    private readonly BookingService _bookingService;

    public BookingsController(BookingService bookingService)
    {
        _bookingService = bookingService;
    }

    // POST: api/Bookings
    [Authorize(Roles = "Participant")]
    [HttpPost]
    public async Task<IActionResult> BookEvent(Guid eventId)
    {
        var participantId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(participantId))
            return Unauthorized();

        var result = await _bookingService.BookEventAsync(
            eventId, participantId);

        if (!result.Success)
            return BadRequest(new { message = result.Message });

        return Ok(new
        {
            message = result.Message,
            data = result.Data
        });
    }

    // GET: api/Bookings/my-bookings
    [Authorize(Roles = "Participant")]
    [HttpGet("my-bookings")]
    public async Task<IActionResult> GetMyBookings()
    {
        var participantId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(participantId))
            return Unauthorized();

        var bookings = await _bookingService.GetMyBookingsAsync(
            participantId);

        return Ok(new
        {
            message = "Booking history retrieved successfully.",
            data = bookings
        });
    }

    // DELETE: api/Bookings/{id}
    [Authorize(Roles = "Participant")]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> CancelBooking(Guid id)
    {
        var participantId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(participantId))
            return Unauthorized();

        var result = await _bookingService.CancelBookingAsync(
            id, participantId);

        if (!result.Success)
            return BadRequest(new { message = result.Message });

        return Ok(new { message = result.Message });
    }

    // GET: api/Bookings/organiser-bookings
    [Authorize(Roles = "Organiser,SuperAdmin")]
    [HttpGet("organiser-bookings")]
    public async Task<IActionResult> GetOrganiserBookings()
    {
        var organiserId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(organiserId))
            return Unauthorized();

        var bookings = await _bookingService.GetOrganiserBookingsAsync(
            organiserId);

        return Ok(new
        {
            message = "Organiser bookings retrieved successfully.",
            data = bookings
        });
    }
}
