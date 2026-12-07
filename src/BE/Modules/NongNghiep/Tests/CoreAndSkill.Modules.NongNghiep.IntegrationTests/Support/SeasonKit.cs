using System.Net;
using System.Text.Json;
using Npgsql;
using Shouldly;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.OrganizationKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.ProcessKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// Một "thế giới" đủ cho mùa vụ: nhóm sản xuất (loài + sản phẩm), quy trình ĐÃ XUẤT BẢN hai công việc (một có vật tư + nhân công, bắt buộc), hai nông hộ trong nhóm, mỗi hộ một vườn, và giá vật tư trong Ngân hàng giá.
internal sealed record SeasonWorld(
    Guid SpeciesId,
    Guid ProductId,
    Guid GroupId,
    Guid ProcessId,
    Guid FertilizerId,
    Guid Household1,
    Guid Plot1,
    Guid Household2,
    Guid Plot2);

// Dựng thân request, gieo dữ liệu và đọc ra dùng chung cho test Mùa vụ, Kế hoạch sản xuất, Kế hoạch chi phí.
internal static class SeasonKit
{
    // Ngày xa trong tương lai — hạn khởi chạy so với "hôm nay" nên test không được lệ thuộc ngày chạy.
    public const string Start = "2099-03-01";
    public const string End = "2099-06-30";
    public const string HarvestFrom = "2099-05-15";
    public const string HarvestTo = "2099-06-20";
    public const string LastLaunch = "2099-03-10";

    public const decimal FertilizerPrice = 20_000m;
    public const decimal Plot1Area = 1m;
    public const decimal Plot2Area = 1.5m;

    public static async Task<SeasonWorld> WorldAsync(
        this NongNghiepTestHost host, NongNghiepApi api, string suffix = "1", decimal? yield = 15m, bool withPrice = true, bool publish = true)
    {
        var (species, product) = await host.CropAsync(suffix);
        var group = await host.ProductionGroupAsync($"NSX-{suffix}", species, product, $"Nhóm sản xuất {suffix}");
        var supplier = await host.SupplierAsync($"DN-{suffix}");
        var fertilizer = await host.FertilizerAsync(supplier, $"PB-{suffix}", $"Phân bón {suffix}");
        if (withPrice)
            await host.PriceAsync("FERTILIZER", fertilizer, FertilizerPrice);

        var process = await api.CreateAsync(Body(
            $"Quy trình {suffix}",
            species,
            levels: 1,
            tasks:
            [
                Work("Bón phân", 1, 3, required: true, laborCostType: "Công bón", laborNorm: 8m, materials: [Material("FERTILIZER", fertilizer, 2m)]),
                Work("Tưới nước", 5, 7),
            ],
            yield: yield,
            yieldUnit: yield is null ? null : "tấn"));
        if (publish)
            (await api.PublishAsync(process)).Status.ShouldBe(HttpStatusCode.OK);

        var household1 = await host.HouseholdAsync(group, $"NH-{suffix}A", "Nông hộ A");
        var plot1 = await host.PlotAsync(household1, "Vườn A", Plot1Area);
        var household2 = await host.HouseholdAsync(group, $"NH-{suffix}B", "Nông hộ B");
        var plot2 = await host.PlotAsync(household2, "Vườn B", Plot2Area);

        return new SeasonWorld(species, product, group, process, fertilizer, household1, plot1, household2, plot2);
    }

    // Thân Thêm/Sửa mùa vụ: từ điển để `launch`, `version`, `plotIds` chỉ có mặt khi test đặt (bool null gửi lên là lỗi gắn model, không phải "vắng").
    public static Dictionary<string, object?> SeasonBody(
        Guid group,
        Guid process,
        string? name = "Tía tô vụ xuân",
        string? start = Start,
        string? end = End,
        string? harvestFrom = HarvestFrom,
        string? harvestTo = HarvestTo,
        string? lastLaunch = LastLaunch,
        IReadOnlyList<Guid>? plotIds = null,
        bool? launch = null,
        Guid? varietyId = null,
        string? province = null,
        string? seasonType = null,
        Guid? mainProductId = null,
        Guid? regulationId = null,
        string? note = null,
        string? version = null)
    {
        var body = new Dictionary<string, object?>
        {
            ["productionGroupId"] = group,
            ["name"] = name,
            ["cropVarietyId"] = varietyId,
            ["provinceCode"] = province,
            ["seasonType"] = seasonType,
            ["mainProductId"] = mainProductId,
            ["processId"] = process,
            ["diseaseRegulationId"] = regulationId,
            ["startDate"] = start,
            ["expectedEndDate"] = end,
            ["harvestFrom"] = harvestFrom,
            ["harvestTo"] = harvestTo,
            ["lastLaunchDate"] = lastLaunch,
            ["note"] = note,
        };

        if (plotIds is not null)
            body["plotIds"] = plotIds;

        if (launch is not null)
            body["launch"] = launch;

        if (version is not null)
            body["version"] = version;

        return body;
    }

