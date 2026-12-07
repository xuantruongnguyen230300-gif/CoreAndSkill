using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using FluentValidation;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Quy ước CHUNG của mọi danh mục (ADR-0177 quyết định 4.2; CH-BR-02…CH-BR-09): entity cơ sở, chuẩn hoá chữ, validator Mã/Tên, tham số danh sách, khuôn mã lỗi.
// Không cần Docker. Phần chạy trên PostgreSQL (index duy nhất, ràng buộc) nằm ở CanaryDatabaseTests.
public sealed class CatalogFoundationTests
{
    private static readonly Guid Tenant = Guid.NewGuid();

    // ---- CatalogEntity ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public void Create_TrimsTheCode_CollapsesTheNameWhitespace_AndKeepsAnUpperCaseCodeKey()
    {
        var entity = CanaryCatalog.Create(Tenant, "  lúa-01 ", "  Lúa   nước\tthường ").Value;

        entity.Code.ShouldBe("lúa-01", "CH-BR-05: chỉ bỏ khoảng trắng hai đầu, không đổi hoa thường");
        entity.CodeKey.ShouldBe("LÚA-01");
        entity.Name.ShouldBe("Lúa nước thường", "CH-BR-06: gộp khoảng trắng liên tiếp");
    }

    [Fact]
    public void ANewEntity_IsActive_Enterprise_WithoutALibraryKey()
    {
        var entity = CanaryCatalog.Create(Tenant, "A", "A").Value;

        entity.IsActive.ShouldBeTrue("CH-BR-02: bản mới mặc định Hoạt động");
        entity.Source.ShouldBe(CatalogSources.Enterprise);
        entity.LibraryKey.ShouldBeNull();
        entity.IsDeleted.ShouldBeFalse();
    }

    [Theory]
    [InlineData(null, "Tên", "NONGNGHIEP.CATALOG.CODE_REQUIRED")]
    [InlineData("   ", "Tên", "NONGNGHIEP.CATALOG.CODE_REQUIRED")]
    [InlineData("MA", null, "NONGNGHIEP.CATALOG.NAME_REQUIRED")]
    [InlineData("MA", " \t ", "NONGNGHIEP.CATALOG.NAME_REQUIRED")]
    public void CodeAndName_AreRequired(string? code, string? name, string expected)
    {
        var result = CanaryCatalog.Create(Tenant, code, name);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(expected);
        result.Error.Type.ShouldBe(ErrorType.BusinessRule);
    }

    [Fact]
    public void ARejectedRename_ChangesNothing()
    {
        var entity = CanaryCatalog.Create(Tenant, "MA", "Tên").Value;

        entity.Rename("MOI", "").IsFailure.ShouldBeTrue();

        entity.Code.ShouldBe("MA");
        entity.CodeKey.ShouldBe("MA");
        entity.Name.ShouldBe("Tên");
    }

    [Fact]
    public void ARename_RecomputesTheCodeKey()
    {
        var entity = CanaryCatalog.Create(Tenant, "MA", "Tên").Value;

        entity.Rename("ma-moi", "Tên mới").IsSuccess.ShouldBeTrue();

        entity.CodeKey.ShouldBe("MA-MOI");
    }

    [Fact]
    public void MarkInherited_SetsSourceAndLibraryKey_AndRejectsABlankKey()
    {
        var entity = CanaryCatalog.Create(Tenant, "MA", "Tên").Value;

        entity.MarkInherited("   ").Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.LIBRARY_KEY_REQUIRED");
        entity.Source.ShouldBe(CatalogSources.Enterprise);

        entity.MarkInherited(" crop-species/lua ").IsSuccess.ShouldBeTrue();
        entity.Source.ShouldBe(CatalogSources.Inherited);
        entity.LibraryKey.ShouldBe("crop-species/lua");
    }

