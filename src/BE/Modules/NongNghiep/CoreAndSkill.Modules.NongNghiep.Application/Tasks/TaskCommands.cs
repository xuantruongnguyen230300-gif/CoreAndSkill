using System.Globalization;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Tasks;

// Một dòng vật tư của thân Thêm/Sửa công việc phát sinh — `MaterialGroup` là mã hay nhãn nhóm của Ngân hàng giá, `Norm` định mức trên MỘT đơn vị cơ sở (nullable: vắng là REQUIRED).
public sealed record TaskMaterialRow(string? MaterialGroup, Guid MaterialId, decimal? Norm);

// Phần nội dung chung của Thêm và Sửa — để một bộ rule dùng cho cả hai.
public interface ITaskContentCommand
{
    string? Reason { get; }

    string? Name { get; }

    string? Instruction { get; }

    bool IsRequired { get; }

    bool NeedsTechnicalCheck { get; }

    DateOnly? PlannedStartDate { get; }

    DateOnly? PlannedEndDate { get; }

    string? LaborCostType { get; }

    decimal? LaborNorm { get; }

    IReadOnlyList<TaskMaterialRow>? Materials { get; }
}

// POST /api/v1/nong-nghiep/tasks — docs/contracts/du-an/tasks.md §5. Guid vắng là Guid rỗng (validator bắt); ô ngày vắng là null.
public sealed record CreateTaskCommand(
    Guid SeasonId,
    string? Reason,
    string? Name,
    string? Instruction,
    bool IsRequired,
    bool NeedsTechnicalCheck,
    DateOnly? PlannedStartDate,
    DateOnly? PlannedEndDate,
    string? LaborCostType,
    decimal? LaborNorm,
    IReadOnlyList<TaskMaterialRow>? Materials,
    IReadOnlyList<Guid>? PlotIds) : ICommand<CreatedIdsDto>, ITaskContentCommand;

// PUT /api/v1/nong-nghiep/tasks/{id} — §6.
public sealed record UpdateTaskCommand(
    Guid Id,
    string? Reason,
    string? Name,
    string? Instruction,
    bool IsRequired,
    bool NeedsTechnicalCheck,
    DateOnly? PlannedStartDate,
    DateOnly? PlannedEndDate,
    string? LaborCostType,
    decimal? LaborNorm,
    IReadOnlyList<TaskMaterialRow>? Materials,
    string? Version) : ICommand, ITaskContentCommand;

// POST /api/v1/nong-nghiep/tasks/{id}/report — §7.
public sealed record ReportTaskCommand(Guid Id, DateOnly? DoneDate, string? Note, string? Version) : ICommand;

// POST /api/v1/nong-nghiep/tasks/{id}/approve — §8.
public sealed record ApproveTaskCommand(Guid Id, string? Version) : ICommand;

// POST /api/v1/nong-nghiep/tasks/{id}/rework — §9.
public sealed record ReworkTaskCommand(Guid Id, string? Reason, string? Version) : ICommand;

