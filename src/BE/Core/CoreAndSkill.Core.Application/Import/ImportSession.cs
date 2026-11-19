using System.Globalization;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Import;

// Một dòng sau bước đổi kiểu: có Command (đã dựng bằng hàm dựng của lệnh tạo) khi mọi ô qua, ngược lại Issues không rỗng.
internal sealed record ImportRowPlan(IBaseRequest? Command, IReadOnlyList<ImportRowIssue> Issues);

// MỘT lượt nhập (khởi tạo hay thực hiện) trên MỘT tệp: định nghĩa + cột suy từ lệnh + phần trình bày + cách khớp tiêu đề của
// tệp này. Dựng sau khi kiểm tiêu đề (Create); cung cấp cho từng dòng: khoá tự nhiên, đổi kiểu → lệnh, giá trị thô để báo lỗi.
// Giữ MỌI luật đọc tệp của khuôn: docs/contracts/exports.md §2 "Luật đọc tệp".
internal sealed class ImportSession
{
    // Cỡ một lô giá trị tra cứu gửi cho ImportLookup.ResolveAsync — một lời gọi cho nhiều giá trị, không từng giá trị.
    private const int LookupBatchSize = 5_000;

    private const string IsoDate = "yyyy-MM-dd";

    // Ô ngày của Excel mang phần giờ 00:00:00 — bộ đọc .xlsx đổi về ISO 8601 đầy đủ.
    private const string IsoMidnight = "yyyy-MM-dd'T'00:00:00";

    private readonly System.Reflection.ParameterInfo[] _parameters;
    private readonly Dictionary<string, string> _headerOfField;
    private readonly Dictionary<string, IReadOnlyDictionary<string, object>> _lookups = new(StringComparer.Ordinal);
    private readonly Dictionary<string, Dictionary<string, string>> _codeOfLabel = new(StringComparer.Ordinal);
    private readonly string[] _dateFormats;

    private ImportSession(
        IImportDefinition definition,
        ImportCommandShape shape,
        ImportPresentation presentation,
        Dictionary<string, string> headerOfField,
        IReadOnlyList<string> ignoredColumns)
    {
        Definition = definition;
        Shape = shape;
        Presentation = presentation;
        IgnoredColumns = ignoredColumns;
        _headerOfField = headerOfField;
        _parameters = shape.Constructor!.GetParameters();
        _dateFormats = presentation.DateFormat is null ? [IsoDate, IsoMidnight] : [IsoDate, IsoMidnight, presentation.DateFormat];

        // Nhãn → mã của từng cột `choice`, `boolean`, dựng một lần.
        if (presentation.Options is not null)
        {
            foreach (var (key, codes) in presentation.Options)
            {
                _codeOfLabel[key] = codes.ToDictionary(c => c.Value.Trim(), c => c.Key, StringComparer.OrdinalIgnoreCase);
            }
        }
    }

    public IImportDefinition Definition { get; }

    public ImportCommandShape Shape { get; }

    public ImportPresentation Presentation { get; }

    // Tiêu đề không chỉ cột nào — đúng chữ trong tệp, theo thứ tự cột (ADR-0158 quyết định 8).
    public IReadOnlyList<string> IgnoredColumns { get; }

    // Kiểm phần trình bày rồi khớp tiêu đề — theo thứ tự đó. Phần trình bày sai: lỗi `Presentation`. Thiếu cột bắt buộc, hay hai
    // tiêu đề cùng chỉ một cột (cùng chữ, hay một khoá một nhãn): CORE.IMPORT.COLUMNS_MISMATCH — không kiểm dòng nào.
    public static Result<ImportSession> Create(IImportDefinition definition, ImportPresentation? presentation, IReadOnlyList<string> headers)
    {
        var shape = ImportCommandShape.Of(definition);
        presentation ??= new ImportPresentation(null, null, null);

        var invalid = presentation.Validate(shape.Fields);
        if (invalid is not null)
            return Result.Failure<ImportSession>(invalid);

        var matches = new Dictionary<string, List<string>>(StringComparer.Ordinal);
        var ignored = new List<string>();

        foreach (var header in headers.Select(h => h.Trim()))
        {
            var field = shape.Fields.FirstOrDefault(f => Accepts(f, presentation, header));
            if (field is null)
            {
                // Cột lỗi của tệp dòng lỗi (nhập lại tệp đó): bỏ qua IM LẶNG như một cột hệ thống đã biết — không vào `ignoredColumns`.
                if (!IsErrorColumn(header, presentation))
                    ignored.Add(header);

                continue;
            }

            if (!matches.TryGetValue(field.Key, out var list))
                matches[field.Key] = list = [];

            list.Add(header);
        }

        var missing = shape.Fields.Where(f => f.Required && !matches.ContainsKey(f.Key)).Select(f => f.Key).ToList();
        var duplicated = shape.Fields
            .Where(f => matches.TryGetValue(f.Key, out var list) && list.Count > 1)
            .SelectMany(f => matches[f.Key].Distinct(StringComparer.OrdinalIgnoreCase))
            .ToList();

        if (missing.Count > 0 || duplicated.Count > 0)
        {
            var parameters = new Dictionary<string, string>(StringComparer.Ordinal);
            if (missing.Count > 0)
                parameters["MissingColumns"] = string.Join(", ", missing);

            if (duplicated.Count > 0)
                parameters["DuplicateColumns"] = string.Join(", ", duplicated);

            return Result.Failure<ImportSession>(ImportErrors.ColumnsMismatch with { Params = parameters });
        }

        return new ImportSession(definition, shape, presentation, matches.ToDictionary(m => m.Key, m => m.Value[0], StringComparer.Ordinal), ignored);
    }

