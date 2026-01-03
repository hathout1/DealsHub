using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Enums
{
    public enum NotificationType
    {
        HubInvitation = 1,
        HubJoined = 2,
        HubCompleted = 3,
        HubCancelled = 4,
        NewMessage = 5,
        OfferExpiring = 6,
        SubscriptionExpiring = 7,
        ParticipantLeft = 8,
        ParticipantRemoved = 9,
        System = 10,
        HubJoinRequest = 11  // New: When someone requests to join a private hub
    }
}
