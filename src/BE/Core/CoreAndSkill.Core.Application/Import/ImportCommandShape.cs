using System.Reflection;

namespace CoreAndSkill.Core.Application.Import;

// Kiểu cột — theo kiểu của tham số lệnh tạo (ADR-0158 quyết định 1). Lookup: cột tra cứu do định nghĩa khai.
internal enum ImportFieldKind
{
    Text,
    Number,
    Date,
    Boolean,
    Choice,
    Lookup,
}

// MỘT cột nhập đã suy. Key là tên trường trên dây (camelCase của tên tham số); Property là tên tham số — khoá của validator;
// Required theo luật "không nhận null, không có mặc định". Lookup chỉ có ở cột tra cứu; ChoiceCodes chỉ có ở `choice` — mã là
// tên giá trị enum viết camelCase.
internal sealed record ImportField(
    string Key,
    string Property,
    int ParameterIndex,
    Type TargetType,
    ImportFieldKind Kind,
    bool Required,
    ImportLookup? Lookup,
    IReadOnlyList<string> ChoiceCodes);

// Hình dạng nhập của MỘT lệnh tạo: hàm dựng, các cột suy được, các tham số bị loại trừ — và các vấn đề (tham số kiểu chưa đổi
// được mà không khai ngoại lệ…). Vấn đề không rỗng thì định nghĩa không dùng được: ImportDefinitionCheck chặn host khởi động.
internal sealed class ImportCommandShape
{
    private ImportCommandShape(
        ConstructorInfo? constructor, IReadOnlyList<ImportField> fields, IReadOnlySet<int> excluded, IReadOnlyList<ImportDefinitionProblem> problems)
    {
        Constructor = constructor;
        Fields = fields;
        ExcludedIndexes = excluded;
        Problems = problems;
    }

    public ConstructorInfo? Constructor { get; }

    // Theo thứ tự tham số của hàm dựng — thứ tự cột của tệp mẫu.
    public IReadOnlyList<ImportField> Fields { get; }

    public IReadOnlySet<int> ExcludedIndexes { get; }

    public IReadOnlyList<ImportDefinitionProblem> Problems { get; }

    // Dùng khi chạy: vấn đề là lỗi lập trình mà kiểm lúc khởi động đáng ra đã chặn.
    public static ImportCommandShape Of(IImportDefinition definition)
    {
        var shape = Inspect(definition);
        return shape.Problems.Count == 0
            ? shape
            : throw new InvalidOperationException($"Định nghĩa nhập '{definition.Type}' không hợp lệ: {string.Join("; ", shape.Problems)}");
    }

