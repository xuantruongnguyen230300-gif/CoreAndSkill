using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemBangKiemSoatNoiBoVaThongBao : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "question",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, collation: "core.vi_vn"),
                    code_key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    content = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false, collation: "core.vi_vn"),
                    type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    has_correct_answer = table.Column<bool>(type: "boolean", nullable: false),
                    scoring_guide = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_question", x => x.id);
                    table.CheckConstraint("ck_question_has_correct_answer", "NOT has_correct_answer OR type IN ('SINGLE_CHOICE', 'MULTI_CHOICE')");
                    table.CheckConstraint("ck_question_type", "type IN ('SINGLE_CHOICE', 'MULTI_CHOICE', 'FREE_TEXT', 'SCALE')");
                });

            migrationBuilder.CreateTable(
                name: "question_group",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, collation: "core.vi_vn"),
                    code_key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    source = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    library_key = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_question_group", x => x.id);
                    table.CheckConstraint("ck_question_group_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_question_group_source", "source IN ('ENTERPRISE', 'INHERITED')");
                });

            migrationBuilder.CreateTable(
                name: "question_set",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    control_type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    pass_threshold = table.Column<int>(type: "integer", nullable: false),
                    scoring_method = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, collation: "core.vi_vn"),
                    code_key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    source = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    library_key = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_question_set", x => x.id);
                    table.CheckConstraint("ck_question_set_control_type", "control_type IN ('SURVEY', 'INSPECTION', 'RISK_ASSESSMENT', 'INTERNAL_AUDIT')");
                    table.CheckConstraint("ck_question_set_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_question_set_pass_threshold", "pass_threshold BETWEEN 0 AND 100");
                    table.CheckConstraint("ck_question_set_scoring_method", "scoring_method IN ('NONE', 'BY_GROUP', 'BY_LEVEL')");
                    table.CheckConstraint("ck_question_set_source", "source IN ('ENTERPRISE', 'INHERITED')");
                });

            migrationBuilder.CreateTable(
                name: "system_notice",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    content = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                    recipient_type = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    status = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    sent_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, collation: "core.vi_vn"),
                    code_key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    source = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    library_key = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_system_notice", x => x.id);
                    table.CheckConstraint("ck_system_notice_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_system_notice_recipient_type", "recipient_type IN ('ALL', 'ROLE', 'USER')");
                    table.CheckConstraint("ck_system_notice_sent_at", "(status = 'SENT') = (sent_at IS NOT NULL)");
                    table.CheckConstraint("ck_system_notice_source", "source IN ('ENTERPRISE', 'INHERITED')");
                    table.CheckConstraint("ck_system_notice_status", "status IN ('DRAFT', 'SENT')");
                });

            migrationBuilder.CreateTable(
                name: "question_option",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    question_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    text = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    is_correct = table.Column<bool>(type: "boolean", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_question_option", x => x.id);
                    table.CheckConstraint("ck_question_option_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_question_option_question_id",
                        column: x => x.question_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "question",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "control_plan",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, collation: "core.vi_vn"),
                    code_key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    question_set_id = table.Column<Guid>(type: "uuid", nullable: false),
                    frequency = table.Column<string>(type: "character varying(15)", maxLength: 15, nullable: false),
                    start_date = table.Column<DateOnly>(type: "date", nullable: false),
                    end_date = table.Column<DateOnly>(type: "date", nullable: false),
                    status = table.Column<string>(type: "character varying(15)", maxLength: 15, nullable: false),
                    note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    locked_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    completed_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    cancelled_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_control_plan", x => x.id);
                    table.CheckConstraint("ck_control_plan_cancelled_at", "(status = 'CANCELLED') = (cancelled_at IS NOT NULL)");
                    table.CheckConstraint("ck_control_plan_completed_at", "(status = 'COMPLETED') = (completed_at IS NOT NULL)");
                    table.CheckConstraint("ck_control_plan_dates", "end_date >= start_date");
                    table.CheckConstraint("ck_control_plan_frequency", "frequency IN ('PERIODIC', 'AD_HOC', 'RE_ASSESSMENT')");
                    table.CheckConstraint("ck_control_plan_locked_at", "locked_at IS NOT NULL OR status IN ('NEW', 'CANCELLED')");
                    table.CheckConstraint("ck_control_plan_status", "status IN ('NEW', 'PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')");
                    table.ForeignKey(
                        name: "fk_control_plan_question_set_id",
                        column: x => x.question_set_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "question_set",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "question_set_group",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    question_set_id = table.Column<Guid>(type: "uuid", nullable: false),
                    question_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    weight = table.Column<int>(type: "integer", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_question_set_group", x => x.id);
                    table.CheckConstraint("ck_question_set_group_sort_order", "sort_order >= 1");
                    table.CheckConstraint("ck_question_set_group_weight", "weight IS NULL OR weight BETWEEN 0 AND 100");
                    table.ForeignKey(
                        name: "fk_question_set_group_question_group_id",
                        column: x => x.question_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "question_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_question_set_group_question_set_id",
                        column: x => x.question_set_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "question_set",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "notice_log",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    system_notice_id = table.Column<Guid>(type: "uuid", nullable: true),
                    notice_type = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    channel = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    recipient_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    recipient_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    status = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    error_reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    sent_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_notice_log", x => x.id);
                    table.CheckConstraint("ck_notice_log_channel", "channel IN ('IN_APP')");
                    table.CheckConstraint("ck_notice_log_notice_type", "notice_type IN ('SYSTEM', 'BUSINESS')");
                    table.CheckConstraint("ck_notice_log_status", "status IN ('SUCCESS', 'FAILED')");
                    table.ForeignKey(
                        name: "fk_notice_log_system_notice_id",
                        column: x => x.system_notice_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "system_notice",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "system_notice_recipient",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    system_notice_id = table.Column<Guid>(type: "uuid", nullable: false),
                    role_id = table.Column<Guid>(type: "uuid", nullable: true),
                    user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_system_notice_recipient", x => x.id);
                    table.CheckConstraint("ck_system_notice_recipient_one_target", "(role_id IS NULL) <> (user_id IS NULL)");
                    table.ForeignKey(
                        name: "fk_system_notice_recipient_system_notice_id",
                        column: x => x.system_notice_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "system_notice",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "control_assessment",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    control_plan_id = table.Column<Guid>(type: "uuid", nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    status = table.Column<string>(type: "character varying(15)", maxLength: 15, nullable: false),
                    scoring_method = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    pass_threshold = table.Column<int>(type: "integer", nullable: true),
                    score_percent = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: true),
                    passed = table.Column<bool>(type: "boolean", nullable: true),
                    note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    started_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    completed_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    completed_by_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_control_assessment", x => x.id);
                    table.CheckConstraint("ck_control_assessment_completed", "(status = 'COMPLETED') = (completed_at IS NOT NULL AND score_percent IS NOT NULL AND passed IS NOT NULL)");
                    table.CheckConstraint("ck_control_assessment_score_percent", "score_percent IS NULL OR score_percent BETWEEN 0 AND 100");
                    table.CheckConstraint("ck_control_assessment_scoring_method", "scoring_method IS NULL OR scoring_method IN ('NONE', 'BY_GROUP', 'BY_LEVEL')");
                    table.CheckConstraint("ck_control_assessment_started_at", "(status = 'NOT_STARTED') = (started_at IS NULL)");
                    table.CheckConstraint("ck_control_assessment_status", "status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')");
                    table.ForeignKey(
                        name: "fk_control_assessment_control_plan_id",
                        column: x => x.control_plan_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "control_plan",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_control_assessment_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "control_plan_assessor",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    control_plan_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_control_plan_assessor", x => x.id);
                    table.ForeignKey(
                        name: "fk_control_plan_assessor_control_plan_id",
                        column: x => x.control_plan_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "control_plan",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "control_plan_household",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    control_plan_id = table.Column<Guid>(type: "uuid", nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    planned_date = table.Column<DateOnly>(type: "date", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_control_plan_household", x => x.id);
                    table.ForeignKey(
                        name: "fk_control_plan_household_control_plan_id",
                        column: x => x.control_plan_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "control_plan",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_control_plan_household_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "question_set_item",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    question_set_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    question_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    level = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_question_set_item", x => x.id);
                    table.CheckConstraint("ck_question_set_item_level", "level IN ('PRIMARY', 'SECONDARY')");
                    table.CheckConstraint("ck_question_set_item_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_question_set_item_question_id",
                        column: x => x.question_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "question",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_question_set_item_question_set_group_id",
                        column: x => x.question_set_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "question_set_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "control_assessment_answer",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    control_assessment_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    group_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    group_weight = table.Column<int>(type: "integer", nullable: true),
                    question_id = table.Column<Guid>(type: "uuid", nullable: false),
                    question_code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    question_content = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                    question_type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    has_correct_answer = table.Column<bool>(type: "boolean", nullable: false),
                    scoring_guide = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    level = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    options = table.Column<string>(type: "jsonb", nullable: false, defaultValueSql: "'[]'::jsonb"),
                    is_not_applicable = table.Column<bool>(type: "boolean", nullable: false),
                    selected_options = table.Column<string>(type: "jsonb", nullable: false, defaultValueSql: "'[]'::jsonb"),
                    answer_text = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    answer_number = table.Column<int>(type: "integer", nullable: true),
                    credit = table.Column<decimal>(type: "numeric(5,4)", precision: 5, scale: 4, nullable: true),
                    is_correct = table.Column<bool>(type: "boolean", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_control_assessment_answer", x => x.id);
                    table.CheckConstraint("ck_control_assessment_answer_credit", "credit IS NULL OR credit BETWEEN 0 AND 1");
                    table.CheckConstraint("ck_control_assessment_answer_level", "level IS NULL OR level IN ('PRIMARY', 'SECONDARY')");
                    table.CheckConstraint("ck_control_assessment_answer_number", "answer_number IS NULL OR answer_number BETWEEN 1 AND 10");
                    table.CheckConstraint("ck_control_assessment_answer_question_type", "question_type IN ('SINGLE_CHOICE', 'MULTI_CHOICE', 'FREE_TEXT', 'SCALE')");
                    table.CheckConstraint("ck_control_assessment_answer_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_control_assessment_answer_control_assessment_id",
                        column: x => x.control_assessment_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "control_assessment",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_control_assessment_control_plan_id",
                schema: "nong_nghiep",
                table: "control_assessment",
                column: "control_plan_id");

            migrationBuilder.CreateIndex(
                name: "ix_control_assessment_household_id",
                schema: "nong_nghiep",
                table: "control_assessment",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_control_assessment_tenant_household_active",
                schema: "nong_nghiep",
                table: "control_assessment",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_control_assessment_tenant_plan_household_active",
                schema: "nong_nghiep",
                table: "control_assessment",
                columns: new[] { "tenant_id", "control_plan_id", "household_id" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_control_assessment_answer_control_assessment_id",
                schema: "nong_nghiep",
                table: "control_assessment_answer",
                column: "control_assessment_id");

            migrationBuilder.CreateIndex(
                name: "ix_control_assessment_answer_tenant_assessment_active",
                schema: "nong_nghiep",
                table: "control_assessment_answer",
                columns: new[] { "tenant_id", "control_assessment_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_control_plan_question_set_id",
                schema: "nong_nghiep",
                table: "control_plan",
                column: "question_set_id");

            migrationBuilder.CreateIndex(
                name: "ix_control_plan_tenant_question_set_active",
                schema: "nong_nghiep",
                table: "control_plan",
                columns: new[] { "tenant_id", "question_set_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_control_plan_tenant_status_start_date_active",
                schema: "nong_nghiep",
                table: "control_plan",
                columns: new[] { "tenant_id", "status", "start_date" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_control_plan_tenant_code_active",
                schema: "nong_nghiep",
                table: "control_plan",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_control_plan_assessor_control_plan_id",
                schema: "nong_nghiep",
                table: "control_plan_assessor",
                column: "control_plan_id");

            migrationBuilder.CreateIndex(
                name: "ix_control_plan_assessor_tenant_user_active",
                schema: "nong_nghiep",
                table: "control_plan_assessor",
                columns: new[] { "tenant_id", "user_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_control_plan_assessor_tenant_plan_user_active",
                schema: "nong_nghiep",
                table: "control_plan_assessor",
                columns: new[] { "tenant_id", "control_plan_id", "user_id" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_control_plan_household_control_plan_id",
                schema: "nong_nghiep",
                table: "control_plan_household",
                column: "control_plan_id");

            migrationBuilder.CreateIndex(
                name: "ix_control_plan_household_household_id",
                schema: "nong_nghiep",
                table: "control_plan_household",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_control_plan_household_tenant_household_active",
                schema: "nong_nghiep",
                table: "control_plan_household",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_control_plan_household_tenant_plan_household_active",
                schema: "nong_nghiep",
                table: "control_plan_household",
                columns: new[] { "tenant_id", "control_plan_id", "household_id" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_notice_log_system_notice_id",
                schema: "nong_nghiep",
                table: "notice_log",
                column: "system_notice_id");

            migrationBuilder.CreateIndex(
                name: "ix_notice_log_tenant_sent_at_active",
                schema: "nong_nghiep",
                table: "notice_log",
                columns: new[] { "tenant_id", "sent_at" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_notice_log_tenant_system_notice_active",
                schema: "nong_nghiep",
                table: "notice_log",
                columns: new[] { "tenant_id", "system_notice_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_question_tenant_code_active",
                schema: "nong_nghiep",
                table: "question",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_question_group_tenant_code_active",
                schema: "nong_nghiep",
                table: "question_group",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_question_group_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "question_group",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_question_option_question_id",
                schema: "nong_nghiep",
                table: "question_option",
                column: "question_id");

            migrationBuilder.CreateIndex(
                name: "ix_question_option_tenant_question_active",
                schema: "nong_nghiep",
                table: "question_option",
                columns: new[] { "tenant_id", "question_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_question_set_tenant_code_active",
                schema: "nong_nghiep",
                table: "question_set",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_question_set_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "question_set",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_question_set_group_question_group_id",
                schema: "nong_nghiep",
                table: "question_set_group",
                column: "question_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_question_set_group_question_set_id",
                schema: "nong_nghiep",
                table: "question_set_group",
                column: "question_set_id");

            migrationBuilder.CreateIndex(
                name: "ix_question_set_group_tenant_question_group_active",
                schema: "nong_nghiep",
                table: "question_set_group",
                columns: new[] { "tenant_id", "question_group_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_question_set_group_tenant_question_set_active",
                schema: "nong_nghiep",
                table: "question_set_group",
                columns: new[] { "tenant_id", "question_set_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_question_set_item_question_id",
                schema: "nong_nghiep",
                table: "question_set_item",
                column: "question_id");

            migrationBuilder.CreateIndex(
                name: "ix_question_set_item_question_set_group_id",
                schema: "nong_nghiep",
                table: "question_set_item",
                column: "question_set_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_question_set_item_tenant_group_active",
                schema: "nong_nghiep",
                table: "question_set_item",
                columns: new[] { "tenant_id", "question_set_group_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_question_set_item_tenant_question_active",
                schema: "nong_nghiep",
                table: "question_set_item",
                columns: new[] { "tenant_id", "question_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_system_notice_tenant_status_active",
                schema: "nong_nghiep",
                table: "system_notice",
                columns: new[] { "tenant_id", "status" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_system_notice_tenant_code_active",
                schema: "nong_nghiep",
                table: "system_notice",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_system_notice_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "system_notice",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_system_notice_recipient_system_notice_id",
                schema: "nong_nghiep",
                table: "system_notice_recipient",
                column: "system_notice_id");

            migrationBuilder.CreateIndex(
                name: "ix_system_notice_recipient_tenant_notice_active",
                schema: "nong_nghiep",
                table: "system_notice_recipient",
                columns: new[] { "tenant_id", "system_notice_id" },
                filter: "is_deleted = false");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "control_assessment_answer",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "control_plan_assessor",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "control_plan_household",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "notice_log",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "question_option",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "question_set_item",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "system_notice_recipient",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "control_assessment",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "question",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "question_set_group",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "system_notice",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "control_plan",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "question_group",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "question_set",
                schema: "nong_nghiep");
        }
    }
}
