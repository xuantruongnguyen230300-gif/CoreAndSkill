using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Export;

namespace CoreAndSkill.Core.Application.Import;

// POST /api/v1/<khu>/<tài nguyên>/import/template — docs/contracts/exports.md §2.1, ADR-0158 quyết định 6. Tệp mẫu sinh từ chính
// các cột suy từ lệnh tạo; `POST` vì thân mang phần trình bày (nhãn tiêu đề). Là QUERY: không ghi gì, không nhật ký — không dữ
// liệu nào rời hệ thống.
public sealed record GetImportTemplateQuery(string Type, ImportPresentation? Presentation = null) : IQuery<ExportFile>;
