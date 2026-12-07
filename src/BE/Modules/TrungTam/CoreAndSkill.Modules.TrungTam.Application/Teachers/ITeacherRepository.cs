using CoreAndSkill.Modules.TrungTam.Domain.Teachers;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// Nơi đang dùng một giáo viên — đủ cho messageParams của TeacherErrors.InUse. ClassNames đã cắt ở trần của thông báo.
public sealed record TeacherUsage(int ClassCount, IReadOnlyList<string> ClassNames)
{
    public bool IsInUse => ClassCount > 0;
}

// Repository của Teacher (kèm tập môn dạy) — KHÔNG SaveChanges: giao dịch do TransactionBehavior quyết
// (docs/quy-uoc/be-cqrs-handler.md §3.1).
public interface ITeacherRepository
{
    Task AddAsync(Teacher teacher, CancellationToken ct);

    // Đã áp bộ lọc đơn vị và xoá mềm; nạp kèm các dòng môn dạy còn hoạt động. Bản ghi được theo dõi để ghi.
    Task<Teacher?> FindByIdAsync(Guid id, CancellationToken ct);

    // Đặt token đồng thời mà người dùng đang giữ làm giá trị gốc VÀ buộc dòng giáo viên vào lượt UPDATE — kể cả khi chỉ tập môn dạy
    // đổi, để lượt so token không bị bỏ qua. Lệch với xmin thì lượt lưu ném DbUpdateConcurrencyException.
    void SetExpectedVersion(Teacher teacher, uint version);

    // Mọi id đều là môn hiện có của trung tâm (chưa xoá). `subjectIds` không trùng nhau (validator đã chặn).
    Task<bool> AllSubjectsExistAsync(IReadOnlyCollection<Guid> subjectIds, CancellationToken ct);

    // Đường NHẬP (GV-BR-07, Q-47): môn chưa xoá của trung tâm theo khoá tên (TeacherImportSubjectNames.KeyOf — bỏ khoảng trắng hai đầu, không phân biệt
    // hoa/thường, có phân biệt dấu) → các id môn mang tên đó; từ hai id là tên bị trùng. Tên không có môn nào thì không có khoá trong kết quả.
    Task<IReadOnlyDictionary<string, IReadOnlyList<Guid>>> FindSubjectIdsByNameKeysAsync(IReadOnlyCollection<string> nameKeys, CancellationToken ct);

    // Các lớp đang gán giáo viên (GV-BR-04).
    Task<TeacherUsage> GetUsageAsync(Guid teacherId, CancellationToken ct);
}
