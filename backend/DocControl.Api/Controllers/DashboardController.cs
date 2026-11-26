using DocControl.Api.Auth;
using DocControl.Api.Models;
using DocControl.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DocControl.Api.Controllers;

[Authorize(Policy =Policies.AnyRole)]
[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController (IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet]
    public ActionResult<DashboardSummary> GetSummary()
    {
        return Ok(_dashboardService.GetSummary());
    }
}
