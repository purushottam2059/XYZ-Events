namespace XYZEvents.Application.DTOs.Bookings;

public class OrganiserBookingResponse
{
    public Guid BookingId { get; set; }

    public Guid EventId { get; set; }

    public string EventTitle { get; set; } = string.Empty;

    public string ParticipantId { get; set; } = string.Empty;

    public string ParticipantName { get; set; } = string.Empty;

    public string ParticipantEmail { get; set; } = string.Empty;

    public DateTimeOffset BookedAtUtc { get; set; }

    public string Status { get; set; } = string.Empty;
}