using System.ComponentModel.DataAnnotations;

namespace DealHub.Application.Dtos.Requests.Hubs
{
    public class InviteUserDto
    {
        [Required]
        public int InvitedUserId { get; set; }

        [StringLength(500)]
        public string InvitationMessage { get; set; }
    }
}
