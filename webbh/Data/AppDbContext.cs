using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using webbh.Models;

namespace webbh.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<AppUser> Users { get; set; }
    }
}
