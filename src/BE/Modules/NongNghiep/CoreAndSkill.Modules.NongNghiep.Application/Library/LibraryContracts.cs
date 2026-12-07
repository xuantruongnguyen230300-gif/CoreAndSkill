using System.Text.Json;
using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Application.Library;

// Một bản mẫu của thư viện danh mục (ADR-0178 quyết định 6). `Data` là CẢ phần tử JSON — `key`, `code`, `name` và đúng các trường của lệnh
// *Thêm* của tài nguyên, tên camelCase như trên dây; bộ ánh xạ của tài nguyên đọc phần còn lại từ đó. Tham chiếu tới bản mẫu của tài nguyên khác
// viết bằng khoá của bản đó, trường mang hậu tố `Key` (ví dụ `cropGroupKey`).
public sealed record SampleLibraryItem(string Key, string Code, string Name, JsonElement Data)
{
    // Đọc một trường chữ của bản mẫu; null khi vắng, `null` hay không phải chuỗi.
    public string? GetString(string field)
        => Data.TryGetProperty(field, out var value) && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;
}

// Thư viện danh mục mẫu: tệp JSON nhúng, nạp một lần, chỉ đọc (ADR-0178 quyết định 6). Hiện thực singleton ở Infrastructure; kiểm lúc nạp — sai thì ném:
// `key` duy nhất trong tệp, `code` duy nhất trong tệp, không `key`/`code`/`name` rỗng. Phép kiểm `…Key` trỏ tới bản có thật cần biết danh sách tài nguyên
// nên nằm ở SampleLibraryIntegrity (test và khởi động gọi), không ở bộ nạp.
public interface ISampleLibrary
{
    // `version` của tệp; null khi tài nguyên không có tệp thư viện.
    string? GetVersion(string resourceKey);

    // Rỗng khi tài nguyên không có tệp hay tệp rỗng — cơ chế vẫn chạy, hộp hiện CH-TB-17.
    IReadOnlyList<SampleLibraryItem> GetItems(string resourceKey);
}

// Phần RIÊNG của mỗi tài nguyên có nút *Thêm từ hệ thống* (ADR-0178 quyết định 9): hiện thực ở Infrastructure, đăng ký scoped, MỘT lớp mỗi tài nguyên —
// lượt tài nguyên kế thừa EfLibraryResource<TEntity> và khai bộ ánh xạ *bản mẫu → entity* cùng cột hiển thị, lọc riêng của hộp. Phần chung —
// nạp tệp, trang hộp, luật sao chép, giải quyết bản cha — ở Application (GetLibraryItemsQueryHandler, CopyLibraryItemsCommandHandler), viết MỘT lần.
public interface ILibraryResource
{
    // Khoá tài nguyên, kebab — ví dụ `crop-species`; cũng là tên tệp `<khoá>.json` ở ReferenceData/Library.
    string ResourceKey { get; }

    // Tên trường của bản mẫu hiện thành cột phụ của hộp (`fields` ở card library.md §1). Giá trị luôn là chuỗi hay null.
    IReadOnlyList<string> DisplayFields { get; }

    // Tên trường của bản mẫu dùng làm bộ lọc riêng của hộp, so bằng nhau không phân biệt hoa thường — ví dụ `cropGroupKey`.
    IReadOnlyList<string> FilterFields { get; }

    // Trường `…Key` của bản mẫu → khoá tài nguyên của bản cha. Rỗng khi tài nguyên không có cha. Ví dụ `cropGroupKey` → `crop-groups`.
    IReadOnlyDictionary<string, string> ParentKeyFields { get; }

    // `library_key` của mọi bản CHƯA XOÁ của đơn vị — một truy vấn (ADR-0178 quyết định 8).
    Task<IReadOnlySet<string>> GetInheritedKeysAsync(CancellationToken ct);

    // Trong các mã đã cho, những mã trùng một bản chưa xoá của đơn vị theo CH-BR-05 (không phân biệt hoa thường, bỏ khoảng trắng hai đầu).
    // Trả lại đúng chuỗi mã đã đưa vào.
    Task<IReadOnlyList<string>> FindTakenCodesAsync(IReadOnlyCollection<string> codes, CancellationToken ct);

    // Id bản ghi của đơn vị theo `library_key` — để bản mẫu con tìm bản cha đã kế thừa. Khoá chưa kế thừa thì vắng trong kết quả.
    Task<IReadOnlyDictionary<string, Guid>> FindIdsByLibraryKeysAsync(IReadOnlyCollection<string> keys, CancellationToken ct);

    // Dựng bản ghi INHERITED từ bản mẫu, chạy qua đúng validator của lệnh *Thêm*, THÊM vào DbContext mà CHƯA LƯU (handler không tự lưu — luật B5).
    // `parentIds`: tên trường `…Key` → id bản cha của đơn vị (đã có hoặc vừa dựng cùng lượt). Trả id bản mới.
    Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct);
}

// Lưu lượt sao chép — một điểm cho mọi tài nguyên vì mọi tài nguyên của module dùng chung MỘT DbContext. Ngoại lệ có tên của luật "repository không tự
// SaveChangesAsync" (docs/quy-uoc/be-performance.md §2.1): lưu sớm trong giao dịch của TransactionBehavior để lượt thua một ca đua trên chỉ mục
// `(tenant_id, library_key)` nhận Result thất bại NGAY trong handler thay vì 500 ở bước commit (ADR-0178 quyết định 8).
public interface ILibraryStoreSession
{
    // true = đã lưu; false = thua một ca đua trên chỉ mục library_key — bộ theo dõi đã gỡ sạch, handler trả ALREADY_ADDED và không ghi gì thêm.
    Task<bool> FlushAsync(CancellationToken ct);
}
