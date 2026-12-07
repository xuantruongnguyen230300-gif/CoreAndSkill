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

-- Module `nong-nghiep`, pha 4 (luong C; sau 0021): nam bang cua bon man thu mua, thu hoach -
-- nong_nghiep.procurement_plan (Ke hoach thu mua: cap nhom production_group_id, ten tu sinh, trang thai CREATED/IN_PROGRESS/COMPLETED, xmin) va
-- nong_nghiep.procurement_period (dot thu mua: cap nhom, san luong du bao va ke hoach numeric(18,4), don gia numeric(18,0) co the NULL, nguoi phu trach responsible_user_id tran khong khoa ngoai - luat E5),
-- nong_nghiep.purchase_order (Phieu thu mua: chu the nong ho household_id, ma cap tu bo dem cua module (document_sequence), hinh thuc PLANNED/OTHER, tong tien va con no numeric(18,0) voi 0 <= con no <= tong, DRAFT/COMPLETED, xmin),
-- nong_nghiep.purchase_order_sub_product (san pham phu cua phieu: chu the nong ho) va
-- nong_nghiep.sale_request (Phieu yeu cau ban hang: chu the nong ho, ma cap tu bo dem cua module (document_sequence), PENDING/CONFIRMED/REJECTED, xmin) -
-- docs/adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md,
-- docs/adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md,
-- docs/contracts/du-an/procurement-plans.md, purchase-orders.md, sale-requests.md, spec/nong-nghiep/{ke-hoach-thu-mua,phieu-thu-mua,yeu-cau-ban-hang}/business-rules.md 6. Moi bang moi co tenant_id (khong khoa ngoai toi core.tenant - luat E5).
-- Khoa ngoai THAT cung schema, khong xoa lan. Ma chung tu cap tu bo dem cua module (nong_nghiep.document_sequence), khong co day (sequence) rieng.
-- Can script 0001..0010 cua module da ap (bang season, household, plot, agri_product, production_group, yield_forecast_period) va script Core da ap (collation core.vi_vn). Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen EF khong sinh ra trong CREATE TABLE.
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem trung-tam 0002).
-- DOI SO SCRIPT KHI HOP NHAT: luong C dung dai 0021-0025; neu phien chinh danh so lien tuc thi doi ten tep va tinh lai checksum (script-runbook.md 3.2).

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE TABLE nong_nghiep.procurement_plan (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        season_id uuid NOT NULL,
        production_group_id uuid NOT NULL,
        name character varying(300) COLLATE core.vi_vn NOT NULL,
        forecast_period_id uuid,
        agri_product_id uuid NOT NULL,
        start_date date NOT NULL,
        end_date date NOT NULL,
        delay_days integer,
        note character varying(1000),
        status character varying(20) NOT NULL,
        confirmed_at timestamp with time zone,
        completed_at timestamp with time zone,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_procurement_plan PRIMARY KEY (id),
        CONSTRAINT ck_procurement_plan_confirmed CHECK ((status = 'CREATED') = (confirmed_at IS NULL)),
        CONSTRAINT ck_procurement_plan_dates CHECK (end_date >= start_date),
        CONSTRAINT ck_procurement_plan_delay_days CHECK (delay_days IS NULL OR delay_days >= 0),
        CONSTRAINT ck_procurement_plan_status CHECK (status IN ('CREATED', 'IN_PROGRESS', 'COMPLETED')),
        CONSTRAINT fk_procurement_plan_agri_product_id FOREIGN KEY (agri_product_id) REFERENCES nong_nghiep.agri_product (id) ON DELETE RESTRICT,
        CONSTRAINT fk_procurement_plan_forecast_period_id FOREIGN KEY (forecast_period_id) REFERENCES nong_nghiep.yield_forecast_period (id) ON DELETE RESTRICT,
        CONSTRAINT fk_procurement_plan_production_group_id FOREIGN KEY (production_group_id) REFERENCES nong_nghiep.production_group (id) ON DELETE RESTRICT,
        CONSTRAINT fk_procurement_plan_season_id FOREIGN KEY (season_id) REFERENCES nong_nghiep.season (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE TABLE nong_nghiep.sale_request (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        code character varying(30) NOT NULL,
        name character varying(300) COLLATE core.vi_vn NOT NULL,
        production_group_id uuid NOT NULL,
        season_id uuid NOT NULL,
        household_id uuid NOT NULL,
        plot_id uuid NOT NULL,
        agri_product_id uuid NOT NULL,
        unit character varying(20),
        quantity numeric(18,4) NOT NULL,
        expected_harvest_date date,
        note character varying(1000),
        submitted_date date NOT NULL,
        status character varying(20) NOT NULL,
        handled_by_user_id uuid,
        handled_by character varying(100),
        handled_at timestamp with time zone,
        reject_reason character varying(500),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_sale_request PRIMARY KEY (id),
        CONSTRAINT ck_sale_request_handled CHECK ((status = 'PENDING') = (handled_at IS NULL)),
        CONSTRAINT ck_sale_request_quantity CHECK (quantity > 0),
        CONSTRAINT ck_sale_request_reject_reason CHECK ((status = 'REJECTED') = (reject_reason IS NOT NULL)),
        CONSTRAINT ck_sale_request_status CHECK (status IN ('PENDING', 'CONFIRMED', 'REJECTED')),
        CONSTRAINT fk_sale_request_agri_product_id FOREIGN KEY (agri_product_id) REFERENCES nong_nghiep.agri_product (id) ON DELETE RESTRICT,
        CONSTRAINT fk_sale_request_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT,
        CONSTRAINT fk_sale_request_plot_id FOREIGN KEY (plot_id) REFERENCES nong_nghiep.plot (id) ON DELETE RESTRICT,
        CONSTRAINT fk_sale_request_production_group_id FOREIGN KEY (production_group_id) REFERENCES nong_nghiep.production_group (id) ON DELETE RESTRICT,
        CONSTRAINT fk_sale_request_season_id FOREIGN KEY (season_id) REFERENCES nong_nghiep.season (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE TABLE nong_nghiep.procurement_period (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        procurement_plan_id uuid NOT NULL,
        production_group_id uuid NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        start_date date NOT NULL,
        end_date date NOT NULL,
        forecast_quantity numeric(18,4),
        planned_quantity numeric(18,4),
        unit_price numeric(18,0),
        responsible_user_id uuid NOT NULL,
        sort_order integer NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_procurement_period PRIMARY KEY (id),
        CONSTRAINT ck_procurement_period_dates CHECK (end_date >= start_date),
        CONSTRAINT ck_procurement_period_forecast_quantity CHECK (forecast_quantity IS NULL OR forecast_quantity >= 0),
        CONSTRAINT ck_procurement_period_planned_quantity CHECK (planned_quantity IS NULL OR planned_quantity >= 0),
        CONSTRAINT ck_procurement_period_unit_price CHECK (unit_price IS NULL OR unit_price >= 0),
        CONSTRAINT fk_procurement_period_procurement_plan_id FOREIGN KEY (procurement_plan_id) REFERENCES nong_nghiep.procurement_plan (id) ON DELETE RESTRICT,
        CONSTRAINT fk_procurement_period_production_group_id FOREIGN KEY (production_group_id) REFERENCES nong_nghiep.production_group (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE TABLE nong_nghiep.purchase_order (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        code character varying(30) NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        kind character varying(10) NOT NULL,
        production_group_id uuid NOT NULL,
        season_id uuid NOT NULL,
        household_id uuid NOT NULL,
        procurement_plan_id uuid,
        procurement_period_id uuid,
        harvest_round integer NOT NULL,
        plot_id uuid,
        agri_product_id uuid NOT NULL,
        unit character varying(20),
        quantity numeric(18,4) NOT NULL,
        unit_price numeric(18,0) NOT NULL,
        total_amount numeric(18,0) NOT NULL,
        debt_amount numeric(18,0) NOT NULL,
        expiry_date date NOT NULL,
        purchase_date date NOT NULL,
        quality_pass_rate numeric(5,2),
        note character varying(3000),
        status character varying(20) NOT NULL,
        completed_at timestamp with time zone,
        completed_date date,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_purchase_order PRIMARY KEY (id),
        CONSTRAINT ck_purchase_order_amounts CHECK (unit_price >= 0 AND total_amount >= 0 AND debt_amount >= 0 AND debt_amount <= total_amount),
        CONSTRAINT ck_purchase_order_completed CHECK ((status = 'COMPLETED') = (completed_at IS NOT NULL)),
        CONSTRAINT ck_purchase_order_harvest_round CHECK (harvest_round >= 1),
        CONSTRAINT ck_purchase_order_kind CHECK (kind IN ('PLANNED', 'OTHER')),
        CONSTRAINT ck_purchase_order_kind_shape CHECK ((kind = 'PLANNED') = (procurement_plan_id IS NOT NULL) AND (procurement_plan_id IS NULL) = (procurement_period_id IS NULL)),
        CONSTRAINT ck_purchase_order_quality_rate CHECK (quality_pass_rate IS NULL OR (quality_pass_rate >= 0 AND quality_pass_rate <= 100)),
        CONSTRAINT ck_purchase_order_quantity CHECK (quantity > 0),
        CONSTRAINT ck_purchase_order_status CHECK (status IN ('DRAFT', 'COMPLETED')),
        CONSTRAINT fk_purchase_order_agri_product_id FOREIGN KEY (agri_product_id) REFERENCES nong_nghiep.agri_product (id) ON DELETE RESTRICT,
        CONSTRAINT fk_purchase_order_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT,
        CONSTRAINT fk_purchase_order_plot_id FOREIGN KEY (plot_id) REFERENCES nong_nghiep.plot (id) ON DELETE RESTRICT,
        CONSTRAINT fk_purchase_order_procurement_period_id FOREIGN KEY (procurement_period_id) REFERENCES nong_nghiep.procurement_period (id) ON DELETE RESTRICT,
        CONSTRAINT fk_purchase_order_procurement_plan_id FOREIGN KEY (procurement_plan_id) REFERENCES nong_nghiep.procurement_plan (id) ON DELETE RESTRICT,
        CONSTRAINT fk_purchase_order_production_group_id FOREIGN KEY (production_group_id) REFERENCES nong_nghiep.production_group (id) ON DELETE RESTRICT,
        CONSTRAINT fk_purchase_order_season_id FOREIGN KEY (season_id) REFERENCES nong_nghiep.season (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE TABLE nong_nghiep.purchase_order_sub_product (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        purchase_order_id uuid NOT NULL,
        household_id uuid NOT NULL,
        agri_product_id uuid NOT NULL,
        quantity numeric(18,4) NOT NULL,
        unit_price numeric(18,0) NOT NULL,
        amount numeric(18,0) NOT NULL,
        sort_order integer NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_purchase_order_sub_product PRIMARY KEY (id),
        CONSTRAINT ck_purchase_order_sub_product_amounts CHECK (unit_price >= 0 AND amount >= 0),
        CONSTRAINT ck_purchase_order_sub_product_quantity CHECK (quantity > 0),
        CONSTRAINT fk_purchase_order_sub_product_agri_product_id FOREIGN KEY (agri_product_id) REFERENCES nong_nghiep.agri_product (id) ON DELETE RESTRICT,
        CONSTRAINT fk_purchase_order_sub_product_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT,
        CONSTRAINT fk_purchase_order_sub_product_purchase_order_id FOREIGN KEY (purchase_order_id) REFERENCES nong_nghiep.purchase_order (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_procurement_period_procurement_plan_id ON nong_nghiep.procurement_period (procurement_plan_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_procurement_period_production_group_id ON nong_nghiep.procurement_period (production_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_procurement_period_tenant_group_active ON nong_nghiep.procurement_period (tenant_id, production_group_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_procurement_period_tenant_plan_sort_active ON nong_nghiep.procurement_period (tenant_id, procurement_plan_id, sort_order) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_procurement_plan_agri_product_id ON nong_nghiep.procurement_plan (agri_product_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_procurement_plan_forecast_period_id ON nong_nghiep.procurement_plan (forecast_period_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_procurement_plan_production_group_id ON nong_nghiep.procurement_plan (production_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_procurement_plan_season_id ON nong_nghiep.procurement_plan (season_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_procurement_plan_tenant_group_active ON nong_nghiep.procurement_plan (tenant_id, production_group_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_procurement_plan_tenant_season_active ON nong_nghiep.procurement_plan (tenant_id, season_id, start_date) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_agri_product_id ON nong_nghiep.purchase_order (agri_product_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_household_id ON nong_nghiep.purchase_order (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_plot_id ON nong_nghiep.purchase_order (plot_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_procurement_period_id ON nong_nghiep.purchase_order (procurement_period_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_procurement_plan_id ON nong_nghiep.purchase_order (procurement_plan_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_production_group_id ON nong_nghiep.purchase_order (production_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_season_id ON nong_nghiep.purchase_order (season_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_tenant_household_active ON nong_nghiep.purchase_order (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_tenant_kind_status_date_active ON nong_nghiep.purchase_order (tenant_id, kind, status, purchase_date) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_tenant_plan_active ON nong_nghiep.purchase_order (tenant_id, procurement_plan_id) WHERE is_deleted = false AND procurement_plan_id IS NOT NULL;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_tenant_season_round_active ON nong_nghiep.purchase_order (tenant_id, season_id, harvest_round) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE UNIQUE INDEX ux_purchase_order_tenant_code_active ON nong_nghiep.purchase_order (tenant_id, code) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_sub_product_agri_product_id ON nong_nghiep.purchase_order_sub_product (agri_product_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_sub_product_household_id ON nong_nghiep.purchase_order_sub_product (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_sub_product_purchase_order_id ON nong_nghiep.purchase_order_sub_product (purchase_order_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_sub_product_tenant_household_active ON nong_nghiep.purchase_order_sub_product (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_purchase_order_sub_product_tenant_order_sort_active ON nong_nghiep.purchase_order_sub_product (tenant_id, purchase_order_id, sort_order) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_sale_request_agri_product_id ON nong_nghiep.sale_request (agri_product_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_sale_request_household_id ON nong_nghiep.sale_request (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_sale_request_plot_id ON nong_nghiep.sale_request (plot_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_sale_request_production_group_id ON nong_nghiep.sale_request (production_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_sale_request_season_id ON nong_nghiep.sale_request (season_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_sale_request_tenant_household_active ON nong_nghiep.sale_request (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_sale_request_tenant_season_active ON nong_nghiep.sale_request (tenant_id, season_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE INDEX ix_sale_request_tenant_status_date_active ON nong_nghiep.sale_request (tenant_id, status, submitted_date) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    CREATE UNIQUE INDEX ux_sale_request_tenant_code_active ON nong_nghiep.sale_request (tenant_id, code) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129110000_ThemBangThuMuaThuHoach') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261129110000_ThemBangThuMuaThuHoach', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0022__nong-nghiep__them-bang-thu-mua-thu-hoach.sql',
        'd378e26fd222387327968083f2e3ca257dd7aaa0c727fddea0af81a9d757826b',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
