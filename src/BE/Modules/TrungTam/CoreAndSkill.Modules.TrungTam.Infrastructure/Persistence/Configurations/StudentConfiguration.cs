using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Application.Students;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Configurations;

// Bảng trung_tam.student — spec/trung-tam-day-them/hoc-sinh/business-rules.md §5. Không unique nghiệp vụ: trùng họ tên hợp lệ
// (HS-BR-02), nên không có index unique nào để nhớ kèm tenant_id và mệnh đề xoá mềm.
internal sealed class StudentConfiguration : IEntityTypeConfiguration<Student>
{
    public void Configure(EntityTypeBuilder<Student> builder)
    {
        builder.ToTable("student", table => table.HasCheckConstraint(
            "ck_student_status",
            "status IN ('studying', 'on_hold', 'left')"));
        builder.HasKey(x => x.Id).HasName("pk_student");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        // Cột chữ tiếng Việt người dùng nhập và API sắp xếp theo mang collation core.vi_vn (luật E25).
        builder.Property(x => x.FullName)
            .HasMaxLength(StudentRules.FullNameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);
        builder.Property(x => x.BirthDate).HasColumnType("date");
        builder.Property(x => x.SchoolClass).HasMaxLength(StudentRules.SchoolClassMaxLength);
        builder.Property(x => x.ParentName).HasMaxLength(StudentRules.ParentNameMaxLength);
        builder.Property(x => x.ParentPhone).HasMaxLength(StudentRules.ParentPhoneMaxLength);
        builder.Property(x => x.Note).HasMaxLength(StudentRules.NoteMaxLength);

        builder.Property(x => x.Status)
            .HasConversion(
                status => StudentStatusCodes.ToCode(status),
                code => ToStatus(code))
            .HasMaxLength(20)
            .IsRequired()
            .HasDefaultValueSql("'studying'")
            // Ứng dụng luôn ghi status tường minh: sentinel là giá trị không bao giờ dùng, để EF không bỏ cột khi trạng thái là
            // Studying (CLR default). DEFAULT ở database chỉ phục vụ câu INSERT tay.
            .HasSentinel((StudentStatus)(-1));

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        // Lọc trạng thái trong một đơn vị (HS-AC-01.5); tenant_id đứng đầu (be-performance.md §5.2).
        builder.HasIndex(x => new { x.TenantId, x.Status }).HasDatabaseName("ix_student_tenant_status");
    }

    private static StudentStatus ToStatus(string code)
        => StudentStatusCodes.TryParse(code, out var status)
            ? status
            : throw new InvalidOperationException("Mã trạng thái học sinh không hợp lệ trong database.");
}
