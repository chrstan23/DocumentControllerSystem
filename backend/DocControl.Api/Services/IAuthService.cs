using DocControl.Api.Models;

namespace DocControl.Api.Services;

public interface IAuthService
{
    LoginResult Login(LoginRequest request);
    UserResult Register(RegisterRequest request);
    UserProfile? GetProfile(string employeeId);

}