using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using FluentValidation;
using FluentValidation.Results;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Một dòng hoạt chất / thành phần trên dây (request Thêm / Sửa của thuốc và phân bón) — cards docs/contracts/du-an/{pesticides,fertilizers}.md §1.
public sealed record MaterialIngredientRow(Guid ActiveIngredientId, decimal? Content, string? Unit, bool IsMain = false);

// Một dòng hoạt chất / thành phần ở chi tiết. Tên, mã, cờ hoạt động của hoạt chất đọc ghép lúc truy vấn (tên hiện hành).
public sealed record MaterialIngredientDto(
    Guid ActiveIngredientId,
    string ActiveIngredientCode,
    string ActiveIngredientName,
    bool ActiveIngredientIsActive,
    decimal? Content,
    string Unit,
    bool IsMain);

// Bộ rule dùng chung cho ô chọn giá trị cố định (FixedChoices), dòng hoạt chất / thành phần và ô chữ của nhóm Danh mục vật tư. Mỗi chuỗi rule dừng ở lỗi đầu tiên
// (Cascade Stop) để một ô chỉ ra MỘT mã. Tên trường lỗi theo tên thuộc tính của lệnh.
public static class MaterialRules
{
    // Ô chọn bắt buộc: trống là REQUIRED, ngoài miền (mã hay nhãn) là FORMAT.
    public static IRuleBuilderOptions<T, string> RequiredChoice<T>(this IRuleBuilderInitial<T, string> rule, FixedChoices choices)
        => rule
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => choices.TryNormalize(value, out _)).WithErrorCode(CommonErrors.Format.Code);

    // Ô chọn tuỳ chọn: null hay chỉ khoảng trắng hợp lệ; có chữ thì phải thuộc miền.
    public static IRuleBuilderOptions<T, string?> OptionalChoice<T>(this IRuleBuilder<T, string?> rule, FixedChoices choices)
        => rule.Must(value => string.IsNullOrWhiteSpace(value) || choices.TryNormalize(value, out _)).WithErrorCode(CommonErrors.Format.Code);

    // Bộ lọc của danh sách / xuất: so ĐÚNG CHỮ với mã (catalog.md §1 — bộ lọc không nhận nhãn); null hợp lệ.
    public static IRuleBuilderOptions<T, string?> FilterChoice<T>(this IRuleBuilder<T, string?> rule, FixedChoices choices)
        => rule.Must(value => value is null || choices.Codes.Contains(value, StringComparer.Ordinal)).WithErrorCode(CommonErrors.Format.Code);

    // Ô chữ bắt buộc có trần độ dài (xuất xứ): trống là REQUIRED, quá trần là MAX_LENGTH. Độ dài đo trên chuỗi như người dùng gửi.
    public static IRuleBuilderOptions<T, string> RequiredText<T>(this IRuleBuilderInitial<T, string> rule, int maxLength)
        => rule
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(maxLength).WithErrorCode(CommonErrors.MaxLength.Code);

    // Bảng hoạt chất / thành phần: trần số dòng, rồi từng dòng — hoạt chất bắt buộc, đơn vị bắt buộc ≤ 20, hàm lượng 0…trần. Lỗi gắn vào ĐÚNG ô của đúng dòng:
    // khoá fieldErrors dạng Ingredients[chỉ số từ 0].ActiveIngredientId | Unit | Content. Việc "hoạt chất có thật, còn Hoạt động, không lặp" cần đọc database — của handler.
    public static IRuleBuilderOptionsConditions<T, IReadOnlyList<MaterialIngredientRow>> IngredientRules<T>(
        this IRuleBuilder<T, IReadOnlyList<MaterialIngredientRow>> rule)
        => rule
            .MaximumItems(MaterialIngredients.MaxRows)
            .Custom((rows, context) =>
            {
                if (rows is null)
                    return;

                for (var i = 0; i < rows.Count; i++)
                {
                    var row = rows[i];
                    var prefix = $"Ingredients[{i}]";
                    if (row is null)
                    {
                        Fail(context, prefix, CommonErrors.Required.Code);
                        continue;
                    }

                    if (row.ActiveIngredientId == Guid.Empty)
                        Fail(context, prefix + ".ActiveIngredientId", CommonErrors.Required.Code);

                    if (string.IsNullOrWhiteSpace(row.Unit))
                        Fail(context, prefix + ".Unit", CommonErrors.Required.Code);
                    else if (row.Unit.Length > MaterialChoices.ContentUnitMaxLength)
                        Fail(context, prefix + ".Unit", CommonErrors.MaxLength.Code, MaterialChoices.ContentUnitMaxLength);

                    if (row.Content is { } content && (content < 0 || content > MaterialIngredients.MaxContent))
                        Fail(context, prefix + ".Content", CommonErrors.Format.Code);
                }
            });

    // Câu hiển thị không nằm ở BE (luật R8): thông điệp của failure chỉ là chính mã; ra dây chỉ có mã và tham số trong allowlist.
    public static void Fail<T>(ValidationContext<T> context, string property, string code, int? maxLength = null)
    {
        var failure = new ValidationFailure(property, code) { ErrorCode = code };
        if (maxLength is { } max)
            failure.FormattedMessagePlaceholderValues = new Dictionary<string, object> { ["MaxLength"] = max };

        context.AddFailure(failure);
    }

    public static IReadOnlyList<IngredientInput> ToInputs(IReadOnlyList<MaterialIngredientRow>? rows)
        => (rows ?? []).Select(row => new IngredientInput(row?.ActiveIngredientId ?? Guid.Empty, row?.Content, row?.Unit, row?.IsMain ?? false)).ToList();
}

