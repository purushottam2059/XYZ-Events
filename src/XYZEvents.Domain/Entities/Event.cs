
using XYZEvents.Domain.Enums;

namespace XYZEvents.Domain.Entities;

public class Event
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public EventCategory Category { get; set; }

    public DateTimeOffset StartDate { get; set; }

    public DateTimeOffset EndDate { get; set; }

    public string Location { get; set; } = string.Empty;

    public int Capacity { get; set; }

    public EventStatus Status { get; set; } = EventStatus.Draft;

    public string OrganizerId { get; set; } = string.Empty;

    public DateTimeOffset CreatedAtUtc { get; set; }
        = DateTimeOffset.UtcNow;
}
