namespace CoreAndSkill.Core.Application.Export;

// Vòng đọc theo LÔ dùng chung cho hiện thực StreamAsync của mọi tài nguyên xuất — không nạp toàn bộ kết quả (wiki 15 §5.2). Hiện thực chỉ
// cần khai cách đọc MỘT lô trên cùng truy vấn đã lọc và sắp xếp với danh sách (tiêu chí phụ ổn định kết thúc ở Id, luật E28).
//
// Skip/Take chứ không keyset vì thứ tự do người dùng chọn (nhiều cột, hai chiều); với trần Core:Export:MaxRows (mặc định 50.000) thì tối đa
// 100 lô — đo lại nếu trần được nâng cao (be-performance.md §6.3). Dừng ở maxRows kể cả khi dữ liệu tăng giữa lúc đếm và lúc ghi.
public static class ExportBatches
{
    public const int DefaultBatchSize = 500;

    // readBatchAsync(skip, take, ct): đọc đúng `take` dòng kể từ dòng thứ `skip` (hai số không âm), đã sắp xếp, và trả cả số dòng thô
    // đã đọc (ExportBatch.Read) lẫn phần dựng được. Dừng khi số dòng THÔ ít hơn `take`.
    public static async IAsyncEnumerable<TItem> ReadAsync<TItem>(
        int maxRows,
        Func<int, int, CancellationToken, Task<ExportBatch<TItem>>> readBatchAsync,
        [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(readBatchAsync);

        var skipped = 0;
        while (skipped < maxRows)
        {
            var take = Math.Min(DefaultBatchSize, maxRows - skipped);
            var batch = await readBatchAsync(skipped, take, ct);
            foreach (var item in batch.Items)
                yield return item;

            if (batch.Read < take)
                yield break;

            skipped += take;
        }
    }
}
