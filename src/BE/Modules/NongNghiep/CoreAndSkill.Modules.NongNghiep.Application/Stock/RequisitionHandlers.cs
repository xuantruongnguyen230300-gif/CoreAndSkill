using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseDiaries;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Stock;

// Phiếu yêu cầu cấp phát vật tư của nông hộ — docs/contracts/du-an/material-requisitions.md; ADR-0179 (cấp nông hộ). Luôn loại hàng MATERIAL.

public static class RequisitionErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.MATERIAL_REQUISITION.NOT_FOUND", "Không tìm thấy phiếu yêu cầu cấp phát.", ErrorType.NotFound);

    // VTCP-TB-04. Hộ không có, hay (tài khoản liên kết) của hộ khác — như bản ghi không tồn tại.
    public static readonly Error HouseholdNotFound = new(
        "NONGNGHIEP.MATERIAL_REQUISITION.HOUSEHOLD_NOT_FOUND", "Không tìm thấy nông hộ.", ErrorType.BusinessRule);

    public static readonly Error HouseholdInactive = new(
        "NONGNGHIEP.MATERIAL_REQUISITION.HOUSEHOLD_INACTIVE", "Nông hộ đã ngừng hoạt động nên không gửi phiếu mới được.", ErrorType.BusinessRule);

    public static readonly Error DiaryNotFound = new(
        "NONGNGHIEP.MATERIAL_REQUISITION.DIARY_NOT_FOUND", "Không tìm thấy nhật ký dịch bệnh.", ErrorType.BusinessRule);

    public static readonly Error DiaryAlreadyApproved = new(
        "NONGNGHIEP.MATERIAL_REQUISITION.DIARY_ALREADY_APPROVED", "Nhật ký này đã được duyệt cấp phát vật tư.", ErrorType.BusinessRule);
}

public static class RequisitionRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["docNo", "requestDate", "householdName", "status", "lineCount", "createdAt"];

    public const string DefaultSortBy = "requestDate";

    public const string AuditSlug = "material-requisition";

    public const string ApproveAction = "approve";

    public const string RejectAction = "reject";
}

public sealed record RequisitionLineRequest(string? ItemType, Guid? ItemId, decimal? Quantity);

public sealed record CreateRequisitionCommand(Guid? HouseholdId, Guid? DiseaseDiaryId, string? Note, IReadOnlyList<RequisitionLineRequest>? Lines) : ICommand<StockDocumentCreatedDto>;

public sealed record ApproveRequisitionCommand(Guid Id) : ICommand<RequisitionApprovalResult>;

public sealed record RejectRequisitionCommand(Guid Id, string? Reason) : ICommand<RequisitionApprovalResult>;

public sealed record RequisitionApprovalResult(Guid Id, string Status, Guid? IssueDocumentId, string? IssueDocNo);

public sealed record GetRequisitionsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    IReadOnlyList<string>? Status = null,
    Guid? HouseholdId = null,
    DateOnly? RequestDateFrom = null,
    DateOnly? RequestDateTo = null) : IOrgListQuery, IQuery<PagedList<RequisitionDto>>;

public sealed record GetRequisitionByIdQuery(Guid Id) : IQuery<RequisitionDto>;

internal sealed class CreateRequisitionCommandValidator : AbstractValidator<CreateRequisitionCommand>
{
    public CreateRequisitionCommandValidator()
    {
        RuleFor(x => x.Note).MaximumLength(MaterialRequisition.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.Lines)
            .Must(l => l is { Count: > 0 }).WithErrorCode(CommonErrors.Required.Code)
            .Must(l => l is null || l.Count <= MaterialRequisition.MaxLines).WithErrorCode(CommonErrors.MaxItems.Code);
    }
}

