using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;

namespace DataAccess.Models
{
    public class User : IdentityUser<int>
    {
        public string? FullName { get; set; }

        [StringLength(500)]
        public string? DefaultAddress { get; set; }

        public ICollection<Comment> Comments { get; set; }
            = new List<Comment>();

        public ICollection<FavoriteProduct> FavoriteProducts { get; set; }
            = new List<FavoriteProduct>();
    }
}