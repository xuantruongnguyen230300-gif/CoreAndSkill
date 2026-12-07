using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;

// Thành viên ban quản lý của một nhóm sản xuất — bảng nong_nghiep.management_board_member (spec/nong-nghiep/ban-quan-ly/business-rules.md §5). Một dòng = một nông hộ
// của đúng nhóm này + Loại vai trò + Vai trò (chữ tự do ≤ 100 cho tới khi biết danh sách giá trị — BQL-BR-06). Có CHỦ THỂ NÔNG HỘ (cột `household_id`) nên mang
// IHouseholdOwned: tài khoản liên kết chỉ thấy dòng của hộ mình (ADR-0179 quyết định 4.2). Cột `production_group_id` giữ nguyên, không đổi sau khi tạo.
// Việc "hộ thuộc nhóm, đang Hoạt động" và "hộ chưa có dòng nào" kiểm ở handler (cần đọc bảng nông hộ); gỡ hẳn dòng khi hộ rời nhóm do lệnh sửa nông hộ gọi Remove.
public sealed class ManagementBoardMember : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public const int RoleMaxLength = 100;

    public Guid TenantId { get; init; }

    public Guid ProductionGroupId { get; private set; }

    public Guid HouseholdId { get; private set; }

    public string RoleType { get; private set; } = string.Empty;

    public string RoleName { get; private set; } = string.Empty;

    // Concurrency token — cột hệ thống xmin của PostgreSQL. Chỉ EF ghi.
    public uint Version { get; private set; }

    private ManagementBoardMember()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<ManagementBoardMember> Create(Guid productionGroupId, Guid householdId, string? roleType, string? roleName)
    {
        if (productionGroupId == Guid.Empty || householdId == Guid.Empty)
            return Result.Failure<ManagementBoardMember>(CatalogDomainErrors.ParentRequired);

        var member = new ManagementBoardMember { ProductionGroupId = productionGroupId, HouseholdId = householdId };
        var set = member.SetRole(roleType, roleName);
        return set.IsFailure ? Result.Failure<ManagementBoardMember>(set.Error!) : Result.Success(member);
    }

    // Chỉ đổi vai trò — không đổi người hay nhóm. Thất bại thì KHÔNG đổi gì.
    public Result SetRole(string? roleType, string? roleName)
    {
        var type = TextNormalizer.CollapseWhitespace(roleType);
        var name = TextNormalizer.CollapseWhitespace(roleName);
        if (type.Length == 0 || name.Length == 0 || type.Length > RoleMaxLength || name.Length > RoleMaxLength)
            return Result.Failure(ManagementBoardDomainErrors.RoleInvalid);

        RoleType = type;
        RoleName = name;
        return Result.Success();
    }

    // Gỡ khỏi ban quản lý — xoá mềm dòng; nông hộ vẫn thuộc nhóm (BQL-AC-02.6).
    public void Remove() => IsDeleted = true;
}

public static class ManagementBoardDomainErrors
{
    public static readonly Error RoleInvalid = new(
        "NONGNGHIEP.MANAGEMENT_BOARD.ROLE_INVALID", "Loại vai trò và vai trò bắt buộc, tối đa 100 ký tự.", ErrorType.BusinessRule);
}
