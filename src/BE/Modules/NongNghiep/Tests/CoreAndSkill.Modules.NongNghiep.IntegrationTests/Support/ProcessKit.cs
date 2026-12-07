using System.Net;
using System.Text.Json;
using Shouldly;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// Dựng thân request và đọc ra dùng chung cho test Pha 2 (Quy trình sản xuất, Quy định xử lý dịch bệnh). Thân là đối tượng ẩn danh camelCase như trên dây.
internal static class ProcessKit
{
    public const string Province = "80";

    public static object Work(
        string? name = "Việc",
        int? start = 1,
        int? end = 3,
        Guid? id = null,
        bool required = false,
        bool technicalCheck = false,
        bool approval = false,
        bool recurring = false,
        string? instruction = null,
        string? laborCostType = null,
        decimal? laborNorm = null,
        IReadOnlyList<object>? materials = null)
        => new
        {
            id,
            name,
            instruction,
            isRequired = required,
            needsTechnicalCheck = technicalCheck,
            needsApproval = approval,
            isRecurring = recurring,
            startDay = start,
            endDay = end,
            laborCostType,
            laborNorm,
            materials = materials ?? [],
        };

    public static object Material(string group, Guid materialId, decimal? norm = 1m) => new { materialGroup = group, materialId, norm };

    public static object Step(string? name, IReadOnlyList<object>? tasks = null, Guid? id = null) => new { id, name, tasks = tasks ?? [] };

    public static object Stage(string? name, IReadOnlyList<object>? steps = null, Guid? id = null) => new { id, name, steps = steps ?? [] };

    // Quy trình 3 cấp mẫu: hai giai đoạn, ba công việc, ngày kết thúc muộn nhất 58.
    public static IReadOnlyList<object> SampleStages()
        =>
        [
            Stage("Chuẩn bị", [Step("Làm đất", [Work("Cày", 1, 3), Work("Bón lót", 4, 5)])]),
            Stage("Chăm sóc", [Step("Tưới", [Work("Tưới nước", 9, 58)])]),
        ];

    public static object Body(
        string? name,
        Guid speciesId,
        int? levels = 3,
        IReadOnlyList<object>? stages = null,
        IReadOnlyList<object>? steps = null,
        IReadOnlyList<object>? tasks = null,
        Guid? varietyId = null,
        string? standard = "VIETGAP",
        IReadOnlyList<string>? provinces = null,
        decimal? yield = null,
        string? yieldUnit = null,
        bool requireApproval = false,
        string? description = null,
        string? version = null)
        => new
        {
            name,
            field = "CROP",
            cropSpeciesId = speciesId,
            cropVarietyId = varietyId,
            standard,
            provinceCodes = provinces ?? [Province],
            expectedYield = yield,
            yieldUnit,
            structureLevels = levels,
            requireTaskApproval = requireApproval,
            description,
            stages = stages ?? (levels == 3 ? SampleStages() : []),
            steps = steps ?? [],
            tasks = tasks ?? [],
            version,
        };

    public static async Task<Guid> CreateAsync(this NongNghiepApi api, object body)
    {
        var reply = await api.PostAsync("production-processes", body);
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    public static async Task<JsonElement> ProcessAsync(this NongNghiepApi api, Guid id)
    {
        var reply = await api.GetAsync($"production-processes/{id}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data;
    }

    public static async Task<ApiReply> PublishAsync(this NongNghiepApi api, Guid id)
    {
        var version = (await api.ProcessAsync(id)).GetProperty("version").GetString();
        return await api.PostAsync($"production-processes/{id}/publish", new { version });
    }

    // Tên tất cả nút của cây (theo thứ tự duyệt sâu) — để so cây đọc ra với cây gửi lên.
    public static List<string> Names(JsonElement data)
    {
        var names = new List<string>();
        foreach (var root in new[] { "stages", "steps", "tasks" })
        {
            if (data.GetProperty(root).ValueKind == JsonValueKind.Array)
                Walk(data.GetProperty(root), names);
        }

        return names;
    }

    private static void Walk(JsonElement nodes, List<string> names)
    {
        foreach (var node in nodes.EnumerateArray())
        {
            names.Add(node.GetProperty("name").GetString()!);
            foreach (var child in new[] { "steps", "tasks" })
            {
                if (node.TryGetProperty(child, out var children) && children.ValueKind == JsonValueKind.Array)
                    Walk(children, names);
            }
        }
    }

    // `isActive` vắng khỏi thân khi null — thân Thêm có `bool IsActive = true`, JSON `null` cho bool là lỗi gắn model (400 không có fieldErrors), còn "vắng" mới là true.
    public static object RegulationBody(
        string? name, Guid speciesId, Guid? diseaseId = null, string? standard = null, string? description = "Phun thuốc sinh học khi mật độ sâu vượt ngưỡng.", bool? isActive = null, string? version = null)
    {
        var body = new Dictionary<string, object?>
        {
            ["name"] = name,
            ["field"] = "CROP",
            ["cropSpeciesId"] = speciesId,
            ["diseaseId"] = diseaseId,
            ["standard"] = standard,
            ["description"] = description,
            ["version"] = version,
        };

        if (isActive is not null)
            body["isActive"] = isActive;

        return body;
    }
}
