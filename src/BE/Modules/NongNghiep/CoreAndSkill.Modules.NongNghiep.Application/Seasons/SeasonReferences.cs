using System.Globalization;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using FluentValidation;
using FluentValidation.Results;

namespace CoreAndSkill.Modules.NongNghiep.Application.Seasons;

// Phần nội dung chung của lệnh Thêm và lệnh Sửa mùa vụ — để MỘT bộ rule và MỘT bộ kiểm cơ sở dữ liệu dùng cho cả hai. Ô ngày là `DateOnly?` để vắng thành REQUIRED chứ không thành ngày 0001.
public interface ISeasonContentCommand
{
    Guid ProductionGroupId { get; }
    string? Name { get; }
    Guid? CropVarietyId { get; }
    string? ProvinceCode { get; }
    string? SeasonType { get; }
    Guid? MainProductId { get; }
    Guid ProcessId { get; }
    Guid? DiseaseRegulationId { get; }
    DateOnly? StartDate { get; }
    DateOnly? ExpectedEndDate { get; }
    DateOnly? HarvestFrom { get; }
    DateOnly? HarvestTo { get; }
    DateOnly? LastLaunchDate { get; }
    string? Note { get; }
    IReadOnlyList<Guid>? PlotIds { get; }
}

// Bộ rule của validator (kiểm tức thời, không đọc database): ô chữ, ô bắt buộc, quan hệ giữa các ô ngày (MV-BR-09, MV-AC-01.8, 01.9). Mỗi ô chỉ ra MỘT mã.
internal static class SeasonContentRules
{
    // Trần số vườn một lượt chọn — chặn một lời gọi kéo trọn bảng (chưa có trần ở spec; docs/contracts/README.md §8 luật 2 áp tinh thần cho danh sách trong thân).
    public const int MaxPlots = 2000;

    public static void Add<T>(AbstractValidator<T> validator)
        where T : ISeasonContentCommand
    {
        validator.RuleFor(x => x.ProductionGroupId).RequiredId();

        validator.RuleFor(x => x.Name!)
            .Must(name => !string.IsNullOrWhiteSpace(name)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(SeasonRules.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Name");

        validator.RuleFor(x => x.CropVarietyId).Must(id => id is null || id != Guid.Empty).WithErrorCode(CommonErrors.Format.Code);
        validator.RuleFor(x => x.MainProductId).Must(id => id is null || id != Guid.Empty).WithErrorCode(CommonErrors.Format.Code);
        validator.RuleFor(x => x.DiseaseRegulationId).Must(id => id is null || id != Guid.Empty).WithErrorCode(CommonErrors.Format.Code);

        validator.RuleFor(x => x.ProcessId).RequiredId();

        validator.RuleFor(x => x.ProvinceCode)
            .MaximumLength(Domain.Addresses.AdministrativeAddress.CodeMaxLength).WithErrorCode(CommonErrors.Format.Code);

        validator.RuleFor(x => x.SeasonType)
            .Must(type => string.IsNullOrWhiteSpace(type) || SeasonTypes.Choices.Contains(type)).WithErrorCode(CommonErrors.Format.Code);

        validator.RuleFor(x => x.StartDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);
        validator.RuleFor(x => x.ExpectedEndDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);
        validator.RuleFor(x => x.HarvestFrom).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);
        validator.RuleFor(x => x.HarvestTo).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);
        validator.RuleFor(x => x.LastLaunchDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);

        validator.RuleFor(x => x.Note).OptionalText(SeasonRules.NoteMaxLength);

        validator.RuleFor(x => x.PlotIds!)
            .MaximumItems(MaxPlots)
            .DistinctItems(id => id);

        validator.RuleFor(x => x).Custom(ValidateDates);
    }

