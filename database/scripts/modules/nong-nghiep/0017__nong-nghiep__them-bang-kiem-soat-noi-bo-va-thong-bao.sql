START TRANSACTION;

-- Tu chan — docs/database/script-runbook.md §3.1. Sai database thi DUNG truoc moi lenh. Chay bang tai khoan
-- nao cung duoc (postgres, coreandskill_owner...) mien la dong duoc vai chu schema core: khoi nay tu
-- SET LOCAL ROLE sang chu schema core cho het transaction, nen doi tuong tao ra van thuoc chu schema core.
DO $guard$
DECLARE
  chu_core text;
BEGIN
  IF to_regclass('core.schema_script_history') IS NULL THEN
    RAISE EXCEPTION 'Database % khong co core.schema_script_history - sai database, DUNG', current_database();
  END IF;
  SELECT pg_get_userbyid(nspowner) INTO chu_core FROM pg_namespace WHERE nspname = 'core';
  IF NOT pg_has_role(current_user, chu_core, 'MEMBER') THEN
    RAISE EXCEPTION 'Tai khoan % khong dong duoc vai % (chu schema core) - DUNG', current_user, chu_core;
  END IF;
  EXECUTE format('SET LOCAL ROLE %I', chu_core);
END $guard$;

-- Module `nong-nghiep`, pha 6 (sau 0016): 14 bang cua 7 man Kiem soat noi bo va Thong bao -
-- nong_nghiep.question_group (nhom cau hoi: khuon danh muc, mo ta), question + question_option (cau hoi, noi dung 1000 ky tu, dap an), question_set + question_set_group + question_set_item (bo cau hoi: loai kiem soat, nguong dat,
-- cach tinh diem, trong so nhom, muc do cua cau - tri mac dinh SECONDARY), control_plan + control_plan_assessor + control_plan_household (ke hoach kiem soat: trang thai NEW/PENDING/IN_PROGRESS/COMPLETED/CANCELLED, nguoi phu trach
-- id tran toi Core, nong ho cap chu the household_id), control_assessment + control_assessment_answer (phieu danh gia cua tung nong ho: chu the nong ho household_id, ban chup cau hoi va dap an jsonb, diem % va ket qua),
-- system_notice + system_notice_recipient (thong bao he thong: nhap/da gui, nguoi nhan vai tro hay nguoi dung - id tran toi Core) va notice_log (lich su gui: mot dong mot nguoi nhan, kenh IN_APP) -
-- docs/adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md,
-- docs/adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md,
-- docs/adr/0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md,
-- docs/contracts/du-an/question-groups.md, questions.md, question-sets.md, control-plans.md, control-assessments.md, system-notices.md, notice-history.md, spec/nong-nghiep/{nhom-cau-hoi,cau-hoi,bo-cau-hoi,ke-hoach-kiem-soat,thuc-hien-danh-gia,thong-bao-he-thong,lich-su-thong-bao}/business-rules.md §5.
-- Moi bang moi co tenant_id (khong khoa ngoai toi core.tenant - luat E5). Khoa ngoai THAT cung schema, khong xoa lan: question_set_group -> question_group, question_set_item -> question, control_plan -> question_set,
-- control_plan_household va control_assessment -> household, control_assessment -> control_plan, notice_log -> system_notice. Can script 0001..0006 cua module da ap (bang household) va script Core da ap (collation core.vi_vn).
-- Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen EF khong sinh ra trong CREATE TABLE.
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem trung-tam 0002).

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.question (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        code character varying(50) COLLATE core.vi_vn NOT NULL,
        code_key character varying(50) NOT NULL,
        content character varying(1000) COLLATE core.vi_vn NOT NULL,
        type character varying(20) NOT NULL,
        has_correct_answer boolean NOT NULL,
        scoring_guide character varying(1000),
        is_active boolean NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_question PRIMARY KEY (id),
        CONSTRAINT ck_question_has_correct_answer CHECK (NOT has_correct_answer OR type IN ('SINGLE_CHOICE', 'MULTI_CHOICE')),
        CONSTRAINT ck_question_type CHECK (type IN ('SINGLE_CHOICE', 'MULTI_CHOICE', 'FREE_TEXT', 'SCALE'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.question_group (
        id uuid NOT NULL,
        description character varying(1000),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        tenant_id uuid NOT NULL,
        code character varying(50) COLLATE core.vi_vn NOT NULL,
        code_key character varying(50) NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        is_active boolean NOT NULL,
        source character varying(20) NOT NULL,
        library_key character varying(100),
        CONSTRAINT pk_question_group PRIMARY KEY (id),
        CONSTRAINT ck_question_group_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_question_group_source CHECK (source IN ('ENTERPRISE', 'INHERITED'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.question_set (
        id uuid NOT NULL,
        control_type character varying(20) NOT NULL,
        pass_threshold integer NOT NULL,
        scoring_method character varying(10) NOT NULL,
        note character varying(1000),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        tenant_id uuid NOT NULL,
        code character varying(50) COLLATE core.vi_vn NOT NULL,
        code_key character varying(50) NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        is_active boolean NOT NULL,
        source character varying(20) NOT NULL,
        library_key character varying(100),
        CONSTRAINT pk_question_set PRIMARY KEY (id),
        CONSTRAINT ck_question_set_control_type CHECK (control_type IN ('SURVEY', 'INSPECTION', 'RISK_ASSESSMENT', 'INTERNAL_AUDIT')),
        CONSTRAINT ck_question_set_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_question_set_pass_threshold CHECK (pass_threshold BETWEEN 0 AND 100),
        CONSTRAINT ck_question_set_scoring_method CHECK (scoring_method IN ('NONE', 'BY_GROUP', 'BY_LEVEL')),
        CONSTRAINT ck_question_set_source CHECK (source IN ('ENTERPRISE', 'INHERITED'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.system_notice (
        id uuid NOT NULL,
        content character varying(1000) NOT NULL,
        recipient_type character varying(10) NOT NULL,
        status character varying(10) NOT NULL,
        sent_at timestamp with time zone,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        tenant_id uuid NOT NULL,
        code character varying(50) COLLATE core.vi_vn NOT NULL,
        code_key character varying(50) NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        is_active boolean NOT NULL,
        source character varying(20) NOT NULL,
        library_key character varying(100),
        CONSTRAINT pk_system_notice PRIMARY KEY (id),
        CONSTRAINT ck_system_notice_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_system_notice_recipient_type CHECK (recipient_type IN ('ALL', 'ROLE', 'USER')),
        CONSTRAINT ck_system_notice_sent_at CHECK ((status = 'SENT') = (sent_at IS NOT NULL)),
        CONSTRAINT ck_system_notice_source CHECK (source IN ('ENTERPRISE', 'INHERITED')),
        CONSTRAINT ck_system_notice_status CHECK (status IN ('DRAFT', 'SENT'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.question_option (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        question_id uuid NOT NULL,
        sort_order integer NOT NULL,
        text character varying(500) NOT NULL,
        is_correct boolean NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_question_option PRIMARY KEY (id),
        CONSTRAINT ck_question_option_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_question_option_question_id FOREIGN KEY (question_id) REFERENCES nong_nghiep.question (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.control_plan (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        code character varying(50) COLLATE core.vi_vn NOT NULL,
        code_key character varying(50) NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        question_set_id uuid NOT NULL,
        frequency character varying(15) NOT NULL,
        start_date date NOT NULL,
        end_date date NOT NULL,
        status character varying(15) NOT NULL,
        note character varying(1000),
        locked_at timestamp with time zone,
        completed_at timestamp with time zone,
        cancelled_at timestamp with time zone,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_control_plan PRIMARY KEY (id),
        CONSTRAINT ck_control_plan_cancelled_at CHECK ((status = 'CANCELLED') = (cancelled_at IS NOT NULL)),
        CONSTRAINT ck_control_plan_completed_at CHECK ((status = 'COMPLETED') = (completed_at IS NOT NULL)),
        CONSTRAINT ck_control_plan_dates CHECK (end_date >= start_date),
        CONSTRAINT ck_control_plan_frequency CHECK (frequency IN ('PERIODIC', 'AD_HOC', 'RE_ASSESSMENT')),
        CONSTRAINT ck_control_plan_locked_at CHECK (locked_at IS NOT NULL OR status IN ('NEW', 'CANCELLED')),
        CONSTRAINT ck_control_plan_status CHECK (status IN ('NEW', 'PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
        CONSTRAINT fk_control_plan_question_set_id FOREIGN KEY (question_set_id) REFERENCES nong_nghiep.question_set (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.question_set_group (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        question_set_id uuid NOT NULL,
        question_group_id uuid NOT NULL,
        sort_order integer NOT NULL,
        weight integer,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_question_set_group PRIMARY KEY (id),
        CONSTRAINT ck_question_set_group_sort_order CHECK (sort_order >= 1),
        CONSTRAINT ck_question_set_group_weight CHECK (weight IS NULL OR weight BETWEEN 0 AND 100),
        CONSTRAINT fk_question_set_group_question_group_id FOREIGN KEY (question_group_id) REFERENCES nong_nghiep.question_group (id) ON DELETE RESTRICT,
        CONSTRAINT fk_question_set_group_question_set_id FOREIGN KEY (question_set_id) REFERENCES nong_nghiep.question_set (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.notice_log (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        system_notice_id uuid,
        notice_type character varying(10) NOT NULL,
        channel character varying(10) NOT NULL,
        recipient_user_id uuid NOT NULL,
        recipient_name character varying(200) NOT NULL,
        title character varying(200) NOT NULL,
        status character varying(10) NOT NULL,
        error_reason character varying(500),
        sent_at timestamp with time zone NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_notice_log PRIMARY KEY (id),
        CONSTRAINT ck_notice_log_channel CHECK (channel IN ('IN_APP')),
        CONSTRAINT ck_notice_log_notice_type CHECK (notice_type IN ('SYSTEM', 'BUSINESS')),
        CONSTRAINT ck_notice_log_status CHECK (status IN ('SUCCESS', 'FAILED')),
        CONSTRAINT fk_notice_log_system_notice_id FOREIGN KEY (system_notice_id) REFERENCES nong_nghiep.system_notice (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.system_notice_recipient (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        system_notice_id uuid NOT NULL,
        role_id uuid,
        user_id uuid,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_system_notice_recipient PRIMARY KEY (id),
        CONSTRAINT ck_system_notice_recipient_one_target CHECK ((role_id IS NULL) <> (user_id IS NULL)),
        CONSTRAINT fk_system_notice_recipient_system_notice_id FOREIGN KEY (system_notice_id) REFERENCES nong_nghiep.system_notice (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.control_assessment (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        control_plan_id uuid NOT NULL,
        household_id uuid NOT NULL,
        status character varying(15) NOT NULL,
        scoring_method character varying(10),
        pass_threshold integer,
        score_percent numeric(5,2),
        passed boolean,
        note character varying(1000),
        started_at timestamp with time zone,
        completed_at timestamp with time zone,
        completed_by_user_id uuid,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_control_assessment PRIMARY KEY (id),
        CONSTRAINT ck_control_assessment_completed CHECK ((status = 'COMPLETED') = (completed_at IS NOT NULL AND score_percent IS NOT NULL AND passed IS NOT NULL)),
        CONSTRAINT ck_control_assessment_score_percent CHECK (score_percent IS NULL OR score_percent BETWEEN 0 AND 100),
        CONSTRAINT ck_control_assessment_scoring_method CHECK (scoring_method IS NULL OR scoring_method IN ('NONE', 'BY_GROUP', 'BY_LEVEL')),
        CONSTRAINT ck_control_assessment_started_at CHECK ((status = 'NOT_STARTED') = (started_at IS NULL)),
        CONSTRAINT ck_control_assessment_status CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')),
        CONSTRAINT fk_control_assessment_control_plan_id FOREIGN KEY (control_plan_id) REFERENCES nong_nghiep.control_plan (id) ON DELETE RESTRICT,
        CONSTRAINT fk_control_assessment_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.control_plan_assessor (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        control_plan_id uuid NOT NULL,
        user_id uuid NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_control_plan_assessor PRIMARY KEY (id),
        CONSTRAINT fk_control_plan_assessor_control_plan_id FOREIGN KEY (control_plan_id) REFERENCES nong_nghiep.control_plan (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.control_plan_household (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        control_plan_id uuid NOT NULL,
        household_id uuid NOT NULL,
        planned_date date,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_control_plan_household PRIMARY KEY (id),
        CONSTRAINT fk_control_plan_household_control_plan_id FOREIGN KEY (control_plan_id) REFERENCES nong_nghiep.control_plan (id) ON DELETE RESTRICT,
        CONSTRAINT fk_control_plan_household_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.question_set_item (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        question_set_group_id uuid NOT NULL,
        question_id uuid NOT NULL,
        sort_order integer NOT NULL,
        level character varying(10) NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_question_set_item PRIMARY KEY (id),
        CONSTRAINT ck_question_set_item_level CHECK (level IN ('PRIMARY', 'SECONDARY')),
        CONSTRAINT ck_question_set_item_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_question_set_item_question_id FOREIGN KEY (question_id) REFERENCES nong_nghiep.question (id) ON DELETE RESTRICT,
        CONSTRAINT fk_question_set_item_question_set_group_id FOREIGN KEY (question_set_group_id) REFERENCES nong_nghiep.question_set_group (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE TABLE nong_nghiep.control_assessment_answer (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        control_assessment_id uuid NOT NULL,
        sort_order integer NOT NULL,
        group_id uuid NOT NULL,
        group_name character varying(200) NOT NULL,
        group_weight integer,
        question_id uuid NOT NULL,
        question_code character varying(50) NOT NULL,
        question_content character varying(1000) NOT NULL,
        question_type character varying(20) NOT NULL,
        has_correct_answer boolean NOT NULL,
        scoring_guide character varying(1000),
        level character varying(10),
        options jsonb NOT NULL DEFAULT ('[]'::jsonb),
        is_not_applicable boolean NOT NULL,
        selected_options jsonb NOT NULL DEFAULT ('[]'::jsonb),
        answer_text character varying(1000),
        answer_number integer,
        credit numeric(5,4),
        is_correct boolean,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_control_assessment_answer PRIMARY KEY (id),
        CONSTRAINT ck_control_assessment_answer_credit CHECK (credit IS NULL OR credit BETWEEN 0 AND 1),
        CONSTRAINT ck_control_assessment_answer_level CHECK (level IS NULL OR level IN ('PRIMARY', 'SECONDARY')),
        CONSTRAINT ck_control_assessment_answer_number CHECK (answer_number IS NULL OR answer_number BETWEEN 1 AND 10),
        CONSTRAINT ck_control_assessment_answer_question_type CHECK (question_type IN ('SINGLE_CHOICE', 'MULTI_CHOICE', 'FREE_TEXT', 'SCALE')),
        CONSTRAINT ck_control_assessment_answer_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_control_assessment_answer_control_assessment_id FOREIGN KEY (control_assessment_id) REFERENCES nong_nghiep.control_assessment (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_assessment_control_plan_id ON nong_nghiep.control_assessment (control_plan_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_assessment_household_id ON nong_nghiep.control_assessment (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_assessment_tenant_household_active ON nong_nghiep.control_assessment (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE UNIQUE INDEX ux_control_assessment_tenant_plan_household_active ON nong_nghiep.control_assessment (tenant_id, control_plan_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_assessment_answer_control_assessment_id ON nong_nghiep.control_assessment_answer (control_assessment_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_assessment_answer_tenant_assessment_active ON nong_nghiep.control_assessment_answer (tenant_id, control_assessment_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_plan_question_set_id ON nong_nghiep.control_plan (question_set_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_plan_tenant_question_set_active ON nong_nghiep.control_plan (tenant_id, question_set_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_plan_tenant_status_start_date_active ON nong_nghiep.control_plan (tenant_id, status, start_date) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE UNIQUE INDEX ux_control_plan_tenant_code_active ON nong_nghiep.control_plan (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_plan_assessor_control_plan_id ON nong_nghiep.control_plan_assessor (control_plan_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_plan_assessor_tenant_user_active ON nong_nghiep.control_plan_assessor (tenant_id, user_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE UNIQUE INDEX ux_control_plan_assessor_tenant_plan_user_active ON nong_nghiep.control_plan_assessor (tenant_id, control_plan_id, user_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_plan_household_control_plan_id ON nong_nghiep.control_plan_household (control_plan_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_plan_household_household_id ON nong_nghiep.control_plan_household (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_control_plan_household_tenant_household_active ON nong_nghiep.control_plan_household (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE UNIQUE INDEX ux_control_plan_household_tenant_plan_household_active ON nong_nghiep.control_plan_household (tenant_id, control_plan_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_notice_log_system_notice_id ON nong_nghiep.notice_log (system_notice_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_notice_log_tenant_sent_at_active ON nong_nghiep.notice_log (tenant_id, sent_at) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_notice_log_tenant_system_notice_active ON nong_nghiep.notice_log (tenant_id, system_notice_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE UNIQUE INDEX ux_question_tenant_code_active ON nong_nghiep.question (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE UNIQUE INDEX ux_question_group_tenant_code_active ON nong_nghiep.question_group (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE UNIQUE INDEX ux_question_group_tenant_library_key_active ON nong_nghiep.question_group (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_question_option_question_id ON nong_nghiep.question_option (question_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_question_option_tenant_question_active ON nong_nghiep.question_option (tenant_id, question_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE UNIQUE INDEX ux_question_set_tenant_code_active ON nong_nghiep.question_set (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE UNIQUE INDEX ux_question_set_tenant_library_key_active ON nong_nghiep.question_set (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_question_set_group_question_group_id ON nong_nghiep.question_set_group (question_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_question_set_group_question_set_id ON nong_nghiep.question_set_group (question_set_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_question_set_group_tenant_question_group_active ON nong_nghiep.question_set_group (tenant_id, question_group_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_question_set_group_tenant_question_set_active ON nong_nghiep.question_set_group (tenant_id, question_set_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_question_set_item_question_id ON nong_nghiep.question_set_item (question_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_question_set_item_question_set_group_id ON nong_nghiep.question_set_item (question_set_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_question_set_item_tenant_group_active ON nong_nghiep.question_set_item (tenant_id, question_set_group_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_question_set_item_tenant_question_active ON nong_nghiep.question_set_item (tenant_id, question_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_system_notice_tenant_status_active ON nong_nghiep.system_notice (tenant_id, status) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE UNIQUE INDEX ux_system_notice_tenant_code_active ON nong_nghiep.system_notice (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE UNIQUE INDEX ux_system_notice_tenant_library_key_active ON nong_nghiep.system_notice (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_system_notice_recipient_system_notice_id ON nong_nghiep.system_notice_recipient (system_notice_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    CREATE INDEX ix_system_notice_recipient_tenant_notice_active ON nong_nghiep.system_notice_recipient (tenant_id, system_notice_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129051000_ThemBangKiemSoatNoiBoVaThongBao') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261129051000_ThemBangKiemSoatNoiBoVaThongBao', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0017__nong-nghiep__them-bang-kiem-soat-noi-bo-va-thong-bao.sql',
        '09d8a04130337090f7cf52ad0164cac3000c25a45cae7f4727839f1a4e409c11',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
