using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.question_group — spec/nong-nghiep/nhom-cau-hoi/business-rules.md §5. Cột chung, hai ràng buộc duy nhất và ràng buộc `source`, `library_key` do CatalogEntityConfiguration dựng; ở đây chỉ cột riêng: mô tả.
internal sealed class QuestionGroupConfiguration : CatalogEntityConfiguration<QuestionGroup>
{
    protected override string TableName => "question_group";

    protected override void ConfigureEntity(EntityTypeBuilder<QuestionGroup> builder)
        => builder.Property(x => x.Description).HasMaxLength(QuestionGroup.DescriptionMaxLength);
}

// Bảng nong_nghiep.question — spec/nong-nghiep/cau-hoi/business-rules.md §5. Mã (collation core.vi_vn) + `code_key` với index duy nhất `(tenant_id, code_key) WHERE is_deleted = false` (CH-BR-05). Nội dung 1.000 ký tự (không dùng khuôn
// CatalogEntity vì cột `name` của khuôn chỉ 200). CHECK: loại câu hỏi, đáp án đúng chỉ ở loại chọn. `xmin` là token đồng thời (luật E15).
internal sealed class QuestionConfiguration : IEntityTypeConfiguration<Question>
{
    public void Configure(EntityTypeBuilder<Question> builder)
    {
        builder.ToTable("question", t =>
        {
            t.HasCheckConstraint("ck_question_type", UnitChecks.In("type", QuestionTypes.Choices.Codes));
            t.HasCheckConstraint("ck_question_has_correct_answer", $"NOT has_correct_answer OR type IN ('{QuestionTypes.SingleChoice}', '{QuestionTypes.MultiChoice}')");
        });
        builder.HasKey(x => x.Id).HasName("pk_question");
        builder.Property(x => x.Id).ValueGeneratedNever();

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        builder.Property(x => x.Code).HasMaxLength(Question.CodeMaxLength).IsRequired().UseCollation(CoreSchema.QualifiedViVnCollation);
        builder.Property(x => x.CodeKey).HasMaxLength(Question.CodeMaxLength).IsRequired();
        builder.Property(x => x.Content).HasMaxLength(Question.ContentMaxLength).IsRequired().UseCollation(CoreSchema.QualifiedViVnCollation);
        builder.Property(x => x.Type).HasMaxLength(QuestionTypes.MaxLength).IsRequired();
        builder.Property(x => x.HasCorrectAnswer).IsRequired();
        builder.Property(x => x.ScoringGuide).HasMaxLength(Question.ScoringGuideMaxLength);
        builder.Property(x => x.IsActive).IsRequired();

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasMany(x => x.Options)
            .WithOne()
            .HasForeignKey(x => x.QuestionId)
            .HasConstraintName("fk_question_option_question_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Options).UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.HasIndex(x => new { x.TenantId, x.CodeKey })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_question_tenant_code_active");
    }
}

// Bảng nong_nghiep.question_option — đáp án của câu hỏi chọn. Không có chỉ mục duy nhất trên (câu, chữ) vì EF không bảo đảm xoá trước thêm sau trong một lần lưu; entity giữ bất biến "không trùng chữ".
internal sealed class QuestionOptionConfiguration : IEntityTypeConfiguration<QuestionOption>
{
    public void Configure(EntityTypeBuilder<QuestionOption> builder)
    {
        builder.ToTable("question_option", t => t.HasCheckConstraint("ck_question_option_sort_order", "sort_order >= 1"));
        builder.HasKey(x => x.Id).HasName("pk_question_option");
        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.QuestionId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.Text).HasMaxLength(Question.OptionTextMaxLength).IsRequired();
        builder.Property(x => x.IsCorrect).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => new { x.TenantId, x.QuestionId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_question_option_tenant_question_active");
    }
}

// Bảng nong_nghiep.question_set — spec/nong-nghiep/bo-cau-hoi/business-rules.md §5. Cột chung, hai ràng buộc duy nhất của CatalogEntityConfiguration; riêng bộ: loại kiểm soát, ngưỡng đạt, cách tính điểm, ghi chú (trọng số mức độ cố định 2/1, không cột).
// CHECK: loại kiểm soát, cách tính, ngưỡng 0–100.
internal sealed class QuestionSetConfiguration : CatalogEntityConfiguration<QuestionSet>
{
    protected override string TableName => "question_set";

