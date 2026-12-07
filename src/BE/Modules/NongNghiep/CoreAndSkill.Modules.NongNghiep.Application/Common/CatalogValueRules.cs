using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Bộ rule dùng chung cho ô chọn giá trị cố định, ô bản cha, ô số ngày và ô chữ tuỳ chọn của các lệnh Thêm / Sửa danh mục. Mỗi chuỗi rule dừng ở lỗi đầu
// tiên (Cascade Stop) để một ô chỉ ra MỘT mã.
public static class CatalogValueRules
{
    // Ô chọn đơn vị sản lượng / đơn vị tính: trống là REQUIRED, ngoài miền (mã hay nhãn) là FORMAT.
    public static IRuleBuilderOptions<T, string> YieldUnitRules<T>(this IRuleBuilderInitial<T, string> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .Must(unit => !string.IsNullOrWhiteSpace(unit)).WithErrorCode(CommonErrors.Required.Code)
            .Must(unit => CatalogUnits.TryNormalizeYieldUnit(unit, out _)).WithErrorCode(CommonErrors.Format.Code);

    public static IRuleBuilderOptions<T, string> BaseUnitRules<T>(this IRuleBuilderInitial<T, string> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .Must(unit => !string.IsNullOrWhiteSpace(unit)).WithErrorCode(CommonErrors.Required.Code)
            .Must(unit => CatalogUnits.TryNormalizeBaseUnit(unit, out _)).WithErrorCode(CommonErrors.Format.Code);

    public static IRuleBuilderOptions<T, string> FieldRules<T>(this IRuleBuilderInitial<T, string> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .Must(field => !string.IsNullOrWhiteSpace(field)).WithErrorCode(CommonErrors.Required.Code)
            .Must(field => CatalogUnits.TryNormalizeField(field, out _)).WithErrorCode(CommonErrors.Format.Code);

    // Id bản cha bắt buộc: vắng (Guid rỗng) là REQUIRED.
    public static IRuleBuilderOptions<T, Guid> RequiredId<T>(this IRuleBuilder<T, Guid> rule)
        => rule.Must(id => id != Guid.Empty).WithErrorCode(CommonErrors.Required.Code);

    // Số ngày tuỳ chọn: null hợp lệ; có giá trị thì 0..maxDays (LCT-BR-04).
    public static IRuleBuilderOptions<T, int?> OptionalDays<T>(this IRuleBuilder<T, int?> rule, int maxDays)
        => rule.Must(days => days is null || (days >= 0 && days <= maxDays)).WithErrorCode(CommonErrors.Format.Code);

    public static IRuleBuilderOptions<T, string?> OptionalText<T>(this IRuleBuilder<T, string?> rule, int maxLength)
        => rule.MaximumLength(maxLength).WithErrorCode(CommonErrors.MaxLength.Code);
}
