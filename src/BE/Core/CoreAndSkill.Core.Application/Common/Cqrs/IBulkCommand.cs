using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Common.Cqrs;

// Request HÀNG LOẠT — khuôn ở docs/contracts/users.md §13, ADR-0147 quyết định 2. CỐ Ý không cài ICommandBase: TransactionBehavior
// không bọc cả lô. Handler chỉ điều phối — gửi lệnh ĐƠN LẺ của từng mục qua ISender, nên mỗi mục đi đủ pipeline của chính nó
// (validator, luật, TransactionBehavior: mỗi mục một transaction, mục hỏng không huỷ mục khác). Handler của request này không
// đọc, không ghi dữ liệu nào ngoài lời gửi đó. Chọn cơ chế: docs/adr/nhat-ky-quyet-dinh.md 2026-11-17.
//
// Vẫn đi qua ValidationBehavior (trần số mục, id trùng — lỗi của cả request, không mục nào chạy) và vẫn trả Result<T> — envelope
// ép ở tầng kiểu như ICommand<T>, IQuery<T> (docs/quy-uoc/be-cqrs-handler.md §1).
public interface IBulkCommand<TResult> : IRequest<Result<TResult>>;
