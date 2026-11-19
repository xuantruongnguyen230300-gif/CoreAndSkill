using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Core.UnitTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Import;

// Cột suy từ lệnh tạo (ADR-0158 quyết định 1, 35), kiểm lúc khởi động, phần trình bày (7), tệp mẫu (6, 41).
public class ImportTemplateAndConversionTests
{
    // ---- Cột suy từ lệnh ---------------------------------------------------------------------------------------

    [Fact]
    public void Shape_EveryConstructorParameter_BecomesAColumn_KeyedByTheCamelCaseName_InParameterOrder()
    {
        var shape = ImportCommandShape.Of(new ScriptedImportDefinition());

        shape.Fields.Select(f => f.Key).ShouldBe(["email", "name", "birthDate", "gender", "active", "className"]);
        shape.Fields.Select(f => f.Kind).ShouldBe(
        [
            ImportFieldKind.Text, ImportFieldKind.Text, ImportFieldKind.Date, ImportFieldKind.Choice, ImportFieldKind.Boolean, ImportFieldKind.Lookup,
        ]);
        shape.Fields.Single(f => f.Key == "gender").ChoiceCodes.ShouldBe(["male", "female"]);
    }

    [Fact]
    public void Shape_ANonNullableParameterIsRequired_ANullableOneIsOptional_AndTheExcludedOneIsNotAColumn()
    {
        var shape = ImportCommandShape.Of(new ScriptedImportDefinition());

        shape.Fields.Where(f => f.Required).Select(f => f.Key).ShouldBe(["email"]);
        shape.Fields.ShouldNotContain(f => f.Property == "Note");
        shape.ExcludedIndexes.ShouldBe([6]);
    }

    [Fact]
    public void Check_AParameterOfATypeThatCannotBeConverted_WithoutAnException_IsAProblem_SoTheHostWillNotStart()
    {
        var problems = ImportDefinitionCheck.Problems([new UnsupportedDefinition()]);

        var problem = problems.ShouldHaveSingleItem();
        problem.Code.ShouldBe(ImportDefinitionProblemCodes.UnsupportedParameterType);
        problem.Params["property"].ShouldBe("Tags");
    }

    [Fact]
    public void Check_TheSameParameter_Excluded_IsNotAProblem()
        => ImportDefinitionCheck.Problems([new UnsupportedDefinition(excludeTags: true)]).ShouldBeEmpty();

    [Fact]
    public void Check_AValidDefinition_HasNoProblem_AndDuplicateTypesAreOne()
    {
        ImportDefinitionCheck.Problems([new ScriptedImportDefinition()]).ShouldBeEmpty();
        var duplicate = ImportDefinitionCheck.Problems([new ScriptedImportDefinition(), new ScriptedImportDefinition()])
            .ShouldHaveSingleItem();
        duplicate.Code.ShouldBe(ImportDefinitionProblemCodes.DuplicateType);
        duplicate.Params["definition"].ShouldBe("x.import");
        duplicate.Params["count"].ShouldBe("2");
    }

    // ---- Phần trình bày ----------------------------------------------------------------------------------------

