using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.ComponentModel.DataAnnotations.Schema;

namespace DealHub.Domain.Entities
{
    [NotMapped]
    public class Role : BaseEntity
    {
        public RoleType RoleType { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
    }
}
