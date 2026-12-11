using System.ComponentModel.DataAnnotations;

namespace DocControl.Api.Models;

public class CreateRequestForm
{
    [Required, StringLength(200)]
    public string DocTitle { get; set; } = "";

    [Required, StringLength(50)]
    public string DocType { get; set; } = "";

    [Required, StringLength(50)]
    public string Section { get; set; } = "";

    [Required]
    public DateOnly? EffectivityDate { get; set; } 

    [Required, StringLength(1000)]
    public string Purpose { get; set; } = "";
}

