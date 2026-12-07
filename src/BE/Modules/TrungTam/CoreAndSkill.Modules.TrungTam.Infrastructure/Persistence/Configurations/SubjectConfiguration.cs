using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Application.Subjects;
using CoreAndSkill.Modules.TrungTam.Domain.Subjects;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Configurations;

// Bảng trung_tam.subject — spec/trung-tam-day-them/mon-hoc/business-rules.md §5. Tên môn KHÔNG unique (MH-BR-01 đổi 2026-11-21, Q-16)
// nên không có index unique nào — migration GoPhongHocVaChoPhepTrungTenMon đã gỡ ux_subject_tenant_name_active.
internal sealed class SubjectConfiguration : IEntityTypeConfiguration<Subject>
{
    public void Configure(EntityTypeBuilder<Subject> builder)
    {
        builder.ToTable("subject");
        builder.HasKey(x => x.Id).HasName("pk_subject");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        // Cột chữ tiếng Việt người dùng nhập và API sắp xếp theo mang collation core.vi_vn (luật E25).
        builder.Property(x => x.Name)
            .HasMaxLength(SubjectRules.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);
    }
}
