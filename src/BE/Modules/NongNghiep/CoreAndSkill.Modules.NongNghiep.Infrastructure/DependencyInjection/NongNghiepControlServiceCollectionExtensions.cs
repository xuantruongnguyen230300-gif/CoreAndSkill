using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application.ControlAssessments;
using CoreAndSkill.Modules.NongNghiep.Application.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Application.NoticeHistory;
using CoreAndSkill.Modules.NongNghiep.Application.QuestionGroups;
using CoreAndSkill.Modules.NongNghiep.Application.Questions;
using CoreAndSkill.Modules.NongNghiep.Application.QuestionSets;
using CoreAndSkill.Modules.NongNghiep.Application.SystemNotices;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ControlAssessments;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.NoticeHistory;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.QuestionGroups;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Questions;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.QuestionSets;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.SystemNotices;
using Microsoft.Extensions.DependencyInjection;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.DependencyInjection;

// Đăng ký hiện thực của pha 6 (Kiểm soát nội bộ, Thông báo) — tách riêng khỏi AddNongNghiepInfrastructure để các luồng thi công song song không sửa chung một tệp. AddNongNghiepInfrastructure gọi đúng MỘT dòng.
internal static class NongNghiepControlServiceCollectionExtensions
{
    public static IServiceCollection AddNongNghiepControl(this IServiceCollection services)
    {
        // Nhóm câu hỏi, câu hỏi (kèm định nghĩa nhập tệp), bộ câu hỏi: không có thư viện mẫu.
        services.AddScoped<IQuestionGroupRepository, EfQuestionGroupRepository>();
        services.AddScoped<IQuestionGroupQueryService, EfQuestionGroupQueryService>();

        services.AddScoped<IQuestionRepository, EfQuestionRepository>();
        services.AddScoped<IQuestionQueryService, EfQuestionQueryService>();
        services.AddScoped<IImportDefinition, QuestionImportDefinition>();

        services.AddScoped<IQuestionSetRepository, EfQuestionSetRepository>();
        services.AddScoped<IQuestionSetQueryService, EfQuestionSetQueryService>();

        // Kế hoạch kiểm soát và phiếu đánh giá: bản ghi có chủ thể nông hộ (dòng nông hộ, phiếu) — bộ lọc HouseholdScope tự áp qua DbContext.
        services.AddScoped<IControlPlanRepository, EfControlPlanRepository>();
        services.AddScoped<IControlPlanQueryService, EfControlPlanQueryService>();
        services.AddScoped<IControlAssessmentRepository, EfControlAssessmentRepository>();
        services.AddScoped<IControlAssessmentQueryService, EfControlAssessmentQueryService>();

        // Thông báo hệ thống (gửi qua INotificationPublisher của Core, ADR-0181) và lịch sử gửi.
        services.AddScoped<ISystemNoticeRepository, EfSystemNoticeRepository>();
        services.AddScoped<ISystemNoticeQueryService, EfSystemNoticeQueryService>();
        services.AddScoped<INoticeHistoryQueryService, EfNoticeHistoryQueryService>();

        return services;
    }
}
