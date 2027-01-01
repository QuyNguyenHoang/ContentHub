using ContentHub.Application.IRepositories;
using ContentHub.Application.Models.Contents.Portfolio;
using ContentHub.Domain.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.IO.Compression;
using System.Security.Claims;

namespace ContentHub.Api.Controllers.ContentApi
{
    /// <summary>Hồ sơ và CV của chính người đang đăng nhập.</summary>
    [Route("api/portfolio/me")]
    [ApiController]
    [Authorize]
    public class PortfolioController : ControllerBase
    {
        private const int MaxCvCount = 5;
        private const int MaxCvSize = 5 * 1024 * 1024;
        private const int MaxFileNameLength = 180;

        private const string PdfType = "application/pdf";
        private const string DocxType =
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

        private readonly IPortfolioRepository _portfolioRepository;

        public PortfolioController(IPortfolioRepository portfolioRepository)
        {
            _portfolioRepository = portfolioRepository;
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var portfolio = await _portfolioRepository.GetAsync(GetCurrentUserId());
            return portfolio == null ? Unauthorized() : Ok(portfolio);
        }

        [HttpPut]
        public async Task<IActionResult> Save(UpdatePortfolioRequest request)
        {
            var userId = GetCurrentUserId();
            return await _portfolioRepository.SaveAsync(userId, request)
                ? Ok(await _portfolioRepository.GetAsync(userId))
                : Unauthorized();
        }

        [HttpPost("cvs")]
        [RequestSizeLimit(MaxCvSize + 64 * 1024)] // cộng thêm phần đầu của form
        public async Task<IActionResult> UploadCv(IFormFile file)
        {
            if (file.Length == 0)
                return BadRequest(new { message = "The file is empty." });

            if (file.Length > MaxCvSize)
                return BadRequest(new { message = "The file is larger than 5 MB." });

            using var stream = new MemoryStream((int)file.Length);
            await file.CopyToAsync(stream);
            var data = stream.ToArray();

            var fileName = Path.GetFileName(file.FileName.Replace('\\', '/'));
            var extension = Path.GetExtension(fileName).ToLowerInvariant();

            // Xem nội dung thật của file, không tin vào đuôi file hay Content-Type gửi lên
            var contentType = extension switch
            {
                ".pdf" when data.AsSpan().StartsWith("%PDF-"u8) => PdfType,
                ".docx" when IsDocx(data) => DocxType,
                _ => null
            };

            if (contentType == null)
                return BadRequest(new { message = "Only real PDF or DOCX files are allowed." });

            var name = CleanFileName(Path.GetFileNameWithoutExtension(fileName));

            var cv = await _portfolioRepository.AddCvAsync(new PortfolioCv
            {
                UserId = GetCurrentUserId(),
                FileName = name + extension,
                ContentType = contentType,
                Size = data.Length,
                Data = data
            }, MaxCvCount);

            return cv == null
                ? BadRequest(new { message = $"You can keep up to {MaxCvCount} CVs. Delete one first." })
                : Ok(cv);
        }

        [HttpGet("cvs/{id:guid}/file")]
        public async Task<IActionResult> DownloadCv(Guid id)
        {
            var cv = await _portfolioRepository.GetCvFileAsync(GetCurrentUserId(), id);
            if (cv == null) return NotFound(new { message = "CV not found." });

            Response.Headers.XContentTypeOptions = "nosniff";
            Response.Headers.CacheControl = "private, no-store";
            return File(cv.Data, cv.ContentType, cv.FileName);
        }

        [HttpPut("cvs/{id:guid}/name")]
        public async Task<IActionResult> RenameCv(Guid id, RenameCvRequest request)
        {
            var name = request.Name.Trim();
            if (name.Any(IsForbiddenInName))
                return BadRequest(new { message = "The name has characters that are not allowed." });

            return await _portfolioRepository.RenameCvAsync(GetCurrentUserId(), id, name)
                ? NoContent()
                : NotFound(new { message = "CV not found." });
        }

        [HttpPut("cvs/{id:guid}/primary")]
        public async Task<IActionResult> SetPrimaryCv(Guid id)
        {
            return await _portfolioRepository.SetPrimaryCvAsync(GetCurrentUserId(), id)
                ? NoContent()
                : NotFound(new { message = "CV not found." });
        }

        [HttpDelete("cvs/{id:guid}")]
        public async Task<IActionResult> DeleteCv(Guid id)
        {
            return await _portfolioRepository.DeleteCvAsync(GetCurrentUserId(), id)
                ? NoContent()
                : NotFound(new { message = "CV not found." });
        }

        /// <summary>DOCX là một file ZIP có chứa word/document.xml.</summary>
        private static bool IsDocx(byte[] data)
        {
            try
            {
                using var zip = new ZipArchive(new MemoryStream(data), ZipArchiveMode.Read);
                return zip.GetEntry("word/document.xml") != null;
            }
            catch (InvalidDataException)
            {
                return false;
            }
        }

        /// <summary>Ký tự mà Windows không cho đặt trong tên file, người dùng sẽ không tải về được.</summary>
        private static bool IsForbiddenInName(char c)
        {
            return char.IsControl(c) || "/\\:*?\"<>|".Contains(c);
        }

        private static string CleanFileName(string name)
        {
            name = string.Concat(name.Select(c => IsForbiddenInName(c) ? '_' : c)).Trim();
            if (name.Length > MaxFileNameLength)
            {
                // Không cắt đôi một biểu tượng cảm xúc, vì nửa ký tự không lưu được
                var end = char.IsHighSurrogate(name[MaxFileNameLength - 1]) ? MaxFileNameLength - 1 : MaxFileNameLength;
                name = name[..end].Trim();
            }
            return name.Length == 0 ? "CV" : name;
        }

        private Guid GetCurrentUserId()
        {
            // [Authorize] đã chặn người chưa đăng nhập
            return Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        }
    }
}
