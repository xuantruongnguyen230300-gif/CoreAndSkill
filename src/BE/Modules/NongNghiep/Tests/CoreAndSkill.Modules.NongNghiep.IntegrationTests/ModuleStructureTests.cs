using System.Reflection;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Endpoints;
using CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Routing;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Hình dạng của lớp Endpoints — ADR-0179 quyết định 7 ca b, và luật S11 (mỗi action đúng MỘT mức khai phân quyền) cho assembly của module: cổng S11 của Core chỉ
// quét CoreAndSkill.Core.Web (PermissionDeclarationTests), không thấy controller của module. Không cần Docker.
public sealed class ModuleStructureTests
{
    private static readonly Assembly Endpoints = typeof(NongNghiepRoutes).Assembly;

    private static IReadOnlyList<Type> Controllers()
        => Endpoints.GetTypes().Where(t => !t.IsAbstract && typeof(ControllerBase).IsAssignableFrom(t)).ToList();

    private static IEnumerable<MethodInfo> Actions(Type controller)
        => controller.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(m => m.GetCustomAttributes<HttpMethodAttribute>().Any());

    [Fact]
    public void CaseB_EveryControllerOfTheModule_InheritsNongNghiepControllerBase()
    {
        var controllers = Controllers();

        controllers.Count.ShouldBeGreaterThanOrEqualTo(2, "T6: bộ dò phải thấy controller thật");
        controllers.Where(c => !typeof(NongNghiepControllerBase).IsAssignableFrom(c)).Select(c => c.Name).ShouldBeEmpty(
            "controller không kế thừa NongNghiepControllerBase thì không nạp phạm vi nông hộ — ADR-0179 quyết định 3.1");
    }

    [Fact]
    public void TheBaseClass_RunsTheScopeLoadFilter_BeforeEveryAction()
    {
        var filter = typeof(NongNghiepControllerBase).GetCustomAttribute<ServiceFilterAttribute>();

        filter.ShouldNotBeNull();
        filter.ServiceType.ShouldBe(typeof(HouseholdScopeLoadFilter));
        typeof(NongNghiepControllerBase).IsAbstract.ShouldBeTrue();
    }

    [Fact]
    public void EveryAction_DeclaresExactlyOneAuthorizationLevel_S11()
    {
        var offenders = new List<string>();

        foreach (var controller in Controllers())
        {
            var controllerLevels = Levels(controller.GetCustomAttributes(inherit: true));
            foreach (var action in Actions(controller))
            {
                var levels = controllerLevels.Concat(Levels(action.GetCustomAttributes(inherit: true))).Distinct().ToList();
                if (levels.Count != 1)
                    offenders.Add($"{controller.Name}.{action.Name}: {levels.Count} mức ({string.Join(", ", levels)})");
            }
        }

        offenders.ShouldBeEmpty();
    }

    private static IEnumerable<string> Levels(IEnumerable<object> attributes)
    {
        var list = attributes.ToList();
        if (list.OfType<RequirePermissionAttribute>().Any())
            yield return "RequirePermission";
        if (list.OfType<AuthenticatedOnlyAttribute>().Any())
            yield return "AuthenticatedOnly";
        if (list.OfType<AllowAnonymousAttribute>().Any())
            yield return "AllowAnonymous";
    }

    [Fact]
    public void OnlyTheNamedEndpoints_AreAuthenticatedOnly_AndNoneIsAnonymous()
    {
        // ADR-0178 quyết định 3 chỉ tạm hoãn luật mức [AuthenticatedOnly] cho HAI endpoint hành chính; `me/household` là endpoint của bản thân. Ba action cuối (hai trang chủ, ô chọn người
        // phụ trách) mang ngoại lệ có tên — TC-BR-01 (trang chủ không khoá quyền riêng) và cổng "một trong tám khoá" ở handler; ADR-0182 quyết định 3 (dòng `[AuthenticatedOnly]` ở be-api-controller.md §4.2).
        // Thêm endpoint khác thì ca này đỏ — người thêm phải có quyết định kiến trúc.
        var authenticatedOnly = Controllers()
            .SelectMany(c => Actions(c).Select(a => (Controller: c, Action: a)))
            .Where(x => x.Action.GetCustomAttribute<AuthenticatedOnlyAttribute>() is not null || x.Controller.GetCustomAttribute<AuthenticatedOnlyAttribute>() is not null)
            .Select(x => $"{x.Controller.Name}.{x.Action.Name}")
            .Order()
            .ToList();

        authenticatedOnly.ShouldBe(
        [
            "AdministrativeUnitsController.GetProvinces",
            "AdministrativeUnitsController.GetWards",
            "HomeController.GetFarmer",
            "HomeController.GetOverview",
            "MeController.GetMyHousehold",
            "StaffOptionsController.GetStaffOptions",
        ]);

        Controllers().SelectMany(c => c.GetCustomAttributes<AllowAnonymousAttribute>()).ShouldBeEmpty();
        Controllers().SelectMany(Actions).SelectMany(a => a.GetCustomAttributes<AllowAnonymousAttribute>()).ShouldBeEmpty();
    }

    [Fact]
    public void EveryAuthenticatedOnlyAction_NamesItsReason()
    {
        foreach (var attribute in Controllers().SelectMany(Actions).SelectMany(a => a.GetCustomAttributes<AuthenticatedOnlyAttribute>()))
            attribute.Reason.Length.ShouldBeGreaterThan(20);
    }

    [Fact]
    public void EveryRoute_IsBuiltFromTheModulePrefix_LuatA16()
    {
        foreach (var controller in Controllers())
        {
            var route = controller.GetCustomAttribute<RouteAttribute>().ShouldNotBeNull(controller.Name);
            route.Template.ShouldStartWith(NongNghiepRoutes.V1 + "/", Case.Sensitive, controller.Name);
        }

        NongNghiepRoutes.V1.ShouldBe("/api/v1/nong-nghiep".TrimStart('/'));
    }
}
