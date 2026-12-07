using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Seasons;

// Toàn bộ nội dung nhập của mùa vụ. Lĩnh vực và loài do máy chủ lấy từ nhóm sản xuất, tiêu chuẩn và số phiên bản do máy chủ lấy từ quy trình đã ghim — nên nằm ở đây như giá trị ĐÃ phân giải
// (handler đọc nơi khác rồi điền), không nhận từ người dùng.
public sealed record SeasonContent(
    Guid ProductionGroupId,
    string? Name,
    Guid CropSpeciesId,
    Guid? CropVarietyId,
    string? ProvinceCode,
    string? SeasonType,
    Guid? MainProductId,
    Guid ProcessId,
    int ProcessVersionNo,
    string? Standard,
    Guid? DiseaseRegulationId,
    DateOnly StartDate,
    DateOnly ExpectedEndDate,
    DateOnly HarvestFrom,
    DateOnly HarvestTo,
    DateOnly LastLaunchDate,
    string? Note);

// Mùa vụ — bảng nong_nghiep.season (spec/nong-nghiep/mua-vu/business-rules.md §6; card docs/contracts/du-an/seasons.md §0). Một vụ canh tác của MỘT nhóm sản xuất: loài nào, theo quy trình (phiên bản ĐÃ GHIM) nào, từ
// ngày nào, những vườn nào tham gia. Bản ghi CẤP NHÓM (IProductionGroupOwned, ADR-0179 quyết định 4.2): vườn gắn vào mùa vụ nằm ở SeasonPlot (có chủ thể nông hộ), không phải collection của aggregate này.
// Số nông hộ, diện tích, sản lượng dự kiến là số TÍNH khi đọc (MV-BR-10), không cột. Không xoá (P2-Q54): chỉ Huỷ.
// Việc cần đọc nơi khác — nhóm, loài, giống, quy trình có thật; vườn không chồng mùa vụ; còn việc bắt buộc — là của handler; entity giữ vòng đời trạng thái và quan hệ giữa các ô ngày.
public sealed class Season : BaseEntity, ITenantScoped, IProductionGroupOwned
{
    public const int NameMaxLength = 200;
    public const int NoteMaxLength = 1000;
    public const int CancelReasonMaxLength = 500;

    public Guid TenantId { get; init; }

    public Guid ProductionGroupId { get; private set; }

    public string Name { get; private set; } = string.Empty;

    // Dạng gập của Name — chỉ để chỉ mục duy nhất theo nhóm "không phân biệt hoa thường và dấu" (P2-Q31).
    public string NameKey { get; private set; } = string.Empty;

    public string Field { get; private set; } = CatalogUnits.FieldCrop;

    public Guid CropSpeciesId { get; private set; }

    public Guid? CropVarietyId { get; private set; }

    public string? ProvinceCode { get; private set; }

    public string? SeasonType { get; private set; }

    public Guid? MainProductId { get; private set; }

    public Guid ProcessId { get; private set; }

    // Phiên bản quy trình đã GHIM — mùa vụ dùng đúng bản này tới hết đời (QT-BR-06).
    public int ProcessVersionNo { get; private set; }

    public string Standard { get; private set; } = string.Empty;

    public Guid? DiseaseRegulationId { get; private set; }

    public DateOnly StartDate { get; private set; }

    public DateOnly ExpectedEndDate { get; private set; }

    public DateOnly HarvestFrom { get; private set; }

    public DateOnly HarvestTo { get; private set; }

    public DateOnly LastLaunchDate { get; private set; }

    public string? Note { get; private set; }

    public string Status { get; private set; } = SeasonStatus.Created;

    public DateTimeOffset? LaunchedAt { get; private set; }

    public DateTimeOffset? CompletedAt { get; private set; }

    public DateTimeOffset? CancelledAt { get; private set; }

    public string? CancelReason { get; private set; }

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private Season()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<Season> Create(SeasonContent content)
    {
        var season = new Season();
        var applied = season.ApplyAll(content);
        return applied.IsFailure ? Result.Failure<Season>(applied.Error!) : Result.Success(season);
    }

    // Sửa theo trạng thái (MV-US-05, P2-Q07): Khởi tạo sửa mọi ô; Trong mùa vụ chỉ sửa ngày kết thúc dự kiến, thu hoạch dự kiến, ghi chú; đã đóng thì không sửa. Thất bại thì KHÔNG đổi gì.
    // Ở Trong mùa vụ các ô khác của `content` bị BỎ QUA — việc báo "ô bị khoá đổi giá trị" là của handler (LockedFieldsChangedBy).
    public Result Update(SeasonContent content)
    {
        switch (Status)
        {
            case SeasonStatus.Created:
                return ApplyAll(content);
            case SeasonStatus.InSeason:
                {
                    var dates = CheckDates(StartDate, content.ExpectedEndDate, content.HarvestFrom, content.HarvestTo, LastLaunchDate);
                    if (dates.IsFailure)
                        return dates;

                    var note = TextNormalizer.NormalizeOptional(content.Note);
                    if (note is { Length: > NoteMaxLength })
                        return Result.Failure(SeasonDomainErrors.ContentInvalid);

                    ExpectedEndDate = content.ExpectedEndDate;
                    HarvestFrom = content.HarvestFrom;
                    HarvestTo = content.HarvestTo;
                    Note = note;
                    return Result.Success();
                }

            default:
                return Result.Failure(SeasonDomainErrors.InvalidStatus.WithParams(("Status", Status)));
        }
    }

