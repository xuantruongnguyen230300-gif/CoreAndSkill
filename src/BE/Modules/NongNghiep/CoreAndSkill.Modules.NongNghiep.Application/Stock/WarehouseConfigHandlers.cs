using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Stock;

// Cấu hình kho — docs/contracts/du-an/material-warehouse-config.md. Cả ba lệnh/truy vấn nhận `ItemKind` do controller cố định (MATERIAL) để pha 5 dùng lại.

public sealed record NumberingItemInput(string DocType, string? DisplayName, string? Prefix);

public sealed record NumberingInput(
    bool ResetEnabled,
    string? ResetPeriod,
    string? CycleSeparator,
    string? YearFormat,
    string? Separator,
    int? Digits,
    int? MaxLength,
    IReadOnlyList<NumberingItemInput>? Items);

public sealed record GetWarehouseConfigQuery(string ItemKind) : IQuery<WarehouseConfigDto>;

public sealed record PreviewNumberingQuery(
    string? Prefix, string? Separator, int? Digits, bool ResetEnabled, string? ResetPeriod, string? CycleSeparator, string? YearFormat) : IQuery<NumberingPreviewDto>;

public sealed record NumberingPreviewDto(string Preview);

public sealed record UpdateWarehouseConfigCommand(
    string ItemKind,
    string? CompanyWarehouseType,
    string? WarehouseCodeMode,
    string? WarehouseCodePrefix,
    string? WarehouseCodeSeparator,
    int? WarehouseCodeDigits,
    int? WarehouseCodeMaxLength,
    int? FiscalYearStartMonth,
    int? FiscalYearStartDay,
    bool AllowNegativeStock,
    bool TrackByLot,
    bool AllowNegativeByLot,
    bool TrackExpiry,
    int? ExpiryWarningDays,
    bool TrackBySeason,
    bool AllowNegativeBySeason,
    NumberingInput? Numbering,
    string? Version,
    bool TrackByGrade = false,
    bool UseGroupWarehouse = false) : ICommand;

public static class WarehouseConfigErrors
{
    // messageParams.Switch — tên công tắc khoá (VTCH-AC-03.10, VTCH-TB-01).
    public static readonly Error InUse = new(
        "NONGNGHIEP.WAREHOUSE_CONFIG.IN_USE", "Công tắc {Switch} đã có chứng từ ghi sổ nên không đổi được.", ErrorType.BusinessRule);

    // messageParams.DocType.
    public static readonly Error PrefixDuplicate = new(
        "NONGNGHIEP.WAREHOUSE_CONFIG.PREFIX_DUPLICATE", "Tiền tố của phiếu {DocType} trùng một loại phiếu khác.", ErrorType.BusinessRule);

    // messageParams.DocType, Length, MaxLength — VTCH-AC-02.8.
    public static readonly Error NumberingTooLong = new(
        "NONGNGHIEP.WAREHOUSE_CONFIG.NUMBERING_TOO_LONG", "Mã phiếu {DocType} dài {Length} ký tự, vượt độ dài tối đa {MaxLength}.", ErrorType.BusinessRule);
}

public static class WarehouseConfigRules
{
    public const string AuditSlug = "warehouse-config";

    public static readonly IReadOnlyList<string> LockableSwitches = ["trackByLot", "trackBySeason"];

    // Kho nông sản: thêm công tắc phân loại vào nhóm khoá (NSCH-AC-03.8); số chữ số mã chỉ 3, 4, 5 (NSCH-AC-02.2).
    public const string TrackByGradeSwitch = "trackByGrade";

    public const string UseGroupWarehouseSwitch = "useGroupWarehouse";

    public static readonly IReadOnlyList<int> ProduceDigits = [3, 4, 5];
}

