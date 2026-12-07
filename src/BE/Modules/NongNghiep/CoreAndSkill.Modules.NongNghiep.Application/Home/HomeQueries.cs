using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Home;

// Trang chủ nông nghiệp — card docs/contracts/du-an/home.md; nghiệp vụ spec/nong-nghiep/trang-chu/business-rules.md (TC-). Hai lời đọc: dashboard đơn vị (mười một chỉ số một lượt) và trang của tài khoản Nông hộ.
// Không khoá quyền của trang (TC-BR-01): endpoint mở cho mọi người dùng đã đăng nhập; MỖI KHỐI đòi quyền Xem của tài nguyên nguồn và thiếu quyền thì khối là null — không vẽ, không lỗi, không 403 (TC-BR-02).

// GET /api/v1/nong-nghiep/home/overview — card §1.
public sealed record GetHomeOverviewQuery : IQuery<HomeOverviewDto>;

// GET /api/v1/nong-nghiep/home/farmer — card §2. `data` là null khi phiên không liên kết nông hộ nào (cùng quy ước me/household).
public sealed record GetHomeFarmerQuery : IQuery<HomeFarmerDto?>;

public sealed record HomeHouseholdsDto(int Active, int ProductionGroups);

// Năm phần LOẠI NHAU của công việc: tổng bằng số công việc (TC-AC-02.2). Quá hạn tách khỏi NotStarted, Rework — khác nhóm đếm của tasks/summary (card home.md §1).
public sealed record HomeTaskStatusDto(int NotStarted, int Pending, int Rework, int Overdue, int Completed);

// Đủ bốn trạng thái của mùa vụ, `0` khi không có (TC-AC-02.1).
public sealed record HomeSeasonStatusDto(int Created, int InSeason, int Completed, int Cancelled);

public sealed record HomeDiaryMonthDto(DateOnly Month, int Count);

public sealed record HomeOverdueTaskDto(
    Guid Id,
    string Name,
    Guid SeasonId,
    string SeasonName,
    Guid PlotId,
    string PlotName,
    Guid HouseholdId,
    string HouseholdName,
    DateOnly PlannedEndDate,
    int DaysOverdue);

public sealed record HomeOverviewDto(
    DateOnly AsOf,
    int? SeasonsRunning,
    int? OverdueTasks,
    int? PendingTasks,
    int? PendingRequisitions,
    int? PendingProduceReceipts,
    HomeHouseholdsDto? Households,
    decimal? PlotAreaHa,
    HomeTaskStatusDto? TasksByStatus,
    HomeSeasonStatusDto? SeasonsByStatus,
    IReadOnlyList<HomeDiaryMonthDto>? DiaryMonths,
    IReadOnlyList<HomeOverdueTaskDto>? TopOverdueTasks);

public sealed record HomeHouseholdDto(
    Guid HouseholdId,
    string HouseholdCode,
    string HouseholdName,
    bool IsActive,
    Guid? ProductionGroupId,
    string? ProductionGroupName);

public sealed record HomePlotsDto(int Count, decimal AreaHa);

public sealed record HomeTodoTaskDto(
    Guid Id,
    string Name,
    Guid SeasonId,
    string SeasonName,
    Guid PlotId,
    string PlotName,
    DateOnly PlannedEndDate,
    string Status,
    string DisplayStatus);

public sealed record HomeAssessmentDto(
    Guid Id,
    Guid ControlPlanId,
    string ControlPlanName,
    DateTimeOffset? CompletedAt,
    decimal? ScorePercent,
    bool? Passed);

public sealed record HomeFarmerDto(
    DateOnly AsOf,
    HomeHouseholdDto Household,
    HomePlotsDto? Plots,
    int? SeasonsParticipating,
    int? TodoTasks,
    int? OverdueTasks,
    int? PendingRequisitions,
    IReadOnlyList<HomeTodoTaskDto>? TodoList,
    IReadOnlyList<HomeAssessmentDto>? RecentAssessments);

// Số liệu đã chốt bởi spec (TC-US-02, TC-US-03), không phải ngưỡng tuỳ ý.
public static class HomeRules
{
    // Bảng 11: công việc quá hạn nhiều nhất; bảng việc cần làm của Nông hộ.
    public const int TopOverdueRows = 10;

    public const int TodoRows = 10;

    // Khối "Kết quả kiểm tra gần nhất" của Nông hộ.
    public const int RecentAssessmentRows = 5;

    // Biểu đồ 10: cửa sổ cố định 12 tháng kết thúc ở tháng hiện tại, không chọn tháng (TC-BR-03).
    public const int DiaryMonthCount = 12;

