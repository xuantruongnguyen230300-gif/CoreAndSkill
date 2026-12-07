using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Cấu hình EF CHUNG của hai bảng tổ chức sản xuất có mã nhập tay — nhóm sản xuất, nông hộ (khuôn CatalogEntityConfiguration bỏ cột `source`, `library_key`).
// Cột chung: id uuid v7 ứng dụng sinh; tenant_id id trần KHÔNG foreign key tới core.tenant (luật E5); năm cột kiểm toán và xoá mềm (BaseEntity); `code`, `code_key`, `name`,
// `is_active`; token đồng thời xmin (luật E15). `code`, `name` mang collation core.vi_vn (luật E25). Một chỉ mục duy nhất `ux_<bảng>_tenant_code_active` trên
// `(tenant_id, code_key) WHERE is_deleted = false` — mã duy nhất trong đơn vị không phân biệt hoa thường, xoá mềm giải phóng mã (S11-3, S11-6).
public abstract class OrganizationEntityConfiguration<TEntity> : IEntityTypeConfiguration<TEntity>
    where TEntity : OrganizationEntity
{
    protected abstract string TableName { get; }

    // Ràng buộc CHECK riêng của bảng.
    protected virtual void ConfigureTable(TableBuilder<TEntity> table)
    {
    }

    // Cột và quan hệ RIÊNG. Không đụng cột chung.
    protected virtual void ConfigureEntity(EntityTypeBuilder<TEntity> builder)
    {
    }

    public void Configure(EntityTypeBuilder<TEntity> builder)
    {
        var table = TableName;

        builder.ToTable(table, ConfigureTable);
        builder.HasKey(x => x.Id).HasName($"pk_{table}");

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

        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => new { x.TenantId, x.CodeKey })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName($"ux_{table}_tenant_code_active");

        ConfigureEntity(builder);
    }
}

// Địa chỉ năm cột trong bảng chủ — ComplexProperty, tên cột đặt tường minh (ADR-0178 quyết định 4): province_code, province_name, ward_code, ward_name, address_detail.
// Dùng chung cho nhóm sản xuất, nông hộ, vườn.
internal static class AddressMapping
{
    public static void MapAddress<TEntity>(this EntityTypeBuilder<TEntity> builder, System.Linq.Expressions.Expression<Func<TEntity, AdministrativeAddress?>> address)
        where TEntity : class
        => builder.ComplexProperty(address, complex =>
        {
            complex.Property(a => a.ProvinceCode).HasColumnName("province_code").HasMaxLength(AdministrativeAddress.CodeMaxLength).IsRequired();
            complex.Property(a => a.ProvinceName).HasColumnName("province_name").HasMaxLength(AdministrativeAddress.NameMaxLength).IsRequired();
            complex.Property(a => a.WardCode).HasColumnName("ward_code").HasMaxLength(AdministrativeAddress.CodeMaxLength).IsRequired();
            complex.Property(a => a.WardName).HasColumnName("ward_name").HasMaxLength(AdministrativeAddress.NameMaxLength).IsRequired();
            complex.Property(a => a.Detail).HasColumnName("address_detail").HasMaxLength(AdministrativeAddress.DetailMaxLength);
        });
}