    // Chỉ xét khi đủ năm ngày (thiếu thì đã có REQUIRED ở từng ô). Kết thúc sớm hơn bắt đầu thì chỉ báo ô kết thúc — các ô còn lại không có khoảng hợp lệ để so.
    private static void ValidateDates<T>(T command, ValidationContext<T> context)
        where T : ISeasonContentCommand
    {
        if (command.StartDate is not { } start || command.ExpectedEndDate is not { } end
            || command.HarvestFrom is not { } harvestFrom || command.HarvestTo is not { } harvestTo || command.LastLaunchDate is not { } lastLaunch)
        {
            return;
        }

        if (end < start)
        {
            Fail(context, "ExpectedEndDate", SeasonDomainErrors.EndBeforeStart.Code);
            return;
        }

        var fromOut = harvestFrom < start || harvestFrom > end;
        var toOut = harvestTo < start || harvestTo > end;
        if (fromOut)
            Fail(context, "HarvestFrom", SeasonDomainErrors.HarvestOutOfRange.Code);

        if (toOut || (!fromOut && harvestFrom > harvestTo))
            Fail(context, "HarvestTo", SeasonDomainErrors.HarvestOutOfRange.Code);

        if (lastLaunch < start || lastLaunch > end)
            Fail(context, "LastLaunchDate", SeasonDomainErrors.LaunchDeadlineOutOfRange.Code);
    }

    // Lỗi của validator không mang messageParams riêng của mình: MessageParamPolicy (Core) chỉ cho bốn khoá CORE.VALIDATION.* đi ra dây — khoảng hợp lệ là hai ô ngày FE vừa chọn nên FE tự nêu.
    private static void Fail<T>(ValidationContext<T> context, string property, string code)
        => context.AddFailure(new ValidationFailure(property, code) { ErrorCode = code });
}

internal sealed record ResolvedSeason(SeasonContent? Content, SeasonGroupState? Group, IReadOnlyList<(string Field, Error Error)> Errors);

// Kiểm mọi tham chiếu của mùa vụ với database và dựng nội dung ĐÃ PHÂN GIẢI (lĩnh vực/loài từ nhóm; tiêu chuẩn và số phiên bản từ quy trình đã ghim). Trả MỌI lỗi một lượt, mỗi lỗi ở khoá của ô.
// `existing` null ở lệnh Thêm; ở lệnh Sửa, bản cha Ngừng hoạt động chỉ bị từ chối khi ĐỔI sang nó (như mọi tài nguyên khác của module).
internal static class SeasonReferences
{
    public static async Task<ResolvedSeason> ResolveAsync(
        ISeasonRepository seasons, IAdministrativeUnitCatalog catalog, ISeasonContentCommand command, Season? existing, CancellationToken ct)
    {
        var errors = new List<(string, Error)>();

        var group = await seasons.FindGroupAsync(command.ProductionGroupId, ct);
        if (group is null)
            errors.Add(("ProductionGroupId", SeasonErrors.ProductionGroupNotFound));
        else if (!group.IsActive && existing?.ProductionGroupId != group.Id)
            errors.Add(("ProductionGroupId", SeasonErrors.ProductionGroupInactive));

        var name = TextNormalizer.CollapseWhitespace(command.Name);
        if (group is not null && name.Length > 0 && await seasons.NameTakenAsync(group.Id, name, existing?.Id, ct))
            errors.Add(("Name", SeasonErrors.NameTaken.WithParams(("Name", name))));

        // Các ô phụ thuộc loài của nhóm: không có nhóm thì chưa biết loài nên bỏ qua.
        if (group is null)
            return new ResolvedSeason(null, null, errors);

        await CheckVarietyAsync(seasons, group, command, existing, errors, ct);

        var province = TextNormalizer.NormalizeOptional(command.ProvinceCode);
        if (province is not null && !string.Equals(province, existing?.ProvinceCode, StringComparison.Ordinal) && catalog.FindProvince(province) is null)
            errors.Add(("ProvinceCode", SeasonErrors.ProvinceNotFound));

        await CheckMainProductAsync(seasons, group, command, existing, errors, ct);

        var pinned = await PinProcessAsync(seasons, group, command, province, existing, errors, ct);

        await CheckRegulationAsync(seasons, group, command, existing, errors, ct);

        if (errors.Count > 0 || pinned is null
            || command.StartDate is not { } start || command.ExpectedEndDate is not { } end
            || command.HarvestFrom is not { } harvestFrom || command.HarvestTo is not { } harvestTo || command.LastLaunchDate is not { } lastLaunch)
        {
            return new ResolvedSeason(null, group, errors);
        }

        var content = new SeasonContent(
            group.Id, command.Name, group.CropSpeciesId, command.CropVarietyId, province, command.SeasonType, command.MainProductId,
            command.ProcessId, pinned.VersionNo, pinned.Standard, command.DiseaseRegulationId, start, end, harvestFrom, harvestTo, lastLaunch, command.Note);
        return new ResolvedSeason(content, group, errors);
    }