    // Tên các ô BỊ KHOÁ mà `content` đổi giá trị so với đang lưu — chỉ có nghĩa khi Trong mùa vụ (P2-Q07): ngày kết thúc dự kiến, thu hoạch dự kiến, ghi chú vẫn sửa được. Khoá là tên thuộc tính PascalCase của body.
    public IReadOnlyList<string> LockedFieldsChangedBy(SeasonContent content)
    {
        var changed = new List<string>();

        void Check(bool different, string field)
        {
            if (different)
                changed.Add(field);
        }

        Check(content.ProductionGroupId != ProductionGroupId, "ProductionGroupId");
        Check(!string.Equals(NameKeyOf(content.Name), NameKey, StringComparison.Ordinal), "Name");
        Check(content.CropVarietyId != CropVarietyId, "CropVarietyId");
        Check(!string.Equals(TextNormalizer.NormalizeOptional(content.ProvinceCode), ProvinceCode, StringComparison.Ordinal), "ProvinceCode");
        Check(!string.Equals(NormalizeType(content.SeasonType), SeasonType, StringComparison.Ordinal), "SeasonType");
        Check(content.MainProductId != MainProductId, "MainProductId");
        Check(content.ProcessId != ProcessId, "ProcessId");
        Check(content.DiseaseRegulationId != DiseaseRegulationId, "DiseaseRegulationId");
        Check(content.StartDate != StartDate, "StartDate");
        Check(content.LastLaunchDate != LastLaunchDate, "LastLaunchDate");
        return changed;
    }