    private static bool IsErrorColumn(string header, ImportPresentation presentation)
        => string.Equals(header, presentation.ErrorColumnLabel, StringComparison.OrdinalIgnoreCase)
           || string.Equals(header, ImportPresentation.DefaultErrorColumn, StringComparison.OrdinalIgnoreCase);

    // Tiêu đề khớp một cột khi bằng KHOÁ hoặc NHÃN đã gửi — không phân biệt hoa thường, đã cắt khoảng trắng.
    private static bool Accepts(ImportField field, ImportPresentation presentation, string header)
        => string.Equals(field.Key, header, StringComparison.OrdinalIgnoreCase)
           || (presentation.Labels is not null
               && presentation.Labels.TryGetValue(field.Key, out var label)
               && string.Equals(label.Trim(), header, StringComparison.OrdinalIgnoreCase));

    // ---- Đọc giá trị thô ---------------------------------------------------------------------------------------

    // Giá trị thô của cột trong dòng; null khi ô trống hay tệp không có cột. Bộ đọc đã trả từ điển không phân biệt hoa thường;
    // dự phòng quét tay cho nguồn khác.
    public string? Raw(TabularRow row, string fieldKey)
    {
        if (!_headerOfField.TryGetValue(fieldKey, out var header))
            return null;

        if (row.Values.TryGetValue(header, out var value))
            return value;

        foreach (var (name, other) in row.Values)
        {
            if (string.Equals(name, header, StringComparison.OrdinalIgnoreCase))
                return other;
        }

        return null;
    }

    // Nhãn tiêu đề của một cột (phần trình bày), vắng thì khoá — cũng là nhãn trong câu lỗi *nhãn cột: câu*.
    public string LabelOf(string fieldKey) => Presentation.LabelOf(fieldKey);

    public string NaturalKeyOf(TabularRow row)
        => Definition.NaturalKey(new ImportRawRow(row.Number, key => Raw(row, key)));

    // `values` của dòng lỗi: khoá cột → chuỗi như trong tệp. Chỉ cột đã khớp VÀ có mặt trong tệp — không cột bị bỏ qua.
    public Dictionary<string, string?> ValuesOf(TabularRow row)
        => Shape.Fields.Where(f => _headerOfField.ContainsKey(f.Key)).ToDictionary(f => f.Key, f => Raw(row, f.Key), StringComparer.Ordinal);

    // ---- Tra cứu theo lô ---------------------------------------------------------------------------------------

    // Gom giá trị hiển thị của các cột tra cứu — thêm vào `into` khoá cột → tập giá trị khác nhau.
    public void CollectLookupValues(TabularRow row, Dictionary<string, HashSet<string>> into)
    {
        foreach (var field in Shape.Fields.Where(f => f.Kind == ImportFieldKind.Lookup))
        {
            var raw = Raw(row, field.Key);
            if (raw is null)
                continue;

            if (!into.TryGetValue(field.Key, out var set))
                into[field.Key] = set = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

            set.Add(raw);
        }
    }

    // MỘT lần cho cả lượt (chia lô theo cỡ), CHỈ ĐỌC.
    public async Task ResolveLookupsAsync(IReadOnlyDictionary<string, HashSet<string>> collected, CancellationToken ct)
    {
        foreach (var field in Shape.Fields.Where(f => f.Kind == ImportFieldKind.Lookup))
        {
            var resolved = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
            if (collected.TryGetValue(field.Key, out var values))
            {
                foreach (var batch in values.Chunk(LookupBatchSize))
                {
                    foreach (var (display, id) in await field.Lookup!.ResolveAsync(batch, ct))
                        resolved[display] = id;
                }
            }

            _lookups[field.Key] = resolved;
        }
    }

    // ---- Đổi kiểu một dòng → lệnh ------------------------------------------------------------------------------

