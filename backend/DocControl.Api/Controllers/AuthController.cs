using DocControl.Api.Models;
using DocControl.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using DocControl.Api.Auth;

namespace DocControl.Api.Controllers;


[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest request)
    {
        var result = _authService.Login(request);

        if (result == null)
            return Unauthorized(new { message = "Invalid username or password." });

        return Ok(result);
    }

    [Authorize]
    [HttpGet("me")]
    public IActionResult Me()
    {
        var employeeId = User.FindFirst("sub")?.Value;

        if (employeeId == null)
            return Unauthorized();

        var profile = _authService.GetProfile(employeeId);

        if (profile == null)
            return Unauthorized();

        return Ok(profile);
    }
}