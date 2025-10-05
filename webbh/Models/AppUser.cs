using System.ComponentModel.DataAnnotations;

namespace webbh.Models
{
    public class AppUser
    {
        [Key]
        public int Id { get; set; }

        public string GoogleId { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public bool EmailVerified { get; set; }
        public string Name { get; set; } = string.Empty;
        public string GivenName { get; set; } = string.Empty;
        public string FamilyName { get; set; } = string.Empty;
        public string Picture { get; set; } = string.Empty;
        public string Locale { get; set; } = string.Empty;
        public string Role { get; set; } = "User";
        public Boolean IsTim { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // 🕓 Thời điểm đăng nhập gần nhất
        public DateTime? LastLoginAt { get; set; } = DateTime.UtcNow;
    }
}
