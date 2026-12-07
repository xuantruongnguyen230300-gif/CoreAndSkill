using CoreAndSkill.Modules.NongNghiep.Endpoints;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Permissions;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Tenants;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Khung module pha 0 (ADR-0176): bốn cách viết của khoá module, và nguồn khoá quyền / nguồn seed menu — rỗng hôm nay, nhưng ca dưới
// đã canh khuôn đặt tên để mỗi pha thêm vào không lệch khoá. Không cần Docker.
public sealed class NongNghiepModuleSkeletonTests
{
    [Fact]
    public void TheModuleKey_IsWrittenInFourWays_ThatAgreeWithEachOther()
    {
        NongNghiepPermissionCatalogSource.ModuleKey.ShouldBe("nong-nghiep");
        NongNghiepSchema.Name.ShouldBe("nong_nghiep");
        NongNghiepRoutes.V1.ShouldEndWith("/nong-nghiep");
        typeof(NongNghiepDbContext).Namespace.ShouldBe("CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence");
    }

    [Fact]
    public void EveryResourceAndPermission_CarriesTheModuleKeyAsPrefix_AndTheModuleKeyAsModuleKey()
    {
        var source = new NongNghiepPermissionCatalogSource();
        var prefix = NongNghiepPermissionCatalogSource.ModuleKey + ".";

        foreach (var resource in source.GetResources())
        {
            resource.Key.ShouldStartWith(prefix);
            resource.ModuleKey.ShouldBe(NongNghiepPermissionCatalogSource.ModuleKey);
        }

        foreach (var permission in source.GetPermissions())
        {
            permission.Code.ShouldStartWith(prefix);
            permission.ResourceKey.ShouldStartWith(prefix);
        }
    }

    [Fact]
    public void EveryMenuItem_CarriesTheModuleKey_AndOnlyReadsPermissionsOfTheModule()
    {
        var seed = new NongNghiepTenantSeedSource();
        var prefix = NongNghiepPermissionCatalogSource.ModuleKey + "-";

        foreach (var item in seed.GetMenuItems())
        {
            item.Code.ShouldStartWith(prefix);
            item.ModuleKey.ShouldBe(NongNghiepPermissionCatalogSource.ModuleKey);
            if (item.RequiredPermissionCode is not null)
            {
                item.RequiredPermissionCode.ShouldStartWith(NongNghiepPermissionCatalogSource.ModuleKey + ".");
            }
        }
    }

    [Fact]
    public void ThePhaseZeroSeed_HasNoRoles_UntilTheSpecProposesThemAndTheUserDecides()
    {
        var seed = new NongNghiepTenantSeedSource();

        seed.GetRoles().ShouldBeEmpty();
        seed.GetRolePermissions().ShouldBeEmpty();
    }
}
