using CoreAndSkill.Modules.NongNghiep.Application.Common;

namespace CoreAndSkill.Modules.NongNghiep.Application.Species;

// Tra loài cha cho bản con (sản phẩm nông nghiệp, giống cây trồng) — một seam dùng chung vì cả hai chỉ cần hỏi "loài có không, còn Hoạt động không"
// (SPN-BR-01, GCT-BR-01). Bộ lọc đơn vị và xoá mềm áp tự động. Hiện thực ở Infrastructure.
public interface ICropSpeciesLookup
{
    // null khi loài không có (hay đã xoá, của đơn vị khác).
    Task<ParentState?> FindAsync(Guid cropSpeciesId, CancellationToken ct);
}
