using System.Reflection;

namespace CoreAndSkill.ArchTests.Support;

// B17 (vế "lệnh xuất") — docs/RULES-BE.md. ExportExecutor ghi MỘT dòng nhật ký xuất qua IAuditTrail.Record vào CoreDbContext; dòng đó chỉ được lưu
// khi TransactionBehavior bọc lệnh (nó mới SaveChanges). TransactionBehavior chỉ bọc request cài ICommandBase. Một handler nhận ExportExecutor mà
// request của nó là IQuery<ExportFile> (hay ICommand<kiểu khác>) thì tệp vẫn tải về được còn dòng nhật ký xuất thì mất — im lặng.
//
// Phép dò: mọi lớp cài IRequestHandler<TReq, …> có tham số constructor kiểu ExportExecutor (trực tiếp hay lồng trong generic / mảng) thì MỖI TReq
// của nó phải cài ICommand<ExportFile>. Khớp theo TÊN ĐẦY ĐỦ của kiểu để meta-test dựng mẫu trong assembly tổng hợp.
//
// Tầm quét: assembly Core có thể mang handler, host, VÀ mọi assembly module (CoreAndSkill.Modules.*) — handler xuất của module là nơi quên
// dễ nhất. NGOÀI TẦM: ExportExecutor lấy gián tiếp (qua IServiceProvider, qua một lớp bọc), handler không phải IRequestHandler.
internal static class ExportCommandTransactionScanner
{
    public const string ExecutorType = "CoreAndSkill.Core.Application.Export.ExportExecutor";
    public const string ExportFileType = "CoreAndSkill.Core.Application.Export.ExportFile";

    private const string CommandOfResult = "CoreAndSkill.Core.Application.Common.Cqrs.ICommand`1";
    private const string ModuleAssemblyPrefix = "CoreAndSkill.Modules.";

    // Mọi handler nhận ExportExecutor — tập mà phép dò duyệt qua (T6 đo trên nó).
    public static IReadOnlyList<Type> FindExportHandlers(IEnumerable<Assembly> assemblies)
        => assemblies
            .SelectMany(assembly => assembly.GetTypes())
            .Where(type => type is { IsClass: true, IsAbstract: false } && RequestTypes(type).Any() && TakesExecutor(type))
            .OrderBy(type => type.FullName, StringComparer.Ordinal)
            .ToList();

    public static IReadOnlyList<string> FindViolations(IEnumerable<Assembly> assemblies)
        => FindExportHandlers(assemblies)
            .SelectMany(handler => RequestTypes(handler)
                .Where(request => !IsExportCommand(request))
                .Select(request => $"{handler.FullName}: request {request.FullName} không cài ICommand<ExportFile> — TransactionBehavior không bọc, dòng nhật ký xuất sẽ không được lưu"))
            .Distinct(StringComparer.Ordinal)
            .ToList();

    // Assembly module nạp được ở thời điểm chạy: các CoreAndSkill.Modules.*.dll nằm cạnh ArchTests (project tham chiếu bắc cầu qua host được chép
    // sang). Tìm theo TỆP chứ không theo GetReferencedAssemblies của host — metadata chỉ liệt kê assembly mà host THẬT SỰ dùng kiểu của nó, nên
    // assembly Application của module (host không chạm trực tiếp) sẽ lọt. Không khai tên module nào.
    public static IReadOnlyList<Assembly> ModuleAssemblies()
        => [.. Directory.EnumerateFiles(AppContext.BaseDirectory, ModuleAssemblyPrefix + "*.dll")
            .Select(Path.GetFileNameWithoutExtension)
            .Order(StringComparer.Ordinal)
            .Select(name => Assembly.Load(new AssemblyName(name!)))];

    private static IEnumerable<Type> RequestTypes(Type handler)
        => handler.GetInterfaces()
            .Where(contract => contract.IsGenericType
                && contract.GetGenericTypeDefinition().FullName is "MediatR.IRequestHandler`1" or "MediatR.IRequestHandler`2")
            .Select(contract => contract.GetGenericArguments()[0]);

    private static bool TakesExecutor(Type handler)
        => handler.GetConstructors(BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic)
            .SelectMany(ctor => ctor.GetParameters())
            .Any(parameter => Mentions(parameter.ParameterType));

    private static bool IsExportCommand(Type request)
        => IsCommandOfExportFile(request) || request.GetInterfaces().Any(IsCommandOfExportFile);

    private static bool IsCommandOfExportFile(Type type)
        => type.IsGenericType
           && type.GetGenericTypeDefinition().FullName == CommandOfResult
           && type.GetGenericArguments()[0].FullName == ExportFileType;

    private static bool Mentions(Type type)
    {
        if (type.FullName == ExecutorType)
            return true;

        if (type.HasElementType && Mentions(type.GetElementType()!))
            return true;

        return type.IsGenericType && type.GetGenericArguments().Any(Mentions);
    }
}
