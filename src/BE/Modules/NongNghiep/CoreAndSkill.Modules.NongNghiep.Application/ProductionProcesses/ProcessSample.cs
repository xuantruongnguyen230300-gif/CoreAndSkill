using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;

namespace CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;

// Một quy trình mẫu của thư viện — dữ liệu NHÚNG trong module (tệp JSON `ReferenceData/ProcessLibrary/production-processes.json`, cùng khuôn ADR-0178 với thư viện danh mục mẫu), không thuộc đơn vị nào,
// chỉ đọc (QT-BR-10, ADR-0176 quyết định 2.3; card docs/contracts/du-an/production-processes.md §12–§14). `CropSpeciesLibraryKey` là khoá bản mẫu của LOÀI trong thư viện danh mục (`crop-species.<mã>`):
// bản sao tìm loài của đơn vị mang đúng `library_key` đó. Cây dùng cùng đầu vào miền với lệnh Thêm (id vắng) — một dạng dữ liệu cho cả mẫu lẫn bản người dùng nhập.
public sealed record ProcessSample(
    string Key,
    string Name,
    string CropSpeciesLibraryKey,
    string CropSpeciesName,
    string Standard,
    int StructureLevels,
    string? Description,
    IReadOnlyList<ProcessStageInput> Stages,
    IReadOnlyList<ProcessStepInput> Steps,
    IReadOnlyList<ProcessTaskInput> Tasks)
{
    // Mọi công việc của mẫu.
    public IEnumerable<ProcessTaskInput> AllTasks()
        => Tasks.Concat(Steps.SelectMany(step => step.Tasks)).Concat(Stages.SelectMany(stage => stage.Steps).SelectMany(step => step.Tasks));
}

// Thư viện quy trình mẫu: tệp nhúng, nạp một lần, chỉ đọc. Hiện thực singleton ở Infrastructure; kiểm lúc nạp — sai thì ném (`key` duy nhất, cây hợp lệ theo số cấp, loài có khoá thư viện).
public interface IProcessSampleLibrary
{
    IReadOnlyList<ProcessSample> All { get; }

    // null khi khoá không có.
    ProcessSample? Find(string? key);
}
