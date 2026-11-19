using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Import;

// Một lỗi của MỘT dòng, đã quy về cột — dùng để dựng cột lỗi của tệp dòng lỗi (contracts/exports.md §2.2). Field là khoá
// cột hay null khi lỗi thuộc cả dòng; MessageParams null khi không có tham số (FE dịch câu từ Code + MessageParams).
// MessageTemplate là khuôn thông điệp của `Error` nguồn khi biết — chỉ để BE dựng câu cho tệp dòng lỗi CSV; null khi issue sinh từ
// một mã lỗi trường không kèm khuôn (khi đó câu rơi về bảng mã dùng chung).
public sealed record ImportRowIssue(
    string? Field, string Code, IReadOnlyDictionary<string, string>? MessageParams, string? MessageTemplate = null)
{
    public static ImportRowIssue Of(string? field, Error error)
        => new(field, error.Code, error.Params.Count == 0 ? null : error.Params, error.MessageTemplate);
}

// Một dòng THÔ của tệp, nhìn qua khoá cột — định nghĩa không biết tiêu đề trong tệp là khoá hay nhãn (phần trình bày của FE đổi
// theo ngôn ngữ). Giá trị là chuỗi như trong tệp đã cắt khoảng trắng, null khi ô trống hay tệp không có cột đó.
public sealed class ImportRawRow
{
    private readonly Func<string, string?> _raw;

    internal ImportRawRow(int rowNumber, Func<string, string?> raw)
    {
        RowNumber = rowNumber;
        _raw = raw;
    }

    // Số dòng trong TỆP GỐC, kể cả dòng tiêu đề.
    public int RowNumber { get; }

    public string? GetRaw(string columnKey) => _raw(columnKey);
}

// Cột TRA CỨU — ngoại lệ thứ hai của quy ước "cột suy từ lệnh" (ADR-0158 quyết định 1): cột chở giá trị HIỂN THỊ (ví dụ tên lớp)
// còn thuộc tính của lệnh nhận id. Property: tên thuộc tính của lệnh nhận id; Key: khoá cột trong tệp. ResolveAsync tra CHỈ ĐỌC,
// THEO LÔ — khung gọi một lần cho cả tệp, truyền mọi giá trị hiển thị khác nhau — và trả giá trị hiển thị → giá trị của thuộc
// tính (đúng kiểu thuộc tính; so khoá không phân biệt hoa thường). Giá trị không tìm thấy thì dòng nhận lỗi NotFound ở cột Key.
public sealed record ImportLookup(
    string Property,
    string Key,
    Error NotFound,
    Func<IReadOnlyCollection<string>, CancellationToken, Task<IReadOnlyDictionary<string, object>>> ResolveAsync);

// Định nghĩa MỘT luồng nhập — do MODULE (hay Core cho tài nguyên của Core) khai, đặt cạnh tài nguyên của nó; Core giữ cơ chế
// (suy cột, kiểm tiêu đề, đổi kiểu, đếm dòng, trần, việc nền, lỗi theo từng dòng, báo cáo) và KHÔNG biết tài nguyên
// nào. docs/contracts/exports.md §2, docs/adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md quyết định 1.
//
// CỘT SUY TỪ LỆNH TẠO, không khai tay: mỗi tham số của hàm dựng công khai duy nhất của CommandType là một cột; khoá cột là tên
// tham số viết camelCase (đúng tên trường trên dây); tham số không nhận null và không có giá trị mặc định là cột BẮT BUỘC, còn
// lại là cột tuỳ chọn — ô trống thì tham số là null (hay giá trị mặc định của tham số) và handler của lệnh điền mặc định như khi
// form gửi. Kiểu đổi được: string, bool, DateOnly, số, enum (cột `choice`). Mọi tham số kiểu khác phải được khai ngoại lệ — bị
// loại trừ, hay là cột tra cứu — nếu không HOST KHÔNG KHỞI ĐỘNG (ImportDefinitionCheck).
//
// Type là loại việc trong core.job (<= 50 ký tự, duy nhất) — ví dụ "banhang.don-hang.import" — và cũng là mã hành động của
// dòng nhật ký khởi tạo `<khu>.<tài nguyên>.import`.
public interface IImportDefinition
{
    string Type { get; }

