namespace CoreAndSkill.Core.Application.Export;

// Một lô do hiện thực StreamAsync đọc: Read là số dòng THÔ lấy được từ truy vấn (trước khi ánh xạ), Items là phần dựng được.
// Hai số lệch nhau khi hiện thực cố ý bỏ qua dòng biến mất giữa hai câu truy vấn của lô (như danh sách người dùng) — ExportBatches
// dừng theo Read, không theo Items.Count, nên lô ngắn vì bỏ qua không làm tệp xuất cụt.
public readonly record struct ExportBatch<TItem>(int Read, IReadOnlyList<TItem> Items);

public static class ExportBatch
{
    // Dùng khi ánh xạ một-một: số dòng thô bằng số phần tử.
    public static ExportBatch<TItem> Of<TItem>(IReadOnlyList<TItem> items)
    {
        ArgumentNullException.ThrowIfNull(items);
        return new ExportBatch<TItem>(items.Count, items);
    }
}
