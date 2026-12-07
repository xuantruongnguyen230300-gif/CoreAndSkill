using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseDiaries;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.DiseaseDiaries;

// POST /api/v1/nong-nghiep/disease-diaries — docs/contracts/du-an/disease-diaries.md §4. `HouseholdId` rỗng được với tài khoản liên kết (hộ cố định là hộ mình, NKDB-AC-02.8) — handler đòi khi người gọi không bị giới hạn.
public sealed record CreateDiseaseDiaryCommand(
    Guid SeasonId,
    Guid HouseholdId,
    Guid PlotId,
    Guid DiseaseId,
    DateOnly? RecordedDate,
    string? Description) : ICommand<CreatedIdDto>;

// POST /api/v1/nong-nghiep/disease-diaries/{id}/request-requisition — §5.
public sealed record RequestRequisitionCommand(Guid Id) : ICommand;

internal sealed class CreateDiseaseDiaryCommandValidator : AbstractValidator<CreateDiseaseDiaryCommand>
{
    public CreateDiseaseDiaryCommandValidator()
    {
        RuleFor(x => x.SeasonId).RequiredId();
        RuleFor(x => x.PlotId).RequiredId();
        RuleFor(x => x.DiseaseId).RequiredId();
        RuleFor(x => x.RecordedDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.Description).OptionalText(DiseaseDiaryRules.DescriptionMaxLength);
    }
}

internal static class DiseaseDiaryAudit
{
    public static AuditEntry Of(string action, DiseaseDiary diary, object? after = null)
        => CatalogAudit.Of(DiseaseDiaryRules.AuditSlug, action, diary.Id, diary.RecordedDate.ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture), after);
}

internal sealed class CreateDiseaseDiaryCommandHandler(
    IDiseaseDiaryRepository diaries,
    IHouseholdScope scope,
    TimeProvider time,
    IAuditTrail audit)
    : IRequestHandler<CreateDiseaseDiaryCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateDiseaseDiaryCommand command, CancellationToken ct)
    {
        var errors = new List<(string, Error)>();

        // Nông hộ: tài khoản liên kết cố định là hộ mình, gửi hộ khác là như bản ghi không tồn tại (NKDB-AC-02.10); người khác phải chọn hộ.
        var householdId = command.HouseholdId;
        var restricted = scope.IsRestricted;
        if (restricted)
        {
            if (householdId != Guid.Empty && householdId != scope.HouseholdId)
                errors.Add(("HouseholdId", DiseaseDiaryErrors.HouseholdNotFound));

            householdId = scope.HouseholdId ?? Guid.Empty;
        }
        else if (householdId == Guid.Empty)
        {
            errors.Add(("HouseholdId", CommonErrors.Required));
        }

        var season = await diaries.FindSeasonAsync(command.SeasonId, ct);
        if (season is null)
            errors.Add(("SeasonId", DiseaseDiaryErrors.SeasonNotFound));
        else if (season.Status != SeasonStatus.InSeason)
            errors.Add(("SeasonId", DiseaseDiaryErrors.SeasonNotInSeason.WithParams(("Status", season.Status))));

        DiaryPlotState? plot = null;
        if (season is not null)
        {
            plot = await diaries.FindSeasonPlotAsync(season.Id, command.PlotId, ct);
            if (plot is null || (householdId != Guid.Empty && plot.HouseholdId != householdId))
                errors.Add(("PlotId", DiseaseDiaryErrors.PlotNotInSeason));
        }

        var diseaseActive = await diaries.FindDiseaseIsActiveAsync(command.DiseaseId, ct);
        if (diseaseActive is null)
            errors.Add(("DiseaseId", DiseaseDiaryErrors.DiseaseNotFound));
        else if (diseaseActive is false)
            errors.Add(("DiseaseId", DiseaseDiaryErrors.DiseaseInactive));

        var today = SeasonLaunching.Today(time);
        if (command.RecordedDate is { } recorded && season is not null)
        {
            if (recorded > today)
                errors.Add(("RecordedDate", DiseaseDiaryDomainErrors.DateInFuture));
            else if (recorded < season.StartDate)
                errors.Add(("RecordedDate", DiseaseDiaryDomainErrors.DateBeforeSeason));
        }

        if (errors.Count > 0 || season is null || plot is null)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        // Hộ Ngừng hoạt động không ghi nhật ký mới (P2-Q42, NKDB-AC-02.11).
        if (restricted && !plot.HouseholdIsActive)
            return Result.Failure<CreatedIdDto>(DiseaseDiaryErrors.HouseholdInactive);

        var created = DiseaseDiary.Create(season.Id, plot.HouseholdId, plot.PlotId, command.DiseaseId, command.RecordedDate!.Value, today, season.StartDate, command.Description);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var diary = created.Value;
        await diaries.AddAsync(diary, ct);
        audit.Record(DiseaseDiaryAudit.Of(CatalogAudit.Create, diary, new { seasonId = diary.SeasonId, plotId = diary.PlotId, diseaseId = diary.DiseaseId, householdId = diary.HouseholdId }));

        return Result.Success(new CreatedIdDto(diary.Id));
    }
}

internal sealed class RequestRequisitionCommandHandler(
    IDiseaseDiaryRepository diaries,
    ICurrentUser user,
    TimeProvider time,
    IAuditTrail audit)
    : IRequestHandler<RequestRequisitionCommand, Result>
{
    public async Task<Result> Handle(RequestRequisitionCommand command, CancellationToken ct)
    {
        var diary = await diaries.FindByIdAsync(command.Id, ct);
        if (diary is null)
            return Result.Failure(DiseaseDiaryErrors.NotFound);

        var requested = diary.RequestRequisition(user.UserName, time.GetUtcNow());
        if (requested.IsFailure)
            return requested;

        // Bản đầu chỉ ghi trạng thái; phiếu yêu cầu cấp phát của Pha 3 sẽ nối vào đây (NKDB-BR-04, P2-Q27).
        audit.Record(DiseaseDiaryAudit.Of(DiseaseDiaryRules.RequestRequisitionAction, diary, new { requisitionStatus = diary.RequisitionStatus }));
        return Result.Success();
    }
}