    public static ImportCommandShape Inspect(IImportDefinition definition)
    {
        var problems = new List<ImportDefinitionProblem>();
        var type = definition.Type;
        var nullability = new NullabilityInfoContext(); // không an toàn đa luồng — mỗi lần kiểm một bản
        var fields = new List<ImportField>();
        var excluded = new HashSet<int>();

        var constructors = definition.CommandType.GetConstructors(BindingFlags.Public | BindingFlags.Instance);
        if (constructors.Length != 1)
        {
            problems.Add(ImportDefinitionProblem.Of(
                ImportDefinitionProblemCodes.CommandConstructorCount, type,
                ("command", definition.CommandType.Name), ("count", constructors.Length.ToString())));
            return new ImportCommandShape(null, fields, excluded, problems);
        }

        var constructor = constructors[0];
        var parameters = constructor.GetParameters();
        var names = parameters.Select(p => p.Name!).ToHashSet(StringComparer.OrdinalIgnoreCase);

        foreach (var name in definition.ExcludedProperties.Where(n => !names.Contains(n)))
            problems.Add(ImportDefinitionProblem.Of(
                ImportDefinitionProblemCodes.ExcludedPropertyUnknown, type, ("property", name), ("command", definition.CommandType.Name)));

        foreach (var lookup in definition.Lookups)
        {
            if (!names.Contains(lookup.Property))
                problems.Add(ImportDefinitionProblem.Of(
                    ImportDefinitionProblemCodes.LookupPropertyUnknown, type, ("lookup", lookup.Key), ("property", lookup.Property)));

            if (definition.ExcludedProperties.Contains(lookup.Property, StringComparer.OrdinalIgnoreCase))
                problems.Add(ImportDefinitionProblem.Of(
                    ImportDefinitionProblemCodes.LookupPropertyExcluded, type, ("property", lookup.Property)));
        }

        foreach (var parameter in parameters)
        {
            var property = parameter.Name!;
            if (definition.ExcludedProperties.Contains(property, StringComparer.OrdinalIgnoreCase))
            {
                excluded.Add(parameter.Position);
                continue;
            }

            var required = IsRequired(parameter, nullability);
            var lookup = definition.Lookups.FirstOrDefault(l => string.Equals(l.Property, property, StringComparison.OrdinalIgnoreCase));
            if (lookup is not null)
            {
                fields.Add(new ImportField(lookup.Key, property, parameter.Position, parameter.ParameterType, ImportFieldKind.Lookup, required, lookup, []));
                continue;
            }

            var underlying = Nullable.GetUnderlyingType(parameter.ParameterType) ?? parameter.ParameterType;
            var kind = KindOf(underlying);
            if (kind is null)
            {
                problems.Add(ImportDefinitionProblem.Of(
                    ImportDefinitionProblemCodes.UnsupportedParameterType, type,
                    ("property", property), ("type", parameter.ParameterType.Name)));
                continue;
            }

            fields.Add(new ImportField(
                CamelCase(property), property, parameter.Position, underlying, kind.Value, required, null,
                kind == ImportFieldKind.Choice ? Enum.GetNames(underlying).Select(CamelCase).ToList() : []));
        }

        var duplicateKeys = fields.GroupBy(f => f.Key, StringComparer.OrdinalIgnoreCase).Where(g => g.Count() > 1).Select(g => g.Key);
        foreach (var key in duplicateKeys)
            problems.Add(ImportDefinitionProblem.Of(ImportDefinitionProblemCodes.DuplicateColumnKey, type, ("key", key)));

        return new ImportCommandShape(constructor, fields, excluded, problems);
    }

    // Giá trị của tham số bị loại trừ, hay ô trống của cột tuỳ chọn: giá trị mặc định của tham số nếu có, không thì mặc định của kiểu.
    public static object? DefaultOf(ParameterInfo parameter)
        => parameter.HasDefaultValue
            ? parameter.DefaultValue is DBNull ? null : parameter.DefaultValue
            : parameter.ParameterType.IsValueType ? Activator.CreateInstance(parameter.ParameterType) : null;

    // Không nhận null và không có giá trị mặc định = bắt buộc (ADR-0158 quyết định 1, 36).
    private static bool IsRequired(ParameterInfo parameter, NullabilityInfoContext nullability)
    {
        if (parameter.HasDefaultValue)
            return false;

        if (parameter.ParameterType.IsValueType)
            return Nullable.GetUnderlyingType(parameter.ParameterType) is null;

        return nullability.Create(parameter).WriteState != NullabilityState.Nullable;
    }

    private static ImportFieldKind? KindOf(Type type)
    {
        if (type == typeof(string))
            return ImportFieldKind.Text;

        if (type == typeof(bool))
            return ImportFieldKind.Boolean;

        if (type == typeof(DateOnly))
            return ImportFieldKind.Date;

        if (type.IsEnum)
            return ImportFieldKind.Choice;

        return Type.GetTypeCode(type) is >= TypeCode.SByte and <= TypeCode.Decimal ? ImportFieldKind.Number : null;
    }

    internal static string CamelCase(string name)
        => name.Length == 0 ? name : char.ToLowerInvariant(name[0]) + name[1..];
}
