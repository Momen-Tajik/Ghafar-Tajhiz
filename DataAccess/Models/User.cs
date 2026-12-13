using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccess.Models
{
    public class User:IdentityUser<int>
    {
        public string? FullName { get; set; }
        public ICollection<Comment> Comments { get; set; } = new List<Comment>();

        public ICollection<FavoriteProduct> FavoriteProducts { get; set; } = new List<FavoriteProduct>();
    }
}
