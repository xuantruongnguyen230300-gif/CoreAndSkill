using CoreAndSkill.Core.Application.Export;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Export;

// Vòng đọc theo lô dùng chung của mọi lượt xuất (Core và module): dừng đúng ở maxRows, dừng khi lô ngắn, lô cuối lấy đúng phần dư,
// và dừng theo số dòng THÔ chứ không theo số phần tử dựng được. docs/contracts/exports.md §1.
public class ExportBatchesTests
{
    // Nguồn giả: `total` dòng đánh số 0..total-1; ghi lại từng lời gọi (skip, take) để khẳng định cách đọc.
    private sealed class FakeSource(int total)
    {
        public List<(int Skip, int Take)> Calls { get; } = [];

        public Task<ExportBatch<int>> ReadAsync(int skip, int take, CancellationToken ct)
        {
            Calls.Add((skip, take));
            var rows = Enumerable.Range(0, total).Skip(skip).Take(take).ToList();
            return Task.FromResult(ExportBatch.Of<int>(rows));
        }
    }

    private static async Task<List<T>> ToListAsync<T>(IAsyncEnumerable<T> source)
    {
        var list = new List<T>();
        await foreach (var item in source)
            list.Add(item);
        return list;
    }

    [Fact]
    public async Task ReadAsync_WhenTheSourceHasMoreRowsThanMaxRows_StopsAtExactlyMaxRows()
    {
        var source = new FakeSource(total: 5_000);

        var items = await ToListAsync(ExportBatches.ReadAsync<int>(1_000, source.ReadAsync));

        items.Count.ShouldBe(1_000);
        items.ShouldBe(Enumerable.Range(0, 1_000));
        // maxRows là bội của cỡ lô: đúng hai lô, không đọc thêm lô thứ ba.
        source.Calls.ShouldBe(new[] { (0, 500), (500, 500) });
    }

    [Fact]
    public async Task ReadAsync_WhenABatchIsShorterThanTake_StopsWithoutAskingForAnotherBatch()
    {
        var source = new FakeSource(total: 700);

        var items = await ToListAsync(ExportBatches.ReadAsync<int>(50_000, source.ReadAsync));

        items.Count.ShouldBe(700);
        // Lô thứ hai chỉ còn 200 < 500 nên dừng, dù maxRows còn xa.
        source.Calls.ShouldBe(new[] { (0, 500), (500, 500) });
    }

    [Fact]
    public async Task ReadAsync_WhenMaxRowsIsNotAMultipleOfTheBatchSize_TheLastBatchTakesTheRemainder()
    {
        var source = new FakeSource(total: 5_000);

        var items = await ToListAsync(ExportBatches.ReadAsync<int>(1_200, source.ReadAsync));

        items.Count.ShouldBe(1_200);
        items.ShouldBe(Enumerable.Range(0, 1_200));
        source.Calls.ShouldBe(new[] { (0, 500), (500, 500), (1_000, 200) });
    }

    [Fact]
    public async Task ReadAsync_WhenMaxRowsIsBelowTheBatchSize_ReadsASingleBatchOfMaxRows()
    {
        var source = new FakeSource(total: 5_000);

        var items = await ToListAsync(ExportBatches.ReadAsync<int>(30, source.ReadAsync));

        items.Count.ShouldBe(30);
        source.Calls.ShouldBe(new[] { (0, 30) });
    }

    [Fact]
    public async Task ReadAsync_WhenAFullBatchEndsExactlyAtTheEndOfTheSource_AsksOnceMoreAndStopsOnTheEmptyBatch()
    {
        var source = new FakeSource(total: 500);

        var items = await ToListAsync(ExportBatches.ReadAsync<int>(50_000, source.ReadAsync));

        items.Count.ShouldBe(500);
        source.Calls.ShouldBe(new[] { (0, 500), (500, 500) });
    }

    [Fact]
    public async Task ReadAsync_WhenMaxRowsIsZero_ReadsNothing()
    {
        var source = new FakeSource(total: 10);

        var items = await ToListAsync(ExportBatches.ReadAsync<int>(0, source.ReadAsync));

        items.ShouldBeEmpty();
        source.Calls.ShouldBeEmpty();
    }

    // Hiện thực bỏ qua dòng biến mất giữa hai câu truy vấn của lô (như danh sách người dùng): lô thô đủ `take` nhưng dựng được ít hơn.
    // Khung phải dừng theo số THÔ — nếu dừng theo Items.Count thì tệp xuất cụt trong im lặng.
    [Fact]
    public async Task ReadAsync_WhenABatchSkipsRowsButTheRawCountIsFull_KeepsReading()
    {
        var calls = new List<(int Skip, int Take)>();

        Task<ExportBatch<int>> Read(int skip, int take, CancellationToken ct)
        {
            calls.Add((skip, take));
            var raw = Enumerable.Range(0, 1_200).Skip(skip).Take(take).ToList();
            // Bỏ các số chẵn: mỗi lô dựng được khoảng một nửa, nhưng số dòng thô vẫn là raw.Count.
            var built = raw.Where(n => n % 2 == 1).ToList();
            return Task.FromResult(new ExportBatch<int>(raw.Count, built));
        }

        var items = await ToListAsync(ExportBatches.ReadAsync<int>(1_200, Read));

        items.Count.ShouldBe(600);
        items.ShouldBe(Enumerable.Range(0, 1_200).Where(n => n % 2 == 1));
        calls.ShouldBe(new[] { (0, 500), (500, 500), (1_000, 200) });
    }

    [Fact]
    public async Task ReadAsync_WhenTheRawCountIsShort_StopsEvenIfNothingWasBuilt()
    {
        var calls = 0;

        Task<ExportBatch<int>> Read(int skip, int take, CancellationToken ct)
        {
            calls++;
            return Task.FromResult(new ExportBatch<int>(Read: 3, Items: []));
        }

        var items = await ToListAsync(ExportBatches.ReadAsync<int>(50_000, Read));

        items.ShouldBeEmpty();
        calls.ShouldBe(1);
    }

    [Fact]
    public async Task ReadAsync_PassesTheCancellationTokenToEveryBatch()
    {
        using var cts = new CancellationTokenSource();
        var seen = new List<CancellationToken>();

        Task<ExportBatch<int>> Read(int skip, int take, CancellationToken ct)
        {
            seen.Add(ct);
            return Task.FromResult(ExportBatch.Of<int>(Enumerable.Range(0, take).ToList()));
        }

        await ToListAsync(ExportBatches.ReadAsync<int>(1_000, Read, cts.Token));

        seen.Count.ShouldBe(2);
        seen.ShouldAllBe(t => t == cts.Token);
    }

    [Fact]
    public async Task ReadAsync_WithoutAReader_Throws()
    {
        await Should.ThrowAsync<ArgumentNullException>(async () => await ToListAsync(ExportBatches.ReadAsync<int>(10, null!)));
    }
}
