using ContentHub.Application.IRepositories;
using ContentHub.Application.Models.Contents.Portfolio;
using ContentHub.Domain.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace ContentHub.Infrastructure.Repositories
{
    public class PortfolioRepository : IPortfolioRepository
    {
        private readonly ContentHubDbContext _context;

        public PortfolioRepository(ContentHubDbContext context)
        {
            _context = context;
        }

        public async Task<PortfolioDto?> GetAsync(Guid userId)
        {
            var user = await _context.Users.AsNoTracking()
                .Where(x => x.Id == userId)
                .Select(x => new { x.FirstName, x.LastName, x.Email, x.Avatar })
                .FirstOrDefaultAsync();

            if (user == null) return null;

            var portfolio = await _context.Portfolios.AsNoTracking()
                .FirstOrDefaultAsync(x => x.UserId == userId);

            // Không lấy cột Data để danh sách luôn nhẹ
            var cvs = await _context.PortfolioCvs.AsNoTracking()
                .Where(x => x.UserId == userId)
                .OrderByDescending(x => x.IsPrimary)
                .ThenByDescending(x => x.DateCreated)
                .Select(x => new PortfolioCvDto
                {
                    Id = x.Id,
                    FileName = x.FileName,
                    ContentType = x.ContentType,
                    Size = x.Size,
                    IsPrimary = x.IsPrimary,
                    DateCreated = x.DateCreated
                })
                .ToListAsync();

            if (portfolio == null)
            {
                // Chưa có hồ sơ: điền sẵn tên và email của tài khoản
                return new PortfolioDto
                {
                    FullName = $"{user.FirstName} {user.LastName}".Trim(),
                    Email = user.Email,
                    Avatar = user.Avatar,
                    Cvs = cvs
                };
            }

            return new PortfolioDto
            {
                FullName = portfolio.FullName,
                Avatar = user.Avatar,
                Headline = portfolio.Headline,
                Summary = portfolio.Summary,
                Email = portfolio.Email,
                Phone = portfolio.Phone,
                Location = portfolio.Location,
                Website = portfolio.Website,
                GithubUrl = portfolio.GithubUrl,
                LinkedinUrl = portfolio.LinkedinUrl,
                OpenToWork = portfolio.OpenToWork,
                DateModified = portfolio.DateModified,
                Skills = portfolio.Skills,
                Experiences = portfolio.Experiences,
                Educations = portfolio.Educations,
                Projects = portfolio.Projects,
                Cvs = cvs
            };
        }

        public async Task<bool> SaveAsync(Guid userId, UpdatePortfolioRequest request)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync();
            if (!await LockUserAsync(userId)) return false;

            var portfolio = await _context.Portfolios
                .FirstOrDefaultAsync(x => x.UserId == userId);

            if (portfolio == null)
            {
                portfolio = new Portfolio { Id = Guid.NewGuid(), UserId = userId };
                _context.Portfolios.Add(portfolio);
            }

            portfolio.FullName = Text(request.FullName);
            portfolio.Headline = Clean(request.Headline);
            portfolio.Summary = Clean(request.Summary);
            portfolio.Email = Clean(request.Email);
            portfolio.Phone = Clean(request.Phone);
            portfolio.Location = Clean(request.Location);
            portfolio.Website = Clean(request.Website);
            portfolio.GithubUrl = Clean(request.GithubUrl);
            portfolio.LinkedinUrl = Clean(request.LinkedinUrl);
            portfolio.OpenToWork = request.OpenToWork;
            portfolio.DateModified = DateTime.UtcNow;

            portfolio.Skills = request.Skills
                .DistinctBy(x => Text(x.Name).ToLowerInvariant())
                .Select(x => new PortfolioSkill { Name = Text(x.Name), Level = x.Level })
                .ToList();
            portfolio.Experiences = request.Experiences
                .Select(x => new PortfolioExperience
                {
                    Position = Text(x.Position),
                    Company = Text(x.Company),
                    StartMonth = x.StartMonth,
                    EndMonth = Clean(x.EndMonth),
                    Description = Clean(x.Description)
                })
                .ToList();
            portfolio.Educations = request.Educations
                .Select(x => new PortfolioEducation
                {
                    School = Text(x.School),
                    Degree = Clean(x.Degree),
                    StartMonth = x.StartMonth,
                    EndMonth = Clean(x.EndMonth),
                    Description = Clean(x.Description)
                })
                .ToList();
            portfolio.Projects = request.Projects
                .Select(x => new PortfolioProject
                {
                    Name = Text(x.Name),
                    Role = Clean(x.Role),
                    Url = Clean(x.Url),
                    Technologies = Clean(x.Technologies),
                    Description = Clean(x.Description)
                })
                .ToList();

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();
            return true;
        }

        public async Task<PortfolioCvDto?> AddCvAsync(PortfolioCv cv, int maxCount)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync();
            if (!await LockUserAsync(cv.UserId)) return null;

            var count = await _context.PortfolioCvs.CountAsync(x => x.UserId == cv.UserId);
            if (count >= maxCount) return null;

            cv.Id = Guid.NewGuid();
            cv.IsPrimary = count == 0; // CV đầu tiên tự động là CV chính
            _context.PortfolioCvs.Add(cv);
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return new PortfolioCvDto
            {
                Id = cv.Id,
                FileName = cv.FileName,
                ContentType = cv.ContentType,
                Size = cv.Size,
                IsPrimary = cv.IsPrimary,
                DateCreated = cv.DateCreated
            };
        }

        public Task<PortfolioCv?> GetCvFileAsync(Guid userId, Guid cvId)
        {
            return _context.PortfolioCvs.AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == cvId && x.UserId == userId);
        }

        public async Task<bool> RenameCvAsync(Guid userId, Guid cvId, string name)
        {
            var current = await _context.PortfolioCvs
                .Where(x => x.Id == cvId && x.UserId == userId)
                .Select(x => x.FileName)
                .FirstOrDefaultAsync();

            if (current == null) return false;

            // Luôn giữ đuôi file gốc, người dùng chỉ đổi phần tên
            var fileName = name + Path.GetExtension(current);
            return await _context.PortfolioCvs
                .Where(x => x.Id == cvId && x.UserId == userId)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.FileName, fileName)) > 0;
        }

        public async Task<bool> SetPrimaryCvAsync(Guid userId, Guid cvId)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync();
            if (!await LockUserAsync(userId)) return false;

            var exists = await _context.PortfolioCvs
                .AnyAsync(x => x.Id == cvId && x.UserId == userId);

            if (!exists) return false;

            await MarkPrimaryAsync(userId, cvId);
            await transaction.CommitAsync();
            return true;
        }

        public async Task<bool> DeleteCvAsync(Guid userId, Guid cvId)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync();
            if (!await LockUserAsync(userId)) return false;

            var deleted = await _context.PortfolioCvs
                .Where(x => x.Id == cvId && x.UserId == userId)
                .ExecuteDeleteAsync();

            if (deleted == 0) return false;

            // Vừa xóa CV chính thì CV mới nhất còn lại lên thay
            var remaining = await _context.PortfolioCvs
                .Where(x => x.UserId == userId)
                .OrderByDescending(x => x.IsPrimary)
                .ThenByDescending(x => x.DateCreated)
                .Select(x => new { x.Id, x.IsPrimary })
                .FirstOrDefaultAsync();

            if (remaining is { IsPrimary: false })
                await MarkPrimaryAsync(userId, remaining.Id);

            await transaction.CommitAsync();
            return true;
        }

        /// <summary>
        /// Giữ khóa trên dòng của người dùng đến hết transaction, để hai yêu cầu cùng lúc
        /// không vượt giới hạn số CV, không tạo hai CV chính hay hai hồ sơ.
        /// Trả về false khi không còn người dùng này.
        /// </summary>
        private async Task<bool> LockUserAsync(Guid userId)
        {
            // NO KEY UPDATE không chặn các bảng khác thêm dòng trỏ tới người dùng này
            var ids = await _context.Database
                .SqlQuery<Guid>($"SELECT \"Id\" AS \"Value\" FROM \"AppUsers\" WHERE \"Id\" = {userId} FOR NO KEY UPDATE")
                .ToListAsync();
            return ids.Count > 0;
        }

        private Task<int> MarkPrimaryAsync(Guid userId, Guid cvId)
        {
            return _context.PortfolioCvs
                .Where(x => x.UserId == userId)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.IsPrimary, x => x.Id == cvId));
        }

        /// <summary>PostgreSQL không lưu được ký tự NUL.</summary>
        private static string Text(string value)
        {
            return value.Replace("\0", "").Trim();
        }

        private static string? Clean(string? value)
        {
            var text = Text(value ?? string.Empty);
            return text.Length == 0 ? null : text;
        }
    }
}
