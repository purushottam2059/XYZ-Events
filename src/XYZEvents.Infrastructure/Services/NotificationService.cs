
using Microsoft.EntityFrameworkCore;
using XYZEvents.Domain.Entities;
using XYZEvents.Infrastructure.Data;

namespace XYZEvents.Infrastructure.Services;

public class NotificationService
{
    private readonly AppDbContext _context;

    public NotificationService(AppDbContext context)
    {
        _context = context;
    }

    // Create a notification
    public async Task CreateNotificationAsync(
        string userId,
        string title,
        string message,
        string type)
    {
        var notification = new Notification
        {
            UserId = userId,
            Title = title,
            Message = message,
            Type = type,
            IsRead = false,
            CreatedAtUtc = DateTimeOffset.UtcNow
        };

        _context.Notifications.Add(notification);

        await _context.SaveChangesAsync();
    }

    // Get all notifications for a user
    public async Task<List<Notification>> GetMyNotificationsAsync(
        string userId)
    {
        return await _context.Notifications
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAtUtc)
            .ToListAsync();
    }

    // Mark a notification as read
    public async Task<bool> MarkAsReadAsync(
        Guid notificationId,
        string userId)
    {
        var notification = await _context.Notifications
            .FirstOrDefaultAsync(n =>
                n.Id == notificationId &&
                n.UserId == userId);

        if (notification == null)
        {
            return false;
        }

        notification.IsRead = true;

        await _context.SaveChangesAsync();

        return true;
    }
}
