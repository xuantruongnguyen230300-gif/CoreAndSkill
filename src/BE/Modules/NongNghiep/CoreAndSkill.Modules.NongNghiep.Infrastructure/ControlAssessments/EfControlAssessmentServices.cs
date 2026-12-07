using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.ControlAssessments;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ControlAssessments;

// Hiện thực IControlAssessmentRepository. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext (phiếu có chủ thể nông hộ). KHÔNG SaveChanges.
internal sealed class EfControlAssessmentRepository(NongNghiepDbContext db) : IControlAssessmentRepository
{
    public Task<ControlAssessment?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.ControlAssessments.Include(a => a.Answers).FirstOrDefaultAsync(a => a.Id == id, ct);

    public Task<ControlPlan?> FindPlanAsync(Guid controlPlanId, CancellationToken ct)
        => db.ControlPlans.Include(p => p.Assessors).FirstOrDefaultAsync(p => p.Id == controlPlanId, ct);

    public async Task<AssessmentTemplate?> LoadTemplateAsync(Guid questionSetId, CancellationToken ct)
    {
        var set = await db.QuestionSets.AsNoTracking()
            .Where(s => s.Id == questionSetId)
            .Select(s => new { s.ScoringMethod, s.PassThreshold })
            .FirstOrDefaultAsync(ct);
        if (set is null)
            return null;

        // Cây nhóm → câu theo ĐÚNG thứ tự của bộ: nhóm kèm tên, câu kèm nội dung — hai truy vấn rồi ghép; đáp án của các câu nạp bằng một truy vấn theo tập id (không N+1).
        var groups = await db.QuestionSetGroups.AsNoTracking()
            .Where(g => g.QuestionSetId == questionSetId)
            .OrderBy(g => g.SortOrder)
            .Join(db.QuestionGroups, g => g.QuestionGroupId, qg => qg.Id, (g, qg) => new { g.Id, g.QuestionGroupId, g.Weight, qg.Name })
            .ToListAsync(ct);
        var groupIds = groups.Select(g => g.Id).ToList();

        var items = await db.QuestionSetItems.AsNoTracking()
            .Where(i => groupIds.Contains(i.QuestionSetGroupId))
            .OrderBy(i => i.SortOrder)
            .Join(db.Questions, i => i.QuestionId, q => q.Id, (i, q) => new { i.QuestionSetGroupId, i.QuestionId, i.Level, q.Code, q.Content, q.Type, q.HasCorrectAnswer, q.ScoringGuide })
            .ToListAsync(ct);

        var questionIds = items.Select(i => i.QuestionId).Distinct().ToList();
        var options = await db.QuestionOptions.AsNoTracking()
            .Where(o => questionIds.Contains(o.QuestionId))
            .OrderBy(o => o.SortOrder)
            .Select(o => new { o.QuestionId, o.Text, o.IsCorrect })
            .ToListAsync(ct);
        var optionsByQuestion = options.ToLookup(o => o.QuestionId);
        var itemsByGroup = items.ToLookup(i => i.QuestionSetGroupId);

        var sources = groups
            .SelectMany(g => itemsByGroup[g.Id].Select(i => new AssessmentQuestionSource(
                g.QuestionGroupId, g.Name, g.Weight, i.QuestionId, i.Code, i.Content, i.Type, i.HasCorrectAnswer, i.ScoringGuide, i.Level,
                [.. optionsByQuestion[i.QuestionId].Select(o => new OptionSnapshot(o.Text, o.IsCorrect))])))
            .ToList();

        return new AssessmentTemplate(new AssessmentScoringSnapshot(set.ScoringMethod, set.PassThreshold), sources);
    }

    public Task<int> CountUnfinishedAsync(Guid controlPlanId, Guid excludeId, CancellationToken ct)
        => db.ControlAssessments.AsNoTracking().CountAsync(a => a.ControlPlanId == controlPlanId && a.Id != excludeId && a.Status != AssessmentStatus.Completed, ct);
}

// Hiện thực IControlAssessmentQueryService — chỉ đọc. Phạm vi nông hộ áp tự động: tài khoản liên kết chỉ thấy phiếu của hộ mình (mở phiếu hộ khác như không tồn tại).
internal sealed class EfControlAssessmentQueryService(NongNghiepDbContext db, ICurrentUser user) : IControlAssessmentQueryService
{
    private sealed record Row(
        Guid Id,
        Guid ControlPlanId,
        string ControlPlanCode,
        string ControlPlanName,
        string ControlPlanStatus,
        Guid HouseholdId,
        string HouseholdCode,
        string HouseholdName,
        string? ProductionGroupName,
        DateOnly? PlannedDate,
        string Status,
        decimal? ScorePercent,
        bool? Passed,
        DateTimeOffset? StartedAt,
        DateTimeOffset? CompletedAt);