internal static class WarehouseConfigMapper
{
    public static WarehouseConfigDto ToDto(WarehouseConfigBundle bundle, bool hasPosted, bool hasWarehouses, DateOnly today, bool groupLocked = false)
    {
        var config = bundle.Config;
        var locked = new List<string>();
        if (hasPosted)
        {
            locked.AddRange(WarehouseConfigRules.LockableSwitches);
            if (hasWarehouses)
                locked.Add("companyWarehouseType");
        }

        if (hasPosted && config.ItemKind == StockItemKinds.Produce)
            locked.Add(WarehouseConfigRules.TrackByGradeSwitch);

        if (groupLocked)
            locked.Add(WarehouseConfigRules.UseGroupWarehouseSwitch);

        // Số chung của bốn loại phiếu lấy từ dòng đầu (cả bốn lặp cùng giá trị).
        var first = bundle.Numbering[0];
        var items = bundle.Numbering
            .Select(n => new NumberingItemDto(n.DocType, n.DisplayName, n.Prefix, DocumentNumberFormat.Format(n.ToRule(), today, 1)))
            .ToList();

        var numbering = new NumberingDto(first.ResetEnabled, first.ResetPeriod, first.CycleSeparator, first.YearFormat, first.Separator, first.Digits, first.MaxLength, items);

        string? codePreview = null;
        if (config.WarehouseCodeMode == NumberingChoices.CodeAuto && config.WarehouseCodePrefix is { } prefix)
        {
            var rule = new NumberFormatRule(prefix, config.WarehouseCodeSeparator, config.WarehouseCodeDigits, false, null, null, null);
            codePreview = DocumentNumberFormat.Format(rule, today, 1);
        }

        return new WarehouseConfigDto(
            config.ItemKind,
            config.CompanyWarehouseType,
            WarehouseTypes.Virtual,
            WarehouseTypes.Virtual,
            config.WarehouseCodeMode,
            config.WarehouseCodePrefix,
            config.WarehouseCodeSeparator,
            config.WarehouseCodeDigits,
            config.WarehouseCodeMaxLength,
            codePreview,
            config.FiscalYearStartMonth,
            config.FiscalYearStartDay,
            config.AllowNegativeStock,
            config.TrackByLot,
            config.AllowNegativeByLot,
            config.TrackExpiry,
            config.ExpiryWarningDays,
            config.TrackBySeason,
            config.AllowNegativeBySeason,
            config.TrackByGrade,
            config.UseGroupWarehouse,
            numbering,
            locked,
            config.Version.ToString(System.Globalization.CultureInfo.InvariantCulture),
            bundle.Persisted ? config.UpdatedAt : null,
            bundle.Persisted ? config.UpdatedBy : null);
    }
}

internal sealed class GetWarehouseConfigQueryHandler(IWarehouseConfigStore store, TimeProvider time)
    : IRequestHandler<GetWarehouseConfigQuery, Result<WarehouseConfigDto>>
{
    public async Task<Result<WarehouseConfigDto>> Handle(GetWarehouseConfigQuery query, CancellationToken ct)
    {
        var bundle = await store.LoadAsync(query.ItemKind, ct);
        var hasPosted = await store.HasPostedDocumentsAsync(query.ItemKind, ct);
        var hasWarehouses = hasPosted && await store.HasWarehousesAsync(query.ItemKind, ct);
        var groupLocked = bundle.Config.UseGroupWarehouse && await store.HasGroupWarehouseWithActivityAsync(query.ItemKind, ct);
        return Result.Success(WarehouseConfigMapper.ToDto(bundle, hasPosted, hasWarehouses, SeasonLaunching.Today(time), groupLocked));
    }
}

