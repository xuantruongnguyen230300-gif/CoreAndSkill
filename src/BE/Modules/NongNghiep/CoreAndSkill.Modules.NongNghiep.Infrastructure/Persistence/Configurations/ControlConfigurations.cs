using System.Text.Json;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.Notices;
using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.control_plan — spec/nong-nghiep/ke-hoach-kiem-soat/business-rules.md §5. Mã (collation core.vi_vn) + `code_key` với index duy nhất `(tenant_id, code_key) WHERE is_deleted = false`. Khoá ngoài thật tới bộ câu hỏi, không xoá lan.
// Dữ liệu CHUNG của đơn vị (không cột nông hộ/nhóm). CHECK: trạng thái, tần suất, quan hệ hai ngày, nhất quán các cột ngày chuyển trạng thái. `xmin` là token đồng thời (luật E15).
internal sealed class ControlPlanConfiguration : IEntityTypeConfiguration<ControlPlan>
{
    public void Configure(EntityTypeBuilder<ControlPlan> builder)
    {
        builder.ToTable("control_plan", t =>
        {
            t.HasCheckConstraint("ck_control_plan_status", UnitChecks.In("status", ControlPlanStatus.All));
            t.HasCheckConstraint("ck_control_plan_frequency", UnitChecks.In("frequency", ControlFrequencies.Choices.Codes));
            t.HasCheckConstraint("ck_control_plan_dates", "end_date >= start_date");
            t.HasCheckConstraint("ck_control_plan_locked_at", $"locked_at IS NOT NULL OR status IN ('{ControlPlanStatus.New}', '{ControlPlanStatus.Cancelled}')");
            t.HasCheckConstraint("ck_control_plan_completed_at", $"(status = '{ControlPlanStatus.Completed}') = (completed_at IS NOT NULL)");
            t.HasCheckConstraint("ck_control_plan_cancelled_at", $"(status = '{ControlPlanStatus.Cancelled}') = (cancelled_at IS NOT NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_control_plan");
        builder.Property(x => x.Id).ValueGeneratedNever();

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        builder.Property(x => x.Code).HasMaxLength(Question.CodeMaxLength).IsRequired().UseCollation(CoreSchema.QualifiedViVnCollation);
        builder.Property(x => x.CodeKey).HasMaxLength(Question.CodeMaxLength).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(ControlPlan.NameMaxLength).IsRequired().UseCollation(CoreSchema.QualifiedViVnCollation);
        builder.Property(x => x.QuestionSetId).IsRequired();
        builder.Property(x => x.Frequency).HasMaxLength(ControlFrequencies.MaxLength).IsRequired();
        builder.Property(x => x.StartDate).IsRequired();
        builder.Property(x => x.EndDate).IsRequired();
        builder.Property(x => x.Status).HasMaxLength(ControlPlanStatus.MaxLength).IsRequired();
        builder.Property(x => x.Note).HasMaxLength(ControlPlan.NoteMaxLength);
        builder.Property(x => x.LockedAt);
        builder.Property(x => x.CompletedAt);
        builder.Property(x => x.CancelledAt);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<QuestionSet>()
            .WithMany()
            .HasForeignKey(x => x.QuestionSetId)
            .HasConstraintName("fk_control_plan_question_set_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(x => x.Assessors)
            .WithOne()
            .HasForeignKey(x => x.ControlPlanId)
            .HasConstraintName("fk_control_plan_assessor_control_plan_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Assessors).UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.HasMany(x => x.Households)
            .WithOne()
            .HasForeignKey(x => x.ControlPlanId)
            .HasConstraintName("fk_control_plan_household_control_plan_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Households).UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.HasIndex(x => new { x.TenantId, x.CodeKey })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_control_plan_tenant_code_active");

        // Đếm "bộ đang gắn kế hoạch nào" (xoá bộ, khoá bộ); lọc theo trạng thái và khoảng ngày ở danh sách.
        builder.HasIndex(x => new { x.TenantId, x.QuestionSetId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_control_plan_tenant_question_set_active");
        builder.HasIndex(x => new { x.TenantId, x.Status, x.StartDate })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_control_plan_tenant_status_start_date_active");
    }
}

// Bảng nong_nghiep.control_plan_assessor — người phụ trách của kế hoạch. `user_id` là id trần tới người dùng Core. Duy nhất `(tenant_id, control_plan_id, user_id)` trên bản chưa xoá: đồng bộ theo khoá nên không thêm trước xoá sau.
internal sealed class ControlPlanAssessorConfiguration : IEntityTypeConfiguration<ControlPlanAssessor>
{
    public void Configure(EntityTypeBuilder<ControlPlanAssessor> builder)
    {
        builder.ToTable("control_plan_assessor");
        builder.HasKey(x => x.Id).HasName("pk_control_plan_assessor");
        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ControlPlanId).IsRequired();
        builder.Property(x => x.UserId).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => new { x.TenantId, x.ControlPlanId, x.UserId })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_control_plan_assessor_tenant_plan_user_active");

        // Lọc "kế hoạch của một người phụ trách".
        builder.HasIndex(x => new { x.TenantId, x.UserId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_control_plan_assessor_tenant_user_active");
    }
}

// Bảng nong_nghiep.control_plan_household — nông hộ cần kiểm tra. Có CHỦ THỂ NÔNG HỘ: `ix_control_plan_household_tenant_household_active` phục vụ bộ lọc `HouseholdScope`. Duy nhất `(tenant_id, control_plan_id, household_id)` trên bản chưa xoá (KS-BR-07).
internal sealed class ControlPlanHouseholdConfiguration : IEntityTypeConfiguration<ControlPlanHousehold>
{
    public void Configure(EntityTypeBuilder<ControlPlanHousehold> builder)
    {
        builder.ToTable("control_plan_household");
        builder.HasKey(x => x.Id).HasName("pk_control_plan_household");
        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ControlPlanId).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();
        builder.Property(x => x.PlannedDate);

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_control_plan_household_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.ControlPlanId, x.HouseholdId })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_control_plan_household_tenant_plan_household_active");

        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_control_plan_household_tenant_household_active");
    }
}

// Bảng nong_nghiep.control_assessment — phiếu đánh giá của một nông hộ trong một kế hoạch (spec/nong-nghiep/thuc-hien-danh-gia/business-rules.md §5). Có CHỦ THỂ NÔNG HỘ. Duy nhất `(tenant_id, control_plan_id, household_id)` trên bản chưa xoá.
// CHECK: trạng thái; điểm 0–100; cột kết quả, ngày hoàn thành, ngày mở nhất quán với trạng thái. `xmin` là token đồng thời.
internal sealed class ControlAssessmentConfiguration : IEntityTypeConfiguration<ControlAssessment>
{
    public void Configure(EntityTypeBuilder<ControlAssessment> builder)
    {
        builder.ToTable("control_assessment", t =>
        {
            t.HasCheckConstraint("ck_control_assessment_status", UnitChecks.In("status", AssessmentStatus.All));
            t.HasCheckConstraint("ck_control_assessment_scoring_method", "scoring_method IS NULL OR " + UnitChecks.In("scoring_method", ScoringMethods.Choices.Codes));
            t.HasCheckConstraint("ck_control_assessment_score_percent", "score_percent IS NULL OR score_percent BETWEEN 0 AND 100");
            t.HasCheckConstraint("ck_control_assessment_started_at", $"(status = '{AssessmentStatus.NotStarted}') = (started_at IS NULL)");
            t.HasCheckConstraint(
                "ck_control_assessment_completed",
                $"(status = '{AssessmentStatus.Completed}') = (completed_at IS NOT NULL AND score_percent IS NOT NULL AND passed IS NOT NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_control_assessment");
        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ControlPlanId).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();
        builder.Property(x => x.Status).HasMaxLength(AssessmentStatus.MaxLength).IsRequired();
        builder.Property(x => x.ScoringMethod).HasMaxLength(ScoringMethods.MaxLength);
        builder.Property(x => x.PassThreshold);
        builder.Property(x => x.ScorePercent).HasPrecision(5, 2);
        builder.Property(x => x.Passed);
        builder.Property(x => x.Note).HasMaxLength(ControlAssessment.NoteMaxLength);
        builder.Property(x => x.StartedAt);
        builder.Property(x => x.CompletedAt);
        builder.Property(x => x.CompletedByUserId);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ControlPlan>()
            .WithMany()
            .HasForeignKey(x => x.ControlPlanId)
            .HasConstraintName("fk_control_assessment_control_plan_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_control_assessment_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(x => x.Answers)
            .WithOne()
            .HasForeignKey(x => x.ControlAssessmentId)
            .HasConstraintName("fk_control_assessment_answer_control_assessment_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Answers).UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.HasIndex(x => new { x.TenantId, x.ControlPlanId, x.HouseholdId })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_control_assessment_tenant_plan_household_active");

        // Bộ lọc HouseholdScope; các lần đánh giá của một nông hộ (DG-AC-03.2).
        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_control_assessment_tenant_household_active");
    }
}

// Bảng nong_nghiep.control_assessment_answer — dòng trả lời kèm BẢN CHỤP câu hỏi (DG-BR-05). `options` (đáp án đã chụp) và `selected_options` (chỉ số đã chọn) là mảng jsonb — dòng con không có đời sống riêng.
internal sealed class ControlAssessmentAnswerConfiguration : IEntityTypeConfiguration<ControlAssessmentAnswer>
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public void Configure(EntityTypeBuilder<ControlAssessmentAnswer> builder)
    {
        builder.ToTable("control_assessment_answer", t =>
        {
            t.HasCheckConstraint("ck_control_assessment_answer_sort_order", "sort_order >= 1");
            t.HasCheckConstraint("ck_control_assessment_answer_question_type", UnitChecks.In("question_type", QuestionTypes.Choices.Codes));
            t.HasCheckConstraint("ck_control_assessment_answer_level", "level IS NULL OR " + UnitChecks.In("level", QuestionLevels.Choices.Codes));
            t.HasCheckConstraint("ck_control_assessment_answer_number", $"answer_number IS NULL OR answer_number BETWEEN {QuestionTypes.ScaleMin} AND {QuestionTypes.ScaleMax}");
            t.HasCheckConstraint("ck_control_assessment_answer_credit", "credit IS NULL OR credit BETWEEN 0 AND 1");
        });
        builder.HasKey(x => x.Id).HasName("pk_control_assessment_answer");
        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ControlAssessmentId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.GroupId).IsRequired();
        builder.Property(x => x.GroupName).HasMaxLength(200).IsRequired();
        builder.Property(x => x.GroupWeight);
        builder.Property(x => x.QuestionId).IsRequired();
        builder.Property(x => x.QuestionCode).HasMaxLength(Question.CodeMaxLength).IsRequired();
        builder.Property(x => x.QuestionContent).HasMaxLength(Question.ContentMaxLength).IsRequired();
        builder.Property(x => x.QuestionType).HasMaxLength(QuestionTypes.MaxLength).IsRequired();
        builder.Property(x => x.HasCorrectAnswer).IsRequired();
        builder.Property(x => x.ScoringGuide).HasMaxLength(Question.ScoringGuideMaxLength);
        builder.Property(x => x.Level).HasMaxLength(QuestionLevels.MaxLength);

        builder.Property(x => x.Options)
            .HasColumnType("jsonb")
            .HasDefaultValueSql("'[]'::jsonb")
            .HasConversion(
                list => JsonSerializer.Serialize(list, Json),
                text => JsonSerializer.Deserialize<List<OptionSnapshot>>(text, Json) ?? new List<OptionSnapshot>(),
                new ValueComparer<List<OptionSnapshot>>(
                    (a, b) => ReferenceEquals(a, b) || (a != null && b != null && a.SequenceEqual(b)),
                    list => list.Aggregate(0, (hash, o) => HashCode.Combine(hash, o)),
                    list => list.ToList()))
            .IsRequired();

        builder.Property(x => x.IsNotApplicable).IsRequired();

        builder.Property(x => x.SelectedOptions)
            .HasColumnType("jsonb")
            .HasDefaultValueSql("'[]'::jsonb")
            .HasConversion(
                list => JsonSerializer.Serialize(list, Json),
                text => JsonSerializer.Deserialize<List<int>>(text, Json) ?? new List<int>(),
                new ValueComparer<List<int>>(
                    (a, b) => ReferenceEquals(a, b) || (a != null && b != null && a.SequenceEqual(b)),
                    list => list.Aggregate(0, (hash, i) => HashCode.Combine(hash, i)),
                    list => list.ToList()))
            .IsRequired();

        builder.Property(x => x.AnswerText).HasMaxLength(ControlAssessment.TextAnswerMaxLength);
        builder.Property(x => x.AnswerNumber);
        builder.Property(x => x.Credit).HasPrecision(5, 4);
        builder.Property(x => x.IsCorrect);

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => new { x.TenantId, x.ControlAssessmentId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_control_assessment_answer_tenant_assessment_active");
    }
}

// Bảng nong_nghiep.system_notice — spec/nong-nghiep/thong-bao-he-thong/business-rules.md §5. Khuôn CatalogEntity: cột `name` CHÍNH LÀ tiêu đề. CHECK: trạng thái, kiểu người nhận, `sent_at` có khi Đã gửi.
internal sealed class SystemNoticeConfiguration : CatalogEntityConfiguration<SystemNotice>
{
    protected override string TableName => "system_notice";

    protected override void ConfigureTable(TableBuilder<SystemNotice> table)
    {
        table.HasCheckConstraint("ck_system_notice_status", UnitChecks.In("status", NoticeStatus.All));
        table.HasCheckConstraint("ck_system_notice_recipient_type", UnitChecks.In("recipient_type", NoticeRecipientTypes.Choices.Codes));
        table.HasCheckConstraint("ck_system_notice_sent_at", $"(status = '{NoticeStatus.Sent}') = (sent_at IS NOT NULL)");
    }

    protected override void ConfigureEntity(EntityTypeBuilder<SystemNotice> builder)
    {
        builder.Property(x => x.Content).HasMaxLength(SystemNotice.ContentMaxLength).IsRequired();
        builder.Property(x => x.RecipientType).HasMaxLength(NoticeRecipientTypes.MaxLength).IsRequired();
        builder.Property(x => x.Status).HasMaxLength(NoticeStatus.MaxLength).IsRequired();
        builder.Property(x => x.SentAt);

        builder.HasMany(x => x.Recipients)
            .WithOne()
            .HasForeignKey(x => x.SystemNoticeId)
            .HasConstraintName("fk_system_notice_recipient_system_notice_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Recipients).UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.HasIndex(x => new { x.TenantId, x.Status })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_system_notice_tenant_status_active");
    }
}

// Bảng nong_nghiep.system_notice_recipient — vai trò hay người dùng nhận thông báo (id trần tới Core, không khoá ngoại). Đúng MỘT trong hai cột có giá trị.
internal sealed class SystemNoticeRecipientConfiguration : IEntityTypeConfiguration<SystemNoticeRecipient>
{
    public void Configure(EntityTypeBuilder<SystemNoticeRecipient> builder)
    {
        builder.ToTable("system_notice_recipient", t => t.HasCheckConstraint("ck_system_notice_recipient_one_target", "(role_id IS NULL) <> (user_id IS NULL)"));
        builder.HasKey(x => x.Id).HasName("pk_system_notice_recipient");
        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.SystemNoticeId).IsRequired();
        builder.Property(x => x.RoleId);
        builder.Property(x => x.UserId);

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => new { x.TenantId, x.SystemNoticeId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_system_notice_recipient_tenant_notice_active");
    }
}

// Bảng nong_nghiep.notice_log — lịch sử gửi, MỘT dòng cho MỘT người nhận qua MỘT kênh (spec/nong-nghiep/lich-su-thong-bao/business-rules.md §5). Chỉ thêm, không sửa. `recipient_user_id` là id trần tới người dùng Core;
// `recipient_name` là bản chụp họ tên lúc gửi. CHECK: kênh, loại, trạng thái.
internal sealed class NoticeLogConfiguration : IEntityTypeConfiguration<NoticeLog>
{
    public void Configure(EntityTypeBuilder<NoticeLog> builder)
    {
        builder.ToTable("notice_log", t =>
        {
            t.HasCheckConstraint("ck_notice_log_channel", UnitChecks.In("channel", NoticeLogValues.Channels));
            t.HasCheckConstraint("ck_notice_log_notice_type", UnitChecks.In("notice_type", NoticeLogValues.Types));
            t.HasCheckConstraint("ck_notice_log_status", UnitChecks.In("status", NoticeLogValues.Statuses));
        });
        builder.HasKey(x => x.Id).HasName("pk_notice_log");
        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.SystemNoticeId);
        builder.Property(x => x.NoticeType).HasMaxLength(10).IsRequired();
        builder.Property(x => x.Channel).HasMaxLength(10).IsRequired();
        builder.Property(x => x.RecipientUserId).IsRequired();
        builder.Property(x => x.RecipientName).HasMaxLength(NoticeLog.RecipientNameMaxLength).IsRequired();
        builder.Property(x => x.Title).HasMaxLength(NoticeLog.TitleMaxLength).IsRequired();
        builder.Property(x => x.Status).HasMaxLength(10).IsRequired();
        builder.Property(x => x.ErrorReason).HasMaxLength(NoticeLog.ErrorReasonMaxLength);
        builder.Property(x => x.SentAt).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<SystemNotice>()
            .WithMany()
            .HasForeignKey(x => x.SystemNoticeId)
            .HasConstraintName("fk_notice_log_system_notice_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Danh sách theo thời gian gửi mới nhất trước; lịch sử của một thông báo.
        builder.HasIndex(x => new { x.TenantId, x.SentAt })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_notice_log_tenant_sent_at_active");
        builder.HasIndex(x => new { x.TenantId, x.SystemNoticeId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_notice_log_tenant_system_notice_active");
    }
}