// Bộ rule của validator Thêm/Sửa (kiểm tức thời, không đọc database): ô chữ, ô bắt buộc, quan hệ hai ngày, vật tư (CV-BR-01…03, CV-BR-18, CV-AC-04.3, 04.4, 04.9). Mỗi ô chỉ ra MỘT mã.
internal static class TaskContentRules
{
    public static void Add<T>(AbstractValidator<T> validator, bool requireContent)
        where T : ITaskContentCommand
    {
        // Lệnh Sửa (requireContent = false): việc THEO QUY TRÌNH chỉ sửa ngày nên lý do, tên có thể vắng — validator chỉ kiểm hình dạng khi có; việc PHÁT SINH đòi hai ô này ở handler (TaskGuards.CheckExtraContent).
        validator.RuleFor(x => x.Reason!)
            .Cascade(CascadeMode.Stop)
            .Must(reason => !requireContent || !string.IsNullOrWhiteSpace(reason)).WithErrorCode(CommonErrors.Required.Code)
            .Must(reason => string.IsNullOrWhiteSpace(reason) || ExtraTaskReasons.Choices.Contains(reason)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Reason");

        validator.RuleFor(x => x.Name!)
            .Must(name => !requireContent || !string.IsNullOrWhiteSpace(name)).WithErrorCode(CommonErrors.Required.Code)
            .Must(name => name is null || name.Length <= TaskRules.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Name");

        validator.RuleFor(x => x.Instruction).OptionalText(TaskRules.InstructionMaxLength);
        validator.RuleFor(x => x.LaborCostType).OptionalText(TaskRules.LaborCostTypeMaxLength);

        validator.RuleFor(x => x.LaborNorm)
            .Must(norm => norm is null || (norm >= 0 && norm <= TaskRules.MaxLaborNorm)).WithErrorCode(CommonErrors.Format.Code);

        validator.RuleFor(x => x.PlannedStartDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);
        validator.RuleFor(x => x.PlannedEndDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);

        validator.RuleFor(x => x).Custom(ValidateRelations);
    }

    // Quan hệ giữa các ô: kết thúc sớm hơn bắt đầu (CV-AC-04.4); "Khác" mà không có hướng dẫn (CV-AC-04.9); dòng vật tư.
    private static void ValidateRelations<T>(T command, ValidationContext<T> context)
        where T : ITaskContentCommand
    {
        if (command.PlannedStartDate is { } start && command.PlannedEndDate is { } end && end < start)
            Fail(context, "PlannedEndDate", TaskDomainErrors.EndBeforeStart.Code);

        if (ExtraTaskReasons.Choices.TryNormalize(command.Reason, out var reason) && reason == ExtraTaskReasons.Other
            && string.IsNullOrWhiteSpace(command.Instruction))
        {
            Fail(context, "Instruction", TaskDomainErrors.OtherReasonNeedsNote.Code);
        }

        var materials = command.Materials ?? [];
        if (materials.Count > SeasonTask.MaxMaterials)
            Fail(context, "Materials", CommonErrors.MaxItems.Code);

        var keys = new HashSet<(string, Guid)>();
        var repeated = false;
        for (var i = 0; i < materials.Count; i++)
        {
            var material = materials[i];
            var path = $"Materials[{i}]";
            if (material is null)
            {
                Fail(context, path, CommonErrors.Required.Code);
                continue;
            }

            if (string.IsNullOrWhiteSpace(material.MaterialGroup))
                Fail(context, path + ".MaterialGroup", CommonErrors.Required.Code);
            else if (!DiseaseChoices.PriceMaterialGroups.TryNormalize(material.MaterialGroup, out var group))
                Fail(context, path + ".MaterialGroup", CommonErrors.Format.Code);
            else if (material.MaterialId != Guid.Empty && !keys.Add((group, material.MaterialId)))
                repeated = true;

            if (material.MaterialId == Guid.Empty)
                Fail(context, path + ".MaterialId", CommonErrors.Required.Code);

            if (material.Norm is not { } norm)
                Fail(context, path + ".Norm", CommonErrors.Required.Code);
            else if (norm < 0 || norm > TaskRules.MaxMaterialNorm)
                Fail(context, path + ".Norm", CommonErrors.Format.Code);
        }

        if (repeated)
            Fail(context, "Materials", CommonErrors.DuplicateItems.Code);
    }

    // Câu hiển thị không nằm ở BE (luật R8): thông điệp của failure chỉ là chính mã.
    public static void Fail<T>(ValidationContext<T> context, string property, string code)
        => context.AddFailure(new ValidationFailure(property, code) { ErrorCode = code });

    // Dựng nội dung đã chuẩn hoá nhóm vật tư từ lệnh đã qua validator.
    public static ExtraTaskContent ToContent(ITaskContentCommand command, bool isRequired, bool needsTechnicalCheck)
    {
        var materials = new List<ProcessMaterial>();
        foreach (var row in command.Materials ?? [])
        {
            DiseaseChoices.PriceMaterialGroups.TryNormalize(row.MaterialGroup, out var group);
            materials.Add(new ProcessMaterial(group, row.MaterialId, row.Norm ?? 0m));
        }

        return new ExtraTaskContent(
            command.Reason,
            command.Name,
            command.Instruction,
            isRequired,
            needsTechnicalCheck,
            command.PlannedStartDate ?? default,
            command.PlannedEndDate ?? default,
            command.LaborCostType,
            command.LaborNorm,
            materials);
    }
}

internal sealed class CreateTaskCommandValidator : AbstractValidator<CreateTaskCommand>
{
    public CreateTaskCommandValidator()
    {
        TaskContentRules.Add(this, requireContent: true);

        RuleFor(x => x.SeasonId).RequiredId();

        RuleFor(x => x.PlotIds!)
            .Must(ids => ids is { Count: > 0 }).WithErrorCode(CommonErrors.Required.Code)
            .MaximumItems(TaskRules.MaxPlots)
            .DistinctItems(id => id);

        RuleForEach(x => x.PlotIds!)
            .Must(id => id != Guid.Empty).WithErrorCode(CommonErrors.Required.Code);
    }
}

internal sealed class UpdateTaskCommandValidator : AbstractValidator<UpdateTaskCommand>
{
    public UpdateTaskCommandValidator() => TaskContentRules.Add(this, requireContent: false);
}

internal sealed class ReportTaskCommandValidator : AbstractValidator<ReportTaskCommand>
{
    public ReportTaskCommandValidator()
    {
        RuleFor(x => x.DoneDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.Note).OptionalText(TaskRules.NoteMaxLength);
    }
}

internal sealed class ReworkTaskCommandValidator : AbstractValidator<ReworkTaskCommand>
{
    public ReworkTaskCommandValidator()
    {
        RuleFor(x => x.Reason!)
            .Must(reason => !string.IsNullOrWhiteSpace(reason)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(TaskRules.ReworkReasonMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Reason");
    }
}

internal static class TaskAuditEntry
{
    public static AuditEntry Of(string action, SeasonTask task, object? after = null)
        => CatalogAudit.Of(TaskRules.AuditSlug, action, task.Id, task.Name, after ?? new { name = task.Name, status = task.Status });
}

// Việc dùng chung cho các lệnh ghi trên MỘT công việc đã có: mùa vụ phải Trong mùa vụ (CV-BR-12) và token đồng thời.
internal static class TaskGuards
{
    public static bool TryParseVersion(string? version, out uint value)
        => uint.TryParse(version, NumberStyles.None, CultureInfo.InvariantCulture, out value);

    // null khi mùa vụ đang Trong mùa vụ; ngược lại là lỗi kèm trạng thái hiện tại.
    public static async Task<Error?> CheckSeasonInSeasonAsync(ITaskRepository tasks, Guid seasonId, CancellationToken ct)
    {
        var season = await tasks.FindSeasonAsync(seasonId, ct);
        return season is null || season.Status != SeasonStatus.InSeason
            ? TaskErrors.SeasonNotInSeason.WithParams(("Status", season?.Status ?? string.Empty))
            : null;
    }

    // Việc PHÁT SINH khi Sửa: lý do và tên là bắt buộc (validator của lệnh Sửa không đòi vì việc theo quy trình không gửi hai ô này).
    public static List<(string, Error)> CheckExtraContent(ITaskContentCommand command)
    {
        var errors = new List<(string, Error)>();
        if (string.IsNullOrWhiteSpace(command.Reason))
            errors.Add(("Reason", CommonErrors.Required));
        else if (!ExtraTaskReasons.Choices.Contains(command.Reason))
            errors.Add(("Reason", CommonErrors.Format));

        if (string.IsNullOrWhiteSpace(command.Name))
            errors.Add(("Name", CommonErrors.Required));

        if (ExtraTaskReasons.Choices.TryNormalize(command.Reason, out var reason) && reason == ExtraTaskReasons.Other && string.IsNullOrWhiteSpace(command.Instruction))
            errors.Add(("Instruction", TaskDomainErrors.OtherReasonNeedsNote));

        return errors;
    }

    // Kiểm vật tư tồn tại và còn Hoạt động (bản đang lưu: vật tư đã có sẵn ở việc vẫn giữ được dù đã Ngừng hoạt động).
    public static async Task<List<(string, Error)>> CheckMaterialsAsync(
        IPriceMaterialReader materials,
        IReadOnlyList<TaskMaterialRow>? rows,
        IReadOnlyCollection<ProcessMaterial> already,
        CancellationToken ct)
    {
        var errors = new List<(string, Error)>();
        var keep = already.Select(m => (m.MaterialGroup, m.MaterialId)).ToHashSet();
        var list = rows ?? [];
        for (var i = 0; i < list.Count; i++)
        {
            var row = list[i];
            if (row is null || row.MaterialId == Guid.Empty || !DiseaseChoices.PriceMaterialGroups.TryNormalize(row.MaterialGroup, out var group))
                continue;

            var found = await materials.FindAsync(group, row.MaterialId, ct);
            var field = $"Materials[{i}].MaterialId";
            if (found is null)
                errors.Add((field, TaskErrors.MaterialNotFound));
            else if (!found.IsActive && !keep.Contains((group, row.MaterialId)))
                errors.Add((field, TaskErrors.MaterialInactive));
        }

        return errors;
    }
}

internal sealed class CreateTaskCommandHandler(
    ITaskRepository tasks,
    IPriceMaterialReader materials,
    IHouseholdScope scope,
    IAuditTrail audit)
    : IRequestHandler<CreateTaskCommand, Result<CreatedIdsDto>>
{
    public async Task<Result<CreatedIdsDto>> Handle(CreateTaskCommand command, CancellationToken ct)
    {
        var errors = new List<(string, Error)>();

        var season = await tasks.FindSeasonAsync(command.SeasonId, ct);
        if (season is null)
            errors.Add(("SeasonId", TaskErrors.SeasonNotFound));
        else if (season.Status != SeasonStatus.InSeason)
            errors.Add(("SeasonId", TaskErrors.SeasonNotInSeason.WithParams(("Status", season.Status))));

        var plotIds = command.PlotIds ?? [];
        IReadOnlyList<TaskPlotState> plots = [];
        if (season is not null && plotIds.Count > 0)
        {
            plots = await tasks.FindSeasonPlotsAsync(season.Id, plotIds, ct);
            var found = plots.Select(p => p.PlotId).ToHashSet();
            for (var i = 0; i < plotIds.Count; i++)
            {
                if (!found.Contains(plotIds[i]))
                    errors.Add(($"PlotIds[{i}]", TaskErrors.PlotNotInSeason));
            }
        }

        errors.AddRange(await TaskGuards.CheckMaterialsAsync(materials, command.Materials, [], ct));

        if (errors.Count > 0 || season is null)
            return Result.Failure<CreatedIdsDto>(CatalogFailures.At(errors));

        // Tài khoản liên kết có hộ Ngừng hoạt động không tạo việc phát sinh mới (CV-BR-17).
        var restricted = scope.IsRestricted;
        if (restricted && plots.Any(p => !p.HouseholdIsActive))
            return Result.Failure<CreatedIdsDto>(TaskErrors.HouseholdInactive);

        // Hai cờ Bắt buộc, Cần kỹ thuật kiểm tra: hộ không đặt được (CV-BR-16) — luôn tắt. Việc do hộ tạo chờ duyệt phát sinh khi quy trình đã ghim bật cờ (CV-AC-04.10).
        var content = TaskContentRules.ToContent(command, !restricted && command.IsRequired, !restricted && command.NeedsTechnicalCheck);
        var awaitingApproval = restricted && season.RequireTaskApproval;

        var created = new List<SeasonTask>(plotIds.Count);
        foreach (var plotId in plotIds)
        {
            var plot = plots.First(p => p.PlotId == plotId);
            var task = SeasonTask.CreateExtra(season.Id, plot.HouseholdId, plot.PlotId, content, awaitingApproval);
            if (task.IsFailure)
                return Result.Failure<CreatedIdsDto>(task.Error!);

            created.Add(task.Value);
        }

        await tasks.AddRangeAsync(created, ct);
        foreach (var task in created)
            audit.Record(TaskAuditEntry.Of(CatalogAudit.Create, task, new { name = task.Name, seasonId = task.SeasonId, plotId = task.PlotId, status = task.Status }));

        return Result.Success(new CreatedIdsDto([.. created.Select(t => t.Id)]));
    }
}

internal sealed class UpdateTaskCommandHandler(
    ITaskRepository tasks,
    IPriceMaterialReader materials,
    IHouseholdScope scope,
    IAuditTrail audit)
    : IRequestHandler<UpdateTaskCommand, Result>
{
    public async Task<Result> Handle(UpdateTaskCommand command, CancellationToken ct)
    {
        var task = await tasks.FindByIdAsync(command.Id, ct);
        if (task is null)
            return Result.Failure(TaskErrors.NotFound);

        // Tài khoản liên kết không sửa công việc (màn 60: không bao giờ thấy Sửa), kể cả khi vai trò có quyền.
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!TaskGuards.TryParseVersion(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        tasks.SetExpectedVersion(task, version);

        if (task.Status == SeasonTaskStatus.Completed)
            return Result.Failure(TaskDomainErrors.InvalidStatus.WithParams(("Status", task.Status)));

        if (await TaskGuards.CheckSeasonInSeasonAsync(tasks, task.SeasonId, ct) is { } closed)
            return Result.Failure(closed);

        var errors = new List<(string, Error)>();
        if (task.Source == TaskSource.Process)
        {
            // Việc theo quy trình: nội dung chỉ đọc, chỉ ngày dự kiến đổi (CV-AC-05.3). Chỉ báo ô gửi lên KHÁC giá trị đang lưu.
            if (command.Name is not null && !string.Equals(TextNormalizer.CollapseWhitespace(command.Name), task.Name, StringComparison.Ordinal))
                errors.Add(("Name", TaskErrors.FieldLocked));

            if (command.Instruction is not null && !string.Equals(TextNormalizer.NormalizeOptional(command.Instruction), task.Instruction, StringComparison.Ordinal))
                errors.Add(("Instruction", TaskErrors.FieldLocked));
        }
        else
        {
            errors.AddRange(TaskGuards.CheckExtraContent(command));
            errors.AddRange(await TaskGuards.CheckMaterialsAsync(materials, command.Materials, task.Materials, ct));
        }

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        var updated = task.Update(TaskContentRules.ToContent(command, command.IsRequired, command.NeedsTechnicalCheck));
        if (updated.IsFailure)
            return updated;

        audit.Record(TaskAuditEntry.Of(CatalogAudit.Update, task, new { name = task.Name, status = task.Status, plannedEndDate = task.PlannedEndDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture) }));
        return Result.Success();
    }
}

internal sealed class ReportTaskCommandHandler(
    ITaskRepository tasks,
    ICurrentUser user,
    TimeProvider time,
    IAuditTrail audit)
    : IRequestHandler<ReportTaskCommand, Result>
{
    public async Task<Result> Handle(ReportTaskCommand command, CancellationToken ct)
    {
        var task = await tasks.FindByIdAsync(command.Id, ct);
        if (task is null)
            return Result.Failure(TaskErrors.NotFound);

        if (!TaskGuards.TryParseVersion(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        tasks.SetExpectedVersion(task, version);

        if (await TaskGuards.CheckSeasonInSeasonAsync(tasks, task.SeasonId, ct) is { } closed)
            return Result.Failure(closed);

        var today = SeasonLaunching.Today(time);
        var doneDate = command.DoneDate!.Value;
        if (doneDate > today)
            return Result.Failure(CatalogFailures.At("DoneDate", TaskDomainErrors.DoneDateInFuture));

        var reported = task.Report(doneDate, today, command.Note, user.UserId, user.UserName, time.GetUtcNow());
        if (reported.IsFailure)
            return reported;

        audit.Record(TaskAuditEntry.Of(TaskAudit.Report, task, new { name = task.Name, status = task.Status, actualDate = doneDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture) }));
        return Result.Success();
    }
}

internal sealed class ApproveTaskCommandHandler(
    ITaskRepository tasks,
    IHouseholdScope scope,
    ICurrentUser user,
    TimeProvider time,
    IAuditTrail audit)
    : IRequestHandler<ApproveTaskCommand, Result>
{
    public async Task<Result> Handle(ApproveTaskCommand command, CancellationToken ct)
    {
        var task = await tasks.FindByIdAsync(command.Id, ct);
        if (task is null)
            return Result.Failure(TaskErrors.NotFound);

        // Tài khoản liên kết không duyệt (CV-BR-15), kể cả khi vai trò có quyền `approve`.
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!TaskGuards.TryParseVersion(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        tasks.SetExpectedVersion(task, version);

        if (await TaskGuards.CheckSeasonInSeasonAsync(tasks, task.SeasonId, ct) is { } closed)
            return Result.Failure(closed);

        var approved = task.Approve(user.UserId, user.UserName, time.GetUtcNow());
        if (approved.IsFailure)
            return approved;

        audit.Record(TaskAuditEntry.Of(TaskAudit.Approve, task));
        return Result.Success();
    }
}

internal sealed class ReworkTaskCommandHandler(
    ITaskRepository tasks,
    IHouseholdScope scope,
    ICurrentUser user,
    IAuditTrail audit)
    : IRequestHandler<ReworkTaskCommand, Result>
{
    public async Task<Result> Handle(ReworkTaskCommand command, CancellationToken ct)
    {
        var task = await tasks.FindByIdAsync(command.Id, ct);
        if (task is null)
            return Result.Failure(TaskErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!TaskGuards.TryParseVersion(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        tasks.SetExpectedVersion(task, version);

        if (await TaskGuards.CheckSeasonInSeasonAsync(tasks, task.SeasonId, ct) is { } closed)
            return Result.Failure(closed);

        var reworked = task.RequestRework(command.Reason, user.UserId);
        if (reworked.IsFailure)
            return reworked;

        audit.Record(TaskAuditEntry.Of(TaskAudit.Rework, task, new { name = task.Name, status = task.Status, reason = task.ReworkReason }));
        return Result.Success();
    }
}
