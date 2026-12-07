using System.Reflection;
using CoreAndSkill.ArchTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.ArchTests;

// B17 (vế "lệnh xuất") — docs/RULES-BE.md; lý do và kịch bản hỏng ở đầu Support/ExportCommandTransactionScanner.cs. Lệnh xuất là
// ICommand<ExportFile> thì TransactionBehavior bọc và lưu dòng nhật ký xuất; là IQuery<ExportFile> thì tệp tải về được còn dòng nhật ký mất.
//
// Tầm quét: assembly Core mang handler (Application, Infrastructure, Web), host, và MỌI assembly module.
//
// T12:cap-xanh-do — mỗi ca Detector_* kỳ vọng XANH có cặp ĐỎ đi qua cùng phép dò, dựng từ CÙNG khuôn nguồn (RequestAssembly) và khác đúng một
// đối số; chú thích "cặp đỏ:" ngay trên ca xanh nói cặp ở đâu.
public class ExportCommandTransactionTests
{
    private const string ExportFile = ExportCommandTransactionScanner.ExportFileType;
    private const string Executor = ExportCommandTransactionScanner.ExecutorType;

    private static readonly Assembly[] ProductAssemblies =
    [
        ArchitectureFixture.ApplicationAssembly,
        ArchitectureFixture.InfrastructureAssembly,
        ArchitectureFixture.WebAssembly,
        ArchitectureFixture.HostAssembly,
    ];

    // ------------------------------------------------------------------ luật thật

    [Fact]
    public void ExportHandlers_RequestMustBe_CommandOfExportFile()
    {
        ExportCommandTransactionScanner.FindViolations([.. ProductAssemblies, .. ExportCommandTransactionScanner.ModuleAssemblies()])
            .ShouldBeEmpty();
    }

    // T6 — tập handler xuất không rỗng và chạm handler THẬT của Core.
    [Fact]
    public void ExportHandlers_RequestMustBe_CommandOfExportFile_ScansARealCoreExportHandler()
    {
        ExportCommandTransactionScanner.FindExportHandlers(ProductAssemblies).Select(t => t.Name).ShouldContain("ExportUsersCommandHandler");
    }

    // T6 cho tầm module: repo có mã module sản phẩm thì phải nạp được ít nhất một assembly module; và nếu mã module có nhắc ExportExecutor thì tập
    // handler xuất phải chứa ít nhất một kiểu từ assembly module — nếu không, chốt xanh vì không nhìn module (khuôn của R8 và T9).
    [Fact]
    public void ExportHandlers_RequestMustBe_CommandOfExportFile_ReachesTheModuleAssemblies()
    {
        var moduleSources = ProductSourceFiles.Modules();
        if (moduleSources.Count == 0)
            return;

        var moduleAssemblies = ExportCommandTransactionScanner.ModuleAssemblies();
        moduleAssemblies.ShouldNotBeEmpty(
            "src/BE/Modules/ có mã sản phẩm mà không nạp được assembly module nào cạnh ArchTests — chốt B17 không nhìn thấy handler xuất của module.");

        if (!moduleSources.Any(f => File.ReadAllText(f).Contains("ExportExecutor", StringComparison.Ordinal)))
            return;

        ExportCommandTransactionScanner.FindExportHandlers(moduleAssemblies)
            .ShouldNotBeEmpty("mã module nhắc ExportExecutor nhưng không handler xuất nào của module lọt vào tập quét.");
    }

    // ------------------------------------------------------------------ Detector_B17_*

    [Theory]
    [InlineData("IQueryOfExportFile")]
    [InlineData("Marker")]
    [InlineData("CommandOfInt")]
    [InlineData("CommandOfExportFileLookalike")]
    public void Detector_B17_Catches_ExportHandlerWhoseRequestIsNotCommandOfExportFile(string requestKind)
    {
        var assembly = RequestAssembly("FakeB17Catches", requestKind, Executor);

        ExportCommandTransactionScanner.FindViolations([assembly]).ShouldHaveSingleItem().ShouldContain("ExportReportHandler");
    }

    // Đúng hình dạng thật của mọi handler xuất hiện có.
    // Cặp đỏ: Detector_B17_Catches_ExportHandlerWhoseRequestIsNotCommandOfExportFile("IQueryOfExportFile") — cùng khuôn, cùng tham số
    // ExportExecutor, khác đúng kiểu request.
    [Fact]
    public void Detector_B17_Ignores_ExportHandlerWhoseRequestIsCommandOfExportFile()
    {
        var assembly = RequestAssembly("FakeB17IgnoresCommand", "CommandOfExportFile", Executor);

        ExportCommandTransactionScanner.FindViolations([assembly]).ShouldBeEmpty();
        ExportCommandTransactionScanner.FindExportHandlers([assembly]).ShouldHaveSingleItem();
    }

