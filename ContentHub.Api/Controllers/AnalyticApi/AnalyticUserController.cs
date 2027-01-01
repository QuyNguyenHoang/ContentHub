using ContentHub.Application.Extensions;
using CloudinaryDotNet.Actions;
using ContentHub.Application.IRepositories;
using ContentHub.Application.Models.AnalyticDto;
using ContentHub.Application.Models.System.UserDto;
using ContentHub.Domain.SeedWorks.Constant;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace ContentHub.Api.Controllers.AnalyticApi
{
    [Route("api/admin/analytic/users")]
    [Authorize(Roles = "admin")]
    [ApiController]
    public class AnalyticUserController : ControllerBase
    {
        private readonly IAnalyticRepository _analyticRepository;
        public AnalyticUserController(IAnalyticRepository analyticRepository)
        {
            _analyticRepository = analyticRepository;
        }
        [HttpGet("top-user-by-post")]
        public async Task<ActionResult<List<UserResponseDto>>> GetTopUser()
        {
            var result = await _analyticRepository.TopUserByPostAsync();
            return Ok(result);
        }
        //total post
        [HttpGet("total-posts-count")]
        public async Task<ActionResult<TotalPostCountResponseDto>> GetTotalPosts(TimeRange timeRange)
        {
            var result = await _analyticRepository.GetTotalPostAsync(timeRange);
            return Ok(result);
        }
        //total user
        [HttpGet("total-users-count")]
        public async Task<ActionResult<TotalPostCountResponseDto>> GetTotalUsers(TimeRange timeRange)
        {
            var result = await _analyticRepository.GetTotalUserAsync(timeRange);
            return Ok(result);
        }
    }
}
