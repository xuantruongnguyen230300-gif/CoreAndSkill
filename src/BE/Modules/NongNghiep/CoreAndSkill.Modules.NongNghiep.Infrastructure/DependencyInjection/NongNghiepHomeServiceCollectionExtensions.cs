using CoreAndSkill.Modules.NongNghiep.Application.Home;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Home;
using Microsoft.Extensions.DependencyInjection;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.DependencyInjection;

// Đăng ký hiện thực của trang chủ nông nghiệp (pha 6) — tách riêng khỏi AddNongNghiepInfrastructure để các luồng thi công song song không sửa chung một tệp. AddNongNghiepInfrastructure gọi đúng MỘT dòng.
internal static class NongNghiepHomeServiceCollectionExtensions
{
    public static IServiceCollection AddNongNghiepHome(this IServiceCollection services)
    {
        // Lời đọc tổng hợp của hai trang chủ; chỉ đọc, bộ lọc HouseholdScope tự áp qua DbContext. Lời đọc staff-options không cần hiện thực ở đây: handler gọi thẳng IUserQueryService của Core.
        services.AddScoped<IHomeQueryService, EfHomeQueryService>();

        return services;
    }
}
