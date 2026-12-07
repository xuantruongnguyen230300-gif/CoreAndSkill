using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// Lớp cơ sở của mọi bảng DANH MỤC của module — mỗi lượt tài nguyên chỉ thêm phần riêng của nó (ADR-0177 quyết định 4.2).
// Mang những gì CH-BR-02…CH-BR-06 và ADR-0178 quyết định 7 đòi chung:
//   • Mã (bắt buộc, cắt khoảng trắng hai đầu, duy nhất trong đơn vị KHÔNG phân biệt hoa thường — CodeKey giữ bản chữ hoa để index duy nhất
//     `(tenant_id, code_key) WHERE is_deleted = false` làm việc: collation core.vi_vn là deterministic nên chữ hoa/thường là hai chuỗi khác);
//   • Tên (bắt buộc, gộp khoảng trắng, được trùng);
//   • cờ Hoạt động / Ngừng hoạt động, bản mới mặc định Hoạt động;
//   • Source (ENTERPRISE hay INHERITED) và LibraryKey — null với bản tự tạo;
//   • token đồng thời xmin.
// Không phải mọi danh mục có thư viện (ngân hàng giá, doanh nghiệp vật tư đầu vào không có): bảng không có thư viện vẫn kế thừa lớp này,
// cột `source` luôn ENTERPRISE, `library_key` luôn null — rẻ hơn một nhánh kế thừa thứ hai và khớp bộ lọc *Nguồn dữ liệu* ở mọi danh sách.
// Cột kiểm toán, xoá mềm: BaseEntity; đơn vị: ITenantScoped (TenantId do interceptor gán lúc Added).
public abstract class CatalogEntity : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public string Code { get; private set; } = string.Empty;

    // Chữ hoa bất biến của Code — chỉ để index duy nhất không phân biệt hoa thường; không bao giờ hiển thị hay nhận từ ngoài.
    public string CodeKey { get; private set; } = string.Empty;

    public string Name { get; private set; } = string.Empty;

    public bool IsActive { get; private set; } = true;

    public string Source { get; private set; } = CatalogSources.Enterprise;

    public string? LibraryKey { get; private set; }

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    // Chuẩn hoá và đặt Mã, Tên. Lớp con gọi từ factory Create và lệnh Sửa. Thất bại thì KHÔNG đổi gì.
    protected Result SetCodeAndName(string? code, string? name)
    {
        var normalizedCode = TextNormalizer.TrimCode(code);
        if (normalizedCode.Length == 0)
            return Result.Failure(CatalogDomainErrors.CodeRequired);

        var normalizedName = TextNormalizer.CollapseWhitespace(name);
        if (normalizedName.Length == 0)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        Code = normalizedCode;
        CodeKey = ToCodeKey(normalizedCode);
        Name = normalizedName;
        return Result.Success();
    }

    // Hoạt động / Ngừng hoạt động (CH-BR-02). Việc "Ngừng hoạt động không hiện ở ô chọn" là của truy vấn ô chọn, không phải của entity.
    public void SetActive(bool isActive) => IsActive = isActive;

    // Đánh dấu bản này là bản sao từ thư viện mẫu — chỉ gọi lúc tạo qua `library/copy`. Lệnh Sửa không gọi (ADR-0178 quyết định 7:
    // "lệnh Sửa không đụng source, library_key").
    public Result MarkInherited(string? libraryKey)
    {
        var key = libraryKey?.Trim();
        if (string.IsNullOrEmpty(key))
            return Result.Failure(CatalogDomainErrors.LibraryKeyRequired);

        Source = CatalogSources.Inherited;
        LibraryKey = key;
        return Result.Success();
    }

    // Xoá mềm — việc chặn "đang được dùng" (CH-BR-07) là của handler, vì cần đọc bảng khác. Xoá mềm giải phóng mã và library_key
    // (hai index duy nhất lọc is_deleted = false).
    public virtual void Remove() => IsDeleted = true;

    // Dạng chữ hoa bất biến, dùng cả ở entity lẫn ở truy vấn kiểm trùng — MỘT chỗ định nghĩa để hai bên không lệch nhau.
    public static string ToCodeKey(string trimmedCode) => trimmedCode.ToUpperInvariant();
}
