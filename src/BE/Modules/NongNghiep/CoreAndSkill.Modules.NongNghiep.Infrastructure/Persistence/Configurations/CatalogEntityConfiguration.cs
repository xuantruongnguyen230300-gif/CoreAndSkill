using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Cấu hình EF CHUNG của mọi bảng danh mục — lượt tài nguyên chỉ kế thừa lớp này, khai tên bảng và cột riêng (ADR-0177 quyết định 4.2):
//
//     internal sealed class CropSpeciesConfiguration : CatalogEntityConfiguration<CropSpecies>
//     {
//         protected override string TableName => "crop_species";
//         protected override void ConfigureEntity(EntityTypeBuilder<CropSpecies> builder) { /* cột riêng */ }
//     }
//
// Lớp trừu tượng nên ApplyConfigurationsFromAssembly bỏ qua nó; chỉ lớp kế thừa cụ thể được áp.
//
// Cột chung (spec/nong-nghiep/README.md §6): id uuid v7 ứng dụng sinh; tenant_id id trần KHÔNG foreign key tới core.tenant (luật E5); năm cột kiểm toán và xoá mềm
// (BaseEntity); `code`, `code_key`, `name`, `is_active`, `source`, `library_key`; token đồng thời xmin (luật E15).
// Cột chữ tiếng Việt người dùng nhập mà API sắp theo mang collation core.vi_vn (luật E25) — `code`, `name`.
//
// Ba ràng buộc chung, mỗi cái một TÊN ổn định theo khuôn `<loại>_<bảng>_…`:
//   • ux_<bảng>_tenant_code_active — duy nhất `(tenant_id, code_key) WHERE is_deleted = false`: mã duy nhất trong đơn vị, không phân biệt hoa thường, xoá mềm
//     không giữ mã (CH-BR-05; phép S11-3 đòi lọc is_deleted, S11-6 đòi gồm tenant_id);
//   • ux_<bảng>_tenant_library_key_active — duy nhất `(tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false` (ADR-0178 quyết định 7):
//     xoá mềm bản kế thừa thì bản mẫu hiện lại ở *chưa thêm*. Tên theo khuôn mà UniqueViolations.IsLibraryKeyIndex nhận ra;
//   • ck_<bảng>_source — `source` chỉ nhận hai giá trị; ck_<bảng>_library_key_source — bản INHERITED có library_key, bản ENTERPRISE không có.
public abstract class CatalogEntityConfiguration<TEntity> : IEntityTypeConfiguration<TEntity>
    where TEntity : CatalogEntity
{
    // Tên bảng snake_case, số ít (khuôn `crop_species`, `household`).
    protected abstract string TableName { get; }

    // Ràng buộc CHECK riêng của bảng (mệnh đề chạy trong cùng lời gọi ToTable của lớp cơ sở). Không đụng ràng buộc chung.
    protected virtual void ConfigureTable(TableBuilder<TEntity> table)
    {
    }

    // Cột và quan hệ RIÊNG của danh mục. Không đụng cột chung.
    protected virtual void ConfigureEntity(EntityTypeBuilder<TEntity> builder)
    {
    }

    public void Configure(EntityTypeBuilder<TEntity> builder)
    {
        var table = TableName;

        builder.ToTable(table, t =>
        {
            t.HasCheckConstraint($"ck_{table}_source", $"source IN ('{CatalogSources.Enterprise}', '{CatalogSources.Inherited}')");
            t.HasCheckConstraint(
                $"ck_{table}_library_key_source",
                $"(source = '{CatalogSources.Inherited}') = (library_key IS NOT NULL)");
            ConfigureTable(t);
        });
        builder.HasKey(x => x.Id).HasName($"pk_{table}");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        builder.Property(x => x.Code)
            .HasMaxLength(CatalogRules.CodeMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        // code_key không mang collation: chữ hoa bất biến, chỉ phục vụ index duy nhất.
        builder.Property(x => x.CodeKey)
            .HasMaxLength(CatalogRules.CodeMaxLength)
            .IsRequired();

        builder.Property(x => x.Name)
            .HasMaxLength(CatalogRules.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        builder.Property(x => x.IsActive).IsRequired();

        builder.Property(x => x.Source)
            .HasMaxLength(CatalogSources.MaxLength)
            .IsRequired();

        builder.Property(x => x.LibraryKey).HasMaxLength(LibraryRules.KeyMaxLength);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => new { x.TenantId, x.CodeKey })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName($"ux_{table}_tenant_code_active");

        builder.HasIndex(x => new { x.TenantId, x.LibraryKey })
            .IsUnique()
            .HasFilter("library_key IS NOT NULL AND is_deleted = false")
            .HasDatabaseName(UniqueViolations.LibraryKeyIndexName(table));

        ConfigureEntity(builder);
    }
}
