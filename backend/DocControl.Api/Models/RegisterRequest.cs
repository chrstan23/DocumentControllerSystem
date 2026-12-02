using System.ComponentModel.DataAnnotations;

namespace DocControl.Api.Models;

public class RegisterRequest
{
    [Required, RegularExpression(@"^\d{5}$", ErrorMessage ="Employee Id must be exactly 5 digits.")]
    public string EmployeeId { get; set; } = "";

    [Required, StringLength(50, MinimumLength = 3), RegularExpression(@"^[A-Za-z0-9._-]+$", ErrorMessage = "Username may only contain letters, numbers, dot, underscores, and hyphens.")]
    public string Username { get; set; } = "";

    [Required, StringLength(72)]
    public string Password { get; set; } = "";

    [Required, StringLength(100), RegularExpression(@"^\p{Lu}\. \p{L}[\p{L}' \-]*$", ErrorMessage = "Name must be in the format of first name initial and last name.")]
    public string FullName { get; set; } = "";

    [Required, StringLength(50)]
    public string Section { get; set; } = "";

}