internal sealed class RejectRequisitionCommandValidator : AbstractValidator<RejectRequisitionCommand>
{
    public RejectRequisitionCommandValidator()
        => RuleFor(x => x.Reason!)
            .Must(r => !string.IsNullOrWhiteSpace(r)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(MaterialRequisition.RejectReasonMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Reason");
}

internal sealed class CreateRequisitionCommandHandler(
    IRequisitionRepository requisitions,
    IStockLookup lookup,
    IStockNumbering numbering,
    IHouseholdScope scope,
    ICurrentUser user,
    TimeProvider time,
    IAuditTrail audit)
    : IRequestHandler<CreateRequisitionCommand, Result<StockDocumentCreatedDto>>
{
    public async Task<Result<StockDocumentCreatedDto>> Handle(CreateRequisitionCommand command, CancellationToken ct)
    {
        var errors = new List<(string, Error)>();

        // Nông hộ: tài khoản liên kết cố định là hộ mình, gửi hộ khác là như hộ không tồn tại (VTCP-TB-04); người khác phải chọn hộ.
        var householdId = command.HouseholdId ?? Guid.Empty;
        if (scope.IsRestricted)
        {
            if (householdId != Guid.Empty && householdId != scope.HouseholdId)
                errors.Add(("HouseholdId", RequisitionErrors.HouseholdNotFound));

            householdId = scope.HouseholdId ?? Guid.Empty;
        }
        else if (householdId == Guid.Empty)
        {
            errors.Add(("HouseholdId", CommonErrors.Required));
        }

        RequisitionHouseholdState? household = null;
        if (householdId != Guid.Empty && errors.Count == 0)
        {
            household = await requisitions.FindHouseholdAsync(householdId, ct);
            if (household is null)
                errors.Add(("HouseholdId", RequisitionErrors.HouseholdNotFound));
        }

        var requests = command.Lines!;
        var keys = requests
            .Where(r => r.ItemType is not null && r.ItemId is { } id && id != Guid.Empty && StockItemTypes.IsOfKind(StockItemKinds.Material, r.ItemType))
            .Select(r => (r.ItemType!, r.ItemId!.Value))
            .Distinct()
            .ToList();
        var items = await lookup.FindItemsAsync(StockItemKinds.Material, keys, ct);

        var inputs = new List<RequisitionLineInput>();
        var seen = new HashSet<(string, Guid)>();
        for (var i = 0; i < requests.Count; i++)
        {
            var r = requests[i];
            var path = $"Lines[{i}]";
            var before = errors.Count;

            if (string.IsNullOrWhiteSpace(r.ItemType))
                errors.Add(($"{path}.ItemType", CommonErrors.Required));
            else if (!StockItemTypes.IsOfKind(StockItemKinds.Material, r.ItemType))
                errors.Add(($"{path}.ItemType", CommonErrors.Format));

            StockItemRef? item = null;
            if (r.ItemId is null || r.ItemId == Guid.Empty)
            {
                errors.Add(($"{path}.ItemId", CommonErrors.Required));
            }
            else if (r.ItemType is not null && StockItemTypes.IsOfKind(StockItemKinds.Material, r.ItemType))
            {
                if (!items.TryGetValue((r.ItemType, r.ItemId.Value), out item))
                    errors.Add(($"{path}.ItemId", StockErrors.ItemNotFound));
                else if (!item.IsActive)
                    errors.Add(($"{path}.ItemId", StockErrors.ItemInactive));
                else if (!seen.Add((item.ItemType, item.Id)))
                    errors.Add(($"{path}.ItemId", MaterialRequisitionDomainErrors.DuplicateItem));
            }

            if (r.Quantity is null)
                errors.Add(($"{path}.Quantity", CommonErrors.Required));
            else if (!(r.Quantity > 0m) || r.Quantity > MaterialRequisition.MaxQuantity || decimal.Round(r.Quantity.Value, 4) != r.Quantity.Value)
                errors.Add(($"{path}.Quantity", CommonErrors.Format));

            if (errors.Count == before && item is not null)
                inputs.Add(new RequisitionLineInput(item.ItemType, item.Id, item.Code, item.Name, item.BaseUnit, r.Quantity!.Value));
        }

        // Liên kết nhật ký dịch bệnh (tuỳ chọn): phải của đúng hộ này; Không yêu cầu / Từ chối → Chờ phê duyệt; đã Chờ phê duyệt thì giữ; đã Phê duyệt thì từ chối.
        DiseaseDiary? diary = null;
        if (command.DiseaseDiaryId is { } diaryId && errors.Count == 0)
        {
            diary = await requisitions.FindDiaryAsync(diaryId, ct);
            if (diary is null || diary.HouseholdId != householdId)
                errors.Add(("DiseaseDiaryId", RequisitionErrors.DiaryNotFound));
            else if (diary.RequisitionStatus == RequisitionStatuses.Approved)
                errors.Add(("DiseaseDiaryId", RequisitionErrors.DiaryAlreadyApproved));
        }

        if (errors.Count > 0)
            return Result.Failure<StockDocumentCreatedDto>(CatalogFailures.At(errors));

        // Hộ ngừng hoạt động không gửi phiếu mới (như nhật ký — P2-Q42).
        if (household is { IsActive: false })
            return Result.Failure<StockDocumentCreatedDto>(RequisitionErrors.HouseholdInactive);

        var today = SeasonLaunching.Today(time);
        var docNo = await numbering.NextYearlyAsync(StockItemKinds.Material, SequenceKeys.Requisition, SequenceKeys.RequisitionPrefix, ct);
        var created = MaterialRequisition.Create(docNo, householdId, today, command.Note, command.DiseaseDiaryId, inputs);
        if (created.IsFailure)
            return Result.Failure<StockDocumentCreatedDto>(created.Error!);

        if (diary is not null && RequisitionStatuses.CanRequest(diary.RequisitionStatus))
        {
            var requested = diary.RequestRequisition(user.UserName, time.GetUtcNow());
            if (requested.IsFailure)
                return Result.Failure<StockDocumentCreatedDto>(requested.Error!);
        }

        var requisition = created.Value;
        await requisitions.AddAsync(requisition, ct);
        audit.Record(CatalogAudit.Of(RequisitionRules.AuditSlug, CatalogAudit.Create, requisition.Id, requisition.DocNo, new { docNo = requisition.DocNo, householdId, lineCount = inputs.Count }));
        return Result.Success(new StockDocumentCreatedDto(requisition.Id, requisition.DocNo));
    }
}

internal sealed class ApproveRequisitionCommandHandler(
    IRequisitionRepository requisitions,
    IStockDocumentRepository documents,
    IStockNumbering numbering,
    IHouseholdScope scope,
    ICurrentUser user,
    TimeProvider time,
    IAuditTrail audit)
    : IRequestHandler<ApproveRequisitionCommand, Result<RequisitionApprovalResult>>
{
    public async Task<Result<RequisitionApprovalResult>> Handle(ApproveRequisitionCommand command, CancellationToken ct)
    {
        var requisition = await requisitions.LockAndFindAsync(command.Id, ct);
        if (requisition is null)
            return Result.Failure<RequisitionApprovalResult>(RequisitionErrors.NotFound);

        // Tài khoản liên kết nông hộ không duyệt — kể cả khi vai trò có `approve` (VTCP-BR-02, LTK-AC-03.2).
        if (scope.IsRestricted)
            return Result.Failure<RequisitionApprovalResult>(ScopeErrors.LinkedAccountReadOnly);

        if (requisition.Status != RequisitionStatusCodes.Pending)
            return Result.Failure<RequisitionApprovalResult>(
                MaterialRequisitionDomainErrors.AlreadyProcessed.WithParams(("Status", requisition.Status), ("ProcessedBy", requisition.ApprovedBy ?? string.Empty)));

        // Duyệt KHÔNG trừ kho (VTCP-BR-03): sinh phiếu xuất DRAFT cấp phát cho nông hộ, chưa chọn kho, lô — thủ kho hoàn thiện rồi Ghi sổ (P3-Q29). Không khoá kho nên không chu trình khoá nào.
        var today = SeasonLaunching.Today(time);
        var lines = requisition.ActiveLines
            .Select(l => new StockLineInput(null, null, l.ItemType, l.ItemId, l.ItemCode, l.ItemName, l.Unit, l.Unit, l.Quantity, null, null, null, null, null))
            .ToList();

        var docNo = await numbering.NextDocNoAsync(StockItemKinds.Material, NumberingDocTypes.Issue, ct);
        var created = StockDocument.Create(
            StockItemKinds.Material, StockDocTypes.Issue, StockBusinessTypes.ToHousehold, docNo, today, null,
            StockRecipientTypes.Household, requisition.HouseholdId, lines,
            originType: StockOriginTypes.Requisition, originId: requisition.Id, requireWarehouse: false);
        if (created.IsFailure)
            return Result.Failure<RequisitionApprovalResult>(created.Error!);

        var issue = created.Value;
        var approved = requisition.Approve(user.UserName, time.GetUtcNow(), issue.Id);
        if (approved.IsFailure)
            return Result.Failure<RequisitionApprovalResult>(approved.Error!);

        await documents.AddAsync(issue, ct);
        await ApplyToDiaryAsync(requisitions, requisition, true, ct);

        audit.Record(CatalogAudit.Of(RequisitionRules.AuditSlug, RequisitionRules.ApproveAction, requisition.Id, requisition.DocNo, new { docNo = requisition.DocNo, issueDocNo = issue.DocNo }));
        return Result.Success(new RequisitionApprovalResult(requisition.Id, requisition.Status, issue.Id, issue.DocNo));
    }

    internal static async Task ApplyToDiaryAsync(IRequisitionRepository requisitions, MaterialRequisition requisition, bool approved, CancellationToken ct)
    {
        if (requisition.DiseaseDiaryId is not { } diaryId)
            return;

        var diary = await requisitions.FindDiaryAsync(diaryId, ct);
        diary?.ApplyRequisitionResult(approved);
    }
}

internal sealed class RejectRequisitionCommandHandler(
    IRequisitionRepository requisitions, IHouseholdScope scope, ICurrentUser user, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<RejectRequisitionCommand, Result<RequisitionApprovalResult>>
{
    public async Task<Result<RequisitionApprovalResult>> Handle(RejectRequisitionCommand command, CancellationToken ct)
    {
        var requisition = await requisitions.LockAndFindAsync(command.Id, ct);
        if (requisition is null)
            return Result.Failure<RequisitionApprovalResult>(RequisitionErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure<RequisitionApprovalResult>(ScopeErrors.LinkedAccountReadOnly);

        var rejected = requisition.Reject(user.UserName, time.GetUtcNow(), command.Reason);
        if (rejected.IsFailure)
            return Result.Failure<RequisitionApprovalResult>(rejected.Error!);

        await ApproveRequisitionCommandHandler.ApplyToDiaryAsync(requisitions, requisition, false, ct);

        audit.Record(CatalogAudit.Of(RequisitionRules.AuditSlug, RequisitionRules.RejectAction, requisition.Id, requisition.DocNo, new { docNo = requisition.DocNo }));
        return Result.Success(new RequisitionApprovalResult(requisition.Id, requisition.Status, null, null));
    }
}

internal sealed class GetRequisitionsListQueryValidator : OrgListQueryValidator<GetRequisitionsListQuery>
{
    public GetRequisitionsListQueryValidator()
        : base(RequisitionRules.SortByAllowlist)
    {
        RuleFor(x => x.Status!)
            .Must(values => values is null || values.All(v => RequisitionStatusCodes.All.Contains(v?.Trim().ToUpperInvariant() ?? string.Empty)))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Status");

        RuleFor(x => x.RequestDateTo)
            .Must((model, value) => value is null || model.RequestDateFrom is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .OverridePropertyName("RequestDateTo");
    }
}

internal sealed class GetRequisitionsListQueryHandler(IRequisitionQueryService requisitions) : IRequestHandler<GetRequisitionsListQuery, Result<PagedList<RequisitionDto>>>
{
    public async Task<Result<PagedList<RequisitionDto>>> Handle(GetRequisitionsListQuery query, CancellationToken ct)
        => Result.Success(await requisitions.SearchAsync(
            new RequisitionSearchCriteria(
                query.Page, query.PageSize, query.SortBy ?? RequisitionRules.DefaultSortBy, query.SortDescending, query.SearchText,
                query.Status is null ? [] : [.. query.Status.Select(v => v.Trim().ToUpperInvariant()).Distinct()],
                query.HouseholdId, query.RequestDateFrom, query.RequestDateTo),
            ct));
}

internal sealed class GetRequisitionByIdQueryHandler(IRequisitionQueryService requisitions) : IRequestHandler<GetRequisitionByIdQuery, Result<RequisitionDto>>
{
    public async Task<Result<RequisitionDto>> Handle(GetRequisitionByIdQuery query, CancellationToken ct)
    {
        var requisition = await requisitions.FindByIdAsync(query.Id, ct);
        return requisition is null ? Result.Failure<RequisitionDto>(RequisitionErrors.NotFound) : Result.Success(requisition);
    }
}
