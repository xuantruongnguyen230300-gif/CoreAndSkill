using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;

// Catalog lỗi mà chính ProductionProcess trả ra — cùng project với code trả nó (docs/quy-uoc/be-entity-domain.md §3.3). Loại BusinessRule, KHÔNG Validation: Domain không biết lỗi nhập liệu;
// lỗi nhập liệu người dùng thấy do validator của lệnh bắt trước (như CatalogDomainErrors).
public static class ProductionProcessDomainErrors
{
    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.CONTENT_INVALID", "Nội dung quy trình không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error PublishIncomplete = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.PUBLISH_INCOMPLETE", "Quy trình còn thiếu nội dung nên chưa xuất bản được.", ErrorType.BusinessRule);

    public static readonly Error NothingToPublish = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.NOTHING_TO_PUBLISH", "Quy trình đang hoạt động và chưa có thay đổi nào để xuất bản.", ErrorType.BusinessRule);

    public static readonly Error NotActive = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.NOT_ACTIVE", "Chỉ quy trình đang hoạt động mới dừng hoạt động được.", ErrorType.BusinessRule);
}
