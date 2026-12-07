using System.Text.RegularExpressions;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Households;

// Sáu trường hồ sơ cá nhân của nông hộ cộng số điện thoại (P1-Q26) — tuỳ chọn hết. Gom một record để lệnh Thêm, Sửa và "tự sửa hồ sơ" dùng chung một danh sách.
public sealed record HouseholdProfile(
    string? Phone,
    string? Email,
    string? Gender,
    DateOnly? DateOfBirth,
    string? IdNumber,
    string? IdIssuePlace,
    DateOnly? IdIssueDate);

// Nông hộ — bảng nong_nghiep.household (spec/nong-nghiep/nong-ho/business-rules.md §5). Hộ sản xuất, thành viên của MỘT nhóm sản xuất tại một thời điểm (NH-BR-01);
// `ProductionGroupId` null chỉ khi hộ bị *Loại bỏ khỏi nhóm* — nhóm bắt buộc ở lệnh Thêm, Sửa do validator và handler giữ. Mã nhập tay, duy nhất trong đơn vị.
// `UserId` là liên kết tài khoản đăng nhập — id trần tới người dùng Core, KHÔNG khoá ngoại xuyên schema (ADR-0179 quyết định 1.1): "tài khoản Nông hộ" chỉ là thuộc tính
// suy ra từ dòng này. Số vườn, tổng diện tích, năng lực sản xuất TÍNH khi đọc (NH-BR-03…05), không cột.
// Chủ thể của chính nó — bộ lọc `HouseholdScope` đọc theo `Id` (ca riêng, không interface — ADR-0179 quyết định 4.2).
public sealed partial class Household : OrganizationEntity
{
    public const int PhoneMaxLength = 20;
    public const int EmailMaxLength = 200;
    public const int IdNumberMaxLength = 20;
    public const int IdIssuePlaceMaxLength = 200;
    public const int GenderMaxLength = 10;

    public const string Male = "MALE";
    public const string Female = "FEMALE";

    // Giới tính: đúng hai giá trị (NH-AC-02.5c); nhận cả nhãn `Nam`, `Nữ` (gập dấu: `nam`, `nu`).
    public static readonly FixedChoices Genders = new((Male, "nam"), (Female, "nu"));

    public string? Phone { get; private set; }

    public string? Email { get; private set; }

    public string? Gender { get; private set; }

    public DateOnly? DateOfBirth { get; private set; }

    public string? IdNumber { get; private set; }

    public string? IdIssuePlace { get; private set; }

    public DateOnly? IdIssueDate { get; private set; }

    public Guid? ProductionGroupId { get; private set; }

    public AdministrativeAddress Address { get; private set; } = null!;

    public Guid? UserId { get; private set; }

    private Household()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<Household> Create(
        string? code,
        string? name,
        HouseholdProfile profile,
        Guid? productionGroupId,
        AdministrativeAddress? address,
        Guid? userId,
        bool isActive = true)
    {
        ArgumentNullException.ThrowIfNull(profile);

        if (productionGroupId is null || productionGroupId == Guid.Empty)
            return Result.Failure<Household>(CatalogDomainErrors.ParentRequired);

        var household = new Household();

        var coded = household.SetCodeAndName(code, name);
        if (coded.IsFailure)
            return Result.Failure<Household>(coded.Error!);

        var applied = household.ApplyProfile(profile, address);
        if (applied.IsFailure)
            return Result.Failure<Household>(applied.Error!);

        household.ProductionGroupId = productionGroupId;
        household.UserId = userId;
        household.SetActive(isActive);
        return Result.Success(household);
    }

    // Nhân viên sửa mọi ô. Nhóm bắt buộc (NH-BR-01, NH-AC-02.5d): hộ đang `—` phải được chọn nhóm mới lưu được. Thất bại thì KHÔNG đổi gì.
    public Result Update(
        string? code,
        string? name,
        HouseholdProfile profile,
        Guid? productionGroupId,
        AdministrativeAddress? address,
        Guid? userId,
        bool isActive)
    {
        ArgumentNullException.ThrowIfNull(profile);

        if (productionGroupId is null || productionGroupId == Guid.Empty)
            return Result.Failure(CatalogDomainErrors.ParentRequired);

        // Kiểm trên bản nháp để thất bại không để lại nửa vời: hai bước dưới đều tự kiểm trước khi gán, nhưng mã và hồ sơ đặt ở hai chỗ.
        if (TextNormalizer.TrimCode(code).Length == 0)
            return Result.Failure(CatalogDomainErrors.CodeRequired);

        var applied = ApplyProfile(profile, address, name);
        if (applied.IsFailure)
            return applied;

        SetCodeAndName(code, name);
        ProductionGroupId = productionGroupId;
        UserId = userId;
        SetActive(isActive);
        return Result.Success();
    }

