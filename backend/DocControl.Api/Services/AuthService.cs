using System.Data.SqlTypes;
using DocControl.Api.Models;
using Microsoft.AspNetCore.StaticAssets;
using MySqlConnector;

namespace DocControl.Api.Services;

public class AuthService : IAuthService
{
    private readonly string _connectionString;
    private readonly ITokenService _tokenService;

    public AuthService(IConfiguration config, ITokenService tokenService)
    {
        _connectionString = config.GetConnectionString("DocControl") ?? throw new InvalidOperationException("Can't connect to the database.");
        _tokenService = tokenService;
    }

    public LoginResponse? Login(LoginRequest request)
    {
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();
        
        var sql = @"SELECT employee_Id, username, password, fullname, role, account_status FROM tbl_user WHERE username = @username";
        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@username", request.Username.Trim());
        using var reader = cmd.ExecuteReader();

        if(!reader.Read())
            return null;
        
        if (!VerifyPassword(request.Password, reader.GetString("password")))
            return null;

        var profile = ReadProfile(reader);

        return new LoginResponse
        {
            Token = _tokenService.CreateToken(profile.EmployeeId),
            User = profile
        };
    }

    public UserProfile? GetProfile(string employeeId)
    {
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();

        var sql = @"SELECT employee_id, username, fullname, role, account_status FROM tbl_user WHERE employee_id = @id";

        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@id", employeeId);
        using var reader = cmd.ExecuteReader();

        return reader.Read() ? ReadProfile(reader) : null;
    }

    public static UserProfile ReadProfile(MySqlDataReader reader)
    {
        var roleOrdinal = reader.GetOrdinal("role");

        return new UserProfile
        {
            EmployeeId = reader.GetString("employee_id"),
            Username = reader.GetString("username"),
            FullName = reader.GetString("fullName"),
            Role = reader.IsDBNull(roleOrdinal) ? null : reader.GetString(roleOrdinal),
            AccountStatus = reader.GetString("account_status")
        };
    }

    public bool VerifyPassword(string password, string hash)
    {
        try
        {
            return BCrypt.Net.BCrypt.Verify(password, hash);
        }catch (Exception)
        {
            return false;
        }
    }
}