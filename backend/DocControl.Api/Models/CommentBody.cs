using System.ComponentModel.DataAnnotations;

namespace DocControl.Api.Models;

public class CommentBody
{
    [StringLength(1000)]
    public string? Comment { get; set; }
}