    public static async Task<Guid> CreateSeasonAsync(this NongNghiepApi api, Dictionary<string, object?> body)
    {
        var reply = await api.PostAsync("seasons", body);
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    public static async Task<JsonElement> SeasonAsync(this NongNghiepApi api, Guid id)
    {
        var reply = await api.GetAsync($"seasons/{id}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data;
    }

    public static async Task<string> SeasonVersionAsync(this NongNghiepApi api, Guid id)
        => (await api.SeasonAsync(id)).GetProperty("version").GetString()!;

    public static async Task<ApiReply> LaunchSeasonAsync(this NongNghiepApi api, Guid id)
        => await api.PostAsync($"seasons/{id}/launch", new { version = await api.SeasonVersionAsync(id) });

    public static async Task<ApiReply> CompleteSeasonAsync(this NongNghiepApi api, Guid id)
        => await api.PostAsync($"seasons/{id}/complete", new { version = await api.SeasonVersionAsync(id) });

    public static async Task<ApiReply> CancelSeasonAsync(this NongNghiepApi api, Guid id, string reason = "Mất mùa do úng")
        => await api.PostAsync($"seasons/{id}/cancel", new { reason, version = await api.SeasonVersionAsync(id) });

    // Mùa vụ đã khởi chạy sẵn với hai vườn của thế giới.
    public static async Task<Guid> RunningSeasonAsync(this NongNghiepApi api, SeasonWorld world, string name = "Tía tô vụ xuân")
    {
        var id = await api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, name, plotIds: [world.Plot1, world.Plot2], launch: true));
        (await api.SeasonAsync(id)).GetProperty("status").GetString().ShouldBe("IN_SEASON");
        return id;
    }

    // Số dòng của một bảng module theo điều kiện — kiểm thẳng database, không qua API.
    public static async Task<long> CountRowsAsync(this NongNghiepTestHost host, string table, string where = "true", params NpgsqlParameter[] parameters)
        => await host.Db.CountAsync($"SELECT count(*) FROM nong_nghiep.{table} WHERE is_deleted = false AND {where}", parameters);

    public static async Task SetTaskStatusAsync(this NongNghiepTestHost host, Guid seasonId, string status, bool? required = null)
        => await host.Db.QueryAsync(
            "UPDATE nong_nghiep.season_task SET status = @s WHERE season_id = @id AND (@r::boolean IS NULL OR is_required = @r) RETURNING 1",
            r => r.GetInt32(0),
            new NpgsqlParameter("s", status),
            new NpgsqlParameter("id", seasonId),
            new NpgsqlParameter("r", NpgsqlTypes.NpgsqlDbType.Boolean) { Value = required is null ? DBNull.Value : required });

    // Gắn tài khoản đăng nhập vào một nông hộ sau khi hộ đã được tạo (ADR-0179: `household.user_id`, duy nhất trong đơn vị). Phạm vi được nạp ở request kế tiếp của tài khoản.
    public static async Task LinkHouseholdAsync(this NongNghiepTestHost host, Guid householdId, Guid userId)
        => (await host.Db.QueryAsync(
            "UPDATE nong_nghiep.household SET user_id = @u WHERE id = @h RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("u", userId), new NpgsqlParameter("h", householdId))).ShouldHaveSingleItem();

    // Ngừng hoạt động một nông hộ SAU khi đã có vườn (lệnh Thêm vườn không cho gắn vào hộ đang ngừng) — như người dùng ngừng hộ ở màn Nông hộ.
    public static async Task DeactivateHouseholdAsync(this NongNghiepTestHost host, Guid householdId)
        => (await host.Db.QueryAsync(
            "UPDATE nong_nghiep.household SET is_active = false WHERE id = @h RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("h", householdId))).ShouldHaveSingleItem();

    public static IReadOnlyList<Guid> Ids(this JsonElement items, string property)
        => [.. items.EnumerateArray().Select(i => i.GetProperty(property).GetGuid())];
}
