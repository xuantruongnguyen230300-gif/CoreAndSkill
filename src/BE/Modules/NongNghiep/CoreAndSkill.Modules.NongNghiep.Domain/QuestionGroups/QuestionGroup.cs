using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.QuestionGroups;

// Nhóm câu hỏi — bảng nong_nghiep.question_group (spec/nong-nghiep/nhom-cau-hoi/business-rules.md §5; card docs/contracts/du-an/question-groups.md). Danh mục theo khuôn CatalogEntity: mã duy nhất không phân biệt hoa thường,
// tên được trùng, Hoạt động / Ngừng. Cột `source`, `library_key` có mặt do khuôn nhưng luôn ENTERPRISE / null (nhóm câu hỏi không có thư viện mẫu, NCH-BR-01). Riêng nhóm: mô tả ≤ 1.000.
public sealed class QuestionGroup : CatalogEntity
{
    public const int DescriptionMaxLength = 1000;

    public string? Description { get; private set; }

    private QuestionGroup()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<QuestionGroup> Create(string? code, string? name, string? description, bool isActive = true)
    {
        var group = new QuestionGroup();
        var named = group.SetCodeAndName(code, name);
        if (named.IsFailure)
            return Result.Failure<QuestionGroup>(named.Error!);

        group.Description = TextNormalizer.NormalizeOptional(description);
        group.SetActive(isActive);
        return Result.Success(group);
    }

    // Sửa mọi ô. Thất bại thì KHÔNG đổi gì.
    public Result Update(string? code, string? name, string? description, bool isActive)
    {
        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        Description = TextNormalizer.NormalizeOptional(description);
        SetActive(isActive);
        return Result.Success();
    }
}
