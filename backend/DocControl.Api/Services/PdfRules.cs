using System.Text;

namespace DocControl.Api.Services;

public static class PdfRules{
    public const long MaxBytes = 200L * 1024 *1024; //200MB

    public static string? Check(IFormFile file, out byte[] bytes)    
    {
     bytes = Array.Empty<byte>();

     if (file.Length == 0)
        return "The file is empty.";
    
    if (file.Length > MaxBytes)
        return "The file is larger than 200 MB.";

    if (!Path.GetExtension(file.FileName).Equals(".pdf", StringComparison.OrdinalIgnoreCase))
        return "Only PDF files are allowed.";

    using var ms = new MemoryStream();
    file.CopyTo(ms);
    bytes = ms.ToArray();

    if (bytes.Length < 5 || Encoding.ASCII.GetString(bytes, 0, 5) != "%PDF-")
        return "The file is not a valid PDF.";

    return null;
    }
}