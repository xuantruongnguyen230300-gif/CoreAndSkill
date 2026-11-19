using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Core.Application.Import;

// Quy lỗi của một lệnh đã chạy (validator hay luật của handler) về cột — cho cột lỗi của tệp dòng lỗi.
internal static class ImportRowIssues
{
    // Lỗi theo thuộc tính của lệnh → lỗi theo cột. Thuộc tính không cột nào nuôi thì Field = null: lỗi vẫn hiện, thuộc cả dòng.
    public static IReadOnlyList<ImportRowIssue> Of(
        IReadOnlyDictionary<string, IReadOnlyList<FieldError>> fieldErrors, ImportCommandShape shape)
    {
        var issues = new List<ImportRowIssue>();
        foreach (var (property, errors) in fieldErrors)
        {
            var field = shape.Fields.FirstOrDefault(f => string.Equals(f.Property, property, StringComparison.OrdinalIgnoreCase))?.Key;
            foreach (var error in errors)
                issues.Add(new ImportRowIssue(field, error.Code, error.Params.Count == 0 ? null : error.Params));
        }

        return issues;
    }

    // Lỗi của một lệnh đã chạy: fieldErrors thì quy về cột, không thì MỘT lỗi cả dòng mang chính mã của lệnh.
    public static IReadOnlyList<ImportRowIssue> Of(Error error, ImportCommandShape shape)
        => error.FieldErrors.Count > 0
            ? Of(error.FieldErrors, shape)
            : [ImportRowIssue.Of(null, error)];

    // Câu BE dựng cho tệp kết quả CSV (FE không dùng — FE dịch từ mã + tham số). Khuôn lấy theo thứ tự: khuôn của `Error` nguồn mà
    // issue mang (cột tra cứu không thấy, mã trường do module khai); không có thì bảng mã dùng chung; không có nữa thì câu chung
    // của lỗi kiểm hợp lệ.
    public static string MessageOf(ImportRowIssue issue)
    {
        var template = issue.MessageTemplate
            ?? Known.FirstOrDefault(e => e.Code == issue.Code)?.MessageTemplate
            ?? CommonErrors.ValidationFailed.MessageTemplate;
        return MessageTemplateRenderer.Render(template, issue.MessageParams);
    }

    private static readonly Error[] Known =
    [
        CommonErrors.Required, CommonErrors.Format, CommonErrors.MaxLength, CommonErrors.MinLength,
        CommonErrors.MaxItems, CommonErrors.DuplicateItems, ImportErrors.DuplicateRow, ImportErrors.RowNotSaved,
    ];
}
