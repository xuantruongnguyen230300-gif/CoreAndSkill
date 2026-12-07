namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

// Hình dạng một ghi danh trên dây — danh sách (từng phần tử) và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/enrollments.md).
// Status: "open" (chưa có ngày ra) | "closed" — suy ra từ EndDate (EnrollmentRules.StatusOf). Version là token đồng thời, opaque với client
// (docs/wiki-core/be/06-concurrency-control.md §6.3).
public sealed record EnrollmentDto(
    Guid Id,
    Guid StudentId,
    string StudentName,
    Guid ClassId,
    string ClassName,
    DateOnly StartDate,
    DateOnly? EndDate,
    string? Note,
    string Status,
    DateTimeOffset? CreatedAt,
    string Version);

// Một ghi danh đang mở của một học sinh — nguồn khối "ghi danh đang mở" ở hộp Sửa học sinh (HS-BR-04, HS-TB-01).
public sealed record StudentOpenEnrollmentDto(Guid Id, Guid ClassId, string ClassName, DateOnly StartDate);

// Một lựa chọn của ô chọn Học sinh ở hộp Ghi danh. BirthDate, SchoolClass để phân biệt hai học sinh trùng họ tên.
public sealed record EnrollmentStudentOptionDto(Guid Id, string FullName, DateOnly? BirthDate, string? SchoolClass);
