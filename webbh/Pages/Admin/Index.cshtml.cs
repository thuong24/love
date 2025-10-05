using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.EntityFrameworkCore;
using webbh.Data;
using webbh.Models;

namespace webbh.Pages.Admin
{
    
    public class IndexModel : PageModel
    {
        private readonly AppDbContext _context;
        private const int PageSize = 10;

        public IndexModel(AppDbContext context)
        {
            _context = context;
        }

        public List<AppUser> Users { get; set; } = new();
        public int CurrentPage { get; set; }
        public int TotalPages { get; set; }
        public int TotalUsers { get; set; }
        public int TotalAdmins { get; set; }
        public int TotalActive { get; set; }

        public async Task OnGetAsync(int page = 1)
        {
            // Tổng số liệu thống kê
            TotalUsers = await _context.Users.CountAsync();
            TotalAdmins = await _context.Users.CountAsync(u => u.Role == "Admin");
            TotalActive = await _context.Users.CountAsync(u => u.LastLoginAt != null && u.LastLoginAt > DateTime.UtcNow.AddDays(-7));

            // Phân trang
            TotalPages = (int)Math.Ceiling(TotalUsers / (double)PageSize);
            CurrentPage = page;

            Users = await _context.Users
                .OrderByDescending(u => u.CreatedAt)
                .Skip((page - 1) * PageSize)
                .Take(PageSize)
                .ToListAsync();
        }
    }
}
