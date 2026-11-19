using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Core.Application.Import;

// POST /api/v1/<khu>/<tài nguyên>/import — docs/contracts/exports.md §2. Controller của module đưa
// vào loại nhập (IImportDefinition.Type), MỘT Stream seekable, tên tệp và phần trình bày (null = khớp bằng khoá, mã); trả về jobId
// (docs/contracts/jobs.md §1). Nhập LUÔN chạy nền — không có đường đồng bộ để chọn nhầm. Phần trình bày đi cùng tệp tạm sang việc
// nền (ImportJobInput): máy chủ không giữ gì giữa hai request, nhưng việc chạy sau request nên cần đúng nhãn đã gửi.
public sealed record StartImportCommand(string Type, Stream? File, string? FileName, ImportPresentation? Presentation = null) : ICommand<Guid>;
