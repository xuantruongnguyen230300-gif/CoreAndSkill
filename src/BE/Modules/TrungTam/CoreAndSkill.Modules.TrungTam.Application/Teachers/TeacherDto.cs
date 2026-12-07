namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// Một môn trong danh sách môn dạy — id để ô chọn nhiều môn của form, tên để hiển thị ở lưới.
public sealed record TeacherSubjectDto(Guid Id, string Name);

// Hình dạng một giáo viên trên dây — danh sách (từng phần tử) và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/teachers.md).
// Status là mã chuỗi (active|inactive). Subjects sắp theo tên môn. Version là token đồng thời, opaque với client
// (docs/wiki-core/be/06-concurrency-control.md §6.3). Cột liên kết tài khoản (GV-BR-05, 📐) chưa ra dây.
public sealed record TeacherDto(
    Guid Id,
    string FullName,
    string? Phone,
    string Status,
    string? Note,
    IReadOnlyList<TeacherSubjectDto> Subjects,
    DateTimeOffset? CreatedAt,
    string Version);
