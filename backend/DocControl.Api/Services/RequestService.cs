using System.Data.SqlTypes;
using System.Net.Mail;
using DocControl.Api.Models;
using MySqlConnector;

namespace DocControl.Api.Services;

public class RequestService : IRequestService
{
    private readonly string _connectionString;

    public RequestService(IConfiguration config)
    {
        _connectionString =  config.GetConnectionString("DocControl") ?? throw new InvalidOperationException("Can't connect to the databse.");
    }

    public AddProcedureResult Create(string employeeId, CreateRequestForm form)
    {
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();
        var docType = form.DocType.Trim();
        var section = form.Section.Trim();

        if(!LookupRules.DocTypeExists(conn, docType))
            return Fail("Document Type not found.");
        
        if (!LookupRules.SectionAllowedForDocType(conn, docType, section))
            return Fail("Section is not allowed for the selected document type.");
        
        var nameSql = "SELECT fullname FROM tbl_user WHERE employee_id = @id";
        string preparedBy;

        using (var nameCmd = new MySqlCommand(nameSql, conn))
        {
            nameCmd.Parameters.AddWithValue("@id", employeeId);
            preparedBy = nameCmd.ExecuteScalar() as string ?? throw new InvalidOperationException("Requestor not found.");
        }

        var sql = @"INSERT INTO tbl_procedures (doc_no, doc_title, doc_type, section, revision, status, revision_status, purpose, requestor_id, prepared_by, request_date, effectivity_date)
                VALUES(NULL, @title, @docType, @section, '00', 'Pending', 'DCC checking request', @purpose, @requestor, @preparedBy, CURDATE(), @effectivity)";
            
        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@title", form.DocTitle.Trim());
        cmd.Parameters.AddWithValue("@docType", docType);
        cmd.Parameters.AddWithValue("@section", section);
        cmd.Parameters.AddWithValue("@purpose", form.Purpose.Trim());
        cmd.Parameters.AddWithValue("@requestor", employeeId);
        cmd.Parameters.AddWithValue("@preparedBy", preparedBy);
        cmd.Parameters.AddWithValue("@effectivity", form.EffectivityDate!.Value.ToDateTime(TimeOnly.MinValue));
        cmd.ExecuteNonQuery();

        return new AddProcedureResult
        {
            Status = AddProcedureStatus.Created,
            Message = "Request submitted.",
            Id = cmd.LastInsertedId
        };
    }

    public List<RequestListItem> GetRequests(string employeeId, string? role)
    {
        var items = new List<RequestListItem>();

        var onlyMine = role == "EMPLOYEE";

        var sql = @"SELECT id, doc_no, doc_title, doc_type, section, revision, status, revision_status, prepared_by, requestor_id, request_date, effectivity_date, purpose, remarks FROM tbl_procedures 
                    WHERE requestor_id IS NOT NULL" + (onlyMine ? " AND requestor_id = @id" : "") + " ORDER BY id DESC";
        
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();

        using var cmd = new MySqlCommand(sql, conn);
        if (onlyMine)
            cmd.Parameters.AddWithValue("@id", employeeId);
        
        using var reader = cmd.ExecuteReader();

        while (reader.Read())
        {
            var requestDateOrdinal = reader.GetOrdinal("request_date");
            items.Add(new RequestListItem
            {
                Id = Convert.ToInt32(reader["id"]),
                DocNo = ReadString(reader, "doc_no"),
                DocTitle = reader.GetString("doc_title"),
                DocType = reader.GetString("doc_type"),
                Section = reader.GetString("section"),
                Status = reader.GetString("status"),
                RevisionStatus = reader.GetString("revision_status"),
                PreparedBy = reader.GetString("prepared_by"),
                RequestorId = reader.GetString("requestor_id"),
                RequestDate = reader.IsDBNull(requestDateOrdinal) ? null : DateOnly.FromDateTime(reader.GetDateTime(requestDateOrdinal)),
                EffectivityDate = DateOnly.FromDateTime(reader.GetDateTime("effectivity_date")),
                Purpose = ReadString(reader, "purpose"),
                Remarks = ReadString(reader, "remarks")
            });
        }

        return items;
    }

    private static AddProcedureResult Fail(string message)
    {
        return new AddProcedureResult { Status = AddProcedureStatus.InvalidLookup, Message = message};
    }

    private static string? ReadString(MySqlDataReader reader, string column){
        var ordinal = reader.GetOrdinal(column);
        return reader.IsDBNull(ordinal)? null : reader.GetString(ordinal);
    }
}