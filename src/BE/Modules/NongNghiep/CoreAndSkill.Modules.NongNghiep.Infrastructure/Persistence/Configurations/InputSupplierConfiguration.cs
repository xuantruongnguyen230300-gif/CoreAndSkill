using CoreAndSkill.Modules.NongNghiep.Domain.InputSuppliers;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.input_supplier — spec/nong-nghiep/doanh-nghiep-vat-tu/business-rules.md §5. Cột chung do CatalogEntityConfiguration dựng; ở đây: địa chỉ, điện thoại
// (chỉ chữ số, `+`, khoảng trắng — CHECK), mã số thuế. Bảng không có thư viện nên `source` luôn ENTERPRISE, `library_key` luôn null.
internal sealed class InputSupplierConfiguration : CatalogEntityConfiguration<InputSupplier>
{
    protected override string TableName => "input_supplier";

    protected override void ConfigureTable(TableBuilder<InputSupplier> table)
        => table.HasCheckConstraint("ck_input_supplier_phone", "phone IS NULL OR phone ~ '^[0-9+ ]+$'");

    protected override void ConfigureEntity(EntityTypeBuilder<InputSupplier> builder)
    {
        builder.Property(x => x.Address).HasMaxLength(InputSupplier.AddressMaxLength);
        builder.Property(x => x.Phone).HasMaxLength(InputSupplier.PhoneMaxLength);
        builder.Property(x => x.TaxCode).HasMaxLength(InputSupplier.TaxCodeMaxLength);
    }
}
