using System.Reflection.Metadata.Ecma335;
using DocControl.Api.Models;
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

    public LoginResult Login(LoginRequest request)
    {
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();

        var sql = @"SELECT employee_id, username, password, fullname, role, account_status FROM tbl_user WHERE username = @username";

        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@username", request.Username.Trim());
        using var reader = cmd.ExecuteReader();

        if (!reader.Read())
            return new LoginResult { Outcome = LoginOutcome.NotActive };

        if (!VerifyPassword(request.Password, reader.GetString("password")))
            return new LoginResult { Outcome = LoginOutcome.InvalidCredentials };
        
        var profile = ReadProfile(reader);

        if (profile.AccountStatus != "ACTIVE")
            return new LoginResult { Outcome = LoginOutcome.NotActive };

        return new LoginResult
        {
            Outcome = LoginOutcome.Success,
            Response = new LoginResponse
            {
                Token = _tokenService.CreateToken(profile.EmployeeId),
                User = profile
            }
        };
    }

    public UserResult Register(RegisterRequest request)
    {
        var section = request.Section.Trim();

        if (!UserOptions.Sections.Contains(section))
            return UserResult.Fail(UserOpStatus.Invalid,"Section is not valid.");
        
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();

        var username = request.Username.Trim();

        if (Exists(conn, "employee_id", request.EmployeeId))
            return UserResult.Fail(UserOpStatus.Conflict, "Employee Id has already been registered.");

        if (Exists(conn, "username", username))
            return UserResult.Fail(UserOpStatus.Conflict, "Username has already been taken.");

            var sql = @"INSERT INTO tbl_user (employee_id, username, password, fullname, section, role, account_status)
                        VALUES(@id, @username, @password, @fullname, @section, NULL, 'PENDING')";

        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@id", request.EmployeeId);
        cmd.Parameters.AddWithValue("@username", username);
        cmd.Parameters.AddWithValue("@password", BCrypt.Net.BCrypt.HashPassword(request.Password));
        cmd.Parameters.AddWithValue("@fullname", request.FullName);
        cmd.Parameters.AddWithValue("@section", section);

        try
        {
            cmd.ExecuteNonQuery();
        }catch (MySqlException ex) when (ex.ErrorCode == MySqlErrorCode.DuplicateKeyEntry)
        {
            return UserResult.Fail(UserOpStatus.Conflict, "Employee Id and username has already been registered.");
        }

        return UserResult.Ok();        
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

    public bool Exists(MySqlConnection conn, string column, string value)
    {
        var sql = $"SELECT COUNT(*) FROM tbl_user WHERE {column} = @value";

        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@value", value);

        return Convert.ToInt32(cmd.ExecuteScalar()) > 0;
    }

}