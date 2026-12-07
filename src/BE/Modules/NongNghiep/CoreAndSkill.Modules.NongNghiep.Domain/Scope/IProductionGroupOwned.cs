namespace CoreAndSkill.Modules.NongNghiep.Domain.Scope;

// Đánh dấu entity có chủ thể là NHÓM SẢN XUẤT mà KHÔNG có chủ thể nông hộ — ví dụ mùa vụ ở pha 2 (ADR-0179 quyết định 4.2). Interface rỗng; bộ lọc
// đọc thuộc tính `ProductionGroupId` theo tên. Khi người dùng bị giới hạn: ProductionGroupId bằng id nhóm của hộ — tức hộ thấy bản ghi cấp nhóm của
// nhóm mình, mặc định chờ spec pha 2 xác nhận từng bảng (ADR-0179 câu hỏi 2).
public interface IProductionGroupOwned;
