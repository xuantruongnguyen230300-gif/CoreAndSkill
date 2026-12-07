namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Mã hành động của những dòng nhật ký hoạt động mà handler của module ghi TƯỜNG MINH (CH-BR-12) — khuôn "<tài nguyên>.<hành động>" như khoá
// quyền (docs/database/schema-core.md §9.4), tiền tố là khoá module. AuditLogInterceptor của Core chỉ thấy entity của Core, không thấy entity của
// module — nên mọi thao tác đổi dữ liệu của module ghi qua IAuditTrail, cùng giao dịch với thao tác. Nhãn hiển thị do FE dịch theo mã.
// Giá trị jsonb chỉ chứa thứ đã chọn, không chứa nguyên đối tượng đầu vào (luật S13). Lượt tài nguyên thêm mã của nó ở khối riêng.
public static class NongNghiepAuditActions
{
    // Một dòng cho CẢ lần sao chép từ thư viện mẫu, mang số bản đã thêm và danh sách khoá (ADR-0178 quyết định 8). Đích là tài nguyên
    // (TargetId = khoá tài nguyên, ví dụ `crop-species`), không phải một bản ghi — lần sao chép tạo nhiều bản.
    public const string LibraryCopy = "nong-nghiep.library.copy";

    public const string LibraryTarget = "nong-nghiep.library";
}