    [Fact]
    public void Rename_NeverTouchesSourceOrLibraryKey_AdrQuyetDinh7()
    {
        var entity = CanaryCatalog.Create(Tenant, "MA", "Tên").Value;
        entity.MarkInherited("k");

        entity.Rename("MA2", "Tên 2");

        entity.Source.ShouldBe(CatalogSources.Inherited, "sửa bản kế thừa vẫn mang nguồn DN kế thừa (CH-BR-04)");
        entity.LibraryKey.ShouldBe("k");
    }

    [Fact]
    public void SetActive_AndRemove_ToggleTheFlags()
    {
        var entity = CanaryCatalog.Create(Tenant, "MA", "Tên").Value;

        entity.SetActive(false);
        entity.IsActive.ShouldBeFalse();

        entity.Remove();
        entity.IsDeleted.ShouldBeTrue();
    }

    [Fact]
    public void CatalogSources_AcceptsOnlyTheTwoValues()
    {
        CatalogSources.IsValid("ENTERPRISE").ShouldBeTrue();
        CatalogSources.IsValid("INHERITED").ShouldBeTrue();
        CatalogSources.IsValid("enterprise").ShouldBeFalse();
        CatalogSources.IsValid(null).ShouldBeFalse();
    }

    // ---- Gập chữ: không phân biệt hoa thường và dấu (CH-BR-09) --------------------------------------------------------------------------

    [Theory]
    [InlineData("Tây Ninh", "tay ninh")]
    [InlineData("ĐỒNG THÁP", "dong thap")]
    [InlineData("đậu nành", "dau nanh")]
    [InlineData("Lúa", "lua")]
    [InlineData(null, "")]
    [InlineData("", "")]
    public void Fold_StripsDiacriticsAndCase_IncludingTheLetterD(string? input, string expected)
        => TextFolding.Fold(input).ShouldBe(expected);

    // ---- Validator Mã / Tên ------------------------------------------------------------------------------------------------------------

    private sealed record CodeNameCommand(string Code, string Name);

    private sealed class CodeNameValidator : AbstractValidator<CodeNameCommand>
    {
        public CodeNameValidator()
        {
            RuleFor(x => x.Code).CodeRules();
            RuleFor(x => x.Name).NameRules();
        }
    }

    [Fact]
    public void CodeAndName_Whitespace_IsRequired_AndTooLong_IsMaxLength()
    {
        var validator = new CodeNameValidator();

        validator.Validate(new CodeNameCommand("  ", "")).Errors.Select(e => (e.PropertyName, e.ErrorCode)).Order()
            .ShouldBe([("Code", CommonErrors.Required.Code), ("Name", CommonErrors.Required.Code)]);

        validator.Validate(new CodeNameCommand(new string('a', 51), new string('b', 201))).Errors.Select(e => (e.PropertyName, e.ErrorCode)).Order()
            .ShouldBe([("Code", CommonErrors.MaxLength.Code), ("Name", CommonErrors.MaxLength.Code)]);

        validator.Validate(new CodeNameCommand(new string('a', 50), new string('b', 200))).IsValid.ShouldBeTrue();
    }

    // ---- Tham số danh sách chung -------------------------------------------------------------------------------------------------------

    private sealed record ListQuery(
        int Page = 1,
        int PageSize = 20,
        string? SortBy = null,
        bool SortDescending = false,
        string? SearchText = null,
        string? Source = null,
        bool? IsActive = null) : ICatalogListQuery;

    private sealed class ListQueryValidator(params string[] extra) : CatalogListQueryValidator<ListQuery>(extra);

    [Fact]
    public void TheListValidator_AcceptsTheDefaults_AndEverySharedSortColumnAndBothSources()
    {
        var validator = new ListQueryValidator();

        validator.Validate(new ListQuery()).IsValid.ShouldBeTrue();
        foreach (var sort in CatalogRules.SortByAllowlist)
            validator.Validate(new ListQuery(SortBy: sort)).IsValid.ShouldBeTrue(sort);
        validator.Validate(new ListQuery(Source: "ENTERPRISE")).IsValid.ShouldBeTrue();
        validator.Validate(new ListQuery(Source: "INHERITED", IsActive: false, PageSize: 200)).IsValid.ShouldBeTrue();
    }

    [Theory]
    [InlineData(0, 20, null, null, "Page")]
    [InlineData(1, 0, null, null, "PageSize")]
    [InlineData(1, 201, null, null, "PageSize")]
    [InlineData(1, 20, "Code", null, "SortBy")]
    [InlineData(1, 20, "khong-co", null, "SortBy")]
    [InlineData(1, 20, null, "enterprise", "Source")]
    [InlineData(1, 20, null, "KHAC", "Source")]
    public void TheListValidator_RejectsBadPagingSortAndSource_WithFormatCode(int page, int pageSize, string? sortBy, string? source, string field)
    {
        var errors = new ListQueryValidator().Validate(new ListQuery(page, pageSize, sortBy, false, null, source)).Errors;

        errors.Select(e => (e.PropertyName, e.ErrorCode)).ShouldBe([(field, CommonErrors.Format.Code)]);
    }

    [Fact]
    public void TheListValidator_CapsTheSearchText_AtOneHundred_AndTakesExtraSortColumns()
    {
        var validator = new ListQueryValidator("cropGroupName");

        validator.Validate(new ListQuery(SearchText: new string('x', 101))).Errors.Select(e => (e.PropertyName, e.ErrorCode))
            .ShouldBe([("SearchText", CommonErrors.MaxLength.Code)]);
        validator.Validate(new ListQuery(SortBy: "cropGroupName")).IsValid.ShouldBeTrue();
        new ListQueryValidator().Validate(new ListQuery(SortBy: "cropGroupName")).IsValid.ShouldBeFalse();
    }

    [Fact]
    public void SearchCriteria_DefaultsTheSortToCode()
    {
        var criteria = CatalogSearchCriteria.From(new ListQuery(Page: 2, PageSize: 50, SearchText: "lua", Source: "INHERITED", IsActive: true));

        criteria.ShouldBe(new CatalogSearchCriteria(2, 50, "code", false, "lua", "INHERITED", true));
    }

    // ---- Khuôn mã lỗi ---------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void TheSharedCodeTakenError_IsABusinessRule_CarryingTheCodeParam()
    {
        CatalogErrors.CodeTaken.Code.ShouldBe("NONGNGHIEP.CATALOG.CODE_TAKEN");
        CatalogErrors.CodeTaken.Type.ShouldBe(ErrorType.BusinessRule);
        CatalogErrors.CodeTaken.WithParams(("Code", "LUA")).Params["Code"].ShouldBe("LUA");
    }

    [Fact]
    public void EveryPublicErrorOfTheModule_MatchesTheCodeShape_AndNoCodeRepeats()
    {
        // Luật R3 (docs/RULES-BE.md): mã khớp khuôn `<MODULE>.<TÀI NGUYÊN>.<LÝ DO>` và duy nhất trong toàn hệ. Cổng của Core chỉ quét project Core —
        // đây là bản của module, quét hai assembly Domain và Application của nó.
        var errors = new[]
            {
                typeof(CatalogDomainErrors).Assembly,
                typeof(CatalogErrors).Assembly,
            }
            .SelectMany(a => a.GetTypes())
            .Where(t => t.IsAbstract && t.IsSealed && t.IsPublic)
            .SelectMany(t => t.GetFields(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Static))
            .Where(f => f.FieldType == typeof(Error))
            .Select(f => (Field: $"{f.DeclaringType!.Name}.{f.Name}", Error: (Error)f.GetValue(null)!))
            .ToList();

        errors.Count.ShouldBeGreaterThan(8, "T6: bộ dò phải thấy lỗi thật");
        errors.ShouldAllBe(e => System.Text.RegularExpressions.Regex.IsMatch(e.Error.Code, @"^NONGNGHIEP\.[A-Z_]+\.[A-Z_]+$"), "mã sai khuôn");
        errors.Select(e => e.Error.Code).Distinct().Count().ShouldBe(errors.Count, "mã lỗi lặp");
    }
}
