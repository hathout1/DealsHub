namespace DealHub.Application.Dtos.Responses.Offers
{
    public class OfferDetailDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public string ImageUrl { get; set; }
        public string Location { get; set; }
        public decimal Price { get; set; }
        public decimal? OriginalPrice { get; set; }
        public decimal? Discount { get; set; }
        public decimal? DiscountPercentage { get; set; }
        public int SpotsLeft { get; set; }
        public int TotalSpots { get; set; }
        public int DaysLeft { get; set; }
        public DateTime ExpiresAt { get; set; }
        public int CategoryId { get; set; }
        public string CategoryName { get; set; }
        public int GovernorateId { get; set; }
        public string GovernorateName { get; set; }
        public int CityId { get; set; }
        public string CityName { get; set; }
        public UserBasicDto CreatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class UserBasicDto
    {
        public int Id { get; set; }
        public string FullName { get; set; }
        public string ProfilePhotoUrl { get; set; }
    }
}
