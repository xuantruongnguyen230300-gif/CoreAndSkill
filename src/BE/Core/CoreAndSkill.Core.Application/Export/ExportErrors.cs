using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Core.Application.Export;

// Catalog lỗi của luồng xuất — docs/quy-uoc/be-architecture.md §7 bước 3 (`<Feature>Errors.cs`),
// docs/contracts/exports.md §1.
public static class ExportErrors
{
    // Vượt giới hạn số dòng của đường đồng bộ. Xuất chạy nền chưa có ở v1, nên trần này BẮT BUỘC:
    // nó giữ cho một lần xuất không treo cả tiến trình. Thông điệp nêu số dòng thực tế và giới hạn để
    // người dùng biết cần lọc hẹp thêm bao nhiêu.
    public static readonly Error TooManyRows = new(
        "CORE.EXPORT.TOO_MANY_ROWS",
        "Kết quả có {RowCount} dòng, vượt giới hạn xuất {MaxRows} dòng. Hãy siết bộ lọc.",
        ErrorType.BusinessRule);

    // Xuất theo id (`ids`) mà KHÔNG id nào khớp một bản ghi đọc được — không có, đã xoá, hay thuộc đơn vị khác cho cùng một
    // kết quả (ADR-0154 quyết định 10, docs/contracts/exports.md §1). Không messageParams: nêu id là để lộ bản ghi tồn tại.
    // Không ghi tệp, không dòng nhật ký.
    public static readonly Error NoSelectedRows = new(
        "CORE.EXPORT.NO_SELECTED_ROWS",
        "Không còn dòng nào trong các dòng đã chọn để xuất.",
        ErrorType.BusinessRule);

    // `columns` có khoá ngoài allowlist hay lặp — CÙNG hình dạng lỗi mà validator (ExportRuleBuilderExtensions.ExportColumns) trả: mã gốc
    // CORE.VALIDATION.FAILED (400), fieldErrors["Columns"] = [CORE.VALIDATION.FORMAT], không messageParams. Khung xuất tự kiểm lại để một lệnh
    // quên gọi ExportColumns không biến `columns=abc` thành KeyNotFoundException (500). Hàm chứ không trường: fieldErrors dựng từ mã có sẵn.
    public static Error InvalidColumns()
        => CommonErrors.ValidationFailed.WithFieldErrors(new Dictionary<string, IReadOnlyList<FieldError>>(StringComparer.Ordinal)
        {
            [ExportColumnsField] = [new FieldError(CommonErrors.Format.Code, new Dictionary<string, string>())],
        });

    // Khoá fieldErrors của `columns` — tên thuộc tính `Columns` của lệnh xuất, đúng khoá FluentValidation sinh ở rule ExportColumns.
    internal const string ExportColumnsField = "Columns";
}
