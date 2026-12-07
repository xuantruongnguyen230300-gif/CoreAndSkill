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

-- Module `nong-nghiep`, pha 2 (sau 0007): 4 bang cua 2 tai nguyen - nong_nghiep.production_process (Quy trinh san xuat: ban DANG SOAN, co cot status DRAFT/ACTIVE/INACTIVE, published_version_no, has_unpublished_changes),
-- production_process_version (moi lan xuat ban mot dong, khong sua), production_process_item (cay PHANG giai doan / cong doan / cong viec: kind STAGE/STEP/TASK, parent_id tu tro, version_no = 0 la ban dang soan, >= 1 la ban chup
-- cua phien ban; vat tu cua cong viec la mang jsonb `materials`), disease_regulation (Quy dinh xu ly dich benh) -
-- docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md, docs/contracts/du-an/production-processes.md §0, docs/contracts/du-an/disease-regulations.md §0,
-- spec/nong-nghiep/{quy-trinh-san-xuat,quy-dinh-dich-benh}/business-rules.md §6. Moi bang co tenant_id (khong khoa ngoai toi core.tenant - luat E5).
-- production_process va disease_regulation co chi muc duy nhat (tenant_id, name_key) loc is_deleted = false (ten duy nhat, khong phan biet hoa thuong va dau - P2-Q31); production_process_version co chi muc duy nhat
-- (tenant_id, process_id, version_no) loc is_deleted = false. production_process.province_codes la text[] (>= 1 tinh). Cot khu vuc, nang suat, don vi co CHECK; expected_yield va yield_unit cung co hay cung vang.
-- Khoa ngoai THAT cung schema, khong xoa lan (loai cay trong, giong cay trong <- quy trinh; loai cay trong, dich benh <- quy dinh; quy trinh <- phien ban, nut cua cay; nut <- nut con). Hai bang du lieu CHUNG cua don vi: khong cot nong ho/nhom.
-- Can script 0003 (bang crop_species, crop_variety), 0005 (bang disease) cua module da ap va script Core da ap (collation core.vi_vn). Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen khong co trong CREATE TABLE.
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem trung-tam 0002).

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE TABLE nong_nghiep.disease_regulation (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        name_key character varying(200) NOT NULL,
        field character varying(20) NOT NULL,
        crop_species_id uuid NOT NULL,
        disease_id uuid,
        standard character varying(60),
        description character varying(1000) NOT NULL,
        is_active boolean NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_disease_regulation PRIMARY KEY (id),
        CONSTRAINT ck_disease_regulation_field CHECK (field IN ('CROP')),
        CONSTRAINT ck_disease_regulation_standard CHECK (standard IS NULL OR standard IN ('VIETGAP', 'GLOBALGAP', 'LOCALGAP', 'TCVN_11041', 'ND_109_2018', 'EU_ORGANIC', 'USDA_ORGANIC', 'JAS_ORGANIC', 'CANADA_ORGANIC_COR', 'PGS_VIETNAM', 'HACCP', 'ISO_22000', 'FSSC_22000', 'BRCGS', 'ASC', 'MSC', 'RAINFOREST_ALLIANCE', 'FAIRTRADE', 'GRASP', 'ISO_22005', 'ISO_14064', 'HALAL')),
        CONSTRAINT fk_disease_regulation_crop_species_id FOREIGN KEY (crop_species_id) REFERENCES nong_nghiep.crop_species (id) ON DELETE RESTRICT,
        CONSTRAINT fk_disease_regulation_disease_id FOREIGN KEY (disease_id) REFERENCES nong_nghiep.disease (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE TABLE nong_nghiep.production_process (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        name_key character varying(200) NOT NULL,
        status character varying(10) NOT NULL,
        published_version_no integer NOT NULL,
        has_unpublished_changes boolean NOT NULL,
        field character varying(20) NOT NULL,
        crop_species_id uuid NOT NULL,
        crop_variety_id uuid,
        standard character varying(60) NOT NULL,
        province_codes text[] NOT NULL,
        expected_yield numeric(12,2),
        yield_unit character varying(20),
        base_unit character varying(20) NOT NULL,
        structure_levels integer NOT NULL,
        total_days integer NOT NULL,
        require_task_approval boolean NOT NULL,
        description character varying(1000),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_production_process PRIMARY KEY (id),
        CONSTRAINT ck_production_process_base_unit CHECK (base_unit IN ('cay', 'cong', 'goc', 'ha', 'm2')),
        CONSTRAINT ck_production_process_expected_yield CHECK (expected_yield IS NULL OR expected_yield >= 0),
        CONSTRAINT ck_production_process_field CHECK (field IN ('CROP')),
        CONSTRAINT ck_production_process_province_codes CHECK (cardinality(province_codes) >= 1),
        CONSTRAINT ck_production_process_published_version_no CHECK (published_version_no >= 0),
        CONSTRAINT ck_production_process_standard CHECK (standard IN ('VIETGAP', 'GLOBALGAP', 'LOCALGAP', 'TCVN_11041', 'ND_109_2018', 'EU_ORGANIC', 'USDA_ORGANIC', 'JAS_ORGANIC', 'CANADA_ORGANIC_COR', 'PGS_VIETNAM', 'HACCP', 'ISO_22000', 'FSSC_22000', 'BRCGS', 'ASC', 'MSC', 'RAINFOREST_ALLIANCE', 'FAIRTRADE', 'GRASP', 'ISO_22005', 'ISO_14064', 'HALAL')),
        CONSTRAINT ck_production_process_status CHECK (status IN ('DRAFT', 'ACTIVE', 'INACTIVE')),
        CONSTRAINT ck_production_process_structure_levels CHECK (structure_levels BETWEEN 1 AND 3),
        CONSTRAINT ck_production_process_total_days CHECK (total_days >= 0),
        CONSTRAINT ck_production_process_yield_unit CHECK ((expected_yield IS NULL) = (yield_unit IS NULL)),
        CONSTRAINT fk_production_process_crop_species_id FOREIGN KEY (crop_species_id) REFERENCES nong_nghiep.crop_species (id) ON DELETE RESTRICT,
        CONSTRAINT fk_production_process_crop_variety_id FOREIGN KEY (crop_variety_id) REFERENCES nong_nghiep.crop_variety (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE TABLE nong_nghiep.production_process_item (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        process_id uuid NOT NULL,
        version_no integer NOT NULL,
        parent_id uuid,
        kind character varying(10) NOT NULL,
        sort_order integer NOT NULL,
        name character varying(200) NOT NULL,
        instruction character varying(1000),
        is_required boolean NOT NULL,
        needs_technical_check boolean NOT NULL,
        needs_approval boolean NOT NULL,
        is_recurring boolean NOT NULL,
        start_day integer,
        end_day integer,
        labor_cost_type character varying(100),
        labor_norm numeric(12,2),
        materials jsonb NOT NULL DEFAULT ('[]'::jsonb),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_production_process_item PRIMARY KEY (id),
        CONSTRAINT ck_production_process_item_days CHECK ((start_day IS NULL OR start_day >= 1) AND (end_day IS NULL OR end_day >= 1) AND (start_day IS NULL OR end_day IS NULL OR end_day >= start_day)),
        CONSTRAINT ck_production_process_item_kind CHECK (kind IN ('STAGE', 'STEP', 'TASK')),
        CONSTRAINT ck_production_process_item_labor_norm CHECK (labor_norm IS NULL OR labor_norm >= 0),
        CONSTRAINT ck_production_process_item_sort_order CHECK (sort_order >= 1),
        CONSTRAINT ck_production_process_item_version_no CHECK (version_no >= 0),
        CONSTRAINT fk_production_process_item_parent_id FOREIGN KEY (parent_id) REFERENCES nong_nghiep.production_process_item (id) ON DELETE RESTRICT,
        CONSTRAINT fk_production_process_item_process_id FOREIGN KEY (process_id) REFERENCES nong_nghiep.production_process (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE TABLE nong_nghiep.production_process_version (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        process_id uuid NOT NULL,
        version_no integer NOT NULL,
        field character varying(20) NOT NULL,
        crop_species_id uuid NOT NULL,
        crop_variety_id uuid,
        standard character varying(60) NOT NULL,
        province_codes text[] NOT NULL,
        expected_yield numeric(12,2),
        yield_unit character varying(20),
        base_unit character varying(20) NOT NULL,
        structure_levels integer NOT NULL,
        total_days integer NOT NULL,
        require_task_approval boolean NOT NULL,
        description character varying(1000),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_production_process_version PRIMARY KEY (id),
        CONSTRAINT ck_production_process_version_province_codes CHECK (cardinality(province_codes) >= 1),
        CONSTRAINT ck_production_process_version_structure_levels CHECK (structure_levels BETWEEN 1 AND 3),
        CONSTRAINT ck_production_process_version_version_no CHECK (version_no >= 1),
        CONSTRAINT fk_production_process_version_process_id FOREIGN KEY (process_id) REFERENCES nong_nghiep.production_process (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_disease_regulation_crop_species_id ON nong_nghiep.disease_regulation (crop_species_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_disease_regulation_disease_id ON nong_nghiep.disease_regulation (disease_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_disease_regulation_tenant_crop_species_active ON nong_nghiep.disease_regulation (tenant_id, crop_species_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_disease_regulation_tenant_disease_active ON nong_nghiep.disease_regulation (tenant_id, disease_id) WHERE disease_id IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE UNIQUE INDEX ux_disease_regulation_tenant_name_key_active ON nong_nghiep.disease_regulation (tenant_id, name_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_production_process_crop_species_id ON nong_nghiep.production_process (crop_species_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_production_process_crop_variety_id ON nong_nghiep.production_process (crop_variety_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_production_process_tenant_crop_species_active ON nong_nghiep.production_process (tenant_id, crop_species_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_production_process_tenant_crop_variety_active ON nong_nghiep.production_process (tenant_id, crop_variety_id) WHERE crop_variety_id IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_production_process_tenant_status_active ON nong_nghiep.production_process (tenant_id, status) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE UNIQUE INDEX ux_production_process_tenant_name_key_active ON nong_nghiep.production_process (tenant_id, name_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_production_process_item_parent_id ON nong_nghiep.production_process_item (parent_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_production_process_item_process_id ON nong_nghiep.production_process_item (process_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_production_process_item_tenant_parent_active ON nong_nghiep.production_process_item (tenant_id, parent_id) WHERE parent_id IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_production_process_item_tenant_process_version_active ON nong_nghiep.production_process_item (tenant_id, process_id, version_no) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE INDEX ix_production_process_version_process_id ON nong_nghiep.production_process_version (process_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    CREATE UNIQUE INDEX ux_production_process_version_tenant_process_no_active ON nong_nghiep.production_process_version (tenant_id, process_id, version_no) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261128150000_ThemBangQuyTrinhVaQuyDinhDichBenh', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0008__nong-nghiep__them-bang-quy-trinh-va-quy-dinh-dich-benh.sql',
        'fa4a29e792ce809eaf16169c43b70ad14069e209ac38194a416358a8ed21cd8e',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