    // Handler của query thường (không nhận ExportExecutor) không thuộc luật.
    // Cặp đỏ: Detector_B17_Catches_ExportHandlerWhoseRequestIsNotCommandOfExportFile("IQueryOfExportFile") — cùng khuôn, cùng request, khác
    // đúng kiểu tham số constructor.
    [Fact]
    public void Detector_B17_Ignores_QueryHandlerThatDoesNotTakeTheExecutor()
    {
        var assembly = RequestAssembly("FakeB17IgnoresPlain", "IQueryOfExportFile", "Fake.IOther");

        ExportCommandTransactionScanner.FindViolations([assembly]).ShouldBeEmpty();
        ExportCommandTransactionScanner.FindExportHandlers([assembly]).ShouldBeEmpty();
    }

    // Executor lồng trong generic vẫn bị bắt (Lazy<ExportExecutor>).
    [Fact]
    public void Detector_B17_Catches_ExecutorNestedInAGeneric_OnAQueryRequest()
    {
        var assembly = RequestAssembly("FakeB17Nested", "IQueryOfExportFile", $"System.Lazy<{Executor}>");

        ExportCommandTransactionScanner.FindViolations([assembly]).ShouldHaveSingleItem();
    }

    // Cặp đỏ: Detector_B17_Catches_ExecutorNestedInAGeneric_OnAQueryRequest — cùng khuôn, cùng tham số Lazy<ExportExecutor>, khác đúng kiểu request.
    [Fact]
    public void Detector_B17_Ignores_ExecutorNestedInAGeneric_OnACommandOfExportFileRequest()
    {
        var assembly = RequestAssembly("FakeB17NestedOk", "CommandOfExportFile", $"System.Lazy<{Executor}>");

        ExportCommandTransactionScanner.FindViolations([assembly]).ShouldBeEmpty();
        ExportCommandTransactionScanner.FindExportHandlers([assembly]).ShouldHaveSingleItem();
    }

    // ------------------------------------------------------------------ khuôn nguồn

    // Khuôn chung: một handler nhận MỘT tham số constructor kiểu parameterType, xử lý request thuộc loại requestKind. Assembly tổng hợp tự khai các
    // kiểu mốc cùng TÊN ĐẦY ĐỦ với kiểu thật (IRequestHandler của MediatR; ICommand<T>, ExportExecutor, ExportFile của Core) — phép dò khớp theo
    // tên. Tên có thật hay không do ExportHandlers_..._ScansARealCoreExportHandler canh (đổi tên kiểu thật thì tập quét rỗng, ca đó đỏ).
    private static Assembly RequestAssembly(string name, string requestKind, string parameterType)
    {
        var requestDeclaration = requestKind switch
        {
            "CommandOfExportFile" => $"public sealed class ExportReport : CoreAndSkill.Core.Application.Common.Cqrs.ICommand<{ExportFile}> {{ }}",
            "CommandOfInt" => "public sealed class ExportReport : CoreAndSkill.Core.Application.Common.Cqrs.ICommand<int> { }",
            "IQueryOfExportFile" => $"public sealed class ExportReport : CoreAndSkill.Core.Application.Common.Cqrs.IQuery<{ExportFile}> {{ }}",
            "CommandOfExportFileLookalike" => "public sealed class ExportReport : Fake.ICommand<Fake.ExportFile> { }",
            _ => "public sealed class ExportReport { }",
        };

        return SyntheticAssembly.Compile($"{name}{Guid.NewGuid():N}", $$"""
            namespace MediatR
            {
                public interface IRequestHandler<in TRequest> { }
                public interface IRequestHandler<in TRequest, TResponse> { }
            }
            namespace CoreAndSkill.Core.Application.Common.Cqrs
            {
                public interface ICommandBase { }
                public interface ICommand<TResult> : ICommandBase { }
                public interface IQuery<TResult> { }
            }
            namespace CoreAndSkill.Core.Application.Export
            {
                public sealed class ExportExecutor { }
                public sealed class ExportFile { }
            }
            namespace Fake
            {
                public interface IOther { }
                public interface ICommand<TResult> { }
                public sealed class ExportFile { }

                {{requestDeclaration}}

                public sealed class ExportReportHandler({{parameterType}} port) : MediatR.IRequestHandler<ExportReport, int>
                {
                    public object Port { get; } = port;
                }
            }
            """);
    }
}
