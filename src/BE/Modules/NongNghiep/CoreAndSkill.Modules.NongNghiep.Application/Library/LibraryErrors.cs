using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Application.Library;

// Catalog lỗi của thư viện mẫu — card docs/contracts/du-an/library.md; ADR-0178 quyết định 8.
public static class LibraryErrors
{
    // messageParams.Keys — mọi khoá lạ, cách nhau bởi dấu phẩy. Không thêm gì.
    public static readonly Error ItemNotFound = new(
        "NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND",
        "Bản mẫu không có trong thư viện: {Keys}.",
        ErrorType.BusinessRule);

    // messageParams.Codes — mọi mã trùng, cách nhau bởi dấu phẩy. Trọn hoặc không: KHÔNG thêm gì (LCT-AC-04.3).
    public static readonly Error CodeTaken = new(
        "NONGNGHIEP.LIBRARY.CODE_TAKEN",
        "Mã đã có trong đơn vị: {Codes}.",
        ErrorType.BusinessRule);

    // Hai lượt đồng thời cùng một khoá — lượt sau thua chỉ mục duy nhất `(tenant_id, library_key)`.
    public static readonly Error AlreadyAdded = new(
        "NONGNGHIEP.LIBRARY.ALREADY_ADDED",
        "Bản mẫu vừa được thêm bởi người khác. Tải lại danh sách rồi chọn lại.",
        ErrorType.Conflict);
}
