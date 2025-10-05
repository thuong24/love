using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using System.Security.Claims;
using webbh.Data;
using webbh.Models;

namespace webbh.Pages
{
    public class IndexModel : PageModel
    {
        private readonly AppDbContext _db;

        public string? Name { get; set; }
        public string? Email { get; set; }
        public string? Picture { get; set; }
        public string? Role { get; set; }
        public bool IsTim { get; set; } = false;

        public IndexModel(AppDbContext db)
        {
            _db = db;
        }

        public void OnGet()
        {
            if (User.Identity?.IsAuthenticated ?? false)
            {
                Name = User.FindFirst(ClaimTypes.Name)?.Value;
                Email = User.FindFirst(ClaimTypes.Email)?.Value;
                Picture = User.FindFirst("picture")?.Value;
                Role = User.FindFirst(ClaimTypes.Role)?.Value;

                var googleId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!string.IsNullOrEmpty(googleId))
                {
                    var user = _db.Users.FirstOrDefault(u => u.GoogleId == googleId);
                    if (user != null)
                        IsTim = user.IsTim;
                }
            }
        }
    }
}
