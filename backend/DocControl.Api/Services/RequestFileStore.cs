namespace DocControl.Api.Services;

public class RequestFileStore
{
    private readonly string _root;

    public RequestFileStore(IWebHostEnvironment env, IConfiguration config)
    {
        var configured = config ["Storage:RequestFiles"] ?? "App_Data/requests";

        _root = Path.IsPathRooted(configured)
            ? configured
            : Path.Combine(env.ContentRootPath, configured);
        
        Directory.CreateDirectory(_root);
    }

    private string FolderFor(int id)
    {
        return Path.Combine(_root, id.ToString());
    }

    private string CurrentPath(int id)
    {
        return Path.Combine(FolderFor(id), "requestor.pdf");
    }
    
    private string StagedPath(int id)
    {
        return Path.Combine(FolderFor(id), "pending.pdf");
    }

    public void Save(int id, byte[] bytes)
    {
        Directory.CreateDirectory(FolderFor(id));
        File.WriteAllBytes(CurrentPath(id), bytes);
    }

    public byte[]? Read(int id)
    {
        var path = CurrentPath(id);
        return File.Exists(path) ? File.ReadAllBytes(path) : null;
    }

    public void SaveStaged(int id, byte[] bytes)
    {
        Directory.CreateDirectory(FolderFor(id));
        File.WriteAllBytes(StagedPath(id), bytes);
    }

    public void CommitStaged(int id)
    {
        File.Move(StagedPath(id), CurrentPath(id), overwrite: true);
    }

    public void DiscardStaged(int id)
    {
        var path = StagedPath(id);

        if (File.Exists(path))
            File.Delete(path);
    }

    public void Delete(int id)
    {
        var folder = FolderFor(id);

        if (Directory.Exists(folder))
            Directory.Delete(folder, true);
    }

    public string PathFor(int id)
    {
        return Path.Combine(_root, id.ToString(), "RequestFormReaderExtensions.pdf");
    }
}