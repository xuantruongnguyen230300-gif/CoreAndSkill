using CoreAndSkill.Core.Application;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Infrastructure.DependencyInjection;
using CoreAndSkill.Modules.TrungTam.Application;
using CoreAndSkill.Modules.TrungTam.Infrastructure.DependencyInjection;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Permissions;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Tenants;
using Microsoft.Extensions.DependencyInjection;

namespace CoreAndSkill.Modules.TrungTam.Endpoints.DependencyInjection;

// Điểm đăng ký DUY NHẤT của module — host chỉ gọi đúng dòng này, TRƯỚC AddCore (docs/kien-truc-core-module.md §7,
// docs/quy-uoc/be-architecture.md §3, §5.1; ADR-0167 quyết định 2). Không đăng ký lại pipeline behavior (luật A10), không tự
// AddMediatR hay quét validator — Core gom assembly đã ghi nhận trong một lời đăng ký.
// Khoá quyền và mục menu của module vào qua hai seam của Core — IPermissionCatalogSource, ITenantSeedSource (ADR-0167 quyết định 5).
public static class TrungTamModuleServiceCollectionExtensions
{
    public static IServiceCollection AddTrungTamModule(this IServiceCollection services)
    {
        ArgumentNullException.ThrowIfNull(services);

        // Handler và validator của Application — Core quét cùng lượt với assembly của nó.
        services.RegisterModuleAssembly(typeof(TrungTamApplicationMarker).Assembly);

        // Controller của Endpoints — AddCore gọi AddControllers sau; hai lời gọi cộng dồn trên cùng ApplicationPartManager.
        services.AddControllers().AddApplicationPart(typeof(TrungTamRoutes).Assembly);

        // DbContext riêng, schema `trung_tam` — qua hàm của Core.Infrastructure (ADR-0166).
        services.AddModuleDbContext<TrungTamDbContext>(TrungTamSchema.Name);

        // Repository và dịch vụ truy vấn của các menu — kiểu hiện thực internal ở Infrastructure.
        services.AddTrungTamInfrastructure();

        // Danh mục khoá quyền và nguồn seed menu — Core gộp mọi nguồn đã đăng ký (PermissionCatalogValidationHostedService, TenantSeedValidator).
        services.AddSingleton<IPermissionCatalogSource, TrungTamPermissionCatalogSource>();
        services.AddSingleton<ITenantSeedSource, TrungTamTenantSeedSource>();

        return services;
    }
}
