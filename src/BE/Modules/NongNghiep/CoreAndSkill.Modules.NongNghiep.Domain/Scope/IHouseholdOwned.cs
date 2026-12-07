namespace CoreAndSkill.Modules.NongNghiep.Domain.Scope;

// Đánh dấu entity có CHỦ THỂ NÔNG HỘ — vườn, thành viên ban quản lý, nhật ký, công việc, phiếu yêu cầu cấp phát, yêu cầu bán hàng, phiếu thu mua,
// phiếu đánh giá, chứng từ kho có người nhận là nông hộ (ADR-0179 quyết định 4.2). Interface RỖNG, cùng khuôn ITenantScoped ở mặt "đánh dấu":
// bộ lọc `HouseholdScope` của NongNghiepDbContext đọc thuộc tính `HouseholdId` (Guid hay Guid?) của entity theo TÊN, như bộ lọc xoá mềm của
// Core đọc `IsDeleted`. Entity mang interface mà thiếu thuộc tính đó làm model hỏng ngay lúc dựng — HouseholdScopeModelTests bắt.
//
// Khi người dùng bị giới hạn: HouseholdId bằng id hộ — dòng null bị ẩn. Không giới hạn thì điều kiện luôn đúng. Entity có CẢ cột nhóm lẫn cột
// hộ mang IHouseholdOwned (không mang IProductionGroupOwned). Bảng giữ cột `household_id` của chính nó, ghi lúc tạo, không đổi sau đó
// (quyết định 4.3) — không bộ lọc nào đi qua bảng khác bằng truy vấn con. Danh mục không mang interface nào: đọc theo vai trò (NH-BR-12).
public interface IHouseholdOwned;
