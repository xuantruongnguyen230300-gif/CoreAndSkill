namespace CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;

// Tỉnh, thành phố — một dòng của danh mục hành chính nhúng trong mã module (ADR-0178 quyết định 1).
public sealed record ProvinceUnit(string Code, string Name);

// Xã, phường, đặc khu — thuộc đúng một tỉnh (DCH-BR-01).
public sealed record WardUnit(string Code, string Name, string ProvinceCode);

// Danh mục đơn vị hành chính hai cấp Tỉnh → Xã: dữ liệu CHUNG mọi đơn vị, CHỈ ĐỌC, nạp một lần (ADR-0178 quyết định 2). Hiện thực singleton ở
// Infrastructure đọc tài nguyên nhúng `administrative-units.json`; kiểm bất biến lúc nạp — sai thì ném, không nạp nửa chừng.
// Thứ tự trả về: theo tên bằng so sánh văn hoá vi-VN, rồi theo mã.
public interface IAdministrativeUnitCatalog
{
    // `version`, `source` của tệp nguồn — để người vận hành biết đang chạy bản danh mục nào (không ra API).
    string Version { get; }

    string Source { get; }

    IReadOnlyList<ProvinceUnit> GetProvinces();

    // Rỗng khi tỉnh không có xã nào; null khi KHÔNG có tỉnh đó trong danh mục.
    IReadOnlyList<WardUnit>? GetWards(string provinceCode);

    ProvinceUnit? FindProvince(string provinceCode);

    WardUnit? FindWard(string wardCode);
}
