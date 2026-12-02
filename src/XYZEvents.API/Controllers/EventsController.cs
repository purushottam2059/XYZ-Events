
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using XYZEvents.Application.DTOs.Events;
using XYZEvents.Domain.Enums;
using XYZEvents.Infrastructure.Services;

namespace XYZEvents.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Organiser,SuperAdmin,Participant")]
public class EventsController : ControllerBase
{
    private readonly EventService _eventService;

    public EventsController(EventService eventService)
    {
        _eventService = eventService;
    }

    // Create a new event
    [HttpPost]
    [Authorize(Roles = "Organiser,SuperAdmin")]
    public async Task<IActionResult> CreateEvent(
        CreateEventRequest request)
    {
        var organizerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(organizerId))
            return Unauthorized();

        try
        {
            var createdEvent = await _eventService.CreateEventAsync(
                request, organizerId);

            return CreatedAtAction(
                nameof(CreateEvent),
                new { id = createdEvent.Id },
                new
                {
                    message = "Event created successfully.",
                    data = createdEvent
                });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Get published events with optional category filtering
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublishedEvents(
        [FromQuery] EventCategory? category)
    {
        var events = await _eventService.GetPublishedEventsAsync(
            category);

        return Ok(new
        {
            message = "Published events retrieved successfully.",
            data = events
        });
    }

    // Get a specific event by ID
    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetEventById(Guid id)
    {
        var eventItem = await _eventService.GetEventByIdAsync(id);

        if (eventItem == null)
            return NotFound(new { message = "Event not found." });

        // Published events are publicly accessible.
        if (eventItem.Status == EventStatus.Published)
        {
            return Ok(new
            {
                message = "Event details retrieved successfully.",
                data = eventItem
            });
        }

        // Non-published events require authentication.
        if (User.Identity?.IsAuthenticated != true)
            return NotFound(new { message = "Event not found." });

        var userId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(userId))
            return Forbid();

        // SuperAdmin can view all events.
        if (User.IsInRole("SuperAdmin"))
        {
            return Ok(new
            {
                message = "Event details retrieved successfully.",
                data = eventItem
            });
        }

        // Organiser can view their own events.
        if (User.IsInRole("Organiser") &&
            eventItem.OrganizerId == userId)
        {
            return Ok(new
            {
                message = "Event details retrieved successfully.",
                data = eventItem
            });
        }

        // Participant can view cancelled events they booked.
        if (User.IsInRole("Participant") &&
            eventItem.Status == EventStatus.Cancelled)
        {
            var hasBooking = await _eventService
                .HasParticipantBookingAsync(id, userId);

            if (hasBooking)
            {
                return Ok(new
                {
                    message = "Event details retrieved successfully.",
                    data = eventItem
                });
            }
        }

        return NotFound(new { message = "Event not found." });
    }

    // Get events created by the logged-in organiser
    [HttpGet("my-events")]
    [Authorize(Roles = "Organiser,SuperAdmin")]
    public async Task<IActionResult> GetMyEvents()
    {
        var organizerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(organizerId))
            return Unauthorized();

        var events = await _eventService.GetOrganizerEventsAsync(
            organizerId);

        return Ok(new
        {
            message = "Your events retrieved successfully.",
            data = events
        });
    }

    // Publish an event
    [HttpPut("{id:guid}/publish")]
    [Authorize(Roles = "Organiser,SuperAdmin")]
    public async Task<IActionResult> PublishEvent(Guid id)
    {
        var organizerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(organizerId))
            return Unauthorized();

        try
        {
            var publishedEvent = await _eventService.PublishEventAsync(
                id, organizerId);

            return Ok(new
            {
                message = "Event published successfully.",
                data = publishedEvent
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    // Update an existing event
    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Organiser,SuperAdmin")]
    public async Task<IActionResult> UpdateEvent(
        Guid id,
        UpdateEventRequest request)
    {
        var organizerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(organizerId))
            return Unauthorized();

        try
        {
            var updatedEvent = await _eventService.UpdateEventAsync(
                id, request, organizerId);

            return Ok(new
            {
                message = "Event updated successfully.",
                data = updatedEvent
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    // Cancel an existing event
    [HttpPut("{id:guid}/cancel")]
    [Authorize(Roles = "Organiser,SuperAdmin")]
    public async Task<IActionResult> CancelEvent(Guid id)
    {
        var organizerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(organizerId))
            return Unauthorized();

        try
        {
            var cancelledEvent = await _eventService.CancelEventAsync(
                id, organizerId);

            return Ok(new
            {
                message = "Event cancelled successfully.",
                data = cancelledEvent
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    // Delete a draft event
    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Organiser,SuperAdmin")]
    public async Task<IActionResult> DeleteEvent(Guid id)
    {
        var userId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(userId))
            return Unauthorized();

        var isSuperAdmin = User.IsInRole("SuperAdmin");

        try
        {
            await _eventService.DeleteEventAsync(
                id,
                userId,
                isSuperAdmin);

            return Ok(new
            {
                message = "Event deleted successfully."
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }
}
