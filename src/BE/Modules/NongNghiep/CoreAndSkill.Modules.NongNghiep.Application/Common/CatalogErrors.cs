using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Catalog lỗi DÙNG CHUNG của mọi danh mục — khuôn mã NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO> (docs/quy-uoc/be-cqrs-handler.md §7.3).
//
// Lỗi RIÊNG của một danh mục (không tìm thấy, đang được dùng nên không xoá được) do lượt tài nguyên khai ở `<Tài nguyên>Errors`, đúng khuôn của trung-tam:
//
//     public static readonly Error NotFound = new("NONGNGHIEP.CROP_SPECIES.NOT_FOUND", "Không tìm thấy loài cây trồng.", ErrorType.NotFound);
//     public static readonly Error InUse    = new("NONGNGHIEP.CROP_SPECIES.IN_USE", "Loài cây trồng {Name} đang được dùng nên không xoá được.", ErrorType.BusinessRule);
//
// KHÔNG có hàm dựng chung ghép mã và câu từ tham số: bộ dò luật R8 (docs/quy-uoc/be-cqrs-handler.md §7.2, hình dạng 1) chỉ cho câu tiếng Việt đứng ở
// đối số của `new Error(…)` hay `new(…)` là giá trị khởi tạo TRỰC TIẾP của một trường kiểu Error. Khuôn mã được ép bằng test CatalogFoundationTests
// (`EveryPublicErrorOfTheModule_MatchesTheCodeShape_AndNoCodeRepeats`), tự phủ lỗi của tài nguyên mới khi chúng có mặt.
public static class CatalogErrors
{
    // Mã trùng trong đơn vị (CH-BR-05 → CH-TB-12) — dùng chung mọi danh mục: câu thông báo như nhau, nêu mã. messageParams.Code.
    public static readonly Error CodeTaken = new(
        "NONGNGHIEP.CATALOG.CODE_TAKEN", "Mã {Code} đã có trong đơn vị.", ErrorType.BusinessRule);

    // Mã lặp NGAY TRONG yêu cầu thêm nhiều dòng (SPN-BR-03) — gắn vào dòng đứng sau. messageParams.Code.
    public static readonly Error CodeRepeated = new(
        "NONGNGHIEP.CATALOG.CODE_REPEATED", "Mã {Code} bị lặp trong danh sách đang nhập.", ErrorType.BusinessRule);
}
