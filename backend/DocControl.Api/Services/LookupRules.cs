using MySqlConnector;

namespace DocControl.Api.Services;

public static class LookupRules
{
    public static bool DocTypeExists(MySqlConnection conn, string docType)
    {
        var sql = "SELECT COUNT(*) FROM tbl_doctype WHERE name = @name";

        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@name", docType);

        return Convert.ToInt32(cmd.ExecuteScalar()) > 0;
    }

    public static bool SectionAllowedForDocType(MySqlConnection conn, string docType, string section)
    {
        var sql = @"SELECT COUNT(*) FROM tbl_section s 
                    JOIN tbl_doctype t ON FIND_IN_SET(t.id, s.doctype_ids) > 0
                    WHERE t.name = @doctype AND s.name = @section";

        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@doctype", docType);
        cmd.Parameters.AddWithValue("@section", section);

        return Convert.ToInt32(cmd.ExecuteScalar()) > 0;
    }
}