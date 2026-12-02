
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using XYZEvents.Infrastructure.Identity;

namespace XYZEvents.API.Extensions;

public static class IdentitySeeder
{
    public static async Task SeedRolesAsync(
        IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();

        var services = scope.ServiceProvider;

        var roleManager =
            services.GetRequiredService<RoleManager<IdentityRole>>();

        var userManager =
            services.GetRequiredService<UserManager<ApplicationUser>>();

        var configuration =
            services.GetRequiredService<IConfiguration>();

        string[] roles =
        {
            "SuperAdmin",
            "Organiser",
            "Participant"
        };

        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(
                    new IdentityRole(role));
            }
        }

        // Development-only organiser account
        if (configuration.GetValue<bool>("SeedOrganiser:Enabled"))
        {
            var email = configuration["SeedOrganiser:Email"];
            var password = configuration["SeedOrganiser:Password"];

            if (string.IsNullOrWhiteSpace(email) ||
                string.IsNullOrWhiteSpace(password))
            {
                throw new InvalidOperationException(
                    "Organiser seed credentials are missing.");
            }

            var user = await userManager.FindByEmailAsync(email);

            if (user == null)
            {
                user = new ApplicationUser
                {
                    UserName = email,
                    Email = email,
                    FullName = "Development Organiser",
                    EmailConfirmed = true
                };

                var result = await userManager.CreateAsync(
                    user, password);

                if (!result.Succeeded)
                {
                    throw new InvalidOperationException(
                        string.Join("; ",
                            result.Errors.Select(e => e.Description)));
                }
            }

            if (!await userManager.IsInRoleAsync(user, "Organiser"))
            {
                var roleResult = await userManager.AddToRoleAsync(
                    user, "Organiser");

                if (!roleResult.Succeeded)
                {
                    throw new InvalidOperationException(
                        string.Join("; ",
                            roleResult.Errors.Select(e => e.Description)));
                }
            }
        }
    }
}
