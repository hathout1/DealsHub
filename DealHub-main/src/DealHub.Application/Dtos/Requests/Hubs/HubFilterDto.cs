namespace DealHub.Application.Dtos.Requests.Hubs
{
    public class HubFilterDto
    {
        public string? SearchTerm { get; set; }
        public int? GovernorateId { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string SortBy { get; set; } = "CreatedAt";
        public string SortDirection { get; set; } = "desc";
    }
}