    private static async Task CheckVarietyAsync(
        ISeasonRepository seasons, SeasonGroupState group, ISeasonContentCommand command, Season? existing, List<(string, Error)> errors, CancellationToken ct)
    {
        if (command.CropVarietyId is not { } varietyId)
            return;

        var variety = await seasons.FindVarietyAsync(varietyId, ct);
        if (variety is null)
            errors.Add(("CropVarietyId", SeasonErrors.CropVarietyNotFound));
        else if (variety.CropSpeciesId != group.CropSpeciesId)
            errors.Add(("CropVarietyId", SeasonErrors.CropVarietyNotOfSpecies));
        else if (!variety.IsActive && existing?.CropVarietyId != varietyId)
            errors.Add(("CropVarietyId", SeasonErrors.CropVarietyInactive));
    }

    private static async Task CheckMainProductAsync(
        ISeasonRepository seasons, SeasonGroupState group, ISeasonContentCommand command, Season? existing, List<(string, Error)> errors, CancellationToken ct)
    {
        if (command.MainProductId is not { } productId)
            return;

        var product = await seasons.FindProductAsync(productId, ct);
        if (product is null)
            errors.Add(("MainProductId", SeasonErrors.MainProductNotFound));
        else if (product.CropSpeciesId != group.CropSpeciesId)
            errors.Add(("MainProductId", SeasonErrors.MainProductNotOfSpecies));
        else if (!product.IsActive && existing?.MainProductId != productId)
            errors.Add(("MainProductId", SeasonErrors.MainProductInactive));
    }

    private static async Task CheckRegulationAsync(
        ISeasonRepository seasons, SeasonGroupState group, ISeasonContentCommand command, Season? existing, List<(string, Error)> errors, CancellationToken ct)
    {
        if (command.DiseaseRegulationId is not { } regulationId)
            return;

        var regulation = await seasons.FindRegulationAsync(regulationId, ct);
        if (regulation is null)
            errors.Add(("DiseaseRegulationId", SeasonErrors.RegulationNotFound));
        else if (regulation.CropSpeciesId != group.CropSpeciesId)
            errors.Add(("DiseaseRegulationId", SeasonErrors.RegulationNotOfSpecies));
        else if (!regulation.IsActive && existing?.DiseaseRegulationId != regulationId)
            errors.Add(("DiseaseRegulationId", SeasonErrors.RegulationInactive));
    }

    // Chọn quy trình và GHIM phiên bản đã xuất bản (card seasons.md §0): quy trình Hoạt động → bản mới nhất; Dừng hoạt động mà KHÔNG đổi → giữ bản đã ghim (MV-AC-03.4); Dừng hoạt động mà chọn mới → từ chối.
    private static async Task<SeasonProcessVersionState?> PinProcessAsync(
        ISeasonRepository seasons, SeasonGroupState group, ISeasonContentCommand command, string? province, Season? existing, List<(string, Error)> errors, CancellationToken ct)
    {
        var process = await seasons.FindProcessAsync(command.ProcessId, ct);
        if (process is null)
        {
            errors.Add(("ProcessId", SeasonErrors.ProcessNotFound));
            return null;
        }

        if (process.PublishedVersionNo < 1 || process.Status == ProcessStatus.Draft)
        {
            errors.Add(("ProcessId", SeasonErrors.ProcessNotPublished));
            return null;
        }

        if (process.CropSpeciesId != group.CropSpeciesId)
        {
            errors.Add(("ProcessId", SeasonErrors.ProcessNotOfSpecies));
            return null;
        }

        var unchanged = existing is not null && existing.ProcessId == process.Id;
        if (process.Status == ProcessStatus.Inactive && !unchanged)
        {
            errors.Add(("ProcessId", SeasonErrors.ProcessInactive));
            return null;
        }

        var versionNo = process.Status == ProcessStatus.Inactive ? existing!.ProcessVersionNo : process.PublishedVersionNo;
        var version = await seasons.FindProcessVersionAsync(process.Id, versionNo, ct);
        if (version is null)
        {
            errors.Add(("ProcessId", SeasonErrors.ProcessNotPublished));
            return null;
        }

        // Quy trình khai giống thì mùa vụ phải cùng giống; khai khu vực thì khu vực của mùa vụ (khi có) nằm trong đó (P2-Q08).
        if (version.CropVarietyId is { } processVariety && command.CropVarietyId != processVariety)
        {
            errors.Add(("ProcessId", SeasonErrors.ProcessVarietyMismatch));
            return null;
        }

        if (province is not null && !version.ProvinceCodes.Contains(province, StringComparer.Ordinal))
        {
            errors.Add(("ProcessId", SeasonErrors.ProcessProvinceMismatch));
            return null;
        }

        return version;
    }
}

