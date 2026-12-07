using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Phía đọc CHUNG của mọi danh mục (danh sách, đếm, luồng xuất; `FindByIdAsync` do từng tài nguyên khai vì hình dạng chi tiết khác nhau) — chiếu thẳng vào DTO, không qua entity (docs/quy-uoc/be-cqrs-handler.md §11.2). Danh sách, đếm và xuất tệp đi qua MỘT chỗ dựng
// truy vấn ở hiện thực, nên tệp xuất khớp thứ người dùng đang nhìn (docs/contracts/exports.md §1). TCriteria là CatalogSearchCriteria hay bản có thêm bộ lọc riêng.
public interface ICatalogQueryService<TDto, in TCriteria>
{
    Task<PagedList<TDto>> SearchAsync(TCriteria criteria, CancellationToken ct);

    // Đếm theo CÙNG bộ lọc, bỏ qua Page/PageSize.
    Task<int> CountAsync(TCriteria criteria, CancellationToken ct);

    // Đọc theo lô, đúng thứ tự sắp xếp, tối đa maxRows dòng — cho xuất tệp.
    IAsyncEnumerable<TDto> StreamAsync(TCriteria criteria, int maxRows, CancellationToken ct);

}

// Trạng thái của một bản ghi CHA mà bản con trỏ tới — đủ cho luật "cha tồn tại, còn Hoạt động" (LCT-BR-01, SPN-BR-01, GCT-BR-01).
public sealed record ParentState(bool IsActive);
