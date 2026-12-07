using CoreAndSkill.Core.Application;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Infrastructure.DependencyInjection;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.DependencyInjection;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Permissions;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Tenants;
using Microsoft.Extensions.DependencyInjection;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.DependencyInjection;

// Điểm đăng ký DUY NHẤT của module — host chỉ gọi đúng dòng này, TRƯỚC AddCore (docs/kien-truc-core-module.md §7,
// docs/quy-uoc/be-architecture.md §3, §5.1; ADR-0176 quyết định 2.3 áp khuôn ADR-0167 quyết định 2). Không đăng ký lại pipeline
// behavior (luật A10), không tự AddMediatR hay quét validator — Core gom assembly đã ghi nhận trong một lời đăng ký.
// Khoá quyền và mục menu của module vào qua hai seam của Core — IPermissionCatalogSource, ITenantSeedSource.
public static class NongNghiepModuleServiceCollectionExtensions
{
    public static IServiceCollection AddNongNghiepModule(this IServiceCollection services)
    {
        ArgumentNullException.ThrowIfNull(services);

        // Handler và validator của Application — Core quét cùng lượt với assembly của nó.
        services.RegisterModuleAssembly(typeof(NongNghiepApplicationMarker).Assembly);

        // Controller của Endpoints — AddCore gọi AddControllers sau; hai lời gọi cộng dồn trên cùng ApplicationPartManager.
        services.AddControllers().AddApplicationPart(typeof(NongNghiepRoutes).Assembly);

        // Bộ lọc nạp phạm vi nông hộ của NongNghiepControllerBase ([ServiceFilter]) — scoped, dùng chung IHouseholdScope với DbContext (ADR-0179 quyết định 3.1).
        services.AddScoped<HouseholdScopeLoadFilter>();

        // DbContext riêng, schema `nong_nghiep` — qua hàm của Core.Infrastructure (ADR-0166).
        services.AddModuleDbContext<NongNghiepDbContext>(NongNghiepSchema.Name);

        // Repository và dịch vụ truy vấn — kiểu hiện thực internal ở Infrastructure.
        services.AddNongNghiepInfrastructure();

        // Danh mục khoá quyền và nguồn seed menu — Core gộp mọi nguồn đã đăng ký (PermissionCatalogValidationHostedService, TenantSeedValidator).
        services.AddSingleton<IPermissionCatalogSource, NongNghiepPermissionCatalogSource>();
        services.AddSingleton<ITenantSeedSource, NongNghiepTenantSeedSource>();

        return services;
    }
}
