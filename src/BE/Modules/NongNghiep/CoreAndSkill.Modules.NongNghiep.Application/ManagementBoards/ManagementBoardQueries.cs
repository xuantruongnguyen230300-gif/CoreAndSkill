using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ManagementBoards;

// GET /api/v1/nong-nghiep/management-boards — docs/contracts/du-an/management-boards.md §1. `ProductionGroupId` bắt buộc: ban quản lý luôn xem theo MỘT nhóm.
public sealed record GetManagementBoardListQuery(
    Guid ProductionGroupId = default,
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? RoleName = null) : IOrgListQuery, IQuery<PagedList<ManagementBoardMemberDto>>;

public sealed record GetManagementBoardMemberByIdQuery(Guid Id) : IQuery<ManagementBoardMemberDto>;

// GET …/role-names — §3.
public sealed record GetManagementBoardRoleNamesQuery(Guid ProductionGroupId = default) : IQuery<IReadOnlyList<string>>;

// GET …/household-candidates — §4.
public sealed record GetBoardHouseholdCandidatesQuery(Guid ProductionGroupId = default, string? SearchText = null) : IQuery<IReadOnlyList<BoardHouseholdCandidateDto>>;

internal sealed class GetManagementBoardListQueryValidator : OrgListQueryValidator<GetManagementBoardListQuery>
{
    public GetManagementBoardListQueryValidator()
        : base(ManagementBoardRules.SortByAllowlist)
    {
        RuleFor(x => x.ProductionGroupId).RequiredId();
        RuleFor(x => x.RoleName).MaximumLength(ManagementBoardRules.RoleMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetManagementBoardRoleNamesQueryValidator : AbstractValidator<GetManagementBoardRoleNamesQuery>
{
    public GetManagementBoardRoleNamesQueryValidator()
    {
        RuleFor(x => x.ProductionGroupId).RequiredId();
    }
}

internal sealed class GetBoardHouseholdCandidatesQueryValidator : AbstractValidator<GetBoardHouseholdCandidatesQuery>
{
    public GetBoardHouseholdCandidatesQueryValidator()
    {
        RuleFor(x => x.ProductionGroupId).RequiredId();
        RuleFor(x => x.SearchText).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetManagementBoardListQueryHandler(IManagementBoardQueryService board)
    : IRequestHandler<GetManagementBoardListQuery, Result<PagedList<ManagementBoardMemberDto>>>
{
    public async Task<Result<PagedList<ManagementBoardMemberDto>>> Handle(GetManagementBoardListQuery query, CancellationToken ct)
        => Result.Success(await board.SearchAsync(
            new ManagementBoardSearchCriteria(
                query.Page,
                query.PageSize,
                query.SortBy ?? ManagementBoardRules.DefaultSortBy,
                query.SortDescending,
                query.SearchText,
                query.ProductionGroupId,
                query.RoleName),
            ct));
}

internal sealed class GetManagementBoardMemberByIdQueryHandler(IManagementBoardQueryService board)
    : IRequestHandler<GetManagementBoardMemberByIdQuery, Result<ManagementBoardMemberDto>>
{
    public async Task<Result<ManagementBoardMemberDto>> Handle(GetManagementBoardMemberByIdQuery query, CancellationToken ct)
    {
        var member = await board.FindByIdAsync(query.Id, ct);
        return member is null ? Result.Failure<ManagementBoardMemberDto>(ManagementBoardErrors.NotFound) : Result.Success(member);
    }
}

internal sealed class GetManagementBoardRoleNamesQueryHandler(IManagementBoardQueryService board)
    : IRequestHandler<GetManagementBoardRoleNamesQuery, Result<IReadOnlyList<string>>>
{
    public async Task<Result<IReadOnlyList<string>>> Handle(GetManagementBoardRoleNamesQuery query, CancellationToken ct)
        => Result.Success(await board.RoleNamesAsync(query.ProductionGroupId, ct));
}

internal sealed class GetBoardHouseholdCandidatesQueryHandler(IManagementBoardQueryService board)
    : IRequestHandler<GetBoardHouseholdCandidatesQuery, Result<IReadOnlyList<BoardHouseholdCandidateDto>>>
{
    public async Task<Result<IReadOnlyList<BoardHouseholdCandidateDto>>> Handle(GetBoardHouseholdCandidatesQuery query, CancellationToken ct)
        => Result.Success(await board.HouseholdCandidatesAsync(query.ProductionGroupId, query.SearchText, ct));
}
