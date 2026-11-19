namespace CoreAndSkill.Core.Application.Import;

// Mã vấn đề của một định nghĩa nhập — mã + tham số, không câu (R8). Người vận hành đọc `ToString()` trong thông điệp ngoại lệ
// lúc host không khởi động.
public static class ImportDefinitionProblemCodes
{
    public const string DuplicateType = "IMPORT_DEFINITION_DUPLICATE_TYPE";
    public const string InvalidType = "IMPORT_DEFINITION_INVALID_TYPE";
    public const string EmptyFileNamePrefix = "IMPORT_DEFINITION_EMPTY_FILE_NAME_PREFIX";
    public const string CommandConstructorCount = "IMPORT_DEFINITION_COMMAND_CONSTRUCTOR_COUNT";
    public const string ExcludedPropertyUnknown = "IMPORT_DEFINITION_EXCLUDED_PROPERTY_UNKNOWN";
    public const string LookupPropertyUnknown = "IMPORT_DEFINITION_LOOKUP_PROPERTY_UNKNOWN";
    public const string LookupPropertyExcluded = "IMPORT_DEFINITION_LOOKUP_PROPERTY_EXCLUDED";
    public const string UnsupportedParameterType = "IMPORT_DEFINITION_UNSUPPORTED_PARAMETER_TYPE";
    public const string DuplicateColumnKey = "IMPORT_DEFINITION_DUPLICATE_COLUMN_KEY";
}

// MỘT vấn đề của định nghĩa nhập: mã ở ImportDefinitionProblemCodes và tham số theo tên (khoá `definition` luôn có).
public sealed record ImportDefinitionProblem(string Code, IReadOnlyDictionary<string, string> Params)
{
    public static ImportDefinitionProblem Of(string code, string definition, params (string Name, string Value)[] parameters)
        => new(code, new Dictionary<string, string>(parameters.Select(p => KeyValuePair.Create(p.Name, p.Value)))
        {
            ["definition"] = definition,
        });

    public override string ToString()
        => $"{Code}({string.Join(", ", Params.Select(p => $"{p.Key}={p.Value}"))})";
}

// Kiểm lúc KHỞI ĐỘNG, như danh mục quyền — ADR-0158 quyết định 1: mọi tham số của lệnh tạo phải là kiểu Core đổi được, một cột tra
// cứu, hay đã loại trừ; nếu không HOST KHÔNG KHỞI ĐỘNG. Thêm một trường vào lệnh tạo thì cột nhập có theo; quên khai ngoại lệ thì
// hỏng ngay ở máy dev, không im lặng thiếu cột. Cũng chặn Type trùng/quá dài và tiền tố tên tệp rỗng. Chạy ở
// Core.Infrastructure.Import.ImportDefinitionValidationHostedService, nơi ném ngoại lệ mang các vấn đề.
public static class ImportDefinitionCheck
{
    // Rỗng = mọi định nghĩa hợp lệ.
    public static IReadOnlyList<ImportDefinitionProblem> Problems(IEnumerable<IImportDefinition> definitions)
    {
        var problems = new List<ImportDefinitionProblem>();
        var list = definitions.ToList();

        foreach (var duplicate in list.GroupBy(d => d.Type, StringComparer.Ordinal).Where(g => g.Count() > 1))
        {
            problems.Add(ImportDefinitionProblem.Of(
                ImportDefinitionProblemCodes.DuplicateType, duplicate.Key, ("count", duplicate.Count().ToString())));
        }

        foreach (var definition in list)
        {
            if (string.IsNullOrWhiteSpace(definition.Type) || definition.Type.Length > 50)
                problems.Add(ImportDefinitionProblem.Of(ImportDefinitionProblemCodes.InvalidType, definition.Type));

            if (string.IsNullOrWhiteSpace(definition.FileNamePrefix))
                problems.Add(ImportDefinitionProblem.Of(ImportDefinitionProblemCodes.EmptyFileNamePrefix, definition.Type));

            problems.AddRange(ImportCommandShape.Inspect(definition).Problems);
        }

        return problems;
    }
}
