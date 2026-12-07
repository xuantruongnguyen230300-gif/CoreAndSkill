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

-- Module `nong-nghiep`, pha 2 (sau 0009): mo rong season_task thanh bang CONG VIEC day du va them 3 bang moi - season_task (them cot: source PROCESS/EXTRA, reason (14 ma ly do phat sinh), labor_cost_type,
-- labor_norm, materials jsonb, actual_date, report_note, reported_by_user_id/reported_by/reported_at, approved_by/approved_at, rework_reason va token dong thoi xmin; trang thai them PENDING_EXTRA; 6 CHECK moi:
-- nguon, hinh dang nguon, ly do, ly do lam lai, dinh muc nhan cong; chi muc phuc vu danh sach theo nguon va trang thai. Hang cu do Khoi chay sinh o 0009 nhan source = 'PROCESS' qua DEFAULT, cot giu mac dinh do),
-- nong_nghiep.disease_diary (Nhat ky dich benh: chu the nong ho household_id, 4 khoa ngoai, trang thai yeu cau cap phat NONE/PENDING/APPROVED/REJECTED, khong sua khong xoa),
-- nong_nghiep.yield_forecast_period (Ky du bao san luong: cap nhom production_group_id, ten tu sinh, loai ky MONTH/WEEK/QUARTER/CUSTOM, co dong tay, xmin) va
-- nong_nghiep.yield_forecast_entry (so du bao cua tung nong ho cho tung ky: chu the nong ho, duy nhat (tenant_id, period_id, household_id) tren ban chua xoa, so >= 0 numeric(18,4)) -
-- docs/adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md,
-- docs/adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md,
-- docs/contracts/du-an/tasks.md, disease-diaries.md, yield-forecasts.md, spec/nong-nghiep/{cong-viec,nhat-ky-dich-benh,du-bao-san-luong}/business-rules.md §6. Moi bang moi co tenant_id (khong khoa ngoai toi core.tenant - luat E5).
-- Khoa ngoai THAT cung schema, khong xoa lan. Can script 0001..0009 cua module da ap va script Core da ap (collation core.vi_vn). Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen EF khong sinh ra trong ALTER/CREATE TABLE.
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem trung-tam 0002).

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task DROP CONSTRAINT ck_season_task_status;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD actual_date date;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD approved_at timestamp with time zone;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD approved_by character varying(100);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD labor_cost_type character varying(100);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD labor_norm numeric(12,2);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD materials jsonb NOT NULL DEFAULT ('[]'::jsonb);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD reason character varying(30);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD report_note character varying(500);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD reported_at timestamp with time zone;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD reported_by character varying(100);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD reported_by_user_id uuid;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD rework_reason character varying(500);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD source character varying(10) NOT NULL DEFAULT 'PROCESS';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE TABLE nong_nghiep.disease_diary (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        season_id uuid NOT NULL,
        household_id uuid NOT NULL,
        plot_id uuid NOT NULL,
        disease_id uuid NOT NULL,
        recorded_date date NOT NULL,
        description character varying(1000),
        requisition_status character varying(10) NOT NULL,
        requisition_requested_by character varying(100),
        requisition_requested_at timestamp with time zone,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_disease_diary PRIMARY KEY (id),
        CONSTRAINT ck_disease_diary_requisition_shape CHECK ((requisition_status = 'NONE') = (requisition_requested_at IS NULL)),
        CONSTRAINT ck_disease_diary_requisition_status CHECK (requisition_status IN ('NONE', 'PENDING', 'APPROVED', 'REJECTED')),
        CONSTRAINT fk_disease_diary_disease_id FOREIGN KEY (disease_id) REFERENCES nong_nghiep.disease (id) ON DELETE RESTRICT,
        CONSTRAINT fk_disease_diary_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT,
        CONSTRAINT fk_disease_diary_plot_id FOREIGN KEY (plot_id) REFERENCES nong_nghiep.plot (id) ON DELETE RESTRICT,
        CONSTRAINT fk_disease_diary_season_id FOREIGN KEY (season_id) REFERENCES nong_nghiep.season (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE TABLE nong_nghiep.yield_forecast_period (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        season_id uuid NOT NULL,
        production_group_id uuid NOT NULL,
        name character varying(300) COLLATE core.vi_vn NOT NULL,
        period_type character varying(10) NOT NULL,
        start_date date NOT NULL,
        end_date date NOT NULL,
        is_closed boolean NOT NULL,
        closed_at timestamp with time zone,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_yield_forecast_period PRIMARY KEY (id),
        CONSTRAINT ck_yield_forecast_period_closed CHECK (is_closed = (closed_at IS NOT NULL)),
        CONSTRAINT ck_yield_forecast_period_dates CHECK (end_date >= start_date),
        CONSTRAINT ck_yield_forecast_period_type CHECK (period_type IN ('MONTH', 'WEEK', 'QUARTER', 'CUSTOM')),
        CONSTRAINT fk_yield_forecast_period_production_group_id FOREIGN KEY (production_group_id) REFERENCES nong_nghiep.production_group (id) ON DELETE RESTRICT,
        CONSTRAINT fk_yield_forecast_period_season_id FOREIGN KEY (season_id) REFERENCES nong_nghiep.season (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE TABLE nong_nghiep.yield_forecast_entry (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        period_id uuid NOT NULL,
        household_id uuid NOT NULL,
        quantity numeric(18,4) NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_yield_forecast_entry PRIMARY KEY (id),
        CONSTRAINT ck_yield_forecast_entry_quantity CHECK (quantity >= 0),
        CONSTRAINT fk_yield_forecast_entry_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT,
        CONSTRAINT fk_yield_forecast_entry_period_id FOREIGN KEY (period_id) REFERENCES nong_nghiep.yield_forecast_period (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_season_task_tenant_source_status_end_active ON nong_nghiep.season_task (tenant_id, source, status, planned_end_date) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD CONSTRAINT ck_season_task_labor_norm CHECK (labor_norm IS NULL OR labor_norm >= 0);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD CONSTRAINT ck_season_task_reason CHECK (reason IS NULL OR reason IN ('DISEASE_PEST', 'WEATHER', 'SCALE_UP', 'SCALE_DOWN', 'GROWTH_VARIATION', 'DRAINAGE', 'INFRASTRUCTURE', 'SANITATION', 'TECHNICAL_REQUEST', 'CATCH_UP', 'INCIDENT', 'REMEDY', 'START_DECLARATION', 'OTHER'));
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD CONSTRAINT ck_season_task_rework_reason CHECK ((status = 'REWORK') = (rework_reason IS NOT NULL));
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD CONSTRAINT ck_season_task_source CHECK (source IN ('PROCESS', 'EXTRA'));
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD CONSTRAINT ck_season_task_source_shape CHECK ((source = 'PROCESS') = (reason IS NULL) AND (source = 'EXTRA' OR template_item_id IS NOT NULL));
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    ALTER TABLE nong_nghiep.season_task ADD CONSTRAINT ck_season_task_status CHECK (status IN ('NOT_STARTED', 'PENDING_EXTRA', 'PENDING_APPROVAL', 'REWORK', 'COMPLETED'));
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_disease_diary_disease_id ON nong_nghiep.disease_diary (disease_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_disease_diary_household_id ON nong_nghiep.disease_diary (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_disease_diary_plot_id ON nong_nghiep.disease_diary (plot_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_disease_diary_season_id ON nong_nghiep.disease_diary (season_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_disease_diary_tenant_household_active ON nong_nghiep.disease_diary (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_disease_diary_tenant_recorded_date_active ON nong_nghiep.disease_diary (tenant_id, recorded_date) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_disease_diary_tenant_season_active ON nong_nghiep.disease_diary (tenant_id, season_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_yield_forecast_entry_household_id ON nong_nghiep.yield_forecast_entry (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_yield_forecast_entry_period_id ON nong_nghiep.yield_forecast_entry (period_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_yield_forecast_entry_tenant_household_active ON nong_nghiep.yield_forecast_entry (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE UNIQUE INDEX ux_yield_forecast_entry_tenant_period_household_active ON nong_nghiep.yield_forecast_entry (tenant_id, period_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_yield_forecast_period_production_group_id ON nong_nghiep.yield_forecast_period (production_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_yield_forecast_period_season_id ON nong_nghiep.yield_forecast_period (season_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_yield_forecast_period_tenant_group_active ON nong_nghiep.yield_forecast_period (tenant_id, production_group_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    CREATE INDEX ix_yield_forecast_period_tenant_season_active ON nong_nghiep.yield_forecast_period (tenant_id, season_id, start_date) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128170000_ThemBangCongViecNhatKyDuBao') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261128170000_ThemBangCongViecNhatKyDuBao', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0010__nong-nghiep__them-bang-cong-viec-nhat-ky-du-bao.sql',
        '19c50082abd83ec8dde48a7a1005466b0dbd264f0e9abeb9175c6335fb704ca6',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
