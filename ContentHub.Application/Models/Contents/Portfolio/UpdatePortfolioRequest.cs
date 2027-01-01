using ContentHub.Domain.Data.Entities;
using System.Collections;
using System.ComponentModel.DataAnnotations;

namespace ContentHub.Application.Models.Contents.Portfolio
{
    public static class PortfolioRules
    {
        // Chỉ nhận http và https để không lưu được link dạng javascript:
        public const string Url = @"^https?://[^\s]+$";
        public const string UrlMessage = "Link must start with http:// or https://";
        public const string Month = @"^(19|20)\d{2}-(0[1-9]|1[0-2])$";
        public const string MonthMessage = "Use the format YYYY-MM";
        public const string Phone = @"^[0-9+()\-.\s]{6,30}$";
        public const string Email = @"^[^\s@]+@[^\s@]+\.[^\s@]+$";
    }

    /// <summary>Giới hạn số mục trong danh sách và không nhận mục null.</summary>
    [AttributeUsage(AttributeTargets.Property)]
    public sealed class ItemsAttribute(int maxCount) : ValidationAttribute
    {
        protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
        {
            if (value is not IList items) return ValidationResult.Success;

            var error = items.Count > maxCount ? $"You can add up to {maxCount} items"
                : items.Contains(null) ? "The list has an empty item"
                : null;
            return error == null
                ? ValidationResult.Success
                : new ValidationResult(error, [validationContext.MemberName!]);
        }
    }

    public class UpdatePortfolioRequest
    {
        [Required, StringLength(150)]
        public string FullName { get; set; } = string.Empty;

        [StringLength(150)]
        public string? Headline { get; set; }

        [StringLength(2000)]
        public string? Summary { get; set; }

        [StringLength(256), RegularExpression(PortfolioRules.Email, ErrorMessage = "Email is not valid")]
        public string? Email { get; set; }

        [RegularExpression(PortfolioRules.Phone, ErrorMessage = "Phone number is not valid")]
        public string? Phone { get; set; }

        [StringLength(150)]
        public string? Location { get; set; }

        [StringLength(300), RegularExpression(PortfolioRules.Url, ErrorMessage = PortfolioRules.UrlMessage)]
        public string? Website { get; set; }

        [StringLength(300), RegularExpression(PortfolioRules.Url, ErrorMessage = PortfolioRules.UrlMessage)]
        public string? GithubUrl { get; set; }

        [StringLength(300), RegularExpression(PortfolioRules.Url, ErrorMessage = PortfolioRules.UrlMessage)]
        public string? LinkedinUrl { get; set; }

        public bool OpenToWork { get; set; }

        [Items(50)]
        public List<SkillRequest> Skills { get; set; } = [];

        [Items(30)]
        public List<ExperienceRequest> Experiences { get; set; } = [];

        [Items(20)]
        public List<EducationRequest> Educations { get; set; } = [];

        [Items(30)]
        public List<ProjectRequest> Projects { get; set; } = [];
    }

    public class SkillRequest
    {
        [Required, StringLength(60)]
        public string Name { get; set; } = string.Empty;

        [EnumDataType(typeof(SkillLevel))]
        public SkillLevel Level { get; set; }
    }

    /// <summary>Phần thời gian dùng chung cho kinh nghiệm và học vấn.</summary>
    public abstract class PeriodRequest : IValidatableObject
    {
        [Required, RegularExpression(PortfolioRules.Month, ErrorMessage = PortfolioRules.MonthMessage)]
        public string StartMonth { get; set; } = string.Empty;

        [RegularExpression(PortfolioRules.Month, ErrorMessage = PortfolioRules.MonthMessage)]
        public string? EndMonth { get; set; }

        public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
        {
            // "yyyy-MM" so sánh theo chuỗi cũng đúng thứ tự thời gian
            if (!string.IsNullOrEmpty(EndMonth) && string.CompareOrdinal(EndMonth, StartMonth) < 0)
                yield return new ValidationResult("End month is before start month", [nameof(EndMonth)]);
        }
    }

    public class ExperienceRequest : PeriodRequest
    {
        [Required, StringLength(150)]
        public string Position { get; set; } = string.Empty;

        [Required, StringLength(150)]
        public string Company { get; set; } = string.Empty;

        [StringLength(2000)]
        public string? Description { get; set; }
    }

    public class EducationRequest : PeriodRequest
    {
        [Required, StringLength(150)]
        public string School { get; set; } = string.Empty;

        [StringLength(150)]
        public string? Degree { get; set; }

        [StringLength(1000)]
        public string? Description { get; set; }
    }

    public class ProjectRequest
    {
        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;

        [StringLength(150)]
        public string? Role { get; set; }

        [StringLength(300), RegularExpression(PortfolioRules.Url, ErrorMessage = PortfolioRules.UrlMessage)]
        public string? Url { get; set; }

        [StringLength(300)]
        public string? Technologies { get; set; }

        [StringLength(2000)]
        public string? Description { get; set; }
    }

    public class RenameCvRequest
    {
        [Required, StringLength(180)]
        public string Name { get; set; } = string.Empty;
    }
}