    // Lệnh tạo đang có của tài nguyên — nguồn của cột. Không có entity nào được thêm từ đường nhập: Core gửi lệnh qua MediatR.
    Type CommandType { get; }

    // Tiền tố tên tệp của tài nguyên — cùng tiền tố với tệp xuất. Tệp mẫu: `<tiền tố>-mau-nhap.xlsx`.
    string FileNamePrefix { get; }

    // Tên tham số KHÔNG phải trường người dùng gõ (ngoại lệ thứ nhất): không thành cột, lệnh nhận giá trị mặc định của kiểu.
    IReadOnlyCollection<string> ExcludedProperties { get; }

    // Cột tra cứu (ngoại lệ thứ hai).
    IReadOnlyList<ImportLookup> Lookups { get; }

    // KHOÁ TỰ NHIÊN của dòng (ngoại lệ thứ ba, và BẮT BUỘC): dòng trùng khoá với bản ghi đã có, hoặc với một dòng ĐÃ ĐÚNG trước
    // trong cùng tệp, BỊ BỎ QUA (không ghi đè) và báo CORE.IMPORT.DUPLICATE_ROW (wiki 15 §4.4). Không bao giờ rỗng; khoá thiếu là
    // lỗi của DÒNG ĐÓ nên trả khoá dự phòng duy nhất theo dòng (ví dụ "row:" + số dòng) để nó không đụng dòng nào khác. Đọc trên
    // giá trị thô — chuẩn hoá (cắt, hoa thường) là việc của định nghĩa.
    string NaturalKey(ImportRawRow row);

    // Tra khoá đã có THEO LÔ: một lời gọi cho nhiều khoá, trả tập con đã tồn tại (đúng chuỗi NaturalKey). Chỉ đọc. Khung chia
    // tệp lớn thành nhiều lô, không gọi từng khoá.
    Task<IReadOnlySet<string>> FindExistingKeysAsync(IReadOnlyCollection<string> naturalKeys, CancellationToken ct);

}

// Lớp cơ sở: gắn định nghĩa với MỘT kiểu lệnh tạo ở mức kiểu tĩnh — chỉ một lệnh (ICommandBase) mới là đích hợp lệ. Định nghĩa
// khai Type, FileNamePrefix, NaturalKey, FindExistingKeysAsync; ExcludedProperties, Lookups khi cần.
public abstract class ImportDefinition<TCommand> : IImportDefinition
    where TCommand : class, ICommandBase, IBaseRequest
{
    public abstract string Type { get; }

    public Type CommandType => typeof(TCommand);

    public abstract string FileNamePrefix { get; }

    public virtual IReadOnlyCollection<string> ExcludedProperties => [];

    public virtual IReadOnlyList<ImportLookup> Lookups => [];

    public abstract string NaturalKey(ImportRawRow row);

    public abstract Task<IReadOnlySet<string>> FindExistingKeysAsync(IReadOnlyCollection<string> naturalKeys, CancellationToken ct);
}

// Huỷ theo dõi thay đổi của một dòng — docs/wiki-core/be/15-import-export.md §4.2, §6.1. Tách thành seam vì Application không
// biết EF Core (luật A2). Việc LƯU dòng do pipeline của lệnh tạo làm (TransactionBehavior tự commit) nên không còn lưu từng
// dòng ở đây. Tên giữ nguyên vì tài liệu neo vào nó.
public interface IImportRowWriter
{
    // Gỡ khỏi bộ theo dõi MỌI entity đang chờ / đã sửa. PHẢI gọi sau MỖI dòng: lệnh hỏng giữa chừng (Result thất bại, nên
    // TransactionBehavior huỷ chứ không commit) vẫn để entity trong bộ theo dõi — nếu không nó bị ghi cùng dòng sau (bẫy
    // §4.2) — và bộ theo dõi phình theo số dòng đã đi qua nó.
    void DiscardTrackedChanges();
}