    public async Task<PagedList<ControlAssessmentRowDto>> SearchAsync(ControlAssessmentSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await Project(rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize)).ToListAsync(ct);

        return new PagedList<ControlAssessmentRowDto>
        {
            Items = page.Select(ToRowDto).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<ControlAssessmentDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Project(JoinOf(db.ControlAssessments.AsNoTracking().Where(a => a.Id == id))).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var header = await db.ControlAssessments.AsNoTracking().Where(a => a.Id == id).Select(a => new { a.ScoringMethod, a.PassThreshold, a.Note }).SingleAsync(ct);
        var answers = await db.ControlAssessmentAnswers.AsNoTracking().Where(a => a.ControlAssessmentId == id).OrderBy(a => a.SortOrder).ToListAsync(ct);

        var completed = row.Status == AssessmentStatus.Completed;
        var groups = answers
            .GroupBy(a => a.GroupId)
            .Select(g => new AssessmentGroupDto(
                g.Key,
                g.First().GroupName,
                g.First().GroupWeight,
                [.. g.Select(a => new AssessmentQuestionDto(
                    a.QuestionId,
                    a.QuestionCode,
                    a.QuestionContent,
                    a.QuestionType,
                    a.ScoringGuide,
                    a.Level,
                    a.IsScorable,
                    [.. a.Options.Select(o => new AssessmentOptionDto(o.Text, completed ? o.IsCorrect : null))],
                    a.IsNotApplicable,
                    a.SelectedOptions,
                    a.AnswerText,
                    a.AnswerNumber,
                    completed ? a.IsCorrect : null,
                    completed ? a.Credit : null))]))
            .ToList();

        // Điểm theo nhóm chỉ khi đã hoàn thành (Credit đặt lúc hoàn thành) — cùng hàm của điểm phiếu, không công thức thứ hai.
        IReadOnlyList<AssessmentGroupScoreDto> groupScores = [];
        if (completed)
        {
            var percents = QuestionScoring.GroupPercents(ControlAssessment.ScoredOf(answers));
            groupScores = [.. groups.Select(g => new AssessmentGroupScoreDto(g.GroupId, g.GroupName, percents.TryGetValue(g.GroupId, out var p) ? p : null, g.Weight))];
        }

        var isAssessor = user.UserId is { } userId
            && await db.ControlPlanAssessors.AsNoTracking().AnyAsync(x => x.ControlPlanId == row.ControlPlanId && x.UserId == userId, ct);

        return new ControlAssessmentDto(
            row.Id, row.ControlPlanId, row.ControlPlanCode, row.ControlPlanName, row.ControlPlanStatus, row.HouseholdId, row.HouseholdCode, row.HouseholdName, row.ProductionGroupName,
            row.PlannedDate, row.Status, row.ScorePercent, row.Passed, row.StartedAt, row.CompletedAt, header.ScoringMethod, header.PassThreshold, header.Note, isAssessor, groups, groupScores);
    }

    public async Task<ControlAssessmentSummaryDto> SummarizeAsync(Guid controlPlanId, CancellationToken ct)
    {
        var rows = await db.ControlAssessments.AsNoTracking()
            .Where(a => a.ControlPlanId == controlPlanId)
            .Select(a => new { a.Status, a.Passed, a.ScorePercent })
            .ToListAsync(ct);

        var done = rows.Where(r => r.Status == AssessmentStatus.Completed).ToList();
        return new ControlAssessmentSummaryDto(
            rows.Count,
            rows.Count(r => r.Status == AssessmentStatus.NotStarted),
            rows.Count(r => r.Status == AssessmentStatus.InProgress),
            done.Count,
            done.Count(r => r.Passed == true),
            done.Count(r => r.Passed == false),
            done.Count == 0 ? null : decimal.Round(done.Average(r => r.ScorePercent ?? 0m), 2, MidpointRounding.AwayFromZero));
    }

    // Phiếu ghép kế hoạch và nông hộ — chỉ ghép, chưa chiếu: lọc, sắp xếp TRÊN thực thể rồi mới chiếu sang Row (EF không dịch được OrderBy trên bản ghi chiếu có truy vấn con). Phiếu của hộ nào thì nông hộ đó cũng
    // trong phạm vi nên phép nối trong không làm mất dòng.
    private sealed class Joined
    {
        public ControlAssessment A { get; init; } = null!;

