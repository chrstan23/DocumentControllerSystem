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

    [Authorize(Policy = Policies.CanCreate)]
    [HttpPut("{id:int}")]
    public IActionResult Resubmit(int id, [FromBody] CreateRequestForm form)
    {
        var employeeId = User.FindFirst("sub")!.Value;
        return ToResponse(_requestService.Resubmit(id, employeeId, form));
    }

    [Authorize(Policy = Policies.DccOnly)]
    [HttpPost("{id:int}/approve")]
    public IActionResult Approve(int id, [FromBody] ApproveRequestBody body)
    {
        return ToResponse(_requestService.Approve(id, body.DocNo));
    }

    [Authorize(Policy = Policies.DccOnly)]
    [HttpPost("{id:int}/reject")]
    public IActionResult Reject(int id, [FromBody] RejectRequestBody body)
    {
        return ToResponse(_requestService.Reject(id, body.Reason));
    }

    private IActionResult ToResponse(WorkflowResult result)
    {
        return result.Status switch
        {
            WorkflowStatus.Ok => NoContent(),
            WorkflowStatus.NotFound => NotFound(new { message = result.Message}),
            WorkflowStatus.Forbidden => StatusCode(StatusCodes.Status403Forbidden, new { message = result.Message }),
            WorkflowStatus.WrongStage or WorkflowStatus.Duplicate => Conflict(new { message = result.Message }),
            _=> BadRequest(new {message = result.Message })
        };
    }

    [Authorize(Policy = Policies.CanCreate)]
    [HttpPost("{id:int}/pdf")]
    [Consumes("multipart/form-data")]
    public IActionResult UploadPdf(int id, [FromForm] IFormFile file)
    {
        var employeeId = User.FindFirst("sub")!.Value;
        return ToResponse(_requestService.UploadPdf(id, employeeId, file));
    }

    [HttpGet("{id:int}/pdf")]
    public IActionResult GetPdf(int id)
    {
        var employeeId = User.FindFirst("sub")!.Value;
        var role = User.FindFirst(ClaimTypes.Role)?.Value;

        var file = _requestService.GetPdf(id, employeeId, role);

        if (file == null)
            return NotFound();
        
        return File(file.Data, file.ContentType);
    }

    [Authorize(Policy = Policies.AdmrOnly)]
    [HttpPost("{id:int}/admr/approve")]
    [Consumes("multipart/form-data")]
    public IActionResult AdmrApprove(int id, [FromForm] ReviewApprovalForm form)
    {
        return ToResponse(_requestService.AdmrApprove(id, form.File!, form.Comment));
    }

    [Authorize(Policy = Policies.AdmrOnly)]
    [HttpPost("{id:int}/admr/reject")]
    public IActionResult AdmrReject(int id, [FromBody] RejectRequestBody body)
    {
        return ToResponse(_requestService.AdmrReject(id, body.Reason));
    }

    [Authorize(Policy = Policies.AgmrOnly)]
    [HttpPost("{id:int}/agmr/approve")]
    [Consumes("multipart/form-data")]
    public IActionResult AgmrApprove(int id, [FromForm] IFormFile file)
    {
        return ToResponse(_requestService.AgmrApprove(id, file));
    }

    [Authorize(Policy = Policies.AgmrOnly)]
    [HttpPost("{id:int}/agmr/reject")]
    public IActionResult AgmrRevise(int id, [FromBody] RejectRequestBody body)
    {
        return ToResponse(_requestService.AgmrReject(id, body.Reason));
    }
}