    // Tự sửa hồ sơ của mình (NH-AC-05.12, P1-Q34): chỉ Tên, SĐT, E-mail, Giới tính, Ngày sinh, CCCD, Nơi cấp, Ngày cấp, địa chỉ — KHÔNG mã, nhóm, tài khoản, Hoạt động.
    public Result UpdateOwnProfile(string? name, HouseholdProfile profile, AdministrativeAddress? address)
    {
        ArgumentNullException.ThrowIfNull(profile);

        var applied = ApplyProfile(profile, address, name);
        if (applied.IsFailure)
            return applied;

        SetName(name);
        return Result.Success();
    }

    // Loại bỏ khỏi nhóm (NH-US-04): hộ và vườn giữ nguyên, chỉ bỏ liên kết nhóm.
    public void RemoveFromGroup() => ProductionGroupId = null;

    // Gán lại liên kết tài khoản khi người dùng đổi (null = gỡ).
    public void LinkUser(Guid? userId) => UserId = userId;

    // Chuẩn hoá và kiểm hồ sơ + địa chỉ (+ tên nếu có). Thất bại thì KHÔNG gán gì.
    private Result ApplyProfile(HouseholdProfile profile, AdministrativeAddress? address, string? nameToCheck = null)
    {
        if (nameToCheck is not null && TextNormalizer.CollapseWhitespace(nameToCheck).Length == 0)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        if (address is null)
            return Result.Failure(AddressDomainErrors.ProvinceRequired);

        var phone = TextNormalizer.NormalizeOptional(profile.Phone);
        if (phone is not null && !IsValidPhone(phone))
            return Result.Failure(HouseholdDomainErrors.PhoneInvalid);

        var email = TextNormalizer.NormalizeOptional(profile.Email);
        if (email is not null && !IsValidEmail(email))
            return Result.Failure(HouseholdDomainErrors.EmailInvalid);

        string? gender = null;
        if (!string.IsNullOrWhiteSpace(profile.Gender))
        {
            if (!Genders.TryNormalize(profile.Gender, out var genderCode))
                return Result.Failure(HouseholdDomainErrors.GenderInvalid);

            gender = genderCode;
        }

        Phone = phone;
        Email = email;
        Gender = gender;
        DateOfBirth = profile.DateOfBirth;
        IdNumber = TextNormalizer.NormalizeOptional(profile.IdNumber);
        IdIssuePlace = TextNormalizer.NormalizeOptional(profile.IdIssuePlace);
        IdIssueDate = profile.IdIssueDate;
        Address = address;
        return Result.Success();
    }

    // 10 chữ số bắt đầu bằng 0 (P1-Q26, NH-AC-02.5).
    public static bool IsValidPhone(string? phone) => phone is not null && PhoneShape().IsMatch(phone);

    // Dạng `ten@mien.xx`, tối đa 200 ký tự.
    public static bool IsValidEmail(string? email) => email is not null && email.Length <= EmailMaxLength && EmailShape().IsMatch(email);

    [GeneratedRegex(@"^0\d{9}$")]
    private static partial Regex PhoneShape();

    [GeneratedRegex(@"^[^@\s]+@[^@\s]+\.[^@\s]+$")]
    private static partial Regex EmailShape();
}

public static class HouseholdDomainErrors
{
    public static readonly Error PhoneInvalid = new(
        "NONGNGHIEP.HOUSEHOLD.PHONE_INVALID", "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.", ErrorType.BusinessRule);

    public static readonly Error EmailInvalid = new(
        "NONGNGHIEP.HOUSEHOLD.EMAIL_INVALID", "E-mail không đúng định dạng.", ErrorType.BusinessRule);

    public static readonly Error GenderInvalid = new(
        "NONGNGHIEP.HOUSEHOLD.GENDER_INVALID", "Giới tính chỉ nhận Nam hoặc Nữ.", ErrorType.BusinessRule);
}
