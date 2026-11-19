using CoreAndSkill.Core.Domain.Common;
using FluentValidation;

namespace CoreAndSkill.Core.Application.Common.Bulk;

// Khuôn hành động hàng loạt — docs/contracts/users.md §13 (định nghĩa gốc tạm), ADR-0147 quyết định 1–3, ADR-0154 quyết định 7.
// Một tài nguyên dùng hôm nay (người dùng); khuôn tách thành card riêng khi tài nguyên thứ hai có endpoint hàng loạt.

// Một mục của thân `{ "items": [ { "id", "version" } ] }`. `Version` có mặt đúng khi lệnh đơn lẻ tương ứng đòi nó; lệnh không
// đòi (xoá) thì bỏ qua giá trị này.
public sealed record BulkItem(Guid Id, string? Version);

// Kết quả từng mục: Error null ⇔ thành công. Error là đúng lỗi lệnh đơn lẻ trả — không mã nào viết lại cho đường hàng loạt.
public sealed record BulkItemOutcome(Guid Id, Error? Error);

// `Items` đúng một phần tử cho mỗi mục gửi, cùng thứ tự. FE đọc FailedCount — ca "200 kèm thất bại" ADR-0147 quyết định 3 chấp nhận.
public sealed record BulkOutcome(int Succeeded, int FailedCount, IReadOnlyList<BulkItemOutcome> Items);

public static class BulkLimits
{
    // Từ 1 tới 100 mục — bằng cỡ trang tối đa của danh sách (ADR-0147 quyết định 1). Cùng trần với `ids` của xuất (ADR-0154 quyết định 10).
    public const int MaxItems = 100;
}

internal static class BulkRunner
{
    // Chạy `runItem` cho từng mục, TUẦN TỰ theo thứ tự gửi. Mục hỏng không dừng lô. `runItem` gửi lệnh đơn lẻ qua ISender — mỗi
    // lệnh một transaction (IBulkCommand). Ngoại lệ hạ tầng KHÔNG bị nuốt ở đây (handler không try/catch — be-cqrs-handler.md
    // §3.1): nó đi ra thành lỗi của cả request; các mục trước đã commit, các mục sau không chạy.
    public static async Task<Result<BulkOutcome>> RunAsync(
        IReadOnlyList<BulkItem> items, Func<BulkItem, CancellationToken, Task<Result>> runItem, CancellationToken ct)
    {
        var outcomes = new List<BulkItemOutcome>(items.Count);
        var succeeded = 0;

        foreach (var item in items)
        {
            var result = await runItem(item, ct);
            if (result.IsSuccess)
                succeeded++;

            outcomes.Add(new BulkItemOutcome(item.Id, result.IsSuccess ? null : result.Error));
        }

        return Result.Success(new BulkOutcome(succeeded, outcomes.Count - succeeded, outcomes));
    }
}

internal static class BulkItemsRuleExtensions
{
    // Lỗi của REQUEST, không mục nào chạy — users.md §13 "Lỗi của request": fieldErrors["Items"] mang REQUIRED (vắng, rỗng),
    // MAX_ITEMS (quá 100, messageParams MaxItems), DUPLICATE_ITEMS (một id từ hai lần). Mục `null` trong mảng là FORMAT — không
    // có id để báo lỗi từng mục. Thiếu `version` ở một mục KHÔNG là lỗi request: mục đó hỏng 409 như lệnh đơn lẻ.
    public static void BulkItems<T>(this IRuleBuilderInitial<T, IReadOnlyList<BulkItem>> rule)
        => rule
            .NotEmpty().WithErrorCode(CommonErrors.Required.Code)
            .MaximumItems(BulkLimits.MaxItems)
            .Must(items => items is null || items.All(item => item is not null)).WithErrorCode(CommonErrors.Format.Code)
            .DistinctItems(item => item?.Id);
}
