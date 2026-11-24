namespace DocControl.Api.Models;

public class UserProfile
{
    public string EmployeeId { get; set; } = "";
    public string Username { get; set; } = "";
    public string FullName { get; set; } = "";
    public string? Role { get; set; }
    public string AccountStatus { get; set; } = "";
}