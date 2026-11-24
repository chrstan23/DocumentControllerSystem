namespace DocControl.Api.Models;

public class LoginResponse
{
    public string Token { get; set; } = "";
    public UserProfile User { get; set; } = new();
}