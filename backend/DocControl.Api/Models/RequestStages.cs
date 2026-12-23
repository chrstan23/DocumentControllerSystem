namespace DocControl.Api.Models;

public static class RequestStages
{
    public const string DccChecking = "DCC checking request";
    public const string Rejected = "Request rejected";
    public const string Creating = "Creating document";
    public const string ForAdmr = "For ADMR approval";
    public const string ForAgmr = "For AGMR approval";
    public const string Returned = "Returned for revision";
    public const string AwaitingEditable = "Awaiting editable file";
    public const string CheckingEditable = "Dcc checking editable file";
    public const string ForStamping = "For DCC Stamping";
    public const string Completed = "Completed";
}