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

        public async Task SaveAsync(Guid userId, UpdatePortfolioRequest request)
        {
            var portfolio = await _context.Portfolios
                .FirstOrDefaultAsync(x => x.UserId == userId);

            if (portfolio == null)
            {
                portfolio = new Portfolio { Id = Guid.NewGuid(), UserId = userId };
                _context.Portfolios.Add(portfolio);
            }

            portfolio.FullName = request.FullName.Trim();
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
                .DistinctBy(x => x.Name.Trim().ToLowerInvariant())
                .Select(x => new PortfolioSkill { Name = x.Name.Trim(), Level = x.Level })
                .ToList();
            portfolio.Experiences = request.Experiences
                .Select(x => new PortfolioExperience
                {
                    Position = x.Position.Trim(),
                    Company = x.Company.Trim(),
                    StartMonth = x.StartMonth,
                    EndMonth = Clean(x.EndMonth),
                    Description = Clean(x.Description)
                })
                .ToList();
            portfolio.Educations = request.Educations
                .Select(x => new PortfolioEducation
                {
                    School = x.School.Trim(),
                    Degree = Clean(x.Degree),
                    StartMonth = x.StartMonth,
                    EndMonth = Clean(x.EndMonth),
                    Description = Clean(x.Description)
                })
                .ToList();
            portfolio.Projects = request.Projects
                .Select(x => new PortfolioProject
                {
                    Name = x.Name.Trim(),
                    Role = Clean(x.Role),
                    Url = Clean(x.Url),
                    Technologies = Clean(x.Technologies),
                    Description = Clean(x.Description)
                })
                .ToList();

            await _context.SaveChangesAsync();
        }

        public async Task<PortfolioCvDto?> AddCvAsync(PortfolioCv cv, int maxCount)
        {
            var count = await _context.PortfolioCvs.CountAsync(x => x.UserId == cv.UserId);
            if (count >= maxCount) return null;

            cv.Id = Guid.NewGuid();
            cv.IsPrimary = count == 0; // CV đầu tiên tự động là CV chính
            _context.PortfolioCvs.Add(cv);
            await _context.SaveChangesAsync();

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
            var exists = await _context.PortfolioCvs
                .AnyAsync(x => x.Id == cvId && x.UserId == userId);

            if (!exists) return false;

            // Một câu lệnh duy nhất nên không có lúc nào có hai CV chính
            await _context.PortfolioCvs
                .Where(x => x.UserId == userId)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.IsPrimary, x => x.Id == cvId));
            return true;
        }

        public async Task<bool> DeleteCvAsync(Guid userId, Guid cvId)
        {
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
                await SetPrimaryCvAsync(userId, remaining.Id);

            return true;
        }

        private static string? Clean(string? value)
        {
            return string.IsNullOrWhiteSpace(value) ? null : value.Trim();
        }
    }
}
