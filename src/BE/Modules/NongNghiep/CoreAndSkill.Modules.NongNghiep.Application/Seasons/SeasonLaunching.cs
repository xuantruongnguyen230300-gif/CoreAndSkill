using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;

namespace CoreAndSkill.Modules.NongNghiep.Application.Seasons;

// Một công việc mẫu của phiên bản quy trình đã ghim — đủ cho việc sinh công việc và tính dự toán (P2-Q11, P2-Q24).
public sealed record TemplateTaskInfo(
    Guid Id,
    string Name,
    string? Instruction,
    bool IsRequired,
    bool NeedsTechnicalCheck,
    bool NeedsApproval,
    int? StartDay,
    int? EndDay,
    string? LaborCostType,
    decimal? LaborNorm,
    IReadOnlyList<ProcessMaterial> Materials);

public sealed record PlannedTask(
    Guid TemplateId,
    Guid PlotId,
    Guid HouseholdId,
    string Name,
    string? Instruction,
    bool IsRequired,
    bool NeedsTechnicalCheck,
    bool NeedsApproval,
    DateOnly PlannedStart,
    DateOnly PlannedEnd);

public sealed record PlannedCostLine(Guid TemplateId, string TaskName, Guid PlotId, string Kind, decimal? Quantity, decimal Amount, int MissingPriceCount);

// Kết quả của bộ tính khởi chạy: công việc sẽ sinh, dòng dự toán, tổng đã chốt và các số đếm cho lời đọc xem trước.
public sealed record LaunchPlan(
    IReadOnlyList<PlannedTask> Tasks,
    IReadOnlyList<PlannedCostLine> Lines,
    CostTotals Totals,
    int TemplateCount,
    int PlotCount,
    int HouseholdCount,
    decimal AreaHa)
{
    public int MissingPriceMaterialCount => Totals.MissingMaterials.Count;
}