internal sealed class PreviewNumberingQueryValidator : AbstractValidator<PreviewNumberingQuery>
{
    public PreviewNumberingQueryValidator()
    {
        RuleFor(x => x.Prefix!)
            .Must(p => !string.IsNullOrWhiteSpace(p)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(NumberingChoices.PrefixMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Prefix");

        RuleFor(x => x.Separator ?? string.Empty).Must(NumberingChoices.Separators.Contains).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("Separator");
        RuleFor(x => x.Digits).Must(d => d is >= NumberingChoices.MinDigits and <= NumberingChoices.MaxDigits).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("Digits");

        When(x => x.ResetEnabled, () =>
        {
            RuleFor(x => x.ResetPeriod ?? string.Empty).Must(NumberingChoices.ResetPeriods.Contains).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("ResetPeriod");
            RuleFor(x => x.YearFormat ?? string.Empty).Must(NumberingChoices.YearFormats.Contains).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("YearFormat");
            RuleFor(x => x.CycleSeparator ?? string.Empty).Must(NumberingChoices.Separators.Contains).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("CycleSeparator");
        });
    }
}

internal sealed class PreviewNumberingQueryHandler(TimeProvider time) : IRequestHandler<PreviewNumberingQuery, Result<NumberingPreviewDto>>
{
    public Task<Result<NumberingPreviewDto>> Handle(PreviewNumberingQuery query, CancellationToken ct)
    {
        var rule = new NumberFormatRule(
            query.Prefix!.Trim(), query.Separator ?? string.Empty, query.Digits!.Value, query.ResetEnabled, query.ResetPeriod, query.CycleSeparator, query.YearFormat);
        return Task.FromResult(Result.Success(new NumberingPreviewDto(DocumentNumberFormat.Format(rule, SeasonLaunching.Today(time), 1))));
    }
}

internal sealed class UpdateWarehouseConfigCommandValidator : AbstractValidator<UpdateWarehouseConfigCommand>
{
    public UpdateWarehouseConfigCommandValidator()
    {
        RuleFor(x => x.CompanyWarehouseType!)
            .Cascade(CascadeMode.Stop)
            .Must(v => !string.IsNullOrWhiteSpace(v)).WithErrorCode(CommonErrors.Required.Code)
            .Must(v => WarehouseTypes.All.Contains(v)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("CompanyWarehouseType");

        RuleFor(x => x.WarehouseCodeMode!)
            .Cascade(CascadeMode.Stop)
            .Must(v => !string.IsNullOrWhiteSpace(v)).WithErrorCode(CommonErrors.Required.Code)
            .Must(v => NumberingChoices.CodeModes.Contains(v)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("WarehouseCodeMode");

        RuleFor(x => x.WarehouseCodePrefix)
            .MaximumLength(NumberingChoices.PrefixMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("WarehouseCodePrefix");
        RuleFor(x => x.WarehouseCodePrefix)
            .Must(p => !string.IsNullOrWhiteSpace(p)).WithErrorCode(CommonErrors.Required.Code)
            .When(x => x.WarehouseCodeMode == NumberingChoices.CodeAuto)
            .OverridePropertyName("WarehouseCodePrefix");

        RuleFor(x => x.WarehouseCodeSeparator ?? string.Empty).Must(NumberingChoices.Separators.Contains).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("WarehouseCodeSeparator");
        RuleFor(x => x.WarehouseCodeDigits).Must(d => d is >= NumberingChoices.MinDigits and <= NumberingChoices.MaxDigits).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("WarehouseCodeDigits");
        RuleFor(x => x.WarehouseCodeMaxLength).Must(d => d is >= NumberingChoices.MinMaxLength and <= NumberingChoices.MaxMaxLength).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("WarehouseCodeMaxLength");

        RuleFor(x => x.FiscalYearStartMonth)
            .Must(m => m is not null).WithErrorCode(CommonErrors.Required.Code).OverridePropertyName("FiscalYearStartMonth");
        RuleFor(x => x.FiscalYearStartDay)
            .Must(d => d is not null).WithErrorCode(CommonErrors.Required.Code).OverridePropertyName("FiscalYearStartDay");
        RuleFor(x => x)
            .Must(x => x.FiscalYearStartMonth is null || x.FiscalYearStartDay is null || WarehouseConfig.IsValidFiscalStart(x.FiscalYearStartMonth.Value, x.FiscalYearStartDay.Value))
            .WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("FiscalYearStartDay");

        RuleFor(x => x.Numbering!)
            .NotNull().WithErrorCode(CommonErrors.Required.Code)
            .OverridePropertyName("Numbering");

        When(x => x.Numbering is not null, () =>
        {
            RuleFor(x => x.Numbering!.Separator ?? string.Empty).Must(NumberingChoices.Separators.Contains).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("Numbering.Separator");
            RuleFor(x => x.Numbering!.Digits).Must(d => d is >= NumberingChoices.MinDigits and <= NumberingChoices.MaxDigits).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("Numbering.Digits");
            RuleFor(x => x.Numbering!.MaxLength).Must(d => d is >= NumberingChoices.MinMaxLength and <= NumberingChoices.MaxMaxLength).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("Numbering.MaxLength");

            When(x => x.Numbering!.ResetEnabled, () =>
            {
                RuleFor(x => x.Numbering!.ResetPeriod ?? string.Empty).Must(NumberingChoices.ResetPeriods.Contains).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("Numbering.ResetPeriod");
                RuleFor(x => x.Numbering!.YearFormat ?? string.Empty).Must(NumberingChoices.YearFormats.Contains).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("Numbering.YearFormat");
                RuleFor(x => x.Numbering!.CycleSeparator ?? string.Empty).Must(NumberingChoices.Separators.Contains).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("Numbering.CycleSeparator");
            });

            RuleFor(x => x.Numbering!.Items!)
                .Must(items => items is not null && items.Count == NumberingDocTypes.All.Count
                    && NumberingDocTypes.All.All(t => items.Count(i => i.DocType == t) == 1))
                .WithErrorCode(CommonErrors.Format.Code)
                .OverridePropertyName("Numbering.Items");

            RuleForEach(x => x.Numbering!.Items!).ChildRules(item =>
            {
                item.RuleFor(i => i.Prefix!)
                    .Must(p => !string.IsNullOrWhiteSpace(p)).WithErrorCode(CommonErrors.Required.Code)
                    .MaximumLength(NumberingChoices.PrefixMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
                    .OverridePropertyName("Prefix");
                item.RuleFor(i => i.DisplayName)
                    .MaximumLength(DocumentNumbering.DisplayNameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
                    .OverridePropertyName("DisplayName");
            }).When(x => x.Numbering!.Items is not null);
        });
    }
}

internal sealed class UpdateWarehouseConfigCommandHandler(IWarehouseConfigStore store, IAuditTrail audit)
    : IRequestHandler<UpdateWarehouseConfigCommand, Result>
{
    public async Task<Result> Handle(UpdateWarehouseConfigCommand command, CancellationToken ct)
    {
        var bundle = await store.LoadAsync(command.ItemKind, ct);
        var config = bundle.Config;

        if (bundle.Persisted)
        {
            if (!uint.TryParse(command.Version, out var version))
                return Result.Failure(CommonErrors.ConcurrencyConflict);

            store.SetExpectedVersion(config, version);
        }

        var numbering = command.Numbering!;
        var errors = new List<(string, Error)>();

        // Công tắc đổi BỘ CHIỀU tồn khoá khi loại hàng đã có chứng từ POSTED (VTCH-AC-03.10); loại kho công ty khoá khi đã có kho kèm chứng từ ghi sổ (VTCH-AC-01.4).
        var hasPosted = await store.HasPostedDocumentsAsync(command.ItemKind, ct);
        if (hasPosted)
        {
            if (config.TrackByLot != command.TrackByLot)
                return Result.Failure(WarehouseConfigErrors.InUse.WithParams(("Switch", "trackByLot")));

            if (config.TrackBySeason != command.TrackBySeason)
                return Result.Failure(WarehouseConfigErrors.InUse.WithParams(("Switch", "trackBySeason")));

            if (config.CompanyWarehouseType != command.CompanyWarehouseType && await store.HasWarehousesAsync(command.ItemKind, ct))
                return Result.Failure(WarehouseConfigErrors.InUse.WithParams(("Switch", "companyWarehouseType")));
        }

        if (command.ItemKind == StockItemKinds.Produce)
        {
            if (hasPosted && config.TrackByGrade != command.TrackByGrade)
                return Result.Failure(WarehouseConfigErrors.InUse.WithParams(("Switch", WarehouseConfigRules.TrackByGradeSwitch)));

            // Tắt kho nhóm sản xuất khi đã có kho nhóm có tồn hay chứng từ thì từ chối (NSCH-AC-01.3); bật lúc nào cũng được.
            if (config.UseGroupWarehouse && !command.UseGroupWarehouse && await store.HasGroupWarehouseWithActivityAsync(command.ItemKind, ct))
                return Result.Failure(WarehouseConfigErrors.InUse.WithParams(("Switch", WarehouseConfigRules.UseGroupWarehouseSwitch)));

            if (!WarehouseConfigRules.ProduceDigits.Contains(command.WarehouseCodeDigits!.Value))
                errors.Add(("WarehouseCodeDigits", CommonErrors.Format));

            if (!WarehouseConfigRules.ProduceDigits.Contains(numbering.Digits!.Value))
                errors.Add(("Numbering.Digits", CommonErrors.Format));
        }


        if (command.TrackExpiry && command.ExpiryWarningDays is null or < 1 or > WarehouseConfig.MaxExpiryWarningDays)
            errors.Add(("ExpiryWarningDays", WarehouseConfigDomainErrors.ExpiryWarningInvalid));

        // Tiền tố không trùng giữa các loại phiếu (so không phân biệt hoa thường); độ dài mã in ra với số lớn nhất không vượt độ dài tối đa.
        var items = numbering.Items!;
        for (var i = 0; i < items.Count; i++)
        {
            var prefix = items[i].Prefix!.Trim();
            if (items.Where((other, index) => index != i).Any(other => string.Equals(other.Prefix!.Trim(), prefix, StringComparison.OrdinalIgnoreCase)))
                errors.Add(($"Numbering.Items[{i}].Prefix", WarehouseConfigErrors.PrefixDuplicate.WithParams(("DocType", items[i].DocType))));
        }

        var digits = numbering.Digits!.Value;
        var maxLength = numbering.MaxLength!.Value;
        var widestNumber = (long)Math.Pow(10, digits) - 1;
        var today = new DateOnly(2000, 12, 31);
        foreach (var item in items)
        {
            var rule = new NumberFormatRule(item.Prefix!.Trim(), numbering.Separator ?? string.Empty, digits, numbering.ResetEnabled, numbering.ResetPeriod, numbering.CycleSeparator, numbering.YearFormat);
            var length = DocumentNumberFormat.Format(rule, today, widestNumber).Length;
            if (length > maxLength)
            {
                errors.Add(("Numbering.MaxLength", WarehouseConfigErrors.NumberingTooLong.WithParams(("DocType", item.DocType), ("Length", length), ("MaxLength", maxLength))));
                break;
            }
        }

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        var applied = config.Apply(
            command.CompanyWarehouseType!, command.WarehouseCodeMode!, command.WarehouseCodePrefix, command.WarehouseCodeSeparator ?? string.Empty,
            command.WarehouseCodeDigits!.Value, command.WarehouseCodeMaxLength!.Value, command.FiscalYearStartMonth!.Value, command.FiscalYearStartDay!.Value,
            command.AllowNegativeStock, command.TrackByLot, command.AllowNegativeByLot, command.TrackExpiry, command.ExpiryWarningDays,
            command.TrackBySeason, command.AllowNegativeBySeason, command.TrackByGrade, command.UseGroupWarehouse);
        if (applied.IsFailure)
            return applied;

        if (!bundle.Persisted)
            store.Add(config);

        foreach (var row in bundle.Numbering)
        {
            var input = items.Single(i => i.DocType == row.DocType);
            var done = row.Apply(
                input.DisplayName, input.Prefix!, numbering.Separator ?? string.Empty, digits, maxLength, numbering.ResetEnabled, numbering.ResetPeriod,
                numbering.CycleSeparator, numbering.YearFormat);
            if (done.IsFailure)
                return done;

            if (row.CreatedAt is null)
                store.Add(row);
        }

        audit.Record(CatalogAudit.Of(
            WarehouseConfigRules.AuditSlug, CatalogAudit.Update, config.Id, config.ItemKind, new { itemKind = config.ItemKind, trackByLot = config.TrackByLot, trackBySeason = config.TrackBySeason, trackByGrade = config.TrackByGrade, trackExpiry = config.TrackExpiry }));
        return Result.Success();
    }
}
