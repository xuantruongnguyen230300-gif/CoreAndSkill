using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Configuration;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.UnitTests.Support;
using FluentValidation;
using Microsoft.Extensions.Options;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Export;

// Lưới an toàn của khung xuất: khoá `columns` lạ / lặp là 400 CORE.VALIDATION.FAILED + fieldErrors["Columns"] = [CORE.VALIDATION.FORMAT] —
// cùng hình dạng với lỗi của validator tài nguyên (ExportRuleBuilderExtensions.ExportColumns), kể cả khi một lệnh xuất quên gọi rule đó.
public class ExportExecutorColumnsTests
{
    private static readonly DateTimeOffset Now = new(2026, 11, 24, 3, 4, 5, TimeSpan.Zero);

    private sealed record Row(string Id, string Name);

    private static readonly ExportDefinition<Row> Definition = new(
        "rows", "test.row.export", "test.row",
        new ExportColumn<Row>("id", "Id", r => r.Id),
        new ExportColumn<Row>("name", "Name", r => r.Name));

    private readonly IAuditTrail _audit = Substitute.For<IAuditTrail>();
    private readonly CapturingWriterFactory _writers = new();

    private ExportExecutor Executor()
        => new(_writers, _audit, Options.Create(new CoreExportOptions { MaxRows = 100 }), new FixedTimeProvider(Now));

    private Task<Result<ExportFile>> RunAsync(IReadOnlyList<string>? columns)
        => Executor().ExecuteAsync(
            Definition,
            new ExportRequest(ExportFormats.Csv, columns),
            [],
            _ => Task.FromResult(1),
            (_, _) => Stream(new Row("1", "An")),
            default);

    private static async IAsyncEnumerable<Row> Stream(params Row[] rows)
    {
        await Task.CompletedTask;
        foreach (var row in rows)
            yield return row;
    }

    private sealed record ExportShaped(IReadOnlyList<string>? Columns);

    private sealed class ExportShapedValidator : AbstractValidator<ExportShaped>
    {
        public ExportShapedValidator() => RuleFor(x => x.Columns).ExportColumns(Definition.ColumnKeys);
    }

    [Fact]
    public async Task ExecuteAsync_AnUnknownColumnKey_IsA400ValidationFailureOnColumns_NotAKeyNotFoundException()
    {
        var result = await RunAsync(["abc"]);

        result.IsFailure.ShouldBeTrue();
        AssertColumnsFormatError(result.Error!);
        _audit.ReceivedCalls().ShouldBeEmpty("không xuất được thì không có dòng nhật ký 'đã xuất'");
    }

    [Fact]
    public async Task ExecuteAsync_ADuplicateColumnKey_IsA400ValidationFailureOnColumns()
    {
        var result = await RunAsync(["id", "id"]);

        result.IsFailure.ShouldBeTrue();
        AssertColumnsFormatError(result.Error!);
        _audit.ReceivedCalls().ShouldBeEmpty();
    }

    [Fact]
    public async Task ExecuteAsync_AKnownColumnKeyBesideAnUnknownOne_IsStillRejected()
    {
        var result = await RunAsync(["id", "abc"]);

        AssertColumnsFormatError(result.Error!);
    }

    [Fact]
    public async Task ExecuteAsync_ValidColumns_WritesThemInTheRequestedOrder_AndAuditsOnce()
    {
        var result = await RunAsync(["name", "id"]);

        result.IsSuccess.ShouldBeTrue();
        using var buffer = new MemoryStream();
        await result.Value.WriteToAsync(buffer, default);
        _writers.Rows[0].ShouldBe(["Name", "Id"]);
        _writers.Rows[1].ShouldBe(["An", "1"]);
        _audit.ReceivedCalls().Count().ShouldBe(1);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task ExecuteAsync_AbsentOrEmptyColumns_MeansAllColumnsInDefaultOrder(bool absent)
    {
        var result = await RunAsync(absent ? null : Array.Empty<string>());

        result.IsSuccess.ShouldBeTrue();
        using var buffer = new MemoryStream();
        await result.Value.WriteToAsync(buffer, default);
        _writers.Rows[0].ShouldBe(["Id", "Name"]);
    }

    // Cùng đầu vào xấu, hai nơi (validator tài nguyên, khung xuất) → cùng mã gốc, cùng khoá, cùng mã field: client không thấy khác biệt.
    [Theory]
    [InlineData("abc")]
    [InlineData("id", "id")]
    public async Task ExecutorError_HasTheSameShape_AsTheResourceValidatorFailure(params string[] columns)
    {
        var validation = await new ExportShapedValidator().ValidateAsync(new ExportShaped(columns));
        var failure = validation.Errors.Single();

        var error = (await RunAsync(columns)).Error!;

        error.FieldErrors.Keys.ShouldBe([failure.PropertyName]);
        error.FieldErrors[failure.PropertyName].Select(f => f.Code).ShouldBe([failure.ErrorCode]);
        error.Code.ShouldBe(CommonErrors.ValidationFailed.Code);
    }

    private static void AssertColumnsFormatError(Error error)
    {
        error.Code.ShouldBe(CommonErrors.ValidationFailed.Code);
        error.Type.ShouldBe(ErrorType.Validation);
        error.FieldErrors.Keys.ShouldBe(["Columns"]);
        var field = error.FieldErrors["Columns"].ShouldHaveSingleItem();
        field.Code.ShouldBe(CommonErrors.Format.Code);
        field.Params.ShouldBeEmpty();
    }
}
