using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Lớp cơ sở của MỌI controller của module — ADR-0179 quyết định 3.1. Bộ lọc hành động bất đồng bộ dưới đây nạp phạm vi nông hộ (IHouseholdScope.LoadAsync)
// MỘT LẦN trước mọi action. Bộ lọc hành động chạy SAU bộ lọc phân quyền (RequirePermission, [Authorize]) nên request bị từ chối không tốn truy vấn nạp phạm vi.
// Controller của module mới KHÔNG kế thừa lớp này thì ca test `EveryControllerOfTheModule_InheritsNongNghiepControllerBase` đỏ (ADR-0179 quyết định 7 ca b) —
// quên kế thừa là quên nạp, mà quên nạp thì mọi truy vấn trên bảng có chủ thể nông hộ ném ngay lần chạy đầu (đóng mặc định, quyết định 2.3).
[ServiceFilter(typeof(HouseholdScopeLoadFilter))]
public abstract class NongNghiepControllerBase : ApiControllerBase;

// Gọi LoadAsync trước action. Scoped — dùng chung IHouseholdScope với DbContext và handler trong cùng request. Nạp lần hai là không làm gì.
public sealed class HouseholdScopeLoadFilter(IHouseholdScope scope) : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        await scope.LoadAsync(context.HttpContext.RequestAborted);
        await next();
    }
}
