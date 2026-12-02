
namespace XYZEvents.Application.DTOs.Bookings;

public class BookingHistoryResponse
{
    public Guid Id { get; set; }

    public Guid EventId { get; set; }

    public string EventTitle { get; set; } = string.Empty;

    public string EventCategory { get; set; } = string.Empty;

    public string? EventDescription { get; set; }

    public string? EventLocation { get; set; }

    public DateTimeOffset EventStartDate { get; set; }

    public string EventStatus { get; set; } = string.Empty;

    public DateTimeOffset BookedAtUtc { get; set; }

    public string Status { get; set; } = string.Empty;

}
