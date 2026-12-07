namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// Hình dạng một học sinh trên dây — danh sách (từng phần tử) và chi tiết dùng CHUNG một DTO (card
// docs/contracts/du-an/students.md). Status là mã chuỗi (studying|on_hold|left). Version là token đồng thời, opaque với client
// (docs/wiki-core/be/06-concurrency-control.md §6.3).
public sealed record StudentDto(
    Guid Id,
    string FullName,
    DateOnly? BirthDate,
    string? SchoolClass,
    string? ParentName,
    string? ParentPhone,
    string? Note,
    string Status,
    DateTimeOffset? CreatedAt,
    string Version);
