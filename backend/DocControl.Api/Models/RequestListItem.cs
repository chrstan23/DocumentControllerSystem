namespace DocControl.Api.Models;

public class RequestListItem
{
    public int Id  { get; set; }
    public string? DocNo { get; set; }
    public string DocTitle { get; set; } = "";
    public string DocType { get; set; } = "";
    public string Section { get; set; } = "";
    public string Revision { get; set; } = "";
    public string Status { get; set; } = "";
    public string RevisionStatus { get; set; } = "";
    public string PreparedBy { get; set; } = "";
    public string? RequestorId { get; set; }
    public DateOnly? RequestDate { get; set; }
    public DateOnly EffectivityDate{ get; set; }
    public string? Purpose { get; set; }
    public string? Remarks { get; set; }
}