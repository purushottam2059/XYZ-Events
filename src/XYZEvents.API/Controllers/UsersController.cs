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
                !(user.FullName.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                  (user.Email?.Contains(search, StringComparison.OrdinalIgnoreCase) ?? false)))
            {
                continue;
            }

            if (!string.IsNullOrWhiteSpace(role) &&
                !userRoles.Contains(role, StringComparer.OrdinalIgnoreCase))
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
            return NotFound(new { message = "User not found." });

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
        if (string.IsNullOrWhiteSpace(request.Role))
            return BadRequest(new { message = "Role is required." });

        var newRole = request.Role.Trim();

        if (!await _roleManager.RoleExistsAsync(newRole))
            return BadRequest(new { message = "Invalid role." });

        var user = await _userManager.FindByIdAsync(id);

        if (user == null)
            return NotFound(new { message = "User not found." });

        var currentAdminId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (user.Id == currentAdminId &&
            newRole != "SuperAdmin")
        {
            return BadRequest(new
            {
                message = "You cannot remove your own SuperAdmin role."
            });
        }

        var currentRoles = await _userManager.GetRolesAsync(user);

        if (currentRoles.Contains(newRole))
        {
            return BadRequest(new
            {
                message = "User already has this role."
            });
        }

        var removeResult = await _userManager.RemoveFromRolesAsync(
            user, currentRoles);

        if (!removeResult.Succeeded)
        {
            return BadRequest(new
            {
                message = "Unable to remove existing roles.",
                errors = removeResult.Errors.Select(e => e.Description)
            });
        }

        var addResult = await _userManager.AddToRoleAsync(user, newRole);

        if (!addResult.Succeeded)
        {
            return BadRequest(new
            {
                message = "Unable to assign the new role.",
                errors = addResult.Errors.Select(e => e.Description)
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