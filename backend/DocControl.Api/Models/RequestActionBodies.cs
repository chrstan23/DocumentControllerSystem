using System.ComponentModel.DataAnnotations;

namespace DocControl.Api.Models;

public class ApproveRequestBody
{
    [Required, StringLength(30)]
    public string DocNo { get; set; } = "";

}

public class RejectRequestBody
{
    [Required, StringLength(1000)]
    public string Reason { get; set; } = "";
}