    public ImportRowPlan Plan(TabularRow row)
    {
        var issues = new List<ImportRowIssue>();
        var arguments = _parameters.Select(ImportCommandShape.DefaultOf).ToArray();

        foreach (var field in Shape.Fields)
        {
            var raw = Raw(row, field.Key);
            if (raw is null)
            {
                if (field.Required)
                    issues.Add(ImportRowIssue.Of(field.Key, CommonErrors.Required));

                continue; // ô trống: tham số giữ mặc định — handler điền mặc định như form
            }

            var converted = Convert(field, raw, issues);
            if (converted is not null)
                arguments[field.ParameterIndex] = converted;
        }

        return issues.Count > 0
            ? new ImportRowPlan(null, issues)
            : new ImportRowPlan((IBaseRequest)Shape.Constructor!.Invoke(arguments), []);
    }

    // null khi lỗi (đã ghi vào issues). Ô không rỗng nên không có giá trị null hợp lệ.
    private object? Convert(ImportField field, string raw, List<ImportRowIssue> issues)
    {
        // Khớp giá trị — mã hay nhãn của `choice`, `boolean`, như khớp tiêu đề — không phân biệt hoa thường, bất biến văn hoá, sau
        // khi cắt khoảng trắng hai đầu: `nữ`, `NỮ`, `Nữ` cùng khớp nhãn `Nữ`. Mọi so sánh dưới đây dùng OrdinalIgnoreCase.
        raw = raw.Trim();

        switch (field.Kind)
        {
            case ImportFieldKind.Text:
                return raw;

            case ImportFieldKind.Number:
                return ToNumber(field, raw, issues);

            case ImportFieldKind.Date:
                if (DateOnly.TryParseExact(raw, _dateFormats, CultureInfo.InvariantCulture, DateTimeStyles.None, out var date))
                    return date;

                issues.Add(new ImportRowIssue(field.Key, CommonErrors.Format.Code,
                    new Dictionary<string, string> { ["Format"] = Presentation.DateFormat ?? IsoDate }));
                return null;

            case ImportFieldKind.Boolean:
                return ToBoolean(field, raw, issues);

            case ImportFieldKind.Choice:
                return ToChoice(field, raw, issues);

            case ImportFieldKind.Lookup:
                if (_lookups.TryGetValue(field.Key, out var resolved) && resolved.TryGetValue(raw, out var id))
                    return id;

                issues.Add(ImportRowIssue.Of(field.Key, field.Lookup!.NotFound));
                return null;

            default:
                throw new ArgumentOutOfRangeException(nameof(field));
        }
    }

    // Số dạng chữ đọc theo dấu thập phân `.`; kiểu nguyên không nhận phần thập phân — không đoán, không làm tròn.
    private static object? ToNumber(ImportField field, string raw, List<ImportRowIssue> issues)
    {
        if (decimal.TryParse(raw, NumberStyles.AllowLeadingSign | NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out var number))
        {
            try
            {
                if (field.TargetType == typeof(decimal))
                    return number;

                var integral = field.TargetType != typeof(double) && field.TargetType != typeof(float);
                if (!integral || decimal.Truncate(number) == number)
                    return System.Convert.ChangeType(number, field.TargetType, CultureInfo.InvariantCulture);
            }
            catch (OverflowException)
            {
                // rơi xuống lỗi định dạng
            }
        }

        issues.Add(ImportRowIssue.Of(field.Key, CommonErrors.Format));
        return null;
    }

    // `boolean`: mã `true`/`false` (kèm `1`/`0`) hoặc nhãn trong `presentation.options` (ADR-0158 quyết định 7).
    private object? ToBoolean(ImportField field, string raw, List<ImportRowIssue> issues)
    {
        if (raw.Equals("true", StringComparison.OrdinalIgnoreCase) || raw == "1")
            return true;

        if (raw.Equals("false", StringComparison.OrdinalIgnoreCase) || raw == "0")
            return false;

        if (_codeOfLabel.TryGetValue(field.Key, out var labels) && labels.TryGetValue(raw, out var code))
        {
            if (code.Equals("true", StringComparison.OrdinalIgnoreCase))
                return true;

            if (code.Equals("false", StringComparison.OrdinalIgnoreCase))
                return false;
        }

        issues.Add(ImportRowIssue.Of(field.Key, CommonErrors.Format));
        return null;
    }

    // `choice`: mã (tên giá trị enum) hay nhãn; khoá và mã luôn được nhận. Mã lạ không qua được — lệnh tạo kiểm mã như khi form gửi.
    private object? ToChoice(ImportField field, string raw, List<ImportRowIssue> issues)
    {
        var candidate = _codeOfLabel.TryGetValue(field.Key, out var labels) && labels.TryGetValue(raw, out var code) ? code : raw;
        var match = Enum.GetNames(field.TargetType)
            .FirstOrDefault(name => string.Equals(name, candidate, StringComparison.OrdinalIgnoreCase));

        if (match is not null)
            return Enum.Parse(field.TargetType, match);

        issues.Add(ImportRowIssue.Of(field.Key, CommonErrors.Format));
        return null;
    }
}