// Kiểm tập vườn của mùa vụ (MV-US-02) và "vườn không chồng mùa vụ khác" (MV-BR-07). Khoá lỗi `PlotIds[i]`, i là chỉ số trong danh sách `finalIds`.
internal static class SeasonPlotRules
{
    // `existingIds`: vườn ĐÃ gắn vào mùa vụ (rỗng ở lệnh Thêm) — chúng không bị kiểm lại "còn Hoạt động" (đổi ô khác không bị chặn vì vườn cũ ngừng sau đó; khởi chạy mới chặn), nhưng vẫn kiểm "không chồng".
    public static async Task<(IReadOnlyList<SeasonPlotState> Plots, List<(string, Error)> Errors)> CheckAsync(
        ISeasonRepository seasons,
        Guid groupId,
        IReadOnlyList<Guid> finalIds,
        IReadOnlySet<Guid> existingIds,
        DateOnly start,
        DateOnly end,
        Guid? seasonId,
        CancellationToken ct)
    {
        var errors = new List<(string, Error)>();
        if (finalIds.Count == 0)
            return ([], errors);

        var states = (await seasons.FindPlotsAsync(finalIds, ct)).ToDictionary(p => p.PlotId);
        var found = new List<SeasonPlotState>(finalIds.Count);

        for (var i = 0; i < finalIds.Count; i++)
        {
            var key = $"PlotIds[{i}]";
            if (!states.TryGetValue(finalIds[i], out var state))
            {
                errors.Add((key, SeasonErrors.PlotNotFound));
                continue;
            }

            found.Add(state);
            if (existingIds.Contains(state.PlotId))
                continue;

            if (state.HouseholdGroupId != groupId)
                errors.Add((key, SeasonErrors.PlotNotInGroup));
            else if (!state.PlotIsActive || !state.HouseholdIsActive)
                errors.Add((key, SeasonErrors.PlotInactive));
        }

        var holds = await seasons.FindHoldsAsync([.. found.Select(p => p.PlotId)], start, end, seasonId, ct);
        foreach (var hold in holds)
        {
            var index = IndexOf(finalIds, hold.PlotId);
            var plotName = states.TryGetValue(hold.PlotId, out var held) ? held.PlotName : string.Empty;
            errors.Add(($"PlotIds[{index}]", SeasonErrors.PlotHeld.WithParams(
                ("PlotName", plotName),
                ("SeasonName", hold.SeasonName),
                ("EndDate", hold.EndDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)))));
        }

        return (found, errors);
    }

    private static int IndexOf(IReadOnlyList<Guid> ids, Guid id)
    {
        for (var i = 0; i < ids.Count; i++)
        {
            if (ids[i] == id)
                return i;
        }

        return 0;
    }
}

// Quyền phụ của lệnh Thêm/Sửa: `assign` khi đổi tập vườn, `launch` khi Thêm kèm Khởi chạy — quyền mà mức khai báo tĩnh của controller không biểu diễn được vì chúng phụ thuộc thân request.
internal static class SeasonPermissionGuard
{
    public static async Task<bool> HasAsync(IPermissionChecker permissions, ICurrentUser user, string key, CancellationToken ct)
        => user.UserId is { } userId && await permissions.HasPermissionAsync(userId, key, ct);
}