    protected override void ConfigureTable(TableBuilder<QuestionSet> table)
    {
        table.HasCheckConstraint("ck_question_set_control_type", UnitChecks.In("control_type", ControlTypes.Choices.Codes));
        table.HasCheckConstraint("ck_question_set_scoring_method", UnitChecks.In("scoring_method", ScoringMethods.Choices.Codes));
        table.HasCheckConstraint("ck_question_set_pass_threshold", "pass_threshold BETWEEN 0 AND 100");
    }

    protected override void ConfigureEntity(EntityTypeBuilder<QuestionSet> builder)
    {
        builder.Property(x => x.ControlType).HasMaxLength(ControlTypes.MaxLength).IsRequired();
        builder.Property(x => x.PassThreshold).IsRequired();
        builder.Property(x => x.ScoringMethod).HasMaxLength(ScoringMethods.MaxLength).IsRequired();
        builder.Property(x => x.Note).HasMaxLength(QuestionSet.NoteMaxLength);

        builder.HasMany(x => x.Groups)
            .WithOne()
            .HasForeignKey(x => x.QuestionSetId)
            .HasConstraintName("fk_question_set_group_question_set_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Groups).UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}

// Bảng nong_nghiep.question_set_group — nhóm trong bộ. Trọng số (%) chỉ khi cách tính theo nhóm. Không có chỉ mục duy nhất trên (bộ, nhóm): thay cây là xoá mềm cây cũ và thêm cây mới trong một lần lưu (xem QuestionSet.Apply).
internal sealed class QuestionSetGroupConfiguration : IEntityTypeConfiguration<QuestionSetGroup>
{
    public void Configure(EntityTypeBuilder<QuestionSetGroup> builder)
    {
        builder.ToTable("question_set_group", t =>
        {
            t.HasCheckConstraint("ck_question_set_group_sort_order", "sort_order >= 1");
            t.HasCheckConstraint("ck_question_set_group_weight", "weight IS NULL OR weight BETWEEN 0 AND 100");
        });
        builder.HasKey(x => x.Id).HasName("pk_question_set_group");
        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.QuestionSetId).IsRequired();
        builder.Property(x => x.QuestionGroupId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.Weight);

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<QuestionGroup>()
            .WithMany()
            .HasForeignKey(x => x.QuestionGroupId)
            .HasConstraintName("fk_question_set_group_question_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(x => x.Items)
            .WithOne()
            .HasForeignKey(x => x.QuestionSetGroupId)
            .HasConstraintName("fk_question_set_item_question_set_group_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Items).UsePropertyAccessMode(PropertyAccessMode.Field);

        // Đếm "nhóm đang nằm trong bộ nào" khi xoá nhóm; nạp nhóm của một bộ.
        builder.HasIndex(x => new { x.TenantId, x.QuestionGroupId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_question_set_group_tenant_question_group_active");
        builder.HasIndex(x => new { x.TenantId, x.QuestionSetId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_question_set_group_tenant_question_set_active");
    }
}

// Bảng nong_nghiep.question_set_item — câu trong nhóm của bộ. `level` mặc định THU_YEU (SECONDARY), giữ dù cách tính không dùng.
internal sealed class QuestionSetItemConfiguration : IEntityTypeConfiguration<QuestionSetItem>
{
    public void Configure(EntityTypeBuilder<QuestionSetItem> builder)
    {
        builder.ToTable("question_set_item", t =>
        {
            t.HasCheckConstraint("ck_question_set_item_sort_order", "sort_order >= 1");
            t.HasCheckConstraint("ck_question_set_item_level", UnitChecks.In("level", QuestionLevels.Choices.Codes));
        });
        builder.HasKey(x => x.Id).HasName("pk_question_set_item");
        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.QuestionSetGroupId).IsRequired();
        builder.Property(x => x.QuestionId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.Level).HasMaxLength(QuestionLevels.MaxLength).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Question>()
            .WithMany()
            .HasForeignKey(x => x.QuestionId)
            .HasConstraintName("fk_question_set_item_question_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Đếm "câu đang nằm trong bộ nào" khi xoá câu, khoá nội dung; nạp câu của một nhóm.
        builder.HasIndex(x => new { x.TenantId, x.QuestionId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_question_set_item_tenant_question_active");
        builder.HasIndex(x => new { x.TenantId, x.QuestionSetGroupId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_question_set_item_tenant_group_active");
    }
}