// Hai seam tra bản ghi cha của thuốc, phân bón: doanh nghiệp vật tư và hoạt chất. Một seam dùng chung vì cả hai chỉ cần hỏi "có không, còn Hoạt động không".
// Bộ lọc đơn vị và xoá mềm áp tự động. Hiện thực ở Infrastructure (cạnh bảng của chúng).
public interface IInputSupplierLookup
{
    // null khi doanh nghiệp không có (hay đã xoá, của đơn vị khác).
    Task<ParentState?> FindAsync(Guid supplierId, CancellationToken ct);
}

public interface IActiveIngredientLookup
{
    // Trạng thái của từng hoạt chất CÓ THẬT trong các id đã cho; id không có (đã xoá, của đơn vị khác) vắng trong kết quả.
    Task<IReadOnlyDictionary<Guid, ParentState>> FindStatesAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct);
}

// Kiểm cha dùng chung của lệnh Thêm / Sửa thuốc và phân bón — mã lỗi riêng từng tài nguyên (SUPPLIER_NOT_FOUND của PESTICIDE khác của FERTILIZER) nên truyền vào.
internal static class MaterialParentChecks
{
    // Lỗi của ô Doanh nghiệp; null khi hợp lệ. `supplierId` null hay rỗng bị validator chặn trước nên ở đây coi là không có.
    public static async Task<Error?> CheckSupplierAsync(
        IInputSupplierLookup lookup, Guid? supplierId, Error notFound, Error inactive, CancellationToken ct)
    {
        var state = supplierId is { } id ? await lookup.FindAsync(id, ct) : null;
        if (state is null)
            return notFound;

        return state.IsActive ? null : inactive;
    }

    // Lỗi của từng dòng hoạt chất: không có, ngừng hoạt động (chỉ với dòng MỚI thêm — id không có trong `alreadyOnRecord`), lặp. Khoá fieldErrors Ingredients[i].ActiveIngredientId.
    public static async Task<IReadOnlyList<(string, Error)>> CheckIngredientsAsync(
        IActiveIngredientLookup lookup,
        IReadOnlyList<MaterialIngredientRow> rows,
        IReadOnlySet<Guid> alreadyOnRecord,
        Error notFound,
        Error inactive,
        Error repeated,
        CancellationToken ct)
    {
        var errors = new List<(string, Error)>();
        if (rows.Count == 0)
            return errors;

        var states = await lookup.FindStatesAsync(rows.Select(row => row.ActiveIngredientId).Where(id => id != Guid.Empty).Distinct().ToList(), ct);
        var seen = new HashSet<Guid>();

        for (var i = 0; i < rows.Count; i++)
        {
            var id = rows[i].ActiveIngredientId;
            if (id == Guid.Empty)
                continue;

            var path = $"Ingredients[{i}].ActiveIngredientId";
            if (!states.TryGetValue(id, out var state))
                errors.Add((path, notFound));
            else if (!state.IsActive && !alreadyOnRecord.Contains(id))
                errors.Add((path, inactive));

            if (!seen.Add(id))
                errors.Add((path, repeated));
        }

        return errors;
    }
}
