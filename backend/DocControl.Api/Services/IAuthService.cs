using DocControl.Api.Models;

namespace DocControl.Api.Services;

public interface IAuthService
{
    LoginResponse? Login(LoginRequest request);
    UserProfile? GetProfile(string employeeId);
}