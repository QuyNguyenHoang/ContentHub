using ContentHub.Application.Models.Contents.Portfolio;
using ContentHub.Domain.Data.Entities;

namespace ContentHub.Application.IRepositories
{
    public interface IPortfolioRepository
    {
        /// <summary>Trả về null khi không có người dùng này.</summary>
        Task<PortfolioDto?> GetAsync(Guid userId);

        /// <summary>Trả về false khi không có người dùng này.</summary>
        Task<bool> SaveAsync(Guid userId, UpdatePortfolioRequest request);

        /// <summary>Trả về null khi đã đủ số CV cho phép, hoặc không còn người dùng này.</summary>
        Task<PortfolioCvDto?> AddCvAsync(PortfolioCv cv, int maxCount);

        Task<PortfolioCv?> GetCvFileAsync(Guid userId, Guid cvId);

        Task<bool> RenameCvAsync(Guid userId, Guid cvId, string name);

        Task<bool> SetPrimaryCvAsync(Guid userId, Guid cvId);

        Task<bool> DeleteCvAsync(Guid userId, Guid cvId);
    }
}