    [Fact]
    public void Presentation_Parse_ReadsLabelsOptionsAndDateFormat_AndKeepsTheKeysAsSent()
    {
        var parsed = ImportPresentation.Parse(
            """{"labels":{"email":"Địa chỉ thư"},"options":{"gender":{"male":"Nam"}},"dateFormat":"dd/MM/yyyy"}""");

        parsed.IsSuccess.ShouldBeTrue();
        parsed.Value!.Labels!["email"].ShouldBe("Địa chỉ thư");
        parsed.Value.Options!["gender"]["male"].ShouldBe("Nam");
        parsed.Value.DateFormat.ShouldBe("dd/MM/yyyy");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void Presentation_Parse_AbsentIsNull_NotAnError(string? json)
    {
        var parsed = ImportPresentation.Parse(json);

        parsed.IsSuccess.ShouldBeTrue();
        parsed.Value.ShouldBeNull();
    }

    [Fact]
    public void Presentation_Parse_BrokenJson_IsAnErrorOnPresentation_WithoutEchoingIt()
    {
        var parsed = ImportPresentation.Parse("{ không phải json");

        parsed.Error!.Code.ShouldBe(CommonErrors.ValidationFailed.Code);
        parsed.Error.FieldErrors["Presentation"].ShouldHaveSingleItem();
        parsed.Error.MessageTemplate.ShouldNotContain("json");
    }

    // ---- Tệp mẫu -----------------------------------------------------------------------------------------------

    [Fact]
    public async Task Template_WritesOneHeaderRowOfTheLabels_TextColumnsFormattedAsText_AndNoExampleRow()
    {
        var writers = new CapturingWriterFactory();
        var presentation = new ImportPresentation(
            new Dictionary<string, string> { ["email"] = "Địa chỉ thư", ["birthDate"] = "Ngày sinh" }, null, null);

        var result = await new GetImportTemplateQueryHandler([new ScriptedImportDefinition()], writers)
            .Handle(new GetImportTemplateQuery("x.import", presentation), default);

        result.IsSuccess.ShouldBeTrue();
        await result.Value.WriteToAsync(new MemoryStream(), default);

        writers.Format.ShouldBe(TabularFormat.Xlsx);
        writers.Rows.ShouldHaveSingleItem().ShouldBe(
            ["Địa chỉ thư", "name", "Ngày sinh", "gender", "active", "className"], "tiêu đề là nhãn đã gửi, vắng nhãn thì khoá; đúng một dòng");
        writers.ColumnFormats.ShouldBe(
        [
            TabularColumnFormat.Text, TabularColumnFormat.Text, TabularColumnFormat.General, TabularColumnFormat.General,
            TabularColumnFormat.General, TabularColumnFormat.Text,
        ]);
        writers.Completed.ShouldBeTrue();
        result.Value.FileName.ShouldBe("x-mau-nhap.xlsx", "tiền tố tên tệp của tài nguyên + `-mau-nhap.xlsx`, không ngày giờ");
        result.Value.ContentType.ShouldContain("spreadsheetml.sheet");
    }

    [Fact]
    public async Task Template_WithoutAPresentation_UsesTheColumnKeys()
    {
        var writers = new CapturingWriterFactory();

        var result = await new GetImportTemplateQueryHandler([new ScriptedImportDefinition()], writers)
            .Handle(new GetImportTemplateQuery("x.import"), default);
        await result.Value.WriteToAsync(new MemoryStream(), default);

        writers.Rows.Single().ShouldBe(["email", "name", "birthDate", "gender", "active", "className"]);
    }

    [Fact]
    public async Task Template_ABadPresentation_IsAValidationErrorOnPresentation()
    {
        var presentation = new ImportPresentation(new Dictionary<string, string> { ["khongCo"] = "X" }, null, null);

        var result = await new GetImportTemplateQueryHandler([new ScriptedImportDefinition()], new CapturingWriterFactory())
            .Handle(new GetImportTemplateQuery("x.import", presentation), default);

        result.Error!.FieldErrors["Presentation"].ShouldHaveSingleItem();
    }

    [Theory]
    [InlineData("email")]
    [InlineData("EMAIL")]
    [InlineData("Địa chỉ thư")]
    [InlineData("  ")]
    public async Task Template_AnErrorColumnLabelThatClashesWithAColumnOrIsBlank_IsAValidationErrorOnPresentation(string errorColumn)
    {
        var presentation = new ImportPresentation(
            new Dictionary<string, string> { ["email"] = "Địa chỉ thư" }, null, null, ErrorColumn: errorColumn);

        var result = await new GetImportTemplateQueryHandler([new ScriptedImportDefinition()], new CapturingWriterFactory())
            .Handle(new GetImportTemplateQuery("x.import", presentation), default);

        result.Error!.FieldErrors["Presentation"].ShouldHaveSingleItem();
    }

    [Fact]
    public async Task Template_AnErrorColumnLabelOfItsOwn_IsValid_AndIsNotAColumnOfTheTemplate()
    {
        var writers = new CapturingWriterFactory();
        var result = await new GetImportTemplateQueryHandler([new ScriptedImportDefinition()], writers)
            .Handle(new GetImportTemplateQuery("x.import", new ImportPresentation(null, null, null, ErrorColumn: "Lỗi")), default);
        await result.Value.WriteToAsync(new MemoryStream(), default);

        writers.Rows.Single().ShouldNotContain("Lỗi", "cột lỗi chỉ có ở tệp dòng lỗi, không ở tệp mẫu");
    }

    [Fact]
    public async Task Template_UnknownType_IsRejected()
    {
        var result = await new GetImportTemplateQueryHandler([new ScriptedImportDefinition()], new CapturingWriterFactory())
            .Handle(new GetImportTemplateQuery("khong.co"), default);

        result.Error!.Code.ShouldBe(ImportErrors.UnknownType.Code);
    }

    // ---- Đổi kiểu một dòng -------------------------------------------------------------------------------------

    private static ImportRowPlan Plan(string[] headers, ImportPresentation? presentation, params (string, string?)[] cells)
    {
        var session = ImportSession.Create(new ScriptedImportDefinition(), presentation, headers).Value;
        return session.Plan(FakeTabularReader.Row(5, cells));
    }

    [Fact]
    public void Plan_EveryKind_ComesBackTypedInTheCommand()
    {
        var plan = Plan(
            ["Email", "Name", "BirthDate", "Gender", "Active"], null,
            ("Email", "a@vd.vn"), ("Name", "An"), ("BirthDate", "2026-11-17"), ("Gender", "female"), ("Active", "TRUE"));

        plan.Issues.ShouldBeEmpty();
        var command = plan.Command.ShouldBeOfType<ScriptedCommand>();
        command.Email.ShouldBe("a@vd.vn");
        command.BirthDate.ShouldBe(new DateOnly(2026, 11, 17));
        command.Gender.ShouldBe(ScriptedGender.Female);
        command.Active.ShouldBe(true);
    }

    [Fact]
    public void Plan_AnExcelDateAtMidnight_IsADate()
    {
        var plan = Plan(["Email", "BirthDate"], null, ("Email", "a@vd.vn"), ("BirthDate", "2026-01-31T00:00:00"));

        plan.Command.ShouldBeOfType<ScriptedCommand>().BirthDate.ShouldBe(new DateOnly(2026, 1, 31));
    }

    [Fact]
    public void Plan_ABlankRequiredCell_IsRequired_OnThatColumn_AndNoCommandIsBuilt()
    {
        var plan = Plan(["Email"], null, ("Email", null));

        plan.Command.ShouldBeNull();
        plan.Issues.ShouldHaveSingleItem().ShouldBe(ImportRowIssue.Of("email", CommonErrors.Required));
    }

    [Theory]
    [InlineData("BirthDate", "17/11/2026")]
    [InlineData("BirthDate", "2026-11-17T08:00:00")]
    [InlineData("Active", "có")]
    [InlineData("Gender", "khac")]
    public void Plan_AValueThatDoesNotParseAsItsKind_IsFormat_OnThatColumn(string column, string raw)
    {
        var plan = Plan(["Email", column], null, ("Email", "a@vd.vn"), (column, raw));

        plan.Command.ShouldBeNull();
        plan.Issues.ShouldHaveSingleItem().Code.ShouldBe(CommonErrors.Format.Code);
    }

    [Fact]
    public void Plan_EveryBadColumnIsReported_NotOnlyTheFirst()
    {
        var plan = Plan(["Email", "BirthDate"], null, ("Email", null), ("BirthDate", "sai"));

        plan.Issues.Select(i => i.Field).ShouldBe(["email", "birthDate"]);
    }

    [Fact]
    public void Plan_ANumberInATextColumn_ReadsAsItsDigits_TheServerDoesNotAddTheLostLeadingZero()
    {
        var plan = Plan(["Email", "Name"], null, ("Email", "123"), ("Name", "7"));

        plan.Command.ShouldBeOfType<ScriptedCommand>().Email.ShouldBe("123");
    }

    [Fact]
    public void Plan_TheDefaultOfAnOptionalCell_IsNull_AndTheExcludedParameterGetsItsOwnDefault()
    {
        var plan = Plan(["Email"], null, ("Email", "a@vd.vn"));

        var command = plan.Command.ShouldBeOfType<ScriptedCommand>();
        command.Name.ShouldBeNull();
        command.Gender.ShouldBeNull();
        command.Note.ShouldBe(string.Empty);
    }

    // ---- Khớp tiêu đề ------------------------------------------------------------------------------------------

    [Fact]
    public void Session_MatchesByKeyOrLabel_ComparingCaseInsensitivelyAfterTrimming_AndIgnoresTheRest()
    {
        var presentation = new ImportPresentation(new Dictionary<string, string> { ["email"] = "Địa chỉ thư" }, null, null);

        var session = ImportSession.Create(new ScriptedImportDefinition(), presentation, [" ĐỊA CHỈ THƯ ", "NAME", "Khối", "Ngày tạo"]);

        session.IsSuccess.ShouldBeTrue();
        session.Value.IgnoredColumns.ShouldBe(["Khối", "Ngày tạo"]);
    }

    [Fact]
    public void Session_ColumnOrderIsFree_AndMissingRequiredOrDuplicatedAreMismatch()
    {
        ImportSession.Create(new ScriptedImportDefinition(), null, ["name", "email"]).IsSuccess.ShouldBeTrue();

        var missing = ImportSession.Create(new ScriptedImportDefinition(), null, ["name"]);
        missing.Error!.Params["MissingColumns"].ShouldBe("email");
        missing.Error.Params.ContainsKey("DuplicateColumns").ShouldBeFalse();

        var duplicated = ImportSession.Create(new ScriptedImportDefinition(), null, ["email", "EMAIL"]);
        duplicated.Error!.Params["DuplicateColumns"].ShouldBe("email");
        duplicated.Error.Params.ContainsKey("MissingColumns").ShouldBeFalse();
    }

    // ---- Định nghĩa không hợp lệ cho các test kiểm lúc khởi động -----------------------------------------------

    // Một lệnh tạo có một tham số danh sách — kiểu Core chưa đổi được từ một ô.
    internal sealed record UnsupportedCommand(string Code, IReadOnlyList<Guid> Tags) : ICommand;

    private sealed class UnsupportedDefinition(bool excludeTags = false) : ImportDefinition<UnsupportedCommand>
    {
        public override string Type => "x.unsupported";

        public override string FileNamePrefix => "x";

        public override IReadOnlyCollection<string> ExcludedProperties { get; } = excludeTags ? [nameof(UnsupportedCommand.Tags)] : [];

        public override string NaturalKey(ImportRawRow row) => row.GetRaw("code") ?? $"row:{row.RowNumber}";

        public override Task<IReadOnlySet<string>> FindExistingKeysAsync(IReadOnlyCollection<string> naturalKeys, CancellationToken ct)
            => Task.FromResult<IReadOnlySet<string>>(new HashSet<string>());
    }
}
