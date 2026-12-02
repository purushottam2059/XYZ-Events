
using XYZEvents.Domain.Enums;

namespace XYZEvents.Domain.Entities;

public class Booking
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid EventId { get; set; }

    public string ParticipantId { get; set; } = string.Empty;

    public DateTimeOffset BookedAtUtc { get; set; }
        = DateTimeOffset.UtcNow;

    public BookingStatus Status { get; set; }
        = BookingStatus.Confirmed;
}
