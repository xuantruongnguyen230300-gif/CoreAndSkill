using System.Globalization;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Households;

// Vườn của nông hộ — bảng nong_nghiep.plot (spec/nong-nghiep/vuon-ao-chuong/business-rules.md §5; card gọi là `gardens`, khoá quyền và đường dẫn là `plots`). Đơn vị canh tác
// của MỘT nông hộ: có diện tích (ha), địa chỉ riêng, năng lực sản xuất (tấn/ha, tuỳ chọn), quyền sở hữu đất. Bản đầu chỉ vườn (VAC-BR-02).
// KHÔNG phải danh mục và không kế thừa OrganizationEntity: MÃ do hệ thống cấp dạng `<mã nông hộ>.nnn` (VAC-BR-04), không nhập, không sửa; không CodeKey (mã của hai hộ khác
// nhau không thể trùng vì mã nông hộ đã duy nhất không phân biệt hoa thường). Tên bắt buộc nhưng được trùng. Có CHỦ THỂ NÔNG HỘ (`household_id`) nên mang IHouseholdOwned:
// tài khoản liên kết chỉ thấy vườn của hộ mình (ADR-0179 quyết định 4.2); cột ghi lúc tạo, không đổi sau đó (VAC-BR-01, quyết định 4.3).
public sealed class Plot : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public const int NameMaxLength = 200;
    public const int LandTenureMaxLength = 100;
    public const int CodeMaxLength = 60;

    // numeric(12,4): tối đa 8 chữ số nguyên, 4 thập phân. numeric(8,2): 6 nguyên, 2 thập phân.
    public const decimal AreaMax = 99_999_999.9999m;
    public const decimal CapacityMax = 999_999.99m;
    public const int AreaScale = 4;
    public const int CapacityScale = 2;

    public Guid TenantId { get; init; }

    public Guid HouseholdId { get; private set; }

    // Do hệ thống cấp — BuildCode. Không sửa.
    public string Code { get; private set; } = string.Empty;

    public string Name { get; private set; } = string.Empty;

    public AdministrativeAddress Address { get; private set; } = null!;

    public decimal AreaHa { get; private set; }

    public decimal? ProductionAreaHa { get; private set; }

    public decimal? ProductionCapacity { get; private set; }

    public string? LandTenure { get; private set; }

    public DateOnly? LeaseExpiresOn { get; private set; }

    public bool IsActive { get; private set; } = true;

    // Concurrency token — cột hệ thống xmin của PostgreSQL. Chỉ EF ghi.
    public uint Version { get; private set; }

    private Plot()
    {
        // EF Core cần ctor không tham số.
    }

    // `<mã nông hộ>.nnn`: số thứ tự 3 chữ số, tăng dần theo SỐ VƯỜN ĐÃ TỪNG TẠO của hộ (kể cả đã xoá — không dùng lại số). Quá 999 thì tự dài ra, không cắt.
    public static string BuildCode(string householdCode, int sequence)
        => $"{householdCode.Trim()}.{sequence.ToString("D3", CultureInfo.InvariantCulture)}";

    public static Result<Plot> Create(
        Guid householdId,
        string householdCode,
        int sequence,
        string? name,
        AdministrativeAddress? address,
        decimal areaHa,
        decimal? productionAreaHa,
        decimal? productionCapacity,
        string? landTenure,
        DateOnly? leaseExpiresOn,
        bool isActive = true)
    {
        if (householdId == Guid.Empty || string.IsNullOrWhiteSpace(householdCode) || sequence < 1)
            return Result.Failure<Plot>(CatalogDomainErrors.ParentRequired);

        var plot = new Plot { HouseholdId = householdId, Code = BuildCode(householdCode, sequence) };
        var applied = plot.Apply(name, address, areaHa, productionAreaHa, productionCapacity, landTenure, leaseExpiresOn);
        if (applied.IsFailure)
            return Result.Failure<Plot>(applied.Error!);

        plot.IsActive = isActive;
        return Result.Success(plot);
    }

    // Sửa mọi ô TRỪ mã và chủ vườn. Thất bại thì KHÔNG đổi gì.
    public Result Update(
        string? name,
        AdministrativeAddress? address,
        decimal areaHa,
        decimal? productionAreaHa,
        decimal? productionCapacity,
        string? landTenure,
        DateOnly? leaseExpiresOn,
        bool isActive)
    {
        var applied = Apply(name, address, areaHa, productionAreaHa, productionCapacity, landTenure, leaseExpiresOn);
        if (applied.IsFailure)
            return applied;

        IsActive = isActive;
        return Result.Success();
    }

    // Xoá mềm — việc chặn "đang được dùng" (mùa vụ, công việc, nhật ký… các pha sau) là của handler.
    public void Remove() => IsDeleted = true;

    private Result Apply(
        string? name,
        AdministrativeAddress? address,
        decimal areaHa,
        decimal? productionAreaHa,
        decimal? productionCapacity,
        string? landTenure,
        DateOnly? leaseExpiresOn)
    {
        var normalizedName = TextNormalizer.CollapseWhitespace(name);
        if (normalizedName.Length == 0)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        if (address is null)
            return Result.Failure(AddressDomainErrors.ProvinceRequired);

        if (!IsValidArea(areaHa))
            return Result.Failure(PlotDomainErrors.AreaInvalid);

        if (productionAreaHa is { } production && !IsValidArea(production))
            return Result.Failure(PlotDomainErrors.AreaInvalid);

        if (productionAreaHa > areaHa)
            return Result.Failure(PlotDomainErrors.ProductionAreaExceedsArea);

        if (productionCapacity is { } capacity && !IsValidCapacity(capacity))
            return Result.Failure(PlotDomainErrors.CapacityInvalid);

        Name = normalizedName;
        Address = address;
        AreaHa = areaHa;
        ProductionAreaHa = productionAreaHa;
        ProductionCapacity = productionCapacity;
        LandTenure = TextNormalizer.NormalizeOptional(landTenure);
        LeaseExpiresOn = leaseExpiresOn;
        return Result.Success();
    }

    // Lớn hơn 0, tối đa 4 chữ số thập phân, vừa numeric(12,4) (VAC-BR-03).
    public static bool IsValidArea(decimal value)
        => value > 0 && value <= AreaMax && decimal.Round(value, AreaScale) == value;

    // Không âm, tối đa 2 chữ số thập phân, vừa numeric(8,2) (VAC-BR-08).
    public static bool IsValidCapacity(decimal value)
        => value >= 0 && value <= CapacityMax && decimal.Round(value, CapacityScale) == value;
}

public static class PlotDomainErrors
{
    public static readonly Error AreaInvalid = new(
        "NONGNGHIEP.PLOT.AREA_INVALID", "Diện tích phải là số lớn hơn 0, tối đa 4 chữ số thập phân.", ErrorType.BusinessRule);

    public static readonly Error ProductionAreaExceedsArea = new(
        "NONGNGHIEP.PLOT.PRODUCTION_AREA_EXCEEDS_AREA", "Diện tích sản xuất không được lớn hơn diện tích.", ErrorType.BusinessRule);

    public static readonly Error CapacityInvalid = new(
        "NONGNGHIEP.PLOT.CAPACITY_INVALID", "Năng lực sản xuất phải là số không âm, tối đa 2 chữ số thập phân.", ErrorType.BusinessRule);
}
