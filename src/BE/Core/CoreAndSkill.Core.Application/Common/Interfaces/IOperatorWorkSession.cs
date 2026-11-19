namespace CoreAndSkill.Core.Application.Common.Interfaces;

// Chế độ làm việc trong một đơn vị của TÀI KHOẢN VẬN HÀNH — ADR-0159 quyết định 19, docs/contracts/tenants.md §7. Phiên của tài
// khoản vận hành mang thêm claim "đơn vị đang làm việc"; ở chế độ đó dữ liệu lọc theo đơn vị ĐÓ (ITenantContext) còn đơn vị GỐC
// của tài khoản — nơi nó có dòng, nơi stamp, hồ sơ, mật khẩu của nó nằm — giữ nguyên.
//
// Current khác null CHỈ KHI phiên mang cờ vận hành VÀ claim đơn vị đang làm việc (luật M18: một chỗ đọc, hiện thực ở Core.Web); mọi
// phiên khác — kể cả phiên thường mang claim lạ — nhận null. Hiện thực KHÔNG đọc phạm vi ngữ cảnh thực thi: nó nói về phiên HTTP.
public sealed record OperatorWorkSession(Guid HomeTenantId, Guid WorkingTenantId);

public interface IOperatorWorkSession
{
    OperatorWorkSession? Current { get; }
}
