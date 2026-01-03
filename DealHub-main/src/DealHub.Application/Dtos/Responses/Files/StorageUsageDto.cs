namespace DealHub.Application.Dtos.Responses.Files
{
    public class StorageUsageDto
    {
        public long TotalFiles { get; set; }
        public long TotalSizeBytes { get; set; }
        public double UsedPercent { get; set; }
    }
}
