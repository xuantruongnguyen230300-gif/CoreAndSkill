using System.Net;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.ManagementBoards;
using CoreAndSkill.Modules.NongNghiep.Application.Plots;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionGroups;
using Npgsql;
using Shouldly;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// Gieo dữ liệu và dựng thân request dùng chung cho test Tổ chức sản xuất (nhóm sản xuất, ban quản lý, nông hộ, vườn). Gieo qua ISender (không qua HTTP) trong phạm vi
// của đơn vị chính — InScopeAsync đã nạp phạm vi nông hộ (không giới hạn).
internal static class OrganizationKit
{
    // Tây Ninh / Xã Phước Lý — có trong tệp danh mục hành chính thật (AddressTests dùng cùng cặp).
    public const string Province = "80";
    public const string Ward = "28165";

    // Một nhóm nuôi trồng, một loài, một sản phẩm của loài — đủ cho một nhóm sản xuất.
    public static async Task<(Guid SpeciesId, Guid ProductId)> CropAsync(this NongNghiepTestHost host, string suffix = "1")
    {
        var cropGroup = await host.GroupAsync($"NNT-{suffix}");
        var species = await host.SpeciesAsync(cropGroup, $"LCT-{suffix}", $"Loài {suffix}");
        var product = await host.ProductAsync(species, $"SP-{suffix}", $"Sản phẩm {suffix}");
        return (species, product);
    }

    public static async Task<Guid> ProductionGroupAsync(
        this NongNghiepTestHost host,
        string code,
        Guid speciesId,
        Guid productId,
        string name = "Nhóm sản xuất mẫu",
        bool isActive = true,
        string standard = "VIETGAP")
        => (await host.SeedAsync(
            new CreateProductionGroupCommand(
                code, name, "CROP", standard, speciesId, productId, null, true, 106.1m, 11.3m, Province, Ward, "Ấp Trong", isActive),
            $"nhóm sản xuất {code}")).Id;

    public static async Task<Guid> HouseholdAsync(
        this NongNghiepTestHost host,
        Guid groupId,
        string code,
        string name = "Nông hộ mẫu",
        Guid? userId = null,
        bool isActive = true,
        string? phone = null)
        => (await host.SeedAsync(
            new CreateHouseholdCommand(code, name, phone, null, null, null, null, null, null, groupId, Province, Ward, "Ấp Trong", userId, isActive),
            $"nông hộ {code}")).Id;

    public static async Task<Guid> PlotAsync(
        this NongNghiepTestHost host,
        Guid householdId,
        string name = "Vườn mẫu",
        decimal areaHa = 1m,
        decimal? capacity = null,
        bool isActive = true)
        => (await host.SeedAsync(
            new CreatePlotCommand(householdId, name, Province, Ward, "Ấp Trong", areaHa, null, capacity, null, null, isActive),
            $"vườn {name}")).Id;

    public static async Task<Guid> BoardMemberAsync(this NongNghiepTestHost host, Guid groupId, Guid householdId, string roleType = "Điều hành", string roleName = "Trưởng nhóm")
        => (await host.SeedAsync(new CreateManagementBoardMemberCommand(groupId, householdId, roleType, roleName), "thành viên ban quản lý")).Id;

    // ---- Thân request trên dây ----------------------------------------------------------------------------------------------------

    public static object GroupBody(
        string? code, string name, Guid speciesId, Guid productId, string standard = "VIETGAP", string? plantingAreaCode = null, bool isPublic = true,
        decimal? longitude = 106.1m, decimal? latitude = 11.3m, string? province = Province, string? ward = Ward, string? detail = "Ấp Trong", bool isActive = true, string? version = null)
        => new
        {
            code,
            name,
            field = "CROP",
            standard,
            cropSpeciesId = speciesId,
            mainProductId = productId,
            plantingAreaCode,
            isPublic,
            longitude,
            latitude,
            provinceCode = province,
            wardCode = ward,
            addressDetail = detail,
            isActive,
            version,
        };

    public static object HouseholdBody(
        string? code, string name, Guid? groupId, string? phone = null, string? email = null, string? gender = null, string? dateOfBirth = null, string? idNumber = null,
        string? idIssuePlace = null, string? idIssueDate = null, Guid? userId = null, bool isActive = true, string? version = null, string? province = Province, string? ward = Ward, string? detail = "Ấp Trong")
        => new
        {
            code,
            name,
            phone,
            email,
            gender,
            dateOfBirth,
            idNumber,
            idIssuePlace,
            idIssueDate,
            productionGroupId = groupId,
            provinceCode = province,
            wardCode = ward,
            addressDetail = detail,
            userId,
            isActive,
            version,
        };

    public static object PlotBody(
        Guid? householdId, string name, decimal? areaHa = 1m, decimal? productionAreaHa = null, decimal? capacity = null, string? landTenure = null, string? leaseExpiresOn = null,
        bool isActive = true, string? version = null, string? province = Province, string? ward = Ward, string? detail = "Ấp Trong")
        => new
        {
            householdId,
            name,
            provinceCode = province,
            wardCode = ward,
            addressDetail = detail,
            areaHa,
            productionAreaHa,
            productionCapacity = capacity,
            landTenure,
            leaseExpiresOn,
            isActive,
            version,
        };

    // ---- Đọc ra ---------------------------------------------------------------------------------------------------------------------

    public static async Task<string> VersionOfAsync(this NongNghiepApi api, string path)
    {
        var reply = await api.GetAsync(path);
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data.GetProperty("version").GetString()!;
    }

    public static async Task LockUserAsync(this NongNghiepTestHost host, Guid userId)
        => (await host.Db.QueryAsync(
            "UPDATE core.app_user SET lockout_enabled = true, lockout_end = now() + interval '1 day' WHERE id = @id RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("id", userId))).ShouldHaveSingleItem();

    // Xoá mềm người dùng như màn Người dùng của Core (core.app_user không bị DELETE — schema-core.md §4.1).
    public static async Task DeleteUserAsync(this NongNghiepTestHost host, Guid userId)
        => (await host.Db.QueryAsync(
            "UPDATE core.app_user SET is_deleted = true WHERE id = @id RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("id", userId))).ShouldHaveSingleItem();

    public static bool IsNull(this System.Text.Json.JsonElement element, string property)
        => element.GetProperty(property).ValueKind == System.Text.Json.JsonValueKind.Null;
}