        public ControlPlan P { get; init; } = null!;

        public Household H { get; init; } = null!;
    }

    private IQueryable<Joined> JoinOf(IQueryable<ControlAssessment> assessments)
        => from a in assessments
           join p in db.ControlPlans.AsNoTracking() on a.ControlPlanId equals p.Id
           join h in db.Households.AsNoTracking() on a.HouseholdId equals h.Id
           select new Joined { A = a, P = p, H = h };

    private IQueryable<Row> Project(IQueryable<Joined> joined)
        => joined.Select(j => new Row(
            j.A.Id,
            j.A.ControlPlanId,
            j.P.Code,
            j.P.Name,
            j.P.Status,
            j.A.HouseholdId,
            j.H.Code,
            j.H.Name,
            db.ProductionGroups.Where(g => g.Id == j.H.ProductionGroupId).Select(g => g.Name).FirstOrDefault(),
            db.ControlPlanHouseholds.Where(ph => ph.ControlPlanId == j.A.ControlPlanId && ph.HouseholdId == j.A.HouseholdId).Select(ph => ph.PlannedDate).FirstOrDefault(),
            j.A.Status,
            j.A.ScorePercent,
            j.A.Passed,
            j.A.StartedAt,
            j.A.CompletedAt));

    // MỘT chỗ dựng bộ lọc + thứ tự. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Joined> FilterAndOrder(ControlAssessmentSearchCriteria criteria)
    {
        var assessments = db.ControlAssessments.AsNoTracking();

        if (criteria.ControlPlanId is { } planId)
            assessments = assessments.Where(a => a.ControlPlanId == planId);

        if (criteria.HouseholdId is { } householdId)
            assessments = assessments.Where(a => a.HouseholdId == householdId);

        if (criteria.Status is { } status)
            assessments = assessments.Where(a => a.Status == status);

        var rows = JoinOf(assessments);

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            rows = rows.Where(r =>
                EF.Functions.ILike(EF.Functions.Unaccent(r.H.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(r.H.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("householdName", false) => rows.OrderBy(r => r.H.Name).ThenBy(r => r.A.Id),
            ("householdName", true) => rows.OrderByDescending(r => r.H.Name).ThenBy(r => r.A.Id),
            ("plannedDate", false) => rows.OrderBy(r => db.ControlPlanHouseholds.Where(ph => ph.ControlPlanId == r.A.ControlPlanId && ph.HouseholdId == r.A.HouseholdId).Select(ph => ph.PlannedDate).FirstOrDefault()).ThenBy(r => r.H.Code).ThenBy(r => r.A.Id),
            ("plannedDate", true) => rows.OrderByDescending(r => db.ControlPlanHouseholds.Where(ph => ph.ControlPlanId == r.A.ControlPlanId && ph.HouseholdId == r.A.HouseholdId).Select(ph => ph.PlannedDate).FirstOrDefault()).ThenBy(r => r.H.Code).ThenBy(r => r.A.Id),
            ("status", false) => rows.OrderBy(r => r.A.Status).ThenBy(r => r.H.Code).ThenBy(r => r.A.Id),
            ("status", true) => rows.OrderByDescending(r => r.A.Status).ThenBy(r => r.H.Code).ThenBy(r => r.A.Id),
            ("scorePercent", false) => rows.OrderBy(r => r.A.ScorePercent).ThenBy(r => r.H.Code).ThenBy(r => r.A.Id),
            ("scorePercent", true) => rows.OrderByDescending(r => r.A.ScorePercent).ThenBy(r => r.H.Code).ThenBy(r => r.A.Id),
            ("completedAt", false) => rows.OrderBy(r => r.A.CompletedAt).ThenBy(r => r.A.Id),
            ("completedAt", true) => rows.OrderByDescending(r => r.A.CompletedAt).ThenBy(r => r.A.Id),
            (_, true) => rows.OrderByDescending(r => r.H.Code).ThenBy(r => r.A.Id),
            _ => rows.OrderBy(r => r.H.Code).ThenBy(r => r.A.Id),
        };
    }

    private static ControlAssessmentRowDto ToRowDto(Row r)
        => new(
            r.Id, r.ControlPlanId, r.ControlPlanCode, r.ControlPlanName, r.ControlPlanStatus, r.HouseholdId, r.HouseholdCode, r.HouseholdName, r.ProductionGroupName, r.PlannedDate, r.Status,
            r.ScorePercent, r.Passed, r.StartedAt, r.CompletedAt);
}
