using System.Globalization;
using System.Net;
using System.Text.Json;
using Npgsql;
using Shouldly;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.SeasonKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// Dựng thân request, gieo dữ liệu và đọc ra dùng chung cho test Công việc, Nhật ký dịch bệnh, Dự báo sản lượng. Thế giới mẫu là SeasonKit.WorldAsync (hai hộ A, B trong một nhóm, mỗi hộ một vườn, quy trình hai công việc).
internal static class TaskKit
{
    // Hôm nay theo giờ Việt Nam — như máy chủ tính ("Quá hạn", ngày thực hiện không ở tương lai).
    public static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7));

    public static string Iso(DateOnly date) => date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    // Mùa vụ BẮT ĐẦU TRONG QUÁ KHỨ và còn Trong mùa vụ tới 2099 — cho nhật ký (ngày ghi nhận không ở tương lai, không trước ngày bắt đầu) và kỳ dự báo đang diễn ra.
    public const string PastStart = "2020-01-01";
    public const string FarEnd = "2099-12-31";

    public static Dictionary<string, object?> PastSeasonBody(SeasonWorld world, string name, IReadOnlyList<Guid> plotIds, Guid? regulationId = null, Guid? mainProductId = null, bool launch = true)
        => SeasonBody(world.GroupId, world.ProcessId, name, start: PastStart, end: FarEnd, harvestFrom: "2099-11-01", harvestTo: "2099-12-01", lastLaunch: "2099-12-30", plotIds: plotIds, launch: launch, regulationId: regulationId, mainProductId: mainProductId);

    // Mùa vụ Trong mùa vụ bắt đầu trong quá khứ, với hai vườn của thế giới.
    public static async Task<Guid> RunningPastSeasonAsync(this NongNghiepApi api, SeasonWorld world, string name = "Tía tô vụ quá khứ", Guid? regulationId = null, Guid? mainProductId = null)
    {
        var id = await api.CreateSeasonAsync(PastSeasonBody(world, name, [world.Plot1, world.Plot2], regulationId, mainProductId));
        (await api.SeasonAsync(id)).GetProperty("status").GetString().ShouldBe("IN_SEASON");
        return id;
    }

    public static Dictionary<string, object?> ExtraBody(
        Guid seasonId,
        IReadOnlyList<Guid>? plotIds,
        string? reason = "DISEASE_PEST",
        string? name = "Phun thuốc xử lý sâu",
        string? instruction = null,
        string? start = "2099-04-10",
        string? end = "2099-04-12",
        bool? required = null,
        bool? technicalCheck = null,
        string? laborType = null,
        decimal? laborNorm = null,
        IReadOnlyList<object>? materials = null,
        string? version = null)
    {
        var body = new Dictionary<string, object?>
        {
            ["seasonId"] = seasonId,
            ["reason"] = reason,
            ["name"] = name,
            ["instruction"] = instruction,
            ["plannedStartDate"] = start,
            ["plannedEndDate"] = end,
            ["laborCostType"] = laborType,
            ["laborNorm"] = laborNorm,
            ["materials"] = materials,
            ["plotIds"] = plotIds,
        };

        // Hai cờ là bool không null: vắng khỏi thân khi test không đặt (vắng = false).
        if (required is not null)
            body["isRequired"] = required;

        if (technicalCheck is not null)
            body["needsTechnicalCheck"] = technicalCheck;

        if (version is not null)
            body["version"] = version;

        return body;
    }

    public static async Task<IReadOnlyList<Guid>> CreateExtraAsync(this NongNghiepApi api, Dictionary<string, object?> body)
    {
        var reply = await api.PostAsync("tasks", body);
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return [.. reply.Data.GetProperty("ids").EnumerateArray().Select(e => e.GetGuid())];
    }

    public static async Task<JsonElement> TaskAsync(this NongNghiepApi api, Guid id)
    {
        var reply = await api.GetAsync($"tasks/{id}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data;
    }

    public static async Task<string> TaskVersionAsync(this NongNghiepApi api, Guid id)
        => (await api.TaskAsync(id)).GetProperty("version").GetString()!;

    public static async Task<string> TaskStatusAsync(this NongNghiepApi api, Guid id)
        => (await api.TaskAsync(id)).GetProperty("status").GetString()!;

    // Báo hoàn thành: mặc định ngày hôm nay (giờ Việt Nam); version đọc lại từ chi tiết — gọi qua `api` của người báo.
    public static async Task<ApiReply> ReportTaskAsync(this NongNghiepApi api, Guid id, string? doneDate = null, string? note = null, string? version = null)
        => await api.PostAsync($"tasks/{id}/report", new { doneDate = doneDate ?? Iso(Today), note, version = version ?? await api.TaskVersionAsync(id) });

    // Duyệt / yêu cầu làm lại: version đọc qua `reader` (người có quyền xem), gọi qua `api`.
    public static async Task<ApiReply> ApproveTaskAsync(this NongNghiepApi api, Guid id, NongNghiepApi? reader = null)
        => await api.PostAsync($"tasks/{id}/approve", new { version = await (reader ?? api).TaskVersionAsync(id) });

    public static async Task<ApiReply> ReworkTaskAsync(this NongNghiepApi api, Guid id, string? reason, NongNghiepApi? reader = null)
        => await api.PostAsync($"tasks/{id}/rework", new { reason, version = await (reader ?? api).TaskVersionAsync(id) });

    // Id công việc theo quy trình của một vườn, theo tên công việc mẫu.
    public static async Task<Guid> ProcessTaskAsync(this NongNghiepTestHost host, Guid seasonId, Guid plotId, string name)
        => (await host.Db.QueryAsync(
                "SELECT id FROM nong_nghiep.season_task WHERE season_id = @s AND plot_id = @p AND source = 'PROCESS' AND name = @n AND is_deleted = false",
                r => r.GetGuid(0),
                new NpgsqlParameter("s", seasonId), new NpgsqlParameter("p", plotId), new NpgsqlParameter("n", name))).Single();

    // Bật cờ "Cần phê duyệt" của công việc mẫu đã sinh (quy trình mẫu của SeasonKit không bật cờ này).
    public static async Task SetNeedsApprovalAsync(this NongNghiepTestHost host, params Guid[] taskIds)
    {
        foreach (var id in taskIds)
        {
            (await host.Db.QueryAsync("UPDATE nong_nghiep.season_task SET needs_approval = true WHERE id = @id RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("id", id))).ShouldHaveSingleItem();
        }
    }

    // Quy trình đã ghim bật cờ "Bắt buộc phê duyệt các công việc phát sinh của nông hộ" (QT-BR-07).
    public static async Task RequireExtraApprovalAsync(this NongNghiepTestHost host, Guid processId)
        => (await host.Db.QueryAsync(
            "UPDATE nong_nghiep.production_process_version SET require_task_approval = true WHERE process_id = @p RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("p", processId))).ShouldNotBeEmpty();

    // Tham số của lỗi ở TẦNG TRÊN (không phải fieldErrors): messageParams của `error`.
    public static string ErrorParam(this ApiReply reply, string param)
        => reply.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty(param).GetString()!;

    public static IReadOnlyList<string> Strings(this JsonElement items, string property)
        => [.. items.EnumerateArray().Select(i => i.GetProperty(property).GetString()!)];
}
