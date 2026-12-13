namespace DataAccess.Models
{
    public class FavoriteProduct
    {
        public int UserId { get; set; }

        public int ProductId { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public User User { get; set; } = null!;

        public Product Product { get; set; } = null!;
    }
}