using ContentHub.Domain.Data.Entities;

namespace ContentHub.Application.Models.Contents.Portfolio
{
    public class PortfolioDto
    {
        public string FullName { get; set; } = string.Empty;
        public string? Avatar { get; set; }
        public string? Headline { get; set; }
        public string? Summary { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Location { get; set; }
        public string? Website { get; set; }
        public string? GithubUrl { get; set; }
        public string? LinkedinUrl { get; set; }
        public bool OpenToWork { get; set; }

        /// <summary>Trống khi người dùng chưa lưu hồ sơ lần nào.</summary>
        public DateTime? DateModified { get; set; }

        public List<PortfolioSkill> Skills { get; set; } = [];
        public List<PortfolioExperience> Experiences { get; set; } = [];
        public List<PortfolioEducation> Educations { get; set; } = [];
        public List<PortfolioProject> Projects { get; set; } = [];
        public List<PortfolioCvDto> Cvs { get; set; } = [];
    }

    public class PortfolioCvDto
    {
        public Guid Id { get; set; }
        public string FileName { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty;
        public long Size { get; set; }
        public bool IsPrimary { get; set; }
        public DateTime DateCreated { get; set; }
    }
}
