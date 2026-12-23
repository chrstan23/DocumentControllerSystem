using DocControl.Api.Services;
using Microsoft.AspNetCore.Http.Features;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using DocControl.Api.Auth;
using Microsoft.AspNetCore.Authorization;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddScoped<IProcedureService, ProcedureService>();
builder.Services.AddScoped<ILookupService, LookupService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IRequestService, RequestService>();
builder.Services.AddSingleton<RequestFileStore>();

var jwtKey = builder.Configuration["Jwt:Key"] ?? throw new InvalidOperationException("Missing Jwt:Key. Set it with dotnet user-secrets.");

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ClockSkew = TimeSpan.Zero
        };

        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = context =>
            {
                var employeeId = context.Principal?.FindFirst("sub")?.Value;
                var authService = context.HttpContext.RequestServices.GetRequiredService<IAuthService>();
                var profile = employeeId == null ? null : authService.GetProfile(employeeId);

                if (profile == null || profile.AccountStatus !="ACTIVE")
                {
                    context.Fail("User no longer exists or is not active.");
                    return Task.CompletedTask;
                }

                if (profile.Role != null)
                {
                    var identity = (ClaimsIdentity)context.Principal!.Identity!;
                    identity.AddClaim(new Claim(ClaimTypes.Role, profile.Role));
                }
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.FallbackPolicy = new AuthorizationPolicyBuilder()
        .RequireAuthenticatedUser()
        .Build();

    options.AddPolicy(Policies.AnyRole, p =>
        p.RequireRole("ADMIN", "DCC", "ADMR", "AGMR", "EMPLOYEE"));
    options.AddPolicy(Policies.CanCreate, p =>
        p.RequireRole("ADMIN", "DCC", "EMPLOYEE"));
    options.AddPolicy(Policies.DccOnly, p =>
        p.RequireRole("DCC"));
    options.AddPolicy(Policies.AdminOnly, p =>
        p.RequireRole("ADMIN"));
    options.AddPolicy(Policies.AdmrOnly, p =>
        p.RequireRole("ADMR"));
    options.AddPolicy(Policies.AgmrOnly, p =>
        p.RequireRole("AGMR"));
});


const long maxRequestBytes = 210L * 1024 *1024; //max MB for files
builder.Services.Configure<FormOptions>(o => o.MultipartBodyLengthLimit = maxRequestBytes); //Procedure Services
builder.WebHost.ConfigureKestrel( o => o.Limits.MaxRequestBodySize = maxRequestBytes);  //Procedure Services
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins("http://localhost:5173")
                .AllowAnyHeader()
                .AllowAnyMethod());
}); //Connection for frontend address and port

var app = builder.Build();


app.UseHttpsRedirection();
app.UseCors("Frontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
