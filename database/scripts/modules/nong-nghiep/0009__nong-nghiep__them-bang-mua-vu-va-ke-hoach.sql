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

-- Module `nong-nghiep`, pha 2 (sau 0008): 6 bang cua 4 tai nguyen - nong_nghiep.season (Mua vu: cap nhom, ghim phien ban quy trinh da xuat ban, trang thai CREATED/IN_SEASON/COMPLETED/CANCELLED, 5 o ngay co CHECK),
-- season_plot (vuon cua mua vu, co chu the nong ho household_id), season_task (cong viec TOI THIEU do Khoi chay sinh: cong viec mau x vuon, chi muc duy nhat chong sinh hai lan, chi muc tung phan cho viec bat buoc chua xong),
-- production_plan (Ke hoach san xuat: mot dong cho moi mua vu da khoi chay), cost_plan (Ke hoach chi phi: tong du toan da chot, numeric(18,0), tong = nhan cong + vat tu, cot jsonb missing_materials) va
-- cost_plan_line (dong du toan: cong viec mau x vuon x loai LABOR/MATERIAL) -
-- docs/adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md,
-- docs/adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md,
-- docs/contracts/du-an/seasons.md, production-plans.md, cost-plans.md, spec/nong-nghiep/{mua-vu,ke-hoach-san-xuat,ke-hoach-chi-phi}/business-rules.md §6. Moi bang co tenant_id (khong khoa ngoai toi core.tenant - luat E5).
-- season: chi muc duy nhat (tenant_id, production_group_id, name_key) loc is_deleted = false (ten khong trung TRONG NHOM, khong phan biet hoa thuong va dau - P2-Q31); production_plan va cost_plan: chi muc duy nhat
-- (tenant_id, season_id). Khoa ngoai THAT cung schema, khong xoa lan. Bang co chu the nhom (season, production_plan, cost_plan: production_group_id) va chu the nong ho (season_plot, season_task: household_id) co chi muc
-- tren cot do cho bo loc HouseholdScope. Can script 0003, 0004, 0005, 0006, 0008 cua module da ap va script Core da ap (collation core.vi_vn). Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen khong co trong CREATE TABLE.
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem trung-tam 0002).

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE TABLE nong_nghiep.season (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        production_group_id uuid NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        name_key character varying(200) NOT NULL,
        field character varying(20) NOT NULL,
        crop_species_id uuid NOT NULL,
        crop_variety_id uuid,
        province_code character varying(10),
        season_type character varying(20),
        main_product_id uuid,
        process_id uuid NOT NULL,
        process_version_no integer NOT NULL,
        standard character varying(60) NOT NULL,
        disease_regulation_id uuid,
        start_date date NOT NULL,
        expected_end_date date NOT NULL,
        harvest_from date NOT NULL,
        harvest_to date NOT NULL,
        last_launch_date date NOT NULL,
        note character varying(1000),
        status character varying(20) NOT NULL,
        launched_at timestamp with time zone,
        completed_at timestamp with time zone,
        cancelled_at timestamp with time zone,
        cancel_reason character varying(500),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_season PRIMARY KEY (id),
        CONSTRAINT ck_season_cancel_reason CHECK ((status = 'CANCELLED') = (cancel_reason IS NOT NULL)),
        CONSTRAINT ck_season_dates CHECK (expected_end_date >= start_date),
        CONSTRAINT ck_season_field CHECK (field IN ('CROP')),
        CONSTRAINT ck_season_harvest CHECK (harvest_from <= harvest_to AND harvest_from >= start_date AND harvest_to <= expected_end_date),
        CONSTRAINT ck_season_last_launch_date CHECK (last_launch_date >= start_date AND last_launch_date <= expected_end_date),
        CONSTRAINT ck_season_process_version_no CHECK (process_version_no >= 1),
        CONSTRAINT ck_season_season_type CHECK (season_type IS NULL OR season_type IN ('MAIN', 'OFF_SEASON')),
        CONSTRAINT ck_season_standard CHECK (standard IN ('VIETGAP', 'GLOBALGAP', 'LOCALGAP', 'TCVN_11041', 'ND_109_2018', 'EU_ORGANIC', 'USDA_ORGANIC', 'JAS_ORGANIC', 'CANADA_ORGANIC_COR', 'PGS_VIETNAM', 'HACCP', 'ISO_22000', 'FSSC_22000', 'BRCGS', 'ASC', 'MSC', 'RAINFOREST_ALLIANCE', 'FAIRTRADE', 'GRASP', 'ISO_22005', 'ISO_14064', 'HALAL')),
        CONSTRAINT ck_season_status CHECK (status IN ('CREATED', 'IN_SEASON', 'COMPLETED', 'CANCELLED')),
        CONSTRAINT ck_season_transition_dates CHECK ((status = 'CREATED') = (launched_at IS NULL AND completed_at IS NULL AND cancelled_at IS NULL)),
        CONSTRAINT fk_season_crop_species_id FOREIGN KEY (crop_species_id) REFERENCES nong_nghiep.crop_species (id) ON DELETE RESTRICT,
        CONSTRAINT fk_season_crop_variety_id FOREIGN KEY (crop_variety_id) REFERENCES nong_nghiep.crop_variety (id) ON DELETE RESTRICT,
        CONSTRAINT fk_season_disease_regulation_id FOREIGN KEY (disease_regulation_id) REFERENCES nong_nghiep.disease_regulation (id) ON DELETE RESTRICT,
        CONSTRAINT fk_season_main_product_id FOREIGN KEY (main_product_id) REFERENCES nong_nghiep.agri_product (id) ON DELETE RESTRICT,
        CONSTRAINT fk_season_process_id FOREIGN KEY (process_id) REFERENCES nong_nghiep.production_process (id) ON DELETE RESTRICT,
        CONSTRAINT fk_season_production_group_id FOREIGN KEY (production_group_id) REFERENCES nong_nghiep.production_group (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE TABLE nong_nghiep.cost_plan (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        season_id uuid NOT NULL,
        production_group_id uuid NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        total_estimate numeric(18,0) NOT NULL,
        labor_estimate numeric(18,0) NOT NULL,
        material_estimate numeric(18,0) NOT NULL,
        missing_price_item_count integer NOT NULL,
        missing_labor_rate_count integer NOT NULL,
        missing_materials jsonb NOT NULL DEFAULT ('[]'::jsonb),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_cost_plan PRIMARY KEY (id),
        CONSTRAINT ck_cost_plan_amounts CHECK (labor_estimate >= 0 AND material_estimate >= 0 AND total_estimate = labor_estimate + material_estimate),
        CONSTRAINT ck_cost_plan_missing_counts CHECK (missing_price_item_count >= 0 AND missing_labor_rate_count >= 0),
        CONSTRAINT fk_cost_plan_production_group_id FOREIGN KEY (production_group_id) REFERENCES nong_nghiep.production_group (id) ON DELETE RESTRICT,
        CONSTRAINT fk_cost_plan_season_id FOREIGN KEY (season_id) REFERENCES nong_nghiep.season (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE TABLE nong_nghiep.production_plan (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        season_id uuid NOT NULL,
        production_group_id uuid NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_production_plan PRIMARY KEY (id),
        CONSTRAINT fk_production_plan_production_group_id FOREIGN KEY (production_group_id) REFERENCES nong_nghiep.production_group (id) ON DELETE RESTRICT,
        CONSTRAINT fk_production_plan_season_id FOREIGN KEY (season_id) REFERENCES nong_nghiep.season (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE TABLE nong_nghiep.season_plot (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        season_id uuid NOT NULL,
        household_id uuid NOT NULL,
        plot_id uuid NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_season_plot PRIMARY KEY (id),
        CONSTRAINT fk_season_plot_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT,
        CONSTRAINT fk_season_plot_plot_id FOREIGN KEY (plot_id) REFERENCES nong_nghiep.plot (id) ON DELETE RESTRICT,
        CONSTRAINT fk_season_plot_season_id FOREIGN KEY (season_id) REFERENCES nong_nghiep.season (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE TABLE nong_nghiep.season_task (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        season_id uuid NOT NULL,
        household_id uuid NOT NULL,
        plot_id uuid NOT NULL,
        template_item_id uuid,
        name character varying(200) NOT NULL,
        instruction character varying(1000),
        is_required boolean NOT NULL,
        needs_technical_check boolean NOT NULL,
        needs_approval boolean NOT NULL,
        planned_start_date date NOT NULL,
        planned_end_date date NOT NULL,
        status character varying(20) NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_season_task PRIMARY KEY (id),
        CONSTRAINT ck_season_task_dates CHECK (planned_end_date >= planned_start_date),
        CONSTRAINT ck_season_task_status CHECK (status IN ('NOT_STARTED', 'PENDING_APPROVAL', 'REWORK', 'COMPLETED')),
        CONSTRAINT fk_season_task_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT,
        CONSTRAINT fk_season_task_plot_id FOREIGN KEY (plot_id) REFERENCES nong_nghiep.plot (id) ON DELETE RESTRICT,
        CONSTRAINT fk_season_task_season_id FOREIGN KEY (season_id) REFERENCES nong_nghiep.season (id) ON DELETE RESTRICT,
        CONSTRAINT fk_season_task_template_item_id FOREIGN KEY (template_item_id) REFERENCES nong_nghiep.production_process_item (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE TABLE nong_nghiep.cost_plan_line (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        cost_plan_id uuid NOT NULL,
        template_item_id uuid NOT NULL,
        task_name character varying(200) NOT NULL,
        plot_id uuid NOT NULL,
        kind character varying(10) NOT NULL,
        quantity numeric(24,4),
        amount numeric(18,0) NOT NULL,
        missing_price_count integer NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_cost_plan_line PRIMARY KEY (id),
        CONSTRAINT ck_cost_plan_line_amount CHECK (amount >= 0 AND missing_price_count >= 0 AND (quantity IS NULL OR quantity >= 0)),
        CONSTRAINT ck_cost_plan_line_kind CHECK (kind IN ('LABOR', 'MATERIAL')),
        CONSTRAINT fk_cost_plan_line_cost_plan_id FOREIGN KEY (cost_plan_id) REFERENCES nong_nghiep.cost_plan (id) ON DELETE RESTRICT,
        CONSTRAINT fk_cost_plan_line_plot_id FOREIGN KEY (plot_id) REFERENCES nong_nghiep.plot (id) ON DELETE RESTRICT,
        CONSTRAINT fk_cost_plan_line_template_item_id FOREIGN KEY (template_item_id) REFERENCES nong_nghiep.production_process_item (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_cost_plan_production_group_id ON nong_nghiep.cost_plan (production_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_cost_plan_season_id ON nong_nghiep.cost_plan (season_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_cost_plan_tenant_production_group_active ON nong_nghiep.cost_plan (tenant_id, production_group_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE UNIQUE INDEX ux_cost_plan_tenant_season_active ON nong_nghiep.cost_plan (tenant_id, season_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_cost_plan_line_cost_plan_id ON nong_nghiep.cost_plan_line (cost_plan_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_cost_plan_line_plot_id ON nong_nghiep.cost_plan_line (plot_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_cost_plan_line_template_item_id ON nong_nghiep.cost_plan_line (template_item_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_cost_plan_line_tenant_cost_plan_active ON nong_nghiep.cost_plan_line (tenant_id, cost_plan_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_production_plan_production_group_id ON nong_nghiep.production_plan (production_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_production_plan_season_id ON nong_nghiep.production_plan (season_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_production_plan_tenant_production_group_active ON nong_nghiep.production_plan (tenant_id, production_group_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE UNIQUE INDEX ux_production_plan_tenant_season_active ON nong_nghiep.production_plan (tenant_id, season_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_crop_species_id ON nong_nghiep.season (crop_species_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_crop_variety_id ON nong_nghiep.season (crop_variety_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_disease_regulation_id ON nong_nghiep.season (disease_regulation_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_main_product_id ON nong_nghiep.season (main_product_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_process_id ON nong_nghiep.season (process_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_production_group_id ON nong_nghiep.season (production_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_tenant_disease_regulation_active ON nong_nghiep.season (tenant_id, disease_regulation_id) WHERE disease_regulation_id IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_tenant_process_active ON nong_nghiep.season (tenant_id, process_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_tenant_production_group_active ON nong_nghiep.season (tenant_id, production_group_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_tenant_status_start_date_active ON nong_nghiep.season (tenant_id, status, start_date) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE UNIQUE INDEX ux_season_tenant_production_group_name_key_active ON nong_nghiep.season (tenant_id, production_group_id, name_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_plot_household_id ON nong_nghiep.season_plot (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_plot_plot_id ON nong_nghiep.season_plot (plot_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_plot_season_id ON nong_nghiep.season_plot (season_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_plot_tenant_household_active ON nong_nghiep.season_plot (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_plot_tenant_plot_active ON nong_nghiep.season_plot (tenant_id, plot_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE UNIQUE INDEX ux_season_plot_tenant_season_plot_active ON nong_nghiep.season_plot (tenant_id, season_id, plot_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_task_household_id ON nong_nghiep.season_task (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_task_plot_id ON nong_nghiep.season_task (plot_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_task_season_id ON nong_nghiep.season_task (season_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_task_template_item_id ON nong_nghiep.season_task (template_item_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_task_tenant_household_active ON nong_nghiep.season_task (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE INDEX ix_season_task_tenant_season_required_open ON nong_nghiep.season_task (tenant_id, season_id) WHERE is_required AND status <> 'COMPLETED' AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    CREATE UNIQUE INDEX ux_season_task_tenant_season_plot_template_active ON nong_nghiep.season_task (tenant_id, season_id, plot_id, template_item_id) WHERE template_item_id IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128160000_ThemBangMuaVuVaKeHoach') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261128160000_ThemBangMuaVuVaKeHoach', '10.0.14');
    END IF;
END $EF$;


-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0009__nong-nghiep__them-bang-mua-vu-va-ke-hoach.sql',
        '597613d868e006fc6162b10d76dd6ca0d75be2dbf6d496ec9c911efbf9802cba',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
