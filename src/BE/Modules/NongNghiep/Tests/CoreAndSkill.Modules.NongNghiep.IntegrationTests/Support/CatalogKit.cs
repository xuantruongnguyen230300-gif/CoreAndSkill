using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Application.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Application.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Application.Diseases;
using CoreAndSkill.Modules.NongNghiep.Application.Equipment;
using CoreAndSkill.Modules.NongNghiep.Application.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Application.InputSuppliers;
using CoreAndSkill.Modules.NongNghiep.Application.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// Fixture của một lớp test danh mục: MỘT host + PostgreSQL thật + MỘT quản trị đăng nhập thật cho cả lớp (hạn mức đăng nhập theo IP không bị tiêu hao bởi từng test).
// Mỗi test gọi Host.ResetDataAsync() ở InitializeAsync của chính nó để bắt đầu từ danh mục rỗng.
public sealed class CatalogFixture : IAsyncLifetime
{
    public CatalogFixture(PostgresFixture db) => Host = new NongNghiepTestHost(db);

    internal NongNghiepTestHost Host { get; }

    public Task InitializeAsync() => Host.InitializeAsync();

    public async Task DisposeAsync() => await Host.DisposeAsync();
}

// Gieo dữ liệu qua ISender (không qua HTTP, để việc gieo không phụ thuộc controller đang test) và các hàm đọc dùng chung của test danh mục.
internal static class CatalogKit
{
    public static async Task<Guid> GroupAsync(
        this NongNghiepTestHost host, string code, string name = "Nhóm mẫu", bool isActive = true, string yieldUnit = "tan", string baseUnit = "ha")
        => (await host.SeedAsync(new CreateCropGroupCommand(code, name, "CROP", yieldUnit, baseUnit, null, isActive), $"nhóm {code}")).Id;

    public static async Task<Guid> SpeciesAsync(
        this NongNghiepTestHost host,
        Guid groupId,
        string code,
        string name = "Loài mẫu",
        bool isActive = true,
        IReadOnlyList<CropSpeciesStageRow>? stages = null,
        string? scientificName = null)
        => (await host.SeedAsync(
            new CreateCropSpeciesCommand(groupId, code, name, scientificName, "tan", "ha", null, null, null, null, null, isActive, stages),
            $"loài {code}")).Id;

    public static async Task<Guid> ProductAsync(this NongNghiepTestHost host, Guid speciesId, string code, string name = "Sản phẩm mẫu", string unit = "kg", bool isActive = true)
        => (await host.SeedAsync(new CreateAgriProductCommand(speciesId, code, name, unit, isActive), $"sản phẩm {code}")).Id;

    public static async Task<Guid> VarietyAsync(this NongNghiepTestHost host, Guid speciesId, string code, string name = "Giống mẫu", string unit = "kg", bool isActive = true)
        => (await host.SeedAsync(new CreateCropVarietyCommand(speciesId, code, name, unit, null, isActive), $"giống {code}")).Id;

    // ---- Danh mục vật tư ---------------------------------------------------------------------------------------------------------

    public static async Task<Guid> IngredientAsync(
        this NongNghiepTestHost host, string code, string name = "Hoạt chất mẫu", string? group = null, string? materialClass = null, string? controlStatus = null, bool isActive = true)
        => (await host.SeedAsync(new CreateActiveIngredientCommand(code, name, group, materialClass, null, controlStatus, null, isActive), $"hoạt chất {code}")).Id;

    public static async Task<Guid> SupplierAsync(this NongNghiepTestHost host, string code, string name = "Doanh nghiệp mẫu", bool isActive = true)
        => (await host.SeedAsync(new CreateInputSupplierCommand(code, name, null, null, null, isActive), $"doanh nghiệp {code}")).Id;

    public static async Task<Guid> EquipmentAsync(this NongNghiepTestHost host, string code, string name = "Thiết bị mẫu", string unit = "bao", bool isActive = true)
        => (await host.SeedAsync(new CreateEquipmentCommand(code, name, "EQUIPMENT_TOOL", unit, null, isActive), $"thiết bị {code}")).Id;

    public static async Task<Guid> PesticideAsync(
        this NongNghiepTestHost host,
        Guid supplierId,
        string code,
        string name = "Thuốc mẫu",
        string classCode = "INSECTICIDE",
        string distributionForm = "PUBLISHED",
        bool isActive = true,
        IReadOnlyList<MaterialIngredientRow>? ingredients = null,
        IReadOnlyList<PesticideTargetRow>? targets = null)
        => (await host.SeedAsync(
            new CreatePesticideCommand(code, name, classCode, "lit", null, null, distributionForm, "Việt Nam", supplierId, null, null, isActive, ingredients, targets),
            $"thuốc {code}")).Id;

