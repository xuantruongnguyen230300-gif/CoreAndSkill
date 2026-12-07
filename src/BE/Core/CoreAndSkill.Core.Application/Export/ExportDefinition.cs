using CoreAndSkill.Core.Application.Tabular;

namespace CoreAndSkill.Core.Application.Export;

// Khung xuất chung — ADR-0158 quyết định 17, docs/contracts/exports.md §1. Mỗi tài nguyên khai MỘT ExportDefinition (bảng cột xuất,
// tiền tố tên tệp, hành động nhật ký) và đưa cho ExportExecutor cùng hai hàm đếm / đọc theo luồng DỰNG TỪ CÙNG bộ lọc với màn danh sách.

// Một cột của tệp xuất. Key là tên trên dây (allowlist `columns`); Header là tiêu đề ghi vào tệp — khoá kỹ thuật hay nhãn do tài nguyên chọn,
// BE không dịch (docs/wiki-core/be/16-i18n-va-ma-loi.md). Format Text cho cột mã có số 0 đầu (số điện thoại, mã tham chiếu) để bảng tính
// không đổi chúng sang số (wiki 15 §2.2); CSV bỏ qua.
public sealed record ExportColumn<TItem>(
    string Key,
    string Header,
    Func<TItem, string?> Value,
    TabularColumnFormat Format = TabularColumnFormat.General);

// Bảng cột xuất của một tài nguyên — CHÍNH LÀ allowlist `columns`: thứ tự khai là thứ tự mặc định khi vắng `columns`. Thứ tự tệp là thứ tự
// `columns` gửi lên (ADR-0135).
//
// FileNamePrefix: tên tệp là `<tiền tố>-<yyyyMMddTHHmmssZ>.<format>`. AuditAction, AuditTargetType: dòng nhật ký ghi lúc cho phép xuất
// (ADR-0066), TargetId luôn là "export".
public sealed class ExportDefinition<TItem>
{
    private readonly Dictionary<string, ExportColumn<TItem>> _byKey;

    public ExportDefinition(string fileNamePrefix, string auditAction, string auditTargetType, params ExportColumn<TItem>[] columns)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(fileNamePrefix);
        ArgumentException.ThrowIfNullOrWhiteSpace(auditAction);
        ArgumentException.ThrowIfNullOrWhiteSpace(auditTargetType);
        ArgumentOutOfRangeException.ThrowIfZero(columns.Length);

        FileNamePrefix = fileNamePrefix;
        AuditAction = auditAction;
        AuditTargetType = auditTargetType;
        _byKey = columns.ToDictionary(c => c.Key, StringComparer.Ordinal);
        ColumnKeys = [.. columns.Select(c => c.Key)];
    }

    public string FileNamePrefix { get; }

    public string AuditAction { get; }

    public string AuditTargetType { get; }

    // Allowlist cột xuất, theo thứ tự mặc định.
    public IReadOnlyList<string> ColumnKeys { get; }

    // Cột thật sẽ ghi: đúng thứ tự `requested`; null hay rỗng = đủ cột theo thứ tự mặc định. Chỉ gọi sau khi `requested` đã qua
    // ExportRuleBuilderExtensions.IsValidSelection (ExportExecutor kiểm trước khi gọi) — khoá lạ ở đây là lỗi lập trình, KeyNotFoundException.
    internal IReadOnlyList<ExportColumn<TItem>> Resolve(IReadOnlyList<string>? requested)
        => [.. (requested is { Count: > 0 } ? requested : ColumnKeys).Select(key => _byKey[key])];
}
