using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Questions;
using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Questions;

// Hiện thực IQuestionRepository. Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext (kể cả dòng đáp án). KHÔNG SaveChanges.
internal sealed class EfQuestionRepository(NongNghiepDbContext db) : IQuestionRepository
{
    public async Task AddAsync(Question question, CancellationToken ct)
        => await db.Questions.AddAsync(question, ct);

    public Task<Question?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.Questions.Include(q => q.Options).FirstOrDefaultAsync(q => q.Id == id, ct);

    public void SetExpectedVersion(Question question, uint version)
    {
        var entry = db.Entry(question);
        entry.Property(e => e.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<bool> CodeTakenAsync(string code, Guid? excludeId, CancellationToken ct)
    {
        var key = Question.ToCodeKey(code.Trim());
        return db.Questions.AsNoTracking().AnyAsync(q => q.CodeKey == key && (excludeId == null || q.Id != excludeId), ct);
    }

    public async Task<QuestionUsage> GetUsageAsync(Guid questionId, CancellationToken ct)
    {
        // Bộ câu hỏi chưa xoá chứa câu (qua nhóm của bộ) — kể cả bộ Ngừng hoạt động.
        var sets = db.QuestionSets.AsNoTracking().Where(s => db.QuestionSetGroups.Any(g =>
            g.QuestionSetId == s.Id && db.QuestionSetItems.Any(i => i.QuestionSetGroupId == g.Id && i.QuestionId == questionId)));

        var count = await sets.CountAsync(ct);
        var names = await sets.OrderBy(s => s.Code).Select(s => s.Name).Take(5).ToListAsync(ct);
        return new QuestionUsage(count, names);
    }

    public Task<bool> IsLockedAsync(Guid questionId, CancellationToken ct)
        => db.ControlPlans.AsNoTracking().AnyAsync(
            p => p.LockedAt != null
                && db.QuestionSetGroups.Any(g => g.QuestionSetId == p.QuestionSetId && db.QuestionSetItems.Any(i => i.QuestionSetGroupId == g.Id && i.QuestionId == questionId)),
            ct);
}

// Hiện thực IQuestionQueryService — chỉ đọc. Danh sách, đếm và xuất tệp đi qua MỘT chỗ dựng truy vấn (FilterAndOrder). Đáp án của các câu trong trang nạp bằng MỘT truy vấn theo tập id (không N+1).
internal sealed class EfQuestionQueryService(NongNghiepDbContext db) : IQuestionQueryService
{
    private sealed record Row(
        Guid Id,
        string Code,
        string Content,
        string Type,
        bool HasCorrectAnswer,
        string? ScoringGuide,
        bool IsActive,
        DateTimeOffset? CreatedAt,
        string? CreatedBy,
        DateTimeOffset? UpdatedAt,
        string? UpdatedBy,
        uint Version);

    public async Task<PagedList<QuestionDto>> SearchAsync(QuestionSearchCriteria criteria, CancellationToken ct)
    {
        var questions = FilterAndOrder(criteria);

        var totalCount = await questions.CountAsync(ct);
        var rows = await Project(questions.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize)).ToListAsync(ct);

        return new PagedList<QuestionDto>
        {
            Items = await ToDtosAsync(rows, withLock: false, ct),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public Task<int> CountAsync(QuestionSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<QuestionDto> StreamAsync(QuestionSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<QuestionDto>(
            maxRows,
            async (skip, take, token) => await ToDtosAsync(await Project(ordered.Skip(skip).Take(take)).ToListAsync(token), withLock: false, token),
            ct);
    }

    public async Task<QuestionDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Project(db.Questions.AsNoTracking().Where(q => q.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : (await ToDtosAsync([row], withLock: true, ct))[0];
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Tìm một phần trên Mã HOẶC Nội dung, không phân biệt hoa thường và dấu. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Question> FilterAndOrder(QuestionSearchCriteria criteria)
    {
        var questions = db.Questions.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            questions = questions.Where(q =>
                EF.Functions.ILike(EF.Functions.Unaccent(q.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(q.Content), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        if (criteria.Type is { } type)
            questions = questions.Where(q => q.Type == type);

        if (criteria.IsActive is { } isActive)
            questions = questions.Where(q => q.IsActive == isActive);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("content", false) => questions.OrderBy(q => q.Content).ThenBy(q => q.Id),
            ("content", true) => questions.OrderByDescending(q => q.Content).ThenBy(q => q.Id),
            ("type", false) => questions.OrderBy(q => q.Type).ThenBy(q => q.Code).ThenBy(q => q.Id),
            ("type", true) => questions.OrderByDescending(q => q.Type).ThenBy(q => q.Code).ThenBy(q => q.Id),
            ("isActive", false) => questions.OrderBy(q => q.IsActive).ThenBy(q => q.Code).ThenBy(q => q.Id),
            ("isActive", true) => questions.OrderByDescending(q => q.IsActive).ThenBy(q => q.Code).ThenBy(q => q.Id),
            (_, true) => questions.OrderByDescending(q => q.Code).ThenBy(q => q.Id),
            _ => questions.OrderBy(q => q.Code).ThenBy(q => q.Id),
        };
    }

    private static IQueryable<Row> Project(IQueryable<Question> questions)
        => questions.Select(q => new Row(
            q.Id, q.Code, q.Content, q.Type, q.HasCorrectAnswer, q.ScoringGuide, q.IsActive, q.CreatedAt, q.CreatedBy, q.UpdatedAt, q.UpdatedBy, q.Version));

    private async Task<List<QuestionDto>> ToDtosAsync(IReadOnlyList<Row> rows, bool withLock, CancellationToken ct)
    {
        var ids = rows.Select(r => r.Id).ToList();
        var options = await db.QuestionOptions
            .AsNoTracking()
            .Where(o => ids.Contains(o.QuestionId))
            .OrderBy(o => o.SortOrder)
            .Select(o => new { o.QuestionId, o.Text, o.IsCorrect })
            .ToListAsync(ct);
        var byQuestion = options.ToLookup(o => o.QuestionId);

        // Khoá nội dung chỉ tính cho chi tiết (một câu) — danh sách không cần.
        var locked = new HashSet<Guid>();
        if (withLock)
        {
            locked = (await db.QuestionSetItems.AsNoTracking()
                .Where(i => ids.Contains(i.QuestionId)
                    && db.QuestionSetGroups.Any(g => g.Id == i.QuestionSetGroupId && db.ControlPlans.Any(p => p.QuestionSetId == g.QuestionSetId && p.LockedAt != null)))
                .Select(i => i.QuestionId)
                .Distinct()
                .ToListAsync(ct)).ToHashSet();
        }

        return
        [
            .. rows.Select(r => new QuestionDto(
                r.Id, r.Code, r.Content, r.Type, r.HasCorrectAnswer, r.ScoringGuide,
                [.. byQuestion[r.Id].Select(o => new QuestionOptionDto(o.Text, o.IsCorrect))],
                r.IsActive, withLock ? locked.Contains(r.Id) : null,
                r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture))),
        ];
    }
}

// Nhập câu hỏi từ tệp (CQ-US-05, ADR-0158): cột tệp là các tham số của ImportQuestionCommand — mã, nội dung, loại, hướng dẫn chấm, Đáp án 1…10, Đáp án đúng. Bản nhập vào luôn Hoạt động. Khoá nhận diện trùng: MÃ (CH-BR-05) —
// bỏ khoảng trắng hai đầu, KHÔNG phân biệt hoa thường, chỉ so với bản CHƯA XOÁ của đơn vị; dòng trùng mã là dòng lỗi, câu có sẵn không đổi (CQ-AC-05.6).
internal sealed class QuestionImportDefinition(NongNghiepDbContext db) : ImportDefinition<ImportQuestionCommand>
{
    public override string Type => NongNghiepImportTypes.Question;

    public override string FileNamePrefix => "cau-hoi";

    public override string NaturalKey(ImportRawRow row)
    {
        var code = row.GetRaw("code");
        return string.IsNullOrWhiteSpace(code)
            ? ImportNaturalKeys.RowFallback(row.RowNumber)
            : ImportNaturalKeys.Of(Question.ToCodeKey(code.Trim()));
    }

    public override async Task<IReadOnlySet<string>> FindExistingKeysAsync(IReadOnlyCollection<string> naturalKeys, CancellationToken ct)
    {
        var codeKeys = naturalKeys.Select(ImportNaturalKeys.FirstPart).OfType<string>().Distinct(StringComparer.Ordinal).ToList();
        if (codeKeys.Count == 0)
            return new HashSet<string>(StringComparer.Ordinal);

        var existing = await db.Questions.AsNoTracking().Where(q => codeKeys.Contains(q.CodeKey)).Select(q => q.CodeKey).ToListAsync(ct);

        var wanted = naturalKeys.ToHashSet(StringComparer.Ordinal);
        return existing.Select(codeKey => ImportNaturalKeys.Of(codeKey)).Where(wanted.Contains).ToHashSet(StringComparer.Ordinal);
    }
}
