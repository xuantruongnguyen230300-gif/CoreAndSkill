using CoreAndSkill.Core.Application.ListViews;
using CoreAndSkill.Core.Domain.ListViews;
using CoreAndSkill.Core.Domain.Tenants;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Core.Infrastructure.Persistence.Configurations;

// docs/database/schema-core.md §9.9, ADR-0134. user_id là id trần — KHÔNG FK tới app_user (như core.job.created_by_user_id).
// Không token đồng thời: người ghi sau thắng (ADR-0134 quyết định 4). Hai lần ghi ĐẦU TIÊN cùng lúc vướng index duy nhất
// bên dưới — UniqueViolations.UserListViewKey nhận ra nó.
internal sealed class UserListViewConfiguration : IEntityTypeConfiguration<UserListView>
{
    public void Configure(EntityTypeBuilder<UserListView> builder)
    {
        builder.ToTable("user_list_view");
        builder.HasKey(x => x.Id).HasName("pk_user_list_view");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.UserId).IsRequired();
        builder.Property(x => x.ListKey).HasMaxLength(ListViewLimits.MaxListKeyLength).IsRequired();
        builder.Property(x => x.Document).HasColumnType("jsonb").IsRequired();
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Tenant>()
            .WithMany()
            .HasForeignKey(x => x.TenantId)
            .HasConstraintName("fk_user_list_view_tenant_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Unique lọc xoá mềm, gồm TenantId đứng đầu (luật M3, schema-core.md §3.3). Cùng index phục vụ phép đếm số khoá
        // của một người (trần 100 ở card §2) — không cần index thứ hai.
        builder.HasIndex(x => new { x.TenantId, x.UserId, x.ListKey })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_user_list_view_tenant_user_list_key_active");
    }
}
