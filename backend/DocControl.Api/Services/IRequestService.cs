using DocControl.Api.Models;

namespace DocControl.Api.Services;

public interface IRequestService
{
    AddProcedureResult Create(string employeeId, CreateRequestForm form);
    List<RequestListItem> GetRequests(string employeeId, string? role);
}