namespace DocControl.Api.Models;

public static class UserOptions
{
    public static readonly string[] Sections =
    {
        "EMD", "PCBA-PRDN", "PCBA-QPE", "PCBA-IE", "ATM-PRDN", "ATM-QPE", "ATM-IE", "EME", "HRGA"
    };

    public static readonly string[] RegistrableRoles = { "EMPLOYEE", "DCC", "ADMR", "AGMR" };
}