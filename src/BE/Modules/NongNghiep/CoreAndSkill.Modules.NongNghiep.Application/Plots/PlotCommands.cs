using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Plots;

// POST /api/v1/nong-nghiep/plots — docs/contracts/du-an/gardens.md §3. `HouseholdId` vắng thì handler lấy hộ của phiên bị giới hạn (ADR-0179 quyết định 5.1); nhân viên phải gửi.
// Chưa có đường nhập tệp (khoá `plots.import` chưa seed).
public sealed record CreatePlotCommand(
    Guid? HouseholdId,
    string Name,
    string ProvinceCode,
    string WardCode,
    string? AddressDetail,
    decimal? AreaHa,
    decimal? ProductionAreaHa,
    decimal? ProductionCapacity,
    string? LandTenure,
    DateOnly? LeaseExpiresOn,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/plots/{id} — §4. Không có `HouseholdId`: đổi chủ vườn không có ở bản đầu (VAC-BR-01).
public sealed record UpdatePlotCommand(
    Guid Id,
    string Name,
    string ProvinceCode,
    string WardCode,
    string? AddressDetail,
    decimal? AreaHa,
    decimal? ProductionAreaHa,
    decimal? ProductionCapacity,
    string? LandTenure,
    DateOnly? LeaseExpiresOn,
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeletePlotCommand(Guid Id) : ICommand;

// Bộ rule chung của lệnh Thêm và Sửa. Mỗi chuỗi rule dừng ở lỗi đầu tiên để một ô chỉ ra MỘT mã (REQUIRED trước FORMAT).
internal static class PlotRuleSet
{
    public static void AddFieldRules<T>(
        AbstractValidator<T> validator,
        Func<T, string> name,
        Func<T, AddressInput> address,
        Func<T, decimal?> areaHa,
        Func<T, decimal?> productionAreaHa,
        Func<T, decimal?> productionCapacity,
        Func<T, string?> landTenure)
    {
        validator.RuleFor(x => name(x))
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(PlotRules.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Name");

        validator.AddAddressRules(address);

        validator.RuleFor(x => areaHa(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => value is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => Plot.IsValidArea(value!.Value)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("AreaHa");

        validator.RuleFor(x => productionAreaHa(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => value is null || Plot.IsValidArea(value.Value)).WithErrorCode(CommonErrors.Format.Code)
            .Must((model, value) => value is null || areaHa(model) is not { } area || value <= area)
            .WithErrorCode(PlotDomainErrors.ProductionAreaExceedsArea.Code)
            .OverridePropertyName("ProductionAreaHa");

        validator.RuleFor(x => productionCapacity(x))
            .Must(value => value is null || Plot.IsValidCapacity(value.Value)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("ProductionCapacity");

        validator.RuleFor(x => landTenure(x))
            .MaximumLength(PlotRules.LandTenureMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("LandTenure");
    }
}

internal sealed class CreatePlotCommandValidator : AbstractValidator<CreatePlotCommand>
{
    public CreatePlotCommandValidator()
    {
        PlotRuleSet.AddFieldRules(
            this, x => x.Name, x => new AddressInput(x.ProvinceCode, x.WardCode, x.AddressDetail), x => x.AreaHa, x => x.ProductionAreaHa, x => x.ProductionCapacity, x => x.LandTenure);
    }
}

internal sealed class UpdatePlotCommandValidator : AbstractValidator<UpdatePlotCommand>
{
    public UpdatePlotCommandValidator()
    {
        PlotRuleSet.AddFieldRules(
            this, x => x.Name, x => new AddressInput(x.ProvinceCode, x.WardCode, x.AddressDetail), x => x.AreaHa, x => x.ProductionAreaHa, x => x.ProductionCapacity, x => x.LandTenure);
    }
}

internal sealed class CreatePlotCommandHandler(IPlotRepository plots, IHouseholdScope scope, IAdministrativeUnitCatalog catalog, IAuditTrail audit)
    : IRequestHandler<CreatePlotCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreatePlotCommand command, CancellationToken ct)
    {
        // ADR-0179 quyết định 5.1: tài khoản liên kết để trống nông hộ thì ghi hộ của phiên; gửi id khác hộ mình thì như hộ không tồn tại.
        Guid householdId;
        if (scope.IsRestricted)
        {
            if (command.HouseholdId is { } requested && requested != scope.HouseholdId)
                return Result.Failure<CreatedIdDto>(HouseholdErrors.NotFound);

            householdId = scope.HouseholdId!.Value;
        }
        else
        {
            if (command.HouseholdId is not { } requested || requested == Guid.Empty)
                return Result.Failure<CreatedIdDto>(CatalogFailures.At("HouseholdId", CommonErrors.Required));

            householdId = requested;
        }

        // Tra nông hộ qua bộ lọc phạm vi: hộ ngoài phạm vi là không tồn tại (quyết định 5.3).
        var household = await plots.FindHouseholdAsync(householdId, ct);
        if (household is null)
            return Result.Failure<CreatedIdDto>(HouseholdErrors.NotFound);

        var address = AddressResolver.Resolve(new AddressInput(command.ProvinceCode, command.WardCode, command.AddressDetail), catalog);
        if (address.IsFailure)
            return Result.Failure<CreatedIdDto>(address.Error!);

        if (!household.IsActive)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("HouseholdId", PlotErrors.HouseholdInactive));

        var sequence = await plots.CountEverCreatedAsync(householdId, ct) + 1;
        var created = Plot.Create(
            householdId, household.Code, sequence, command.Name, address.Value, command.AreaHa ?? 0m, command.ProductionAreaHa, command.ProductionCapacity,
            command.LandTenure, command.LeaseExpiresOn, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var plot = created.Value;
        await plots.AddAsync(plot, ct);
        audit.Record(CatalogAudit.Of(
            PlotRules.AuditSlug, CatalogAudit.Create, plot.Id, plot.Code, new { code = plot.Code, name = plot.Name, householdId = plot.HouseholdId, areaHa = plot.AreaHa }));
        return Result.Success(new CreatedIdDto(plot.Id));
    }
}

internal sealed class UpdatePlotCommandHandler(IPlotRepository plots, IAdministrativeUnitCatalog catalog, IAuditTrail audit)
    : IRequestHandler<UpdatePlotCommand, Result>
{
    public async Task<Result> Handle(UpdatePlotCommand command, CancellationToken ct)
    {
        // Nạp qua bộ lọc phạm vi: vườn của hộ khác ra NotFound (ADR-0179 quyết định 5.2).
        var plot = await plots.FindByIdAsync(command.Id, ct);
        if (plot is null)
            return Result.Failure(PlotErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        plots.SetExpectedVersion(plot, version);

        var address = AddressResolver.Resolve(new AddressInput(command.ProvinceCode, command.WardCode, command.AddressDetail), catalog, plot.Address);
        if (address.IsFailure)
            return Result.Failure(address.Error!);

        var updated = plot.Update(
            command.Name, address.Value, command.AreaHa ?? 0m, command.ProductionAreaHa, command.ProductionCapacity, command.LandTenure, command.LeaseExpiresOn, command.IsActive);
        if (updated.IsFailure)
            return updated;

        audit.Record(CatalogAudit.Of(
            PlotRules.AuditSlug, CatalogAudit.Update, plot.Id, plot.Code, new { code = plot.Code, name = plot.Name, isActive = plot.IsActive, areaHa = plot.AreaHa }));
        return Result.Success();
    }
}

internal sealed class DeletePlotCommandHandler(IPlotRepository plots, IPlotUsage usage, IAuditTrail audit)
    : IRequestHandler<DeletePlotCommand, Result>
{
    public async Task<Result> Handle(DeletePlotCommand command, CancellationToken ct)
    {
        var plot = await plots.FindByIdAsync(command.Id, ct);
        if (plot is null)
            return Result.Failure(PlotErrors.NotFound);

        // CH-BR-07 / VAC-BR-06: mùa vụ đang dùng thì không xoá; cách thay thế là Ngừng hoạt động. Công việc, nhật ký dịch bệnh, yêu cầu bán hàng (các pha sau) thêm nơi dùng khi có bảng.
        var seasons = await usage.FindSeasonsAsync(plot.Id, ct);
        if (seasons.IsInUse)
        {
            return Result.Failure(PlotErrors.InUse.WithParams(
                ("Name", plot.Name),
                ("SeasonCount", seasons.Count.ToString(System.Globalization.CultureInfo.InvariantCulture)),
                ("SeasonNames", seasons.NamesForError)));
        }

        plot.Remove();
        audit.Record(CatalogAudit.Of(PlotRules.AuditSlug, CatalogAudit.Delete, plot.Id, plot.Code, new { code = plot.Code, name = plot.Name }));
        return Result.Success();
    }
}
