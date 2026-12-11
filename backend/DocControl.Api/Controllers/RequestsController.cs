using System.Security.Claims;
using DocControl.Api.Auth;
using DocControl.Api.Models;
using DocControl.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DocControl.Api.Controllers;

[Authorize(Policy = Policies.AnyRole)]
[ApiController]
[Route("api/[controller]")]
public class RequestsController : ControllerBase
{
    private readonly IRequestService _requestService;

    public RequestsController(IRequestService requestService)
    {
        _requestService = requestService;
    }

    [Authorize(Policy = Policies.CanCreate)]
    [HttpPost]
    public IActionResult Create([FromBody] CreateRequestForm form)
    {
        var employeeId = User.FindFirst("sub")!.Value;
        var result = _requestService.Create(employeeId, form);

        if (result.Status != AddProcedureStatus.Created)
            return BadRequest(new { message = result.Message });
        
        return Created($"/api/requests/{result.Id}", new { id = result.Id });

    }

    [HttpGet]
    //get api for requests.
    public ActionResult<IEnumerable<RequestListItem>> GetRequests()
    {
        var employeeId = User.FindFirst("sub")!.Value;
        var role = User.FindFirst(ClaimTypes.Role)?.Value;

        return Ok(_requestService.GetRequests(employeeId, role));
    }
}