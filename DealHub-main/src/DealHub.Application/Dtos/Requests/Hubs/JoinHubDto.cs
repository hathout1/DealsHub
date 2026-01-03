using System.ComponentModel.DataAnnotations;

namespace DealHub.Application.Dtos.Requests.Hubs
{
    public class JoinHubDto
    {
        [Required]
        [StringLength(8, MinimumLength = 8)]
        public string HubCode { get; set; }
    }
}
