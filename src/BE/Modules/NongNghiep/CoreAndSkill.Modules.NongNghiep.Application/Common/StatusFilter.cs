namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Tham số lọc trạng thái nhiều giá trị của danh sách và xuất tệp (card từng tài nguyên, tham số `status`): lặp tham số (`status=A&status=B`) hoặc nối dấu phẩy (`status=A,B`), trộn được.
// MVC gom dạng lặp thành danh sách; dạng nối dấu phẩy về nguyên một phần tử nên tách ở đây. Bỏ khoảng trắng, token rỗng, giá trị trùng; mã ASCII viết hoa.
internal static class StatusFilter
{
    public static IReadOnlyList<string> Normalize(IReadOnlyList<string>? raw)
        => raw is null
            ? []
            : [.. raw
                .Where(value => value is not null)
                .SelectMany(value => value.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries))
                .Select(token => token.ToUpperInvariant())
                .Distinct()];

    // Một giá trị lạ làm cả danh sách không hợp lệ (CORE.VALIDATION.FORMAT ở validator).
    public static bool AreAllowed(IReadOnlyList<string>? raw, IReadOnlyList<string> allowed)
        => Normalize(raw).All(allowed.Contains);

    // Giá trị ghi vào nhật ký xuất tệp: null khi không lọc, còn lại các mã nối dấu phẩy.
    public static string? ForAudit(IReadOnlyList<string> statuses) => statuses.Count == 0 ? null : string.Join(',', statuses);
}
