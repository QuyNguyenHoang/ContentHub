using ContentHub.Domain.Data.Identity;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ContentHub.Domain.Data.Entities
{
    /// <summary>Hồ sơ nghề nghiệp, mỗi người dùng có tối đa một hồ sơ.</summary>
    [Table("Portfolios")]
    [Index(nameof(UserId), IsUnique = true)]
    public class Portfolio
    {
        [Key]
        public Guid Id { get; set; }

        public Guid UserId { get; set; }
        public AppUser User { get; set; } = null!;

        [Required]
        [MaxLength(150)]
        public string FullName { get; set; } = string.Empty;

        [MaxLength(150)]
        public string? Headline { get; set; }

        [MaxLength(2000)]
        public string? Summary { get; set; }

        [MaxLength(256)]
        public string? Email { get; set; }

        [MaxLength(30)]
        public string? Phone { get; set; }

        [MaxLength(150)]
        public string? Location { get; set; }

        [MaxLength(300)]
        public string? Website { get; set; }

        [MaxLength(300)]
        public string? GithubUrl { get; set; }

        [MaxLength(300)]
        public string? LinkedinUrl { get; set; }

        public bool OpenToWork { get; set; }

        public DateTime DateCreated { get; set; }
        public DateTime DateModified { get; set; }

        // Các danh sách dưới đây lưu dạng JSON ngay trong bảng Portfolios
        public List<PortfolioSkill> Skills { get; set; } = [];
        public List<PortfolioExperience> Experiences { get; set; } = [];
        public List<PortfolioEducation> Educations { get; set; } = [];
        public List<PortfolioProject> Projects { get; set; } = [];
    }

    public class PortfolioSkill
    {
        public string Name { get; set; } = string.Empty;
        public SkillLevel Level { get; set; }
    }

    public enum SkillLevel
    {
        Beginner = 1,
        Intermediate = 2,
        Advanced = 3,
        Expert = 4
    }

    // Mốc thời gian chỉ cần tháng và năm, lưu dạng "yyyy-MM". EndMonth trống nghĩa là đang tiếp tục.
    public class PortfolioExperience
    {
        public string Position { get; set; } = string.Empty;
        public string Company { get; set; } = string.Empty;
        public string StartMonth { get; set; } = string.Empty;
        public string? EndMonth { get; set; }
        public string? Description { get; set; }
    }

    public class PortfolioEducation
    {
        public string School { get; set; } = string.Empty;
        public string? Degree { get; set; }
        public string StartMonth { get; set; } = string.Empty;
        public string? EndMonth { get; set; }
        public string? Description { get; set; }
    }

    public class PortfolioProject
    {
        public string Name { get; set; } = string.Empty;
        public string? Role { get; set; }
        public string? Url { get; set; }
        public string? Technologies { get; set; }
        public string? Description { get; set; }
    }
}