// Bộ tính THUẦN của Khởi chạy — không I/O, nên test được từng công thức và xem trước dùng đúng nó (card seasons.md §9).
//   Công việc: mỗi công việc mẫu × mỗi vườn một dòng; ngày thật = ngày bắt đầu mùa vụ + (ngày tương đối − 1) (P2-Q11, P2-Q19).
//   Dự toán (P2-Q24, card cost-plans.md §0): vật tư = Σ định mức × diện tích × đơn giá Hoạt động của Ngân hàng giá (thiếu đơn giá: 0 và đánh dấu); nhân công = định mức giờ × diện tích × đơn giá giờ
//   của loại chi phí (hôm nay chưa có nguồn đơn giá giờ nên thiếu). Mỗi dòng làm tròn đồng MỘT lần; tổng = tổng các dòng.
public static class SeasonLaunchPlanner
{
    public static LaunchPlan Plan(
        DateOnly seasonStart,
        IReadOnlyList<TemplateTaskInfo> templates,
        IReadOnlyList<SeasonPlotState> plots,
        IReadOnlyDictionary<(string Group, Guid Id), decimal> prices,
        IReadOnlyDictionary<string, decimal> laborRates)
    {
        ArgumentNullException.ThrowIfNull(templates);
        ArgumentNullException.ThrowIfNull(plots);
        ArgumentNullException.ThrowIfNull(prices);
        ArgumentNullException.ThrowIfNull(laborRates);

        var tasks = new List<PlannedTask>(templates.Count * plots.Count);
        var lines = new List<PlannedCostLine>();
        var missingMaterials = new HashSet<(string Group, Guid Id)>();
        var missingItems = 0;
        var missingLabor = 0;
        decimal labor = 0m;
        decimal material = 0m;

        foreach (var template in templates)
        {
            var start = SeasonTask.DayToDate(seasonStart, template.StartDay ?? 1);
            var end = SeasonTask.DayToDate(seasonStart, template.EndDay ?? template.StartDay ?? 1);
            var laborKey = TextFolding.Fold(TextNormalizer.CollapseWhitespace(template.LaborCostType));

            foreach (var plot in plots)
            {
                tasks.Add(new PlannedTask(
                    template.Id, plot.PlotId, plot.HouseholdId, template.Name, template.Instruction,
                    template.IsRequired, template.NeedsTechnicalCheck, template.NeedsApproval, start, end));

                if (template.LaborNorm is > 0)
                {
                    var hours = template.LaborNorm.Value * plot.AreaHa;
                    var hasRate = laborKey.Length > 0 && laborRates.TryGetValue(laborKey, out _);
                    var amount = hasRate ? Round(hours * laborRates[laborKey]) : 0m;
                    lines.Add(new PlannedCostLine(template.Id, template.Name, plot.PlotId, CostKind.Labor, hours, amount, hasRate ? 0 : 1));
                    labor += amount;
                    if (!hasRate)
                        missingLabor++;
                }

                if (template.Materials.Count > 0)
                {
                    decimal raw = 0m;
                    var missingInLine = 0;
                    foreach (var item in template.Materials)
                    {
                        if (prices.TryGetValue((item.MaterialGroup, item.MaterialId), out var unitPrice))
                        {
                            raw += item.Norm * plot.AreaHa * unitPrice;
                        }
                        else
                        {
                            missingInLine++;
                            missingMaterials.Add((item.MaterialGroup, item.MaterialId));
                        }
                    }

                    var amount = Round(raw);
                    lines.Add(new PlannedCostLine(template.Id, template.Name, plot.PlotId, CostKind.Material, null, amount, missingInLine));
                    material += amount;
                    missingItems += missingInLine;
                }
            }
        }

        var totals = new CostTotals(
            labor,
            material,
            missingItems,
            missingLabor,
            [.. missingMaterials.OrderBy(m => m.Group, StringComparer.Ordinal).ThenBy(m => m.Id).Select(m => new MissingPriceMaterial(m.Group, m.Id))]);

        return new LaunchPlan(
            tasks, lines, totals, templates.Count, plots.Count, plots.Select(p => p.HouseholdId).Distinct().Count(), plots.Sum(p => p.AreaHa));
    }

    // Đồng, số nguyên: làm tròn ra xa số 0 (KHCP-BR-02).
    private static decimal Round(decimal amount) => Math.Round(amount, 0, MidpointRounding.AwayFromZero);

    // Khoá tra đơn giá nhân công: tên loại chi phí đã gập dấu, hoa thường.
    public static string LaborKey(string? costType) => TextFolding.Fold(TextNormalizer.CollapseWhitespace(costType));
}

// Nguồn đơn giá giờ nhân công theo loại chi phí — seam (card cost-plans.md §0). Hôm nay KHÔNG có nguồn (thẻ Nhân công của Ngân hàng giá chưa làm — NHG-BR-06): hiện thực trả rỗng nên mọi dòng nhân công
// ghi "thiếu đơn giá". Khoá của kết quả là SeasonLaunchPlanner.LaborKey(loại chi phí).
public interface ILaborRateSource
{
    Task<IReadOnlyDictionary<string, decimal>> LoadHourlyRatesAsync(CancellationToken ct);
}

// Ghi và đọc riêng cho Khởi chạy: công việc mẫu của phiên bản đã ghim, đơn giá, và ba loại dòng sinh ra. KHÔNG SaveChanges.
public interface ISeasonLaunchRepository
{
    // Công việc mẫu (TASK, chưa xoá) của phiên bản đã ghim; rỗng khi phiên bản không có.
    Task<IReadOnlyList<TemplateTaskInfo>> GetTemplateTasksAsync(Guid processId, int versionNo, CancellationToken ct);

    // Đơn giá của các vật tư cho trước — chỉ dòng giá đang Hoạt động; vật tư không có dòng giá vắng khỏi kết quả.
    Task<IReadOnlyDictionary<(string Group, Guid Id), decimal>> GetActivePricesAsync(IReadOnlyCollection<(string Group, Guid Id)> materials, CancellationToken ct);

