using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// Lớp cơ sở của hai bảng TỔ CHỨC SẢN XUẤT có mã nhập tay — nhóm sản xuất và nông hộ (spec/nong-nghiep/{nhom-san-xuat,nong-ho}/business-rules.md §5). KHÔNG phải danh mục:
// không `source`, không `library_key`, không thư viện mẫu — nên không kế thừa CatalogEntity. Mang đúng phần CH-BR-02, CH-BR-05, CH-BR-06 đòi chung:
//   • Mã (bắt buộc, cắt khoảng trắng hai đầu, duy nhất trong đơn vị KHÔNG phân biệt hoa thường — CodeKey cùng hàm với CatalogEntity.ToCodeKey);
//   • Tên (bắt buộc, gộp khoảng trắng, được trùng);
//   • cờ Hoạt động / Ngừng hoạt động, bản mới mặc định Hoạt động;
//   • token đồng thời xmin.
// Cột kiểm toán, xoá mềm: BaseEntity; đơn vị: ITenantScoped (TenantId do interceptor gán lúc Added).
public abstract class OrganizationEntity : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public string Code { get; private set; } = string.Empty;

    // Chữ hoa bất biến của Code — chỉ để index duy nhất không phân biệt hoa thường; không bao giờ hiển thị hay nhận từ ngoài.
    public string CodeKey { get; private set; } = string.Empty;

    public string Name { get; private set; } = string.Empty;

    public bool IsActive { get; private set; } = true;

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    // Chuẩn hoá và đặt Mã, Tên. Thất bại thì KHÔNG đổi gì.
    protected Result SetCodeAndName(string? code, string? name)
    {
        var normalizedCode = TextNormalizer.TrimCode(code);
        if (normalizedCode.Length == 0)
            return Result.Failure(CatalogDomainErrors.CodeRequired);

        var named = ValidateName(name);
        if (named.IsFailure)
            return named;

        Code = normalizedCode;
        CodeKey = CatalogEntity.ToCodeKey(normalizedCode);
        Name = TextNormalizer.CollapseWhitespace(name);
        return Result.Success();
    }

    // Chỉ đặt Tên — nhóm sản xuất khoá mã sau khi tạo (NSX-BR-02). Thất bại thì KHÔNG đổi gì.
    protected Result SetName(string? name)
    {
        var named = ValidateName(name);
        if (named.IsFailure)
            return named;

        Name = TextNormalizer.CollapseWhitespace(name);
        return Result.Success();
    }

    public void SetActive(bool isActive) => IsActive = isActive;

    // Xoá mềm — việc chặn "đang được dùng" là của handler, vì cần đọc bảng khác. Xoá mềm giải phóng mã (index duy nhất lọc is_deleted = false).
    public virtual void Remove() => IsDeleted = true;

    private static Result ValidateName(string? name)
        => TextNormalizer.CollapseWhitespace(name).Length == 0
            ? Result.Failure(CatalogDomainErrors.NameRequired)
            : Result.Success();
}
