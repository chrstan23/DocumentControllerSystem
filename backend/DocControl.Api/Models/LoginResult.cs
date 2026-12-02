namespace DocControl.Api.Models;

public enum LoginOutcome
{
    Success,
    InvalidCredentials,
    NotActive
}

public class LoginResult
{
    public LoginOutcome Outcome { get; set; }
    public LoginResponse? Response {get; set; }
}