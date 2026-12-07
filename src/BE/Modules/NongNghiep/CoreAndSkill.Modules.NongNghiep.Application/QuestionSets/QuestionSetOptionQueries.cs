using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.QuestionGroups;
using CoreAndSkill.Modules.NongNghiep.Application.Questions;
using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.QuestionSets;

// GET /api/v1/nong-nghiep/question-sets/group-options — docs/contracts/du-an/question-sets.md §8. Hộp *Chọn Nhóm câu hỏi từ danh mục* của màn lập bộ: nhóm *Hoạt động*. BCH-BR-09: người có quyền Thêm HOẶC Sửa bộ đọc được
// nhóm và câu hỏi mà không cần quyền Xem của menu Nhóm câu hỏi, Câu hỏi. Cổng của endpoint là `question-sets.read`; việc "Thêm hoặc Sửa" kiểm ở handler vì RequirePermission chỉ có nghĩa "tất cả".
public sealed record GetQuestionSetGroupOptionsQuery(int Page = 1, int PageSize = 20, string? SearchText = null) : IQuery<PagedList<QuestionGroupDto>>;

// GET /api/v1/nong-nghiep/question-sets/question-options — §9. Hộp chọn câu trong nhóm: câu *Hoạt động*, lọc `type`.
public sealed record GetQuestionSetQuestionOptionsQuery(int Page = 1, int PageSize = 20, string? SearchText = null, string? Type = null) : IQuery<PagedList<QuestionDto>>;

internal static class QuestionBankAccess
{
    // Có quyền Thêm hoặc Sửa bộ câu hỏi (BCH-BR-09). Người dùng không xác định (tiến trình hệ thống) không đi qua đường này.
    public static async Task<bool> CanComposeAsync(IPermissionChecker permissions, ICurrentUser user, CancellationToken ct)
        => user.UserId is { } userId
            && (await permissions.HasPermissionAsync(userId, NongNghiepPermissions.QuestionSetsCreate, ct)
                || await permissions.HasPermissionAsync(userId, NongNghiepPermissions.QuestionSetsUpdate, ct));
}

internal sealed class GetQuestionSetGroupOptionsQueryValidator : AbstractValidator<GetQuestionSetGroupOptionsQuery>
{
    public GetQuestionSetGroupOptionsQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetQuestionSetQuestionOptionsQueryValidator : AbstractValidator<GetQuestionSetQuestionOptionsQuery>
{
    public GetQuestionSetQuestionOptionsQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.Type).Must(type => type is null || QuestionTypes.Choices.Contains(type)).WithErrorCode(CommonErrors.Format.Code);
    }
}

internal sealed class GetQuestionSetGroupOptionsQueryHandler(IQuestionGroupQueryService groups, IPermissionChecker permissions, ICurrentUser user)
    : IRequestHandler<GetQuestionSetGroupOptionsQuery, Result<PagedList<QuestionGroupDto>>>
{
    public async Task<Result<PagedList<QuestionGroupDto>>> Handle(GetQuestionSetGroupOptionsQuery query, CancellationToken ct)
    {
        if (!await QuestionBankAccess.CanComposeAsync(permissions, user, ct))
            return Result.Failure<PagedList<QuestionGroupDto>>(CommonErrors.Forbidden);

        return Result.Success(await groups.SearchAsync(
            new CatalogSearchCriteria(query.Page, query.PageSize, CatalogRules.DefaultSortBy, false, query.SearchText, null, true), ct));
    }
}

internal sealed class GetQuestionSetQuestionOptionsQueryHandler(IQuestionQueryService questions, IPermissionChecker permissions, ICurrentUser user)
    : IRequestHandler<GetQuestionSetQuestionOptionsQuery, Result<PagedList<QuestionDto>>>
{
    public async Task<Result<PagedList<QuestionDto>>> Handle(GetQuestionSetQuestionOptionsQuery query, CancellationToken ct)
    {
        if (!await QuestionBankAccess.CanComposeAsync(permissions, user, ct))
            return Result.Failure<PagedList<QuestionDto>>(CommonErrors.Forbidden);

        var type = QuestionTypes.Choices.TryNormalize(query.Type, out var code) ? code : null;
        return Result.Success(await questions.SearchAsync(
            new QuestionSearchCriteria(query.Page, query.PageSize, QuestionRules.DefaultSortBy, false, query.SearchText, type, true), ct));
    }
}