    // ---- Danh mục dịch bệnh, dịch hại -------------------------------------------------------------------------------------------

    public static async Task<Guid> DiseaseLocationAsync(this NongNghiepTestHost host, string code, string name = "Vị trí mẫu", bool isActive = true)
        => (await host.SeedAsync(new CreateDiseaseLocationCommand(code, name, null, isActive), $"vị trí {code}")).Id;

    public static async Task<Guid> PathogenAsync(
        this NongNghiepTestHost host, string code, string name = "Tác nhân mẫu", string group = "FUNGUS", bool isActive = true)
        => (await host.SeedAsync(new CreatePathogenCommand(code, name, null, group, null, null, "CROP", isActive), $"tác nhân {code}")).Id;

    public static async Task<Guid> DiseaseAsync(
        this NongNghiepTestHost host,
        string code,
        string name = "Dịch bệnh mẫu",
        Guid? pathogenId = null,
        Guid? locationId = null,
        IReadOnlyList<Guid>? speciesIds = null,
        bool isActive = true,
        string? legalCategory = null)
        => (await host.SeedAsync(
            new CreateDiseaseCommand(code, name, null, pathogenId, locationId, legalCategory, null, null, "CROP", isActive, speciesIds), $"dịch bệnh {code}")).Id;

    // Dòng giá — nhóm là mã (CROP_VARIETY, PESTICIDE, FERTILIZER, ACTIVE_INGREDIENT, EQUIPMENT).
    public static async Task<Guid> PriceAsync(
        this NongNghiepTestHost host, string materialGroup, Guid materialId, decimal unitPrice = 1000, string? note = null, bool isActive = true)
        => (await host.SeedAsync(new CreatePriceBankItemCommand(materialGroup, materialId, unitPrice, note, isActive), $"giá {materialGroup}")).Id;

    public static async Task<Guid> FertilizerAsync(
        this NongNghiepTestHost host,
        Guid supplierId,
        string code,
        string name = "Phân bón mẫu",
        string classCode = "ORGANIC",
        bool isActive = true,
        IReadOnlyList<MaterialIngredientRow>? ingredients = null)
        => (await host.SeedAsync(
            new CreateFertilizerCommand(code, name, classCode, "kg", null, null, "PUBLISHED", "Việt Nam", supplierId, null, null, isActive, ingredients),
            $"phân bón {code}")).Id;

    // ---- Đọc qua HTTP --------------------------------------------------------------------------------------------------------------

    public static async Task<List<JsonElement>> ItemsAsync(this NongNghiepApi api, string path)
    {
        var reply = await api.GetAsync(path);
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data.GetProperty("items").EnumerateArray().ToList();
    }

    public static IEnumerable<string> Strings(this IEnumerable<JsonElement> items, string property)
        => items.Select(i => i.GetProperty(property).GetString()!);

    // Mã lỗi của một ô trong `fieldErrors` (khoá giữ nguyên chữ hoa chữ thường như trên dây).
    public static IReadOnlyList<string> FieldCodes(this ApiReply reply, string field)
    {
        var errors = reply.Envelope.GetProperty("error").GetProperty("fieldErrors");
        return errors.ValueKind == JsonValueKind.Object && errors.TryGetProperty(field, out var list)
            ? list.EnumerateArray().Select(e => e.GetProperty("code").GetString()!).ToList()
            : [];
    }

    public static string FieldParam(this ApiReply reply, string field, string param)
        => reply.Envelope.GetProperty("error").GetProperty("fieldErrors").GetProperty(field)[0].GetProperty("messageParams").GetProperty(param).GetString()!;

    public static async Task<long> AuditCountAsync(this NongNghiepTestHost host, string action)
        => await host.Db.CountAsync("SELECT count(*) FROM core.audit_log WHERE action_code = @a", new NpgsqlParameter("a", action));

    // ---- Quyền ---------------------------------------------------------------------------------------------------------------------

    // Mọi khoá quyền của một tài nguyên: nong-nghiep.<tài nguyên>.<thao tác>.
    public static string Key(string resource, string action) => $"nong-nghiep.{resource}.{action}";

    public static string CsvText(ApiReply reply)
    {
        var text = System.Text.Encoding.UTF8.GetString(reply.Bytes);
        return text.TrimStart('﻿');
    }

    public static string[] CsvLines(ApiReply reply) => CsvText(reply).Split(["\r\n", "\n"], StringSplitOptions.RemoveEmptyEntries);

    public static IReadOnlyList<string> AllPermissionCodes => typeof(NongNghiepPermissions)
        .GetFields().Where(f => f.IsLiteral).Select(f => (string)f.GetRawConstantValue()!).ToList();

}
