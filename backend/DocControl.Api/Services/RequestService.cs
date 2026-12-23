using DocControl.Api.Models;
using MySqlConnector;

namespace DocControl.Api.Services;

public class RequestService : IRequestService
{
    private readonly string _connectionString;
    private readonly RequestFileStore _fileStore;

    private record RequestState(string Status, string Stage, string? RequestorId);

    public RequestService(IConfiguration config, RequestFileStore fileStore)
    {
        _connectionString =  config.GetConnectionString("DocControl") ?? throw new InvalidOperationException("Can't connect to the databse.");
        _fileStore = fileStore;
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

    public WorkflowResult Approve(int id, string docNo)
    {
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();

        var state = GetState(conn, id);
        if (state == null)
            return WorkflowResult.Fail(WorkflowStatus.NotFound, "Requestnot found.");

        if (state.Status != "Pending" || state.Stage != RequestStages.DccChecking)
            return WorkflowResult.Fail(WorkflowStatus.WrongStage, "This request is not waiting for the DCC Check.");
        
        var number = docNo.Trim();

        var sql = @"UPDATE tbl_procedures SET doc_no = @docNo, revision_status = @next, remarks = NULL
                    WHERE id = @id AND status = 'PENDING' AND revision_status = @current";
        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@docNo", number);
        cmd.Parameters.AddWithValue("@next", RequestStages.Creating);
        cmd.Parameters.AddWithValue("@id", id);
        cmd.Parameters.AddWithValue("@current", RequestStages.DccChecking
        );

        int changed;
        try
        {
            changed = cmd.ExecuteNonQuery();
        }
        catch(MySqlException ex) when (ex.ErrorCode == MySqlErrorCode.DuplicateKeyEntry)
        {
            return WorkflowResult.Fail(WorkflowStatus.Duplicate, $"Document number {number} already exists.");
        }

        if (changed == 0)
            return WorkflowResult.Fail(WorkflowStatus.WrongStage, "This request was changed by someone else. Please refresh.");
        
        return WorkflowResult.Ok();
    }

    public WorkflowResult Reject(int id, string reason)
    {
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();

        var state = GetState(conn, id);
        if (state == null)
        {
            return WorkflowResult.Fail(WorkflowStatus.NotFound, "Request not Found,");
        }

        if (state.Status != "Pending" || state.Stage != RequestStages.DccChecking)
        {
            return WorkflowResult.Fail(WorkflowStatus.WrongStage, "This request is not waiting for DCC Check");
        }

        var sql = @"UPDATE tbl_procedures SET revision_status = @next, remarks = @reason
                    WHERE id = @id AND status = 'Pending' AND revision_status = @current" ;
        
        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@next", RequestStages.Rejected);
        cmd.Parameters.AddWithValue("@reason", reason.Trim());
        cmd.Parameters.AddWithValue("@id", id);
        cmd.Parameters.AddWithValue("@current", RequestStages.DccChecking);

        if (cmd.ExecuteNonQuery() == 0)
            return WorkflowResult.Fail(WorkflowStatus.WrongStage, "This request was changed by someone else. Please refresh.");

        return WorkflowResult.Ok();
    }

    public WorkflowResult Resubmit(int id, string employeeId, CreateRequestForm form)
    {
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();

        var state = GetState(conn, id);

        if (state == null)
            return WorkflowResult.Fail(WorkflowStatus.NotFound, "Request not found.");
        
        if (state.RequestorId != employeeId)
            return WorkflowResult.Fail(WorkflowStatus.Forbidden, "You can only submit your own requests.");
        
        if (state.Status != "Pending" || state.Stage != RequestStages.Rejected)
            return WorkflowResult.Fail(WorkflowStatus.WrongStage, "Only a rejected request can be edited and resubmitted.");

        var docType = form.DocType.Trim();
        var section = form.Section.Trim();

        if (!LookupRules.DocTypeExists(conn, docType))
            return WorkflowResult.Fail(WorkflowStatus.Invalid, "Document type not found.");

        if (!LookupRules.SectionAllowedForDocType(conn, docType, section))
            return WorkflowResult.Fail(WorkflowStatus.Invalid, "Section is not allowed for the document type.");
        
        var sql = @"UPDATE tbl_procedures SET doc_title = @title, doc_type = @docType, section = @section, purpose = @purpose, effectivity_date = @effectivity, revision_status = @next, remarks = NULL
                    WHERE id = @id AND requestor_id = @requestor AND status = 'Pending' AND revision_status = @current";
        
        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@title", form.DocTitle.Trim());
        cmd.Parameters.AddWithValue("@docType", docType);
        cmd.Parameters.AddWithValue("@section", section);
        cmd.Parameters.AddWithValue("@purpose", form.Purpose.Trim());
        cmd.Parameters.AddWithValue("@effectivity", form.EffectivityDate!.Value.ToDateTime(TimeOnly.MinValue));
        cmd.Parameters.AddWithValue("@next", RequestStages.DccChecking);
        cmd.Parameters.AddWithValue("@id", id);
        cmd.Parameters.AddWithValue("@requestor", employeeId);
        cmd.Parameters.AddWithValue("@current", RequestStages.Rejected);

        if(cmd.ExecuteNonQuery() == 0)
            return WorkflowResult.Fail(WorkflowStatus.WrongStage, "This request was changed by someone else, Please refresh.");
        
        return WorkflowResult.Ok();
    }

    public WorkflowResult UploadPdf(int id, string employeeId, IFormFile file)
    {
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();

        var state = GetState(conn, id);
        if (state == null)
            return WorkflowResult.Fail(WorkflowStatus.NotFound, "Request not found.");
        
        if (state.RequestorId != employeeId)
            return WorkflowResult.Fail(WorkflowStatus.Forbidden, "You can only upload PDF for your request.");

        var canUpload = state.Status == "Pending" && (state.Stage == RequestStages.Creating || state.Stage == RequestStages.Returned);

        if (!canUpload)
            return WorkflowResult.Fail(WorkflowStatus.WrongStage, "APDF can only be uploaded while you are creating the document or after it was returned.");

        var fileError = PdfRules.Check(file, out var bytes);

        _fileStore.Save(id, bytes);

        var sql = @"UPDATE tbl_procedures SET revision_status = @next, remarks = NULL WHERE id = @id AND requestor_id = @requestor AND status = 'Pending' AND (revision_status = @creating OR revision_status = @returned)";

        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@next", RequestStages.ForAdmr);
        cmd.Parameters.AddWithValue("@id", id);
        cmd.Parameters.AddWithValue("@requestor", employeeId);
        cmd.Parameters.AddWithValue("@creating", RequestStages.Creating);
        cmd.Parameters.AddWithValue("@returned", RequestStages.Returned);

        if(cmd.ExecuteNonQuery() == 0)
            return WorkflowResult.Fail(WorkflowStatus.WrongStage, "This request was changed by someone else. Please refresh the page.");

        return WorkflowResult.Ok();
    }

    public ProcedureFile? GetPdf(int id, string employeeId, string? role)
    {
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();

        var state = GetState(conn, id);
        if (state == null)
            return null;

        if (role == "EMPLOYEE" && state.RequestorId != employeeId)
            return null;
        
        var bytes = _fileStore.Read(id);
        if (bytes == null)
            return null;

        return new ProcedureFile
        {
            FileName = $"request-{id}.pdf",
            ContentType = "application/pdf",
            Data = bytes
        };
    }

    public WorkflowResult AdmrApprove(int id, IFormFile file, string? comment)
    {
        var trimmed = comment?.Trim();
        var remarks = string.IsNullOrEmpty(trimmed) ? null : $"ADMR: {trimmed}";

        return ApproveWithPdf(id, file, RequestStages.ForAdmr, RequestStages.ForAgmr, remarks, "This request is not waiting for ADMR approval");
    }

    public WorkflowResult AdmrReject(int id, string reason)
    {
        return Transition(id, RequestStages.ForAdmr, RequestStages.Returned, $"ADMR: {reason.Trim()}", "This request is not waiting for ADMR approval.");
    }

    public WorkflowResult AgmrApprove(int id, IFormFile file)
    {
        return ApproveWithPdf(id, file, RequestStages.ForAgmr, RequestStages.AwaitingEditable, null, "This request is not waiting for AGMR approval.");
    }

    public WorkflowResult AgmrReject(int id, string reason)
    {
        return Transition(id, RequestStages.ForAgmr, RequestStages.Returned, $"AGMR: {reason.Trim()}", "This request is not waiting for AGMR approval.");
    }

    private static AddProcedureResult Fail(string message)
    {
        return new AddProcedureResult { Status = AddProcedureStatus.InvalidLookup, Message = message};
    }

    private static string? ReadString(MySqlDataReader reader, string column){
        var ordinal = reader.GetOrdinal(column);
        return reader.IsDBNull(ordinal)? null : reader.GetString(ordinal);
    }

    private static RequestState? GetState(MySqlConnection conn, int id)
    {
        var sql = "SELECT status, revision_status, requestor_id FROM tbl_procedures WHERE id = @id";

        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@id", id);
        using var reader = cmd.ExecuteReader();

        if (!reader.Read())
            return null;
        
        return new RequestState(
            reader.GetString("status"),
            reader.GetString("revision_status"),
            ReadString(reader, "requestor_id"));
    }

    private WorkflowResult Transition(int id, string fromStage, string toStage, string? remarks, string wrongStageMessage)
    {
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();

        var state = GetState(conn, id);
        if (state == null)
            return WorkflowResult.Fail(WorkflowStatus.NotFound, "Request not found.");
        
        if (state.Status != "Pending" || state.Stage != fromStage)
            return WorkflowResult.Fail(WorkflowStatus.WrongStage, wrongStageMessage);
        
        var sql = @"UPDATE tbl_procedures SET revision_status = @next, remarks = @remarks WHERE id = @id AND revision_status = @current";

        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@next", toStage);
        cmd.Parameters.AddWithValue("@remarks", (object?)remarks ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@id", id);
        cmd.Parameters.AddWithValue("@current", fromStage);

        if (cmd.ExecuteNonQuery() == 0)
        return WorkflowResult.Fail(WorkflowStatus.WrongStage, "This request was changed by someone else. Please refresh.");

        return WorkflowResult.Ok();
    }
    
    private WorkflowResult ApproveWithPdf(int id, IFormFile file, string fromStage, string toStage, string? remarks, string wrongStageMessage)
    {
        using var conn = new MySqlConnection(_connectionString);
        conn.Open();

        var state = GetState(conn, id);
        if (state == null)
            return WorkflowResult.Fail(WorkflowStatus.NotFound, "Request not found");
        
        if (state.Status != "Pending" || state.Stage != fromStage)
            return WorkflowResult.Fail(WorkflowStatus.WrongStage, wrongStageMessage);

        var fileError = PdfRules.Check(file, out var bytes);
        if (fileError != null)
            return WorkflowResult.Fail(WorkflowStatus.Invalid, fileError);

        _fileStore.SaveStaged(id, bytes);

        var sql = @"UPDATE tbl_procedures SET revision_status = @next, remarks = @remarks WHERE id = @id AND status = 'Pending' AND revision_status = @current";

        using var cmd = new MySqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@next", toStage);
        cmd.Parameters.AddWithValue("@remarks", (object?)remarks ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@id", id);
        cmd.Parameters.AddWithValue("@current", fromStage);

        int changed;
        try
        {
            changed = cmd.ExecuteNonQuery();
        }
        catch
        {
            _fileStore.DiscardStaged(id);
            throw;
        }

        if (changed == 0)
        {
            _fileStore.DiscardStaged(id);
            return WorkflowResult.Fail(WorkflowStatus.WrongStage, "This request was changed by someone else. Please refresh.");
        }

        _fileStore.CommitStaged(id);

        return WorkflowResult.Ok();
    }

}