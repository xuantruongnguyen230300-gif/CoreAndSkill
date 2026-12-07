using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.TrungTam.Application.Attendances;
using CoreAndSkill.Modules.TrungTam.Application.Classes;
using CoreAndSkill.Modules.TrungTam.Application.Enrollments;
using CoreAndSkill.Modules.TrungTam.Application.Receivables;
using CoreAndSkill.Modules.TrungTam.Application.Reports;
using CoreAndSkill.Modules.TrungTam.Application.Students;
using CoreAndSkill.Modules.TrungTam.Application.Subjects;
using CoreAndSkill.Modules.TrungTam.Application.Teachers;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Attendances;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Classes;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Enrollments;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Receivables;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Reports;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Students;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Subjects;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Teachers;
using Microsoft.Extensions.DependencyInjection;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.DependencyInjection;

// Đăng ký hiện thực repository và dịch vụ truy vấn của module — kiểu hiện thực giữ internal nên chỉ đăng ký được ở trong project này.
// AddTrungTamModule() (Endpoints) gọi đúng một dòng này.
public static class TrungTamInfrastructureServiceCollectionExtensions
{
    public static IServiceCollection AddTrungTamInfrastructure(this IServiceCollection services)
    {
        ArgumentNullException.ThrowIfNull(services);

        services.AddScoped<IStudentRepository, EfStudentRepository>();
        services.AddScoped<IStudentQueryService, EfStudentQueryService>();
        services.AddScoped<IImportDefinition, StudentImportDefinition>();

        services.AddScoped<ISubjectRepository, EfSubjectRepository>();
        services.AddScoped<ISubjectQueryService, EfSubjectQueryService>();
        services.AddScoped<IImportDefinition, SubjectImportDefinition>();

        services.AddScoped<ITeacherRepository, EfTeacherRepository>();
        services.AddScoped<ITeacherQueryService, EfTeacherQueryService>();
        services.AddScoped<IImportDefinition, TeacherImportDefinition>();

        services.AddScoped<IClassRepository, EfClassRepository>();
        services.AddScoped<IClassQueryService, EfClassQueryService>();

        services.AddScoped<IEnrollmentRepository, EfEnrollmentRepository>();
        services.AddScoped<IEnrollmentQueryService, EfEnrollmentQueryService>();

        services.AddScoped<IAttendanceRepository, EfAttendanceRepository>();
        services.AddScoped<IAttendanceQueryService, EfAttendanceQueryService>();

        services.AddScoped<IReceivableRepository, EfReceivableRepository>();
        services.AddScoped<IReceivableQueryService, EfReceivableQueryService>();

        services.AddScoped<IReportQueryService, EfReportQueryService>();

        return services;
    }
}
