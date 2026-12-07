namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// Danh sách id tệp đính kèm của một chứng từ — cột `attachment_file_ids uuid[]` trên bốn bảng chủ (docs/contracts/du-an/document-attachments.md §0; ADR-0183 quyết định 4). Chỉ giữ ID, theo thứ tự hiển thị:
// mô tả tệp (tên, kiểu, cỡ) nằm ở kho tệp của Core. Quy tắc dùng chung của bốn entity: tối đa MaxFiles id, mỗi id khác rỗng, không trùng.
public static class AttachmentFiles
{
    // 10 tệp mỗi chứng từ (ADR-0184 quyết định 5; trước đó 5 theo ADR-0183).
    public const int MaxFiles = 10;

    public static bool IsValid(IReadOnlyList<Guid> ids)
        => ids.Count <= MaxFiles && ids.All(id => id != Guid.Empty) && ids.Distinct().Count() == ids.Count;
}