    // Ngày đầu của tháng đầu cửa sổ: lùi 11 tháng từ tháng của `today`.
    public static DateOnly DiaryWindowStart(DateOnly today)
        => new DateOnly(today.Year, today.Month, 1).AddMonths(-(DiaryMonthCount - 1));

    // Điền đủ 12 phần tử tăng dần theo tháng; tháng không có nhật ký là 0 (TC-AC-02.6). `counts` khoá theo ngày đầu tháng.
    public static IReadOnlyList<HomeDiaryMonthDto> FillDiaryMonths(DateOnly today, IReadOnlyDictionary<DateOnly, int> counts)
    {
        var start = DiaryWindowStart(today);
        var months = new List<HomeDiaryMonthDto>(DiaryMonthCount);
        for (var i = 0; i < DiaryMonthCount; i++)
        {
            var month = start.AddMonths(i);
            months.Add(new HomeDiaryMonthDto(month, counts.GetValueOrDefault(month)));
        }

        return months;
    }
}

// Lời đọc tổng hợp — seam của Application, hiện thực ở Infrastructure (EfHomeQueryService). Mỗi phương thức là MỘT câu gom nhóm hay đếm ở SQL; số câu cố định, không phụ thuộc số dòng.
// Phạm vi nông hộ áp tự động qua bộ lọc của DbContext. `today` là ngày hôm nay giờ Việt Nam.
public interface IHomeQueryService
{
    // `participatingOnly`: tài khoản liên kết nông hộ chỉ đếm mùa vụ có vườn của hộ mình (không phải mọi mùa vụ của nhóm).
    Task<HomeSeasonStatusDto> CountSeasonsByStatusAsync(bool participatingOnly, CancellationToken ct);

    Task<HomeTaskStatusDto> CountTasksByStatusAsync(DateOnly today, CancellationToken ct);

    Task<IReadOnlyList<HomeOverdueTaskDto>> ListOverdueTasksAsync(DateOnly today, int take, CancellationToken ct);

    Task<int> CountPendingRequisitionsAsync(CancellationToken ct);

    // Phiếu nhập nông sản ở trạng thái Chờ duyệt kho nhận — đếm trên lõi chứng từ kho dùng chung (ADR-0180), không đọc bảng riêng của pha 5.
    Task<int> CountPendingProduceReceiptsAsync(CancellationToken ct);

    Task<HomeHouseholdsDto> CountActiveHouseholdsAsync(CancellationToken ct);

    Task<HomePlotsDto> SumActivePlotsAsync(CancellationToken ct);

    // Số nhật ký theo tháng trong [from, toExclusive); khoá là ngày đầu tháng; tháng không có dòng thì vắng mặt (HomeRules.FillDiaryMonths điền 0).
    Task<IReadOnlyDictionary<DateOnly, int>> CountDiariesByMonthAsync(DateOnly from, DateOnly toExclusive, CancellationToken ct);

    Task<HomeHouseholdDto?> FindHouseholdAsync(Guid householdId, CancellationToken ct);

    Task<IReadOnlyList<HomeTodoTaskDto>> ListTodoTasksAsync(DateOnly today, int take, CancellationToken ct);

    Task<IReadOnlyList<HomeAssessmentDto>> ListRecentAssessmentsAsync(int take, CancellationToken ct);
}

// Tập quyền hiệu lực của người gọi — MỘT lần đọc cho cả trang. Người dùng không xác định (tiến trình hệ thống) không có quyền nào, nên mọi khối là null.
internal static class HomeAccess
{
    public static async Task<IReadOnlySet<string>> GrantedAsync(IPermissionChecker permissions, ICurrentUser user, CancellationToken ct)
        => user.UserId is { } userId
            ? await permissions.GetEffectivePermissionsAsync(userId, ct)
            : new HashSet<string>();
}

