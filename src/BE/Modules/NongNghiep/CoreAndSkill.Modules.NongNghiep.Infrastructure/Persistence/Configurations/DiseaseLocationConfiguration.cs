using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseLocations;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.disease_location — spec/nong-nghiep/vi-tri-gay-benh/business-rules.md §5. Cột chung do CatalogEntityConfiguration dựng; ở đây chỉ mô tả. Lĩnh vực KHÔNG có cột
// (VTG-BR-01). Hình ảnh chưa có ở lượt này.
internal sealed class DiseaseLocationConfiguration : CatalogEntityConfiguration<DiseaseLocation>
{
    protected override string TableName => "disease_location";

    protected override void ConfigureEntity(EntityTypeBuilder<DiseaseLocation> builder)
        => builder.Property(x => x.Description).HasMaxLength(DiseaseLocation.DescriptionMaxLength);
}
