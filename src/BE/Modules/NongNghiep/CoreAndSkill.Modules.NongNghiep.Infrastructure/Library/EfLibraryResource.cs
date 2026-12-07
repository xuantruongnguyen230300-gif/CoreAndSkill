using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;
using FluentValidation.Results;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;

// Phần EF CHUNG của ILibraryResource cho bảng danh mục kế thừa CatalogEntity — lượt tài nguyên chỉ khai: khoá tài nguyên, cột hiển thị, lọc riêng, trường cha
// và AddAsync (ánh xạ bản mẫu → lệnh Thêm → validator → entity). Ví dụ khuôn:
//
//     internal sealed class CropSpeciesLibraryResource(NongNghiepDbContext db, IValidator<CreateCropSpeciesCommand> validator)
//         : EfLibraryResource<CropSpecies>(db)
//     {
//         public override string ResourceKey => "crop-species";
//         public override IReadOnlyDictionary<string, string> ParentKeyFields { get; } = new Dictionary<string, string> { ["cropGroupKey"] = "crop-groups" };
//         public override async Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct) { … }
//     }
//
// Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext: mọi truy vấn dưới đây chỉ thấy bản CHƯA XOÁ của đơn vị hiện hành.
internal abstract class EfLibraryResource<TEntity>(NongNghiepDbContext db) : ILibraryResource
    where TEntity : CatalogEntity
{
    private static readonly IReadOnlyList<string> NoFields = [];
    private static readonly IReadOnlyDictionary<string, string> NoParents = new Dictionary<string, string>();

    protected NongNghiepDbContext Db { get; } = db;

    public abstract string ResourceKey { get; }

    public virtual IReadOnlyList<string> DisplayFields => NoFields;

    public virtual IReadOnlyList<string> FilterFields => NoFields;

    public virtual IReadOnlyDictionary<string, string> ParentKeyFields => NoParents;

    public async Task<IReadOnlySet<string>> GetInheritedKeysAsync(CancellationToken ct)
    {
        var keys = await Db.Set<TEntity>()
            .AsNoTracking()
            .Where(e => e.LibraryKey != null)
            .Select(e => e.LibraryKey!)
            .ToListAsync(ct);

        return keys.ToHashSet(StringComparer.Ordinal);
    }

    public async Task<IReadOnlyList<string>> FindTakenCodesAsync(IReadOnlyCollection<string> codes, CancellationToken ct)
    {
        if (codes.Count == 0)
            return [];

        // So theo CodeKey — cùng hàm với entity, nên "không phân biệt hoa thường, bỏ khoảng trắng hai đầu" khớp đúng index duy nhất.
        var wantedKeys = codes.Select(code => CatalogEntity.ToCodeKey(code.Trim())).Distinct(StringComparer.Ordinal).ToList();

        var takenKeys = await Db.Set<TEntity>()
            .AsNoTracking()
            .Where(e => wantedKeys.Contains(e.CodeKey))
            .Select(e => e.CodeKey)
            .ToListAsync(ct);

        var taken = takenKeys.ToHashSet(StringComparer.Ordinal);
        return codes.Where(code => taken.Contains(CatalogEntity.ToCodeKey(code.Trim()))).ToList();
    }

    public async Task<IReadOnlyDictionary<string, Guid>> FindIdsByLibraryKeysAsync(IReadOnlyCollection<string> keys, CancellationToken ct)
    {
        if (keys.Count == 0)
            return new Dictionary<string, Guid>();

        var wanted = keys.ToList();
        var rows = await Db.Set<TEntity>()
            .AsNoTracking()
            .Where(e => e.LibraryKey != null && wanted.Contains(e.LibraryKey))
            .Select(e => new { e.LibraryKey, e.Id })
            .ToListAsync(ct);

        return rows.ToDictionary(row => row.LibraryKey!, row => row.Id, StringComparer.Ordinal);
    }

    public abstract Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct);

    // Thêm entity đã dựng và đã đánh dấu INHERITED vào DbContext — CHƯA lưu (ILibraryStoreSession.FlushAsync lưu một lần cho cả lượt).
    protected async Task<Result<Guid>> TrackAsync(TEntity entity, CancellationToken ct)
    {
        await Db.Set<TEntity>().AddAsync(entity, ct);
        return Result.Success(entity.Id);
    }

    // Khuôn AddAsync của mọi tài nguyên: dựng lệnh *Thêm* từ bản mẫu (do lớp con làm), chạy qua ĐÚNG validator của lệnh, dựng entity bằng factory của aggregate, đánh dấu
    // INHERITED kèm `library_key`, rồi thêm vào DbContext (CHƯA lưu). Validator trượt ra CORE.VALIDATION.FAILED; factory trượt ra lỗi của domain.
    //
    // `ignoredProperties`: tên thuộc tính của lệnh mà bản mẫu CHƯA mang được — lỗi ở các thuộc tính đó bị bỏ qua. Dùng cho doanh nghiệp vật tư của thuốc, phân bón: thư viện không có
    // doanh nghiệp, bản kế thừa để trống và form Sửa buộc điền (TBV §8) — còn mọi ô khác vẫn phải qua đúng bộ kiểm của lệnh.
    protected async Task<Result<Guid>> ValidateAndTrackAsync<TCommand>(
        IValidator<TCommand> validator,
        TCommand command,
        Func<Result<TEntity>> create,
        string libraryKey,
        CancellationToken ct,
        IReadOnlySet<string>? ignoredProperties = null)
    {
        var validation = await validator.ValidateAsync(command, ct);
        if (ignoredProperties is { Count: > 0 })
            validation = new ValidationResult(validation.Errors.Where(failure => !ignoredProperties.Contains(failure.PropertyName)));

        if (!validation.IsValid)
            return Invalid(validation);

        var created = create();
        if (created.IsFailure)
            return Result.Failure<Guid>(created.Error!);

        var marked = created.Value.MarkInherited(libraryKey);
        if (marked.IsFailure)
            return Result.Failure<Guid>(marked.Error!);

        return await TrackAsync(created.Value, ct);
    }

    // Validator của lệnh *Thêm* trượt trên một bản mẫu: ra CORE.VALIDATION.FAILED cùng khuôn ValidationBehavior (mã lỗi từng trường, không tham số).
    // Bản mẫu trong tệp thật đã qua test nên đây là đường hỏng hiếm — dữ liệu tệp sai sau một lần sửa tệp.
    protected static Result<Guid> Invalid(ValidationResult validation)
    {
        var fieldErrors = validation.Errors
            .GroupBy(failure => failure.PropertyName, StringComparer.Ordinal)
            .ToDictionary(
                group => group.Key,
                group => (IReadOnlyList<FieldError>)group
                    .Select(failure => new FieldError(failure.ErrorCode, new Dictionary<string, string>()))
                    .ToList(),
                StringComparer.Ordinal);

        return Result.Failure<Guid>(CommonErrors.ValidationFailed.WithFieldErrors(fieldErrors));
    }
}
