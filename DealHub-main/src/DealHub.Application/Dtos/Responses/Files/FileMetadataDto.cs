namespace DealHub.Application.Dtos.Responses.Files
{
    public class FileMetadataDto
    {
        public string FileName { get; set; }
        public string ContentType { get; set; }
        public long SizeBytes { get; set; }
        public string Url { get; set; }
    }
}
