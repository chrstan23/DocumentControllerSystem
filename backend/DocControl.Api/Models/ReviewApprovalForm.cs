using System.ComponentModel.DataAnnotations;

namespace DocControl.Api.Models;

public class ReviewApprovalForm
{
    [Required]
    public IFormFile? File { get; set; }

    [StringLength(1000)]
    public string? Comment { get; set; }
}