using ContentHub.Domain.Data.Identity;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ContentHub.Domain.Data.Entities
{
    /// <summary>
    /// File CV của người dùng. Nội dung nằm trong database để chỉ chủ nhân đọc được,
    /// không có đường dẫn công khai.
    /// </summary>
    [Table("PortfolioCvs")]
    [Index(nameof(UserId))]
    public class PortfolioCv
    {
        [Key]
        public Guid Id { get; set; }

        public Guid UserId { get; set; }
        public AppUser User { get; set; } = null!;

        [Required]
        [MaxLength(200)]
        public string FileName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string ContentType { get; set; } = string.Empty;

        public long Size { get; set; }

        [Required]
        public byte[] Data { get; set; } = [];

        /// <summary>CV đang dùng, mỗi người chỉ có một.</summary>
        public bool IsPrimary { get; set; }

        public DateTime DateCreated { get; set; }
    }
}
