using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Domain.Notices;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.SystemNotices;

// GET /api/v1/nong-nghiep/system-notices — docs/contracts/du-an/system-notices.md §1. Lọc `status` (`DRAFT`/`SENT`), `isActive`.
public sealed record GetSystemNoticesListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Status = null,
    bool? IsActive = null) : IQuery<PagedList<SystemNoticeDto>>;

// GET /api/v1/nong-nghiep/system-notices/{id} — §2.
public sealed record GetSystemNoticeByIdQuery(Guid Id) : IQuery<SystemNoticeDto>;

// GET /api/v1/nong-nghiep/system-notices/recipient-options/roles — §7. Ô chọn vai trò (kiểu người nhận `ROLE`).
public sealed record GetNoticeRoleOptionsQuery(string? SearchText = null, int Page = 1, int PageSize = 20) : IQuery<PagedList<RoleOptionDto>>;

// GET /api/v1/nong-nghiep/system-notices/recipient-options/users — §7. Ô chọn người dùng Hoạt động (kiểu người nhận `USER`).
public sealed record GetNoticeUserOptionsQuery(string? SearchText = null, int Page = 1, int PageSize = 20) : IQuery<PagedList<UserOptionDto>>;

internal sealed class GetSystemNoticesListQueryValidator : AbstractValidator<GetSystemNoticesListQuery>
{
    public GetSystemNoticesListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SortBy).Must(sortBy => sortBy is null || SystemNoticeRules.SortByAllowlist.Contains(sortBy)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(SystemNoticeRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.Status).Must(status => status is null || NoticeStatus.All.Contains(status)).WithErrorCode(CommonErrors.Format.Code);
    }
}

internal sealed class GetNoticeRoleOptionsQueryValidator : AbstractValidator<GetNoticeRoleOptionsQuery>
{
    public GetNoticeRoleOptionsQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(SystemNoticeRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetNoticeUserOptionsQueryValidator : AbstractValidator<GetNoticeUserOptionsQuery>
{
    public GetNoticeUserOptionsQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(SystemNoticeRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetSystemNoticesListQueryHandler(ISystemNoticeQueryService notices)
    : IRequestHandler<GetSystemNoticesListQuery, Result<PagedList<SystemNoticeDto>>>
{
    public async Task<Result<PagedList<SystemNoticeDto>>> Handle(GetSystemNoticesListQuery query, CancellationToken ct)
        => Result.Success(await notices.SearchAsync(
            new SystemNoticeSearchCriteria(
                query.Page, query.PageSize, query.SortBy ?? SystemNoticeRules.DefaultSortBy, query.SortDescending, query.SearchText, query.Status, query.IsActive),
            ct));
}

internal sealed class GetSystemNoticeByIdQueryHandler(ISystemNoticeQueryService notices)
    : IRequestHandler<GetSystemNoticeByIdQuery, Result<SystemNoticeDto>>
{
    public async Task<Result<SystemNoticeDto>> Handle(GetSystemNoticeByIdQuery query, CancellationToken ct)
    {
        var notice = await notices.FindByIdAsync(query.Id, ct);
        return notice is null ? Result.Failure<SystemNoticeDto>(SystemNoticeErrors.NotFound) : Result.Success(notice);
    }
}

internal sealed class GetNoticeRoleOptionsQueryHandler(ISystemNoticeQueryService notices)
    : IRequestHandler<GetNoticeRoleOptionsQuery, Result<PagedList<RoleOptionDto>>>
{
    public async Task<Result<PagedList<RoleOptionDto>>> Handle(GetNoticeRoleOptionsQuery query, CancellationToken ct)
        => Result.Success(await notices.SearchRoleOptionsAsync(query.SearchText, query.Page, query.PageSize, ct));
}

internal sealed class GetNoticeUserOptionsQueryHandler(ISystemNoticeQueryService notices)
    : IRequestHandler<GetNoticeUserOptionsQuery, Result<PagedList<UserOptionDto>>>
{
    public async Task<Result<PagedList<UserOptionDto>>> Handle(GetNoticeUserOptionsQuery query, CancellationToken ct)
        => Result.Success(await notices.SearchUserOptionsAsync(query.SearchText, query.Page, query.PageSize, ct));
}
