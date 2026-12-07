namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

// Hình dạng một môn học trên dây — danh sách (từng phần tử) và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/subjects.md).
// Version là token đồng thời, opaque với client (docs/wiki-core/be/06-concurrency-control.md §6.3).
public sealed record SubjectDto(
    Guid Id,
    string Name,
    DateTimeOffset? CreatedAt,
    string Version);
