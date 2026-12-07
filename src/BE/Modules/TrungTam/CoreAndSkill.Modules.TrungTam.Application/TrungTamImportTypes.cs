namespace CoreAndSkill.Modules.TrungTam.Application;

// Loại việc nhập tệp của ba danh mục gốc (ADR-0158 quyết định 1): cũng là mã hành động của dòng nhật ký khởi tạo, cùng khuôn `trung-tam.<tài nguyên số ít>.<thao tác>`
// với dòng nhật ký xuất (TrungTamAuditActions). Controller của Endpoints và định nghĩa nhập của Infrastructure dùng chung hằng số này — hai project không tham chiếu nhau.
public static class TrungTamImportTypes
{
    public const string Student = "trung-tam.student.import";
    public const string Teacher = "trung-tam.teacher.import";
    public const string Subject = "trung-tam.subject.import";
}
