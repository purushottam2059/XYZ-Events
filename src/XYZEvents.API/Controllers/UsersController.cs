
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using XYZEvents.Infrastructure.Identity;

namespace XYZEvents.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "SuperAdmin")]
public class UsersController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;

    public UsersController(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager)
    {
        _userManager = userManager;
        _roleManager = roleManager;
    }

    // GET: api/Users?search=test&role=Participant
    [HttpGet]
    public async Task<IActionResult> GetAllUsers(
        [FromQuery] string? search,
        [FromQuery] string? role)
    {
        var users = _userManager.Users.ToList();
        var result = new List<object>();

        foreach (var user in users)
        {
            var userRoles = await _userManager.GetRolesAsync(user);

            if (!string.IsNullOrWhiteSpace(search) &&
                !(user.FullName.Contains(
                    search, StringComparison.OrdinalIgnoreCase) ||
                  (user.Email?.Contains(
                    search, StringComparison.OrdinalIgnoreCase) ?? false)))
            {
                continue;
            }

            if (!string.IsNullOrWhiteSpace(role) &&
                !userRoles.Contains(
                    role, StringComparer.OrdinalIgnoreCase))
            {
                continue;
            }

            result.Add(new
            {
                user.Id,
                user.FullName,
                user.Email,
                user.PhoneNumber,
                user.CreatedAtUtc,
                Roles = userRoles
            });
        }

        return Ok(new
        {
            message = "Users retrieved successfully.",
            data = result
        });
    }

    // GET: api/Users/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetUserById(string id)
    {
        var user = await _userManager.FindByIdAsync(id);

        if (user == null)
        {
            return NotFound(new
            {
                message = "User not found."
            });
        }

        var roles = await _userManager.GetRolesAsync(user);

        return Ok(new
        {
            message = "User details retrieved successfully.",
            data = new
            {
                user.Id,
                user.FullName,
                user.Email,
                user.PhoneNumber,
                user.CreatedAtUtc,
                Roles = roles
            }
        });
    }

    // PUT: api/Users/{id}/role
    [HttpPut("{id}/role")]
    public async Task<IActionResult> UpdateUserRole(
        string id,
        [FromBody] UpdateUserRoleRequest request)
    {
        if (request == null ||
            string.IsNullOrWhiteSpace(request.Role))
        {
            return BadRequest(new
            {
                message = "Role is required."
            });
        }

        var newRole = request.Role.Trim();

        if (!await _roleManager.RoleExistsAsync(newRole))
        {
            return BadRequest(new
            {
                message = "Invalid role."
            });
        }

        var user = await _userManager.FindByIdAsync(id);

        if (user == null)
        {
            return NotFound(new
            {
                message = "User not found."
            });
        }

        var currentAdminId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        // Prevent an administrator from removing their own role.
        if (user.Id == currentAdminId &&
            !string.Equals(
                newRole, "SuperAdmin",
                StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(new
            {
                message = "You cannot remove your own SuperAdmin role."
            });
        }

        var currentRoles = await _userManager.GetRolesAsync(user);

        if (currentRoles.Contains(
            newRole, StringComparer.OrdinalIgnoreCase))
        {
            return BadRequest(new
            {
                message = "User already has this role."
            });
        }

        // Protect the last remaining SuperAdmin.
        var isCurrentlySuperAdmin = currentRoles.Any(
            r => string.Equals(
                r, "SuperAdmin",
                StringComparison.OrdinalIgnoreCase));

        var isNewRoleSuperAdmin = string.Equals(
            newRole, "SuperAdmin",
            StringComparison.OrdinalIgnoreCase);

        if (isCurrentlySuperAdmin && !isNewRoleSuperAdmin)
        {
            var superAdmins = await _userManager.GetUsersInRoleAsync(
                "SuperAdmin");

            if (superAdmins.Count <= 1)
            {
                return BadRequest(new
                {
                    message = "The last SuperAdmin cannot be demoted. Assign another SuperAdmin first."
                });
            }
        }

        // Remove existing roles.
        var removeResult = await _userManager.RemoveFromRolesAsync(
            user, currentRoles);

        if (!removeResult.Succeeded)
        {
            return BadRequest(new
            {
                message = "Unable to remove existing roles.",
                errors = removeResult.Errors.Select(
                    e => e.Description)
            });
        }

        // Assign the requested role.
        var addResult = await _userManager.AddToRoleAsync(
            user, newRole);

        if (!addResult.Succeeded)
        {
            // Restore the previous roles if assignment fails.
            var restoreResult = await _userManager.AddToRolesAsync(
                user, currentRoles);

            if (!restoreResult.Succeeded)
            {
                return StatusCode(500, new
                {
                    message = "Role assignment failed, and restoring the previous roles also failed. Administrator attention is required.",
                    assignmentErrors = addResult.Errors.Select(
                        e => e.Description),
                    restorationErrors = restoreResult.Errors.Select(
                        e => e.Description)
                });
            }

            return BadRequest(new
            {
                message = "Unable to assign the new role. Previous roles have been restored.",
                errors = addResult.Errors.Select(
                    e => e.Description)
            });
        }

        return Ok(new
        {
            message = "User role updated successfully.",
            userId = user.Id,
            newRole
        });
    }
}

public class UpdateUserRoleRequest
{
    public string Role { get; set; } = string.Empty;
}
