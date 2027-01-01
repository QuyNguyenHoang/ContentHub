using ContentHub.Domain.Data.Entities;
using System.ComponentModel.DataAnnotations;

namespace ContentHub.Application.Models.Contents
{
    public class ChangePostStatusRequest
    {
        [EnumDataType(typeof(PostStatus))]
        public PostStatus Status { get; set; }

        // Trạng thái admin đang nhìn thấy, để không ghi đè khi người khác vừa đổi
        public PostStatus? CurrentStatus { get; set; }

        // Bắt buộc khi từ chối bài
        [MaxLength(500)]
        public string? Note { get; set; }
    }

    public class RejectPostRequest
    {
        [MaxLength(500)]
        public string? Note { get; set; }
    }
}
