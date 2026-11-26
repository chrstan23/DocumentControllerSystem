using DocControl.Api.Services;
using DocControl.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using DocControl.Api.Auth;

namespace DocControl.Api.Controllers;

[Authorize(Policy = Policies.AnyRole)]
[ApiController]
[Route("api/[controller]")]
public class LookupsController : ControllerBase
{
    private readonly ILookupService _lookupService;

    public LookupsController(ILookupService lookupService)
    {
        _lookupService = lookupService;
    }

    [HttpGet("sections")]
    public ActionResult<IEnumerable<LookupItem>> GetSections([FromQuery] string? docType)
    {
        return Ok(_lookupService.GetSections(docType));
    }

    [HttpGet("doctypes")]
    public ActionResult<IEnumerable<LookupItem>> GetDoctypes()
    {
        return Ok(_lookupService.GetDocTypes());
    }
}