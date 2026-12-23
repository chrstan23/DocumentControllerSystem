using DocControl.Api.Models;

namespace DocControl.Api.Services;

public interface IRequestService
{
    AddProcedureResult Create(string employeeId, CreateRequestForm form);
    List<RequestListItem> GetRequests(string employeeId, string? role);
    WorkflowResult Approve(int id, string docNo);
    WorkflowResult Reject(int id, string reason);
    WorkflowResult Resubmit(int id, string employeeId, CreateRequestForm form);
    WorkflowResult UploadPdf(int id, string employeeId,IFormFile file);
    ProcedureFile? GetPdf(int id, string employeeId, string? role);
    WorkflowResult AdmrApprove(int id, IFormFile file, string? comment);
    WorkflowResult AdmrReject(int id, string reason);
    WorkflowResult AgmrApprove(int id, IFormFile file);
    WorkflowResult AgmrReject(int id, string reason);

}