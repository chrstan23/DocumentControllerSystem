using DocControl.Api.Models;
using DocControl.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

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

        return result.Outcome switch
        {
            LoginOutcome.Success => Ok(result.Response),
            LoginOutcome.NotActive => StatusCode(StatusCodes.Status403Forbidden,
                new{ message = "Your account is not active yet. Please ask the admin to activate your account."}),
                _=>Unauthorized(new { messaga = "Invalid username or password."})
        };
    }

    [AllowAnonymous]
    [HttpPost("register")]
    public IActionResult Register([FromBody] RegisterRequest request)
    {
        var result = _authService.Register(request);

        return result.Status switch
        {
            UserOpStatus.Ok => StatusCode(StatusCodes.Status201Created, 
                new { message = "Registration submitted. You can log in after the admin activated the account."}),
            UserOpStatus.Conflict => Conflict(new { message = result.Message }),
                _=> BadRequest(new {message = result.Message })
        };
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