namespace DocControl.Api.Services;

public interface ITokenService
{
    string CreateToken(string employeeId);
}