namespace CoreAndSkill.Core.Application.ListViews;

// Giá trị chốt ở ADR-0134 quyết định 5; card docs/contracts/list-views.md §1, §2. MỘT chỗ khai — validator, handler và test cùng đọc.
public static class ListViewLimits
{
    public const int MaxListKeyLength = 100;

    // Độ dài của văn bản JSON tài liệu, tính bằng ký tự (đơn vị UTF-16) — đúng văn bản FE gửi lên.
    public const int MaxDocumentLength = 65_536;

    // Độ sâu tối đa của `document`: số đối tượng và mảng lồng nhau trên nhánh sâu nhất, tính cả chính `document`. Nằm dưới mức bộ ghi JSON
    // của MVC chịu được khi `document` bọc trong `data` của envelope — card §2 đoạn *Độ sâu của `document`*, nhật ký quyết định 2026-11-11.
    public const int MaxDocumentDepth = 16;

    // Số khoá danh sách tối đa của MỘT người dùng trong MỘT đơn vị. Ghi khoá thứ 101 bị từ chối; ghi đè khoá đã có thì không.
    public const int MaxListsPerUser = 100;

    // Khuôn khoá `<khu>.<danh sách>`. Kết thúc bằng \z chứ KHÔNG phải $: trong .NET `$` còn khớp trước một ký tự xuống dòng ở cuối
    // chuỗi, nên "core.users\n" lọt qua nếu dùng $.
    public const string ListKeyPattern = @"^[a-z0-9]+([.-][a-z0-9]+)*\z";
}
