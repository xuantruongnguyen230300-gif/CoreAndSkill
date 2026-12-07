using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Pathogens;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.pathogen — spec/nong-nghiep/tac-nhan-gay-hai/business-rules.md §5. Cột chung do CatalogEntityConfiguration dựng; ở đây: tên khoa học, lĩnh vực, nhóm tác nhân (8 mã,
// CHECK), nguồn trích dẫn, mô tả. Hình ảnh, tài liệu pdf chưa có ở lượt này.
internal sealed class PathogenConfiguration : CatalogEntityConfiguration<Pathogen>
{
    protected override string TableName => "pathogen";

    protected override void ConfigureTable(TableBuilder<Pathogen> table)
    {
        table.HasCheckConstraint("ck_pathogen_field", $"field IN ('{CatalogUnits.FieldCrop}')");
        table.HasCheckConstraint("ck_pathogen_pathogen_group", UnitChecks.In("pathogen_group", DiseaseChoices.PathogenGroups.Codes));
    }

    protected override void ConfigureEntity(EntityTypeBuilder<Pathogen> builder)
    {
        builder.Property(x => x.ScientificName).HasMaxLength(Pathogen.ScientificNameMaxLength);
        builder.Property(x => x.Field).HasMaxLength(CatalogUnits.FieldMaxLength).IsRequired();
        builder.Property(x => x.PathogenGroup).HasMaxLength(DiseaseChoices.PathogenGroupMaxLength).IsRequired();
        builder.Property(x => x.Citation).HasMaxLength(Pathogen.CitationMaxLength);
        builder.Property(x => x.Description).HasMaxLength(Pathogen.DescriptionMaxLength);
    }
}