    Task AddTasksAsync(IEnumerable<SeasonTask> tasks, CancellationToken ct);

    Task AddProductionPlanAsync(ProductionPlan plan, CancellationToken ct);

    Task AddCostPlanAsync(CostPlan plan, IEnumerable<CostPlanLine> lines, CancellationToken ct);
}

// Điều kiện thiếu và kế hoạch dựng được — dùng chung bởi lời đọc xem trước và lệnh Khởi chạy.
public sealed record LaunchPreparation(IReadOnlyList<LaunchBlockerDto> Blockers, LaunchPlan? Plan, IReadOnlyList<PlotHold> Holds);

internal static class SeasonLaunching
{
    // `plots` là vườn sẽ nhận công việc (đã đọc, hay vừa chọn ở lệnh Thêm kèm Khởi chạy). Trả mọi điều kiện thiếu MỘT lượt (MV-TB-02); kế hoạch dựng được khi có công việc mẫu và có vườn.
    public static async Task<LaunchPreparation> PrepareAsync(
        Season season,
        IReadOnlyList<SeasonPlotState> plots,
        ISeasonRepository seasons,
        ISeasonLaunchRepository launch,
        ILaborRateSource laborRates,
        DateOnly today,
        CancellationToken ct)
    {
        var blockers = new List<LaunchBlockerDto>();

        if (plots.Count == 0)
            blockers.Add(Blocker(SeasonRules.BlockerNoPlots));

        if (today > season.LastLaunchDate)
            blockers.Add(Blocker(SeasonRules.BlockerDeadlinePassed, ("Deadline", season.LastLaunchDate.ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture))));

        foreach (var plot in plots.Where(p => !p.PlotIsActive || !p.HouseholdIsActive))
            blockers.Add(Blocker(SeasonRules.BlockerPlotInactive, ("PlotName", plot.PlotName)));

        var holds = plots.Count == 0
            ? []
            : await seasons.FindHoldsAsync([.. plots.Select(p => p.PlotId)], season.StartDate, season.ExpectedEndDate, season.Id, ct);
        var plotNames = plots.ToDictionary(p => p.PlotId, p => p.PlotName);
        foreach (var hold in holds)
        {
            blockers.Add(Blocker(
                SeasonRules.BlockerPlotHeld,
                ("PlotName", plotNames.GetValueOrDefault(hold.PlotId, string.Empty)),
                ("SeasonName", hold.SeasonName),
                ("EndDate", hold.EndDate.ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture))));
        }

        var templates = await launch.GetTemplateTasksAsync(season.ProcessId, season.ProcessVersionNo, ct);
        if (templates.Count == 0)
            blockers.Add(Blocker(SeasonRules.BlockerProcessVersionNotFound));

        LaunchPlan? plan = null;
        if (templates.Count > 0 && plots.Count > 0)
        {
            var keys = templates.SelectMany(t => t.Materials).Select(m => (m.MaterialGroup, m.MaterialId)).Distinct().ToList();
            var prices = await launch.GetActivePricesAsync(keys, ct);
            var rates = await laborRates.LoadHourlyRatesAsync(ct);
            plan = SeasonLaunchPlanner.Plan(season.StartDate, templates, plots, prices, rates);
        }

        return new LaunchPreparation(blockers, plan, holds);
    }

    // Ngày hôm nay theo giờ Việt Nam.
    public static DateOnly Today(TimeProvider time) => DateOnly.FromDateTime(time.GetUtcNow().ToOffset(SeasonRules.LocalOffset).DateTime);

    public static LaunchBlockerDto Blocker(string code, params (string Name, string Value)[] args)
        => new(code, args.ToDictionary(a => a.Name, a => a.Value, StringComparer.Ordinal));
}