    // Khởi chạy (MV-US-03): Khởi tạo → Trong mùa vụ, kèm hạn khởi chạy. `today` là ngày hôm nay theo giờ Việt Nam. Việc "đủ vườn", "vườn không chồng", sinh công việc và hai kế hoạch là của handler.
    public Result Launch(DateTimeOffset now, DateOnly today)
    {
        if (Status != SeasonStatus.Created)
            return Result.Failure(SeasonDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        if (today > LastLaunchDate)
            return Result.Failure(SeasonDomainErrors.LaunchDeadlinePassed);

        Status = SeasonStatus.InSeason;
        LaunchedAt = now;
        return Result.Success();
    }

    // Hoàn thành (MV-AC-04.1): Trong mùa vụ → Hoàn thành. Chặn khi còn việc bắt buộc là của handler.
    public Result Complete(DateTimeOffset now)
    {
        if (Status != SeasonStatus.InSeason)
            return Result.Failure(SeasonDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        Status = SeasonStatus.Completed;
        CompletedAt = now;
        return Result.Success();
    }

    // Huỷ (MV-AC-04.2): Khởi tạo hay Trong mùa vụ → Đã huỷ, bắt buộc lý do ≤ 500 ký tự. Không quay lại.
    public Result Cancel(string? reason, DateTimeOffset now)
    {
        if (Status is not (SeasonStatus.Created or SeasonStatus.InSeason))
            return Result.Failure(SeasonDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        var normalized = TextNormalizer.NormalizeOptional(reason);
        if (normalized is null || normalized.Length > CancelReasonMaxLength)
            return Result.Failure(SeasonDomainErrors.CancelReasonInvalid);

        Status = SeasonStatus.Cancelled;
        CancelledAt = now;
        CancelReason = normalized;
        return Result.Success();
    }

    public bool HoldsPlots => SeasonStatus.HoldsPlots(Status);

    // Hai khoảng ngày có giao nhau (kể cả ngày biên) — dùng cho "vườn không thuộc hai mùa vụ chồng nhau" (MV-BR-07) và lọc thời gian (P2-Q46).
    public static bool Overlaps(DateOnly startA, DateOnly endA, DateOnly startB, DateOnly endB) => startA <= endB && startB <= endA;

    public static string NameKeyOf(string? name) => TextFolding.Fold(TextNormalizer.CollapseWhitespace(name));

    // MV-BR-09: bắt đầu ≤ kết thúc dự kiến; thu hoạch từ ≤ đến và cả hai trong [bắt đầu, kết thúc dự kiến]; hạn khởi chạy trong cùng khoảng.
    public static Result CheckDates(DateOnly start, DateOnly end, DateOnly harvestFrom, DateOnly harvestTo, DateOnly lastLaunch)
    {
        if (end < start)
            return Result.Failure(SeasonDomainErrors.EndBeforeStart);

        if (harvestFrom > harvestTo || harvestFrom < start || harvestTo > end)
            return Result.Failure(SeasonDomainErrors.HarvestOutOfRange);

        if (lastLaunch < start || lastLaunch > end)
            return Result.Failure(SeasonDomainErrors.LaunchDeadlineOutOfRange);

        return Result.Success();
    }

    private static string? NormalizeType(string? input)
        => string.IsNullOrWhiteSpace(input) ? null : SeasonTypes.Choices.TryNormalize(input, out var code) ? code : input.Trim();

    private Result ApplyAll(SeasonContent content)
    {
        var name = TextNormalizer.CollapseWhitespace(content.Name);
        if (name.Length == 0)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        if (name.Length > NameMaxLength)
            return Result.Failure(SeasonDomainErrors.ContentInvalid);

        if (content.ProductionGroupId == Guid.Empty || content.CropSpeciesId == Guid.Empty || content.ProcessId == Guid.Empty
            || content.CropVarietyId == Guid.Empty || content.MainProductId == Guid.Empty || content.DiseaseRegulationId == Guid.Empty)
        {
            return Result.Failure(CatalogDomainErrors.ParentRequired);
        }

        if (content.ProcessVersionNo < 1)
            return Result.Failure(SeasonDomainErrors.ContentInvalid);

        if (!ProductionStandards.Choices.TryNormalize(content.Standard, out var standard))
            return Result.Failure(ProductionGroupDomainErrors.StandardInvalid);

        string? seasonType = null;
        if (!string.IsNullOrWhiteSpace(content.SeasonType))
        {
            if (!SeasonTypes.Choices.TryNormalize(content.SeasonType, out var typeCode))
                return Result.Failure(SeasonDomainErrors.ContentInvalid);

            seasonType = typeCode;
        }

        var province = TextNormalizer.NormalizeOptional(content.ProvinceCode);
        if (province is { Length: > AdministrativeAddress.CodeMaxLength })
            return Result.Failure(SeasonDomainErrors.ContentInvalid);

        var note = TextNormalizer.NormalizeOptional(content.Note);
        if (note is { Length: > NoteMaxLength })
            return Result.Failure(SeasonDomainErrors.ContentInvalid);

        var dates = CheckDates(content.StartDate, content.ExpectedEndDate, content.HarvestFrom, content.HarvestTo, content.LastLaunchDate);
        if (dates.IsFailure)
            return dates;

        ProductionGroupId = content.ProductionGroupId;
        Name = name;
        NameKey = NameKeyOf(name);
        Field = CatalogUnits.FieldCrop;
        CropSpeciesId = content.CropSpeciesId;
        CropVarietyId = content.CropVarietyId;
        ProvinceCode = province;
        SeasonType = seasonType;
        MainProductId = content.MainProductId;
        ProcessId = content.ProcessId;
        ProcessVersionNo = content.ProcessVersionNo;
        Standard = standard;
        DiseaseRegulationId = content.DiseaseRegulationId;
        StartDate = content.StartDate;
        ExpectedEndDate = content.ExpectedEndDate;
        HarvestFrom = content.HarvestFrom;
        HarvestTo = content.HarvestTo;
        LastLaunchDate = content.LastLaunchDate;
        Note = note;
        return Result.Success();
    }
}

// Catalog lỗi mà chính Season trả ra — cùng project với code trả nó (docs/quy-uoc/be-entity-domain.md §3.3). Loại BusinessRule: lỗi nhập liệu người dùng thấy do validator bắt trước.
public static class SeasonDomainErrors
{
    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.SEASON.CONTENT_INVALID", "Nội dung mùa vụ không hợp lệ.", ErrorType.BusinessRule);

    // P2-TB-05: thao tác không hợp với trạng thái hiện tại. messageParams.Status.
    public static readonly Error InvalidStatus = new(
        "NONGNGHIEP.SEASON.INVALID_STATUS", "Mùa vụ đang ở trạng thái {Status} nên không thực hiện được thao tác này.", ErrorType.BusinessRule);

    public static readonly Error EndBeforeStart = new(
        "NONGNGHIEP.SEASON.END_BEFORE_START", "Ngày kết thúc dự kiến phải sau hoặc bằng ngày bắt đầu.", ErrorType.BusinessRule);

    public static readonly Error HarvestOutOfRange = new(
        "NONGNGHIEP.SEASON.HARVEST_OUT_OF_RANGE", "Thời gian thu hoạch dự kiến phải nằm trong khoảng từ ngày bắt đầu đến ngày kết thúc dự kiến.", ErrorType.BusinessRule);

    public static readonly Error LaunchDeadlineOutOfRange = new(
        "NONGNGHIEP.SEASON.LAUNCH_DEADLINE_OUT_OF_RANGE", "Ngày cuối cùng được phép khởi chạy phải nằm trong khoảng từ ngày bắt đầu đến ngày kết thúc dự kiến.", ErrorType.BusinessRule);

    public static readonly Error LaunchDeadlinePassed = new(
        "NONGNGHIEP.SEASON.LAUNCH_DEADLINE_PASSED", "Đã quá ngày cuối cùng được phép khởi chạy mùa vụ.", ErrorType.BusinessRule);

    public static readonly Error CancelReasonInvalid = new(
        "NONGNGHIEP.SEASON.CANCEL_REASON_INVALID", "Lý do huỷ bắt buộc và tối đa 500 ký tự.", ErrorType.BusinessRule);
}