internal sealed class GetHomeOverviewQueryHandler(
    IHomeQueryService home,
    IPermissionChecker permissions,
    ICurrentUser user,
    IHouseholdScope scope,
    TimeProvider time)
    : IRequestHandler<GetHomeOverviewQuery, Result<HomeOverviewDto>>
{
    public async Task<Result<HomeOverviewDto>> Handle(GetHomeOverviewQuery query, CancellationToken ct)
    {
        var today = SeasonLaunching.Today(time);
        var granted = await HomeAccess.GrantedAsync(permissions, user, ct);

        HomeSeasonStatusDto? seasons = null;
        if (granted.Contains(NongNghiepPermissions.SeasonsRead))
            seasons = await home.CountSeasonsByStatusAsync(scope.IsRestricted, ct);

        HomeTaskStatusDto? tasks = null;
        IReadOnlyList<HomeOverdueTaskDto>? topOverdue = null;
        if (granted.Contains(NongNghiepPermissions.TasksRead))
        {
            tasks = await home.CountTasksByStatusAsync(today, ct);
            topOverdue = await home.ListOverdueTasksAsync(today, HomeRules.TopOverdueRows, ct);
        }

        int? requisitions = null;
        if (granted.Contains(NongNghiepPermissions.MaterialRequisitionsRead))
            requisitions = await home.CountPendingRequisitionsAsync(ct);

        int? produceReceipts = null;
        if (granted.Contains(NongNghiepPermissions.ProduceReceiptsRead))
            produceReceipts = await home.CountPendingProduceReceiptsAsync(ct);

        HomeHouseholdsDto? households = null;
        if (granted.Contains(NongNghiepPermissions.HouseholdsRead))
            households = await home.CountActiveHouseholdsAsync(ct);

        decimal? plotArea = null;
        if (granted.Contains(NongNghiepPermissions.PlotsRead))
            plotArea = (await home.SumActivePlotsAsync(ct)).AreaHa;

        IReadOnlyList<HomeDiaryMonthDto>? diaries = null;
        if (granted.Contains(NongNghiepPermissions.DiseaseDiariesRead))
        {
            var from = HomeRules.DiaryWindowStart(today);
            var counts = await home.CountDiariesByMonthAsync(from, from.AddMonths(HomeRules.DiaryMonthCount), ct);
            diaries = HomeRules.FillDiaryMonths(today, counts);
        }

        return Result.Success(new HomeOverviewDto(
            today,
            seasons?.InSeason,
            tasks?.Overdue,
            tasks?.Pending,
            requisitions,
            produceReceipts,
            households,
            plotArea,
            tasks,
            seasons,
            diaries,
            topOverdue));
    }
}

internal sealed class GetHomeFarmerQueryHandler(
    IHomeQueryService home,
    IPermissionChecker permissions,
    ICurrentUser user,
    IHouseholdScope scope,
    TimeProvider time)
    : IRequestHandler<GetHomeFarmerQuery, Result<HomeFarmerDto?>>
{
    public async Task<Result<HomeFarmerDto?>> Handle(GetHomeFarmerQuery query, CancellationToken ct)
    {
        // Bộ lọc nạp phạm vi đã chạy trước action. Không liên kết hộ nào thì không có trang Nông hộ: data null như me/household.
        if (scope.HouseholdId is not { } householdId)
            return Result.Success<HomeFarmerDto?>(null);

        var household = await home.FindHouseholdAsync(householdId, ct);
        if (household is null)
            return Result.Success<HomeFarmerDto?>(null);

        var today = SeasonLaunching.Today(time);
        var granted = await HomeAccess.GrantedAsync(permissions, user, ct);

        HomePlotsDto? plots = null;
        if (granted.Contains(NongNghiepPermissions.PlotsRead))
            plots = await home.SumActivePlotsAsync(ct);

        int? seasons = null;
        if (granted.Contains(NongNghiepPermissions.SeasonsRead))
            seasons = (await home.CountSeasonsByStatusAsync(true, ct)).InSeason;

        int? todo = null;
        int? overdue = null;
        IReadOnlyList<HomeTodoTaskDto>? todoList = null;
        if (granted.Contains(NongNghiepPermissions.TasksRead))
        {
            var tasks = await home.CountTasksByStatusAsync(today, ct);
            // Việc cần làm: chưa thực hiện + yêu cầu làm lại, kể cả đã quá hạn; quá hạn là phần của số đó (card home.md §2).
            todo = tasks.NotStarted + tasks.Rework + tasks.Overdue;
            overdue = tasks.Overdue;
            todoList = await home.ListTodoTasksAsync(today, HomeRules.TodoRows, ct);
        }

        int? requisitions = null;
        if (granted.Contains(NongNghiepPermissions.MaterialRequisitionsRead))
            requisitions = await home.CountPendingRequisitionsAsync(ct);

        IReadOnlyList<HomeAssessmentDto>? assessments = null;
        if (granted.Contains(NongNghiepPermissions.ControlAssessmentsRead))
            assessments = await home.ListRecentAssessmentsAsync(HomeRules.RecentAssessmentRows, ct);

        return Result.Success<HomeFarmerDto?>(new HomeFarmerDto(today, household, plots, seasons, todo, overdue, requisitions, todoList, assessments));
    }
}
