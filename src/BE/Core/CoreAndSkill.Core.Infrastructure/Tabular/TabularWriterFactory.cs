using CoreAndSkill.Core.Application.Tabular;

namespace CoreAndSkill.Core.Infrastructure.Tabular;

internal sealed class TabularWriterFactory : ITabularWriterFactory
{
    public Task<ITabularWriter> CreateAsync(
        TabularFormat format, Stream output, IReadOnlyList<string> headers, CancellationToken ct)
        => CreateAsync(format, output, headers, columnFormats: null, ct);

    // CSV không có khái niệm định dạng cột nên bỏ qua `columnFormats`; bảng tính ghi nó vào tệp (ADR-0158 quyết định 6).
    public async Task<ITabularWriter> CreateAsync(
        TabularFormat format, Stream output, IReadOnlyList<string> headers,
        IReadOnlyList<TabularColumnFormat>? columnFormats, CancellationToken ct)
        => format switch
        {
            TabularFormat.Csv => await CsvTabularWriter.CreateAsync(output, headers, ct),
            TabularFormat.Xlsx => await XlsxTabularWriter.CreateAsync(output, headers, columnFormats, ct),
            _ => throw new ArgumentOutOfRangeException(nameof(format)),
        };
}
