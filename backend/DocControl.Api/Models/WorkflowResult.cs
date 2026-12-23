namespace DocControl.Api.Models;

public enum WorkflowStatus
{
    Ok,
    NotFound,
    Forbidden,
    WrongStage,
    Invalid,
    Duplicate
}

public class WorkflowResult
{
    public WorkflowStatus Status { get; set; }
    public string Message { get; set; }= "";

    public static WorkflowResult Ok()
    {
        return new WorkflowResult { Status = WorkflowStatus.Ok };
    }

    public static WorkflowResult Fail(WorkflowStatus status, string message)
    {
        return new WorkflowResult { Status = status, Message = message };

    }
}