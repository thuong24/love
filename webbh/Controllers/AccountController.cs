using System.Net;
using System.Security.Claims;
using Google.Apis.Auth;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using webbh.Models;
using webbh.Data;

namespace webbh.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class AccountController : ControllerBase
    {
        private readonly AppDbContext _db;
        public AccountController(AppDbContext db)
        {
            _db = db;
        }
        [IgnoreAntiforgeryToken]
        [HttpPost("google-response")]
        public async Task<IActionResult> GoogleResponse()
        {
            var google_csrf_name = "g_csrf_token";

            // ✅ Check cookie
            var cookie = Request.Cookies[google_csrf_name];
            if (string.IsNullOrEmpty(cookie))
                return StatusCode((int)HttpStatusCode.BadRequest, "Missing CSRF cookie");

            // ✅ Check body
            var requestBody = Request.Form[google_csrf_name];
            if (requestBody != cookie)
                return StatusCode((int)HttpStatusCode.BadRequest, "CSRF mismatch");

            // ✅ Lấy id_token
            var idToken = Request.Form["credential"];
            if (string.IsNullOrEmpty(idToken))
                return StatusCode((int)HttpStatusCode.BadRequest, "Missing id_token");

            // ✅ Validate id_token
            GoogleJsonWebSignature.Payload payload;
            try
            {
                payload = await GoogleJsonWebSignature.ValidateAsync(idToken);
            }
            catch (Exception ex)
            {
                return Unauthorized("Invalid Google token");
            }

            try
            {
                var user = _db.Users.FirstOrDefault(u => u.GoogleId == payload.Subject);
                if (user == null)
                {
                    user = new AppUser
                    {
                        GoogleId = payload.Subject,
                        Email = payload.Email ?? "",
                        EmailVerified = payload.EmailVerified,
                        Name = payload.Name ?? "",
                        GivenName = payload.GivenName ?? "",
                        FamilyName = payload.FamilyName ?? "",
                        Picture = payload.Picture ?? "",
                        Locale = payload.Locale ?? "",
                        Role = "User",
                        IsTim = false,
                        CreatedAt = DateTime.UtcNow,
                        LastLoginAt = null
                    };
                    _db.Users.Add(user);
                    Console.WriteLine($"🆕 Created new user: {user.Email} ({user.GoogleId})");
                }
                else
                {
                    // update thông tin mới
                    user.Name = payload.Name ?? "";
                    user.Email = payload.Email ?? "";
                    user.Picture = payload.Picture ?? "";
                    user.EmailVerified = payload.EmailVerified;
                    user.GivenName = payload.GivenName ?? "";
                    user.FamilyName = payload.FamilyName ?? "";
                    user.Locale = payload.Locale ?? "";
                    user.LastLoginAt = DateTime.UtcNow;

                    Console.WriteLine($"✅ Updated existing user: {user.Email}, LastLoginAt={user.LastLoginAt}");
                }

                await _db.SaveChangesAsync();
                Console.WriteLine("💾 Database save successful.");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Error saving user to DB: {ex.Message}");
                if (ex.InnerException != null)
                    Console.WriteLine($"🔍 InnerException: {ex.InnerException.Message}");
                return StatusCode(500, "Database error: " + ex.Message);
            }

            // ✅ Lưu Claims để phân quyền
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, payload.Subject),
                new Claim(ClaimTypes.Name, payload.Name ?? ""),
                new Claim(ClaimTypes.Email, payload.Email ?? ""),
                new Claim("given_name", payload.GivenName ?? ""),
                new Claim("family_name", payload.FamilyName ?? ""),
                new Claim("picture", payload.Picture ?? ""),
                new Claim("locale", payload.Locale ?? ""),
                new Claim("email_verified", payload.EmailVerified.ToString()),

                // 👉 Tự gán quyền mặc định "User"
                new Claim(ClaimTypes.Role, "User")
            };

            var claimsIdentity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
            var authProperties = new AuthenticationProperties
            {
                IsPersistent = true,
                ExpiresUtc = DateTimeOffset.UtcNow.AddHours(12)
            };

            await HttpContext.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                new ClaimsPrincipal(claimsIdentity),
                authProperties
            );
           
            return Redirect("/");
        }

        [HttpGet("me")]
        public IActionResult Me()
        {
            if (!User.Identity?.IsAuthenticated ?? true)
                return Unauthorized();

            var googleId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var user = _db.Users.FirstOrDefault(u => u.GoogleId == googleId);
            if (user == null) return NotFound();

            var total = _db.Users.Count(u => u.IsTim);

            return Ok(new
            {
                name = user.Name,
                email = user.Email,
                picture = user.Picture,
                role = user.Role,
                istim = user.IsTim,
                total = total
            });
        }


        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            return Redirect("/");
        }

        [HttpPost("toggle-tim")]
        public async Task<IActionResult> ToggleTim()
        {
            if (!User.Identity?.IsAuthenticated ?? true)
                return Unauthorized();

            var googleId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (googleId == null) return Unauthorized();

            var user = _db.Users.FirstOrDefault(u => u.GoogleId == googleId);
            if (user == null) return NotFound();

            // 👉 Toggle IsTim
            user.IsTim = !user.IsTim;
            await _db.SaveChangesAsync();

            // 👉 Đếm tổng số người đã tim
            var total = _db.Users.Count(u => u.IsTim);
            Console.WriteLine($"❤️ {user.Email} {(user.IsTim ? "đã thích" : "bỏ thích")} | Tổng: {total}");

            return Ok(new
            {
                istim = user.IsTim,
                total = total
            });
        }

    }
}
