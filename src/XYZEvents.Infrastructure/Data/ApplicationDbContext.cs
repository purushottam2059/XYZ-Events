
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using XYZEvents.Domain.Entities;
using XYZEvents.Infrastructure.Identity;

namespace XYZEvents.Infrastructure.Data;

public class AppDbContext : IdentityDbContext<ApplicationUser>
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Event> Events => Set<Event>();

    public DbSet<Booking> Bookings => Set<Booking>();

    public DbSet<Notification> Notifications => Set<Notification>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Event configuration
        modelBuilder.Entity<Event>()
            .Property(e => e.Category)
            .HasConversion<string>();

        modelBuilder.Entity<Event>()
            .Property(e => e.Status)
            .HasConversion<string>();

        modelBuilder.Entity<Event>()
            .Property(e => e.Title)
            .HasMaxLength(200)
            .IsRequired();

        modelBuilder.Entity<Event>()
            .Property(e => e.Location)
            .HasMaxLength(300)
            .IsRequired();

        // Booking configuration
        modelBuilder.Entity<Booking>()
            .Property(b => b.Status)
            .HasConversion<string>();

        modelBuilder.Entity<Event>()
            .HasMany<Booking>()
            .WithOne()
            .HasForeignKey(b => b.EventId)
            .OnDelete(DeleteBehavior.Restrict);

        // Notification configuration
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.Property(n => n.UserId)
                .IsRequired()
                .HasMaxLength(450);

            entity.Property(n => n.Title)
                .IsRequired()
                .HasMaxLength(200);

            entity.Property(n => n.Message)
                .IsRequired()
                .HasMaxLength(1000);

            entity.Property(n => n.Type)
                .IsRequired()
                .HasMaxLength(50);

            entity.HasIndex(n => new { n.UserId, n.CreatedAtUtc });
        });
    }
}
