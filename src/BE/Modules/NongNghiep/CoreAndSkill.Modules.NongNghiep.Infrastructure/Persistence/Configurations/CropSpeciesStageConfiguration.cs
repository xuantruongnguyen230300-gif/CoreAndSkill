using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.crop_species_stage — spec/nong-nghiep/loai-cay-trong/business-rules.md §5 (LCT-BR-05). FK tới crop_species cấu hình ở CropSpeciesConfiguration
// (phía sở hữu tập con). Không có chỉ mục duy nhất trên (loài, thứ tự): lượt Sửa ghi đè dòng theo vị trí và xoá mềm dòng thừa trong cùng lần lưu, mà thứ tự
// thi hành câu lệnh của EF không bảo đảm xoá trước thêm sau — chỉ mục duy nhất sẽ làm lượt hợp lệ ngã ngẫu nhiên.
internal sealed class CropSpeciesStageConfiguration : IEntityTypeConfiguration<CropSpeciesStage>
{
    public void Configure(EntityTypeBuilder<CropSpeciesStage> builder)
    {
        builder.ToTable("crop_species_stage", table => table.HasCheckConstraint("ck_crop_species_stage_sort_order", "sort_order >= 1"));
        builder.HasKey(x => x.Id).HasName("pk_crop_species_stage");

        // Id do ứng dụng sinh (UUID v7). Không khai thì EF coi dòng con mới có khoá khác rỗng là dòng đã có và ghi UPDATE thay vì INSERT
        // khi nó được thêm qua danh sách của CropSpecies.
        builder.Property(x => x.Id).ValueGeneratedNever();

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.CropSpeciesId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(CropSpecies.StageNameMaxLength).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(CropSpecies.StageDescriptionMaxLength);

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        // Đọc giai đoạn của một loài theo thứ tự. Gồm tenant_id và mệnh đề xoá mềm.
        builder.HasIndex(x => new { x.TenantId, x.CropSpeciesId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_crop_species_stage_tenant_crop_species_active");
    }
}
