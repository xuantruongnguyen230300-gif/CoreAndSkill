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

-- Module `nong-nghiep`, pha 1 (sau 0002): 5 bang cua 4 tai nguyen Danh muc nuoi trong - nong_nghiep.crop_group (Nhom nuoi trong), crop_species (Loai cay trong),
-- crop_species_stage (Giai doan sinh truong cua loai), agri_product (San pham nong nghiep), crop_variety (Giong cay trong) -
-- docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md,
-- docs/adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md quyet dinh 7 (cot source, library_key),
-- spec/nong-nghiep/{nhom-nuoi-trong,loai-cay-trong,san-pham-nong-nghiep,giong-cay-trong}/business-rules.md §5. Moi bang co tenant_id (khong khoa ngoai toi core.tenant - luat E5),
-- chi muc duy nhat (tenant_id, code_key) va (tenant_id, library_key) loc is_deleted = false; khoa ngoai THAT cung schema, khong xoa lan (nhom <- loai <- san pham, giong; loai <- giai doan).
-- Can script 0001 cua module da ap (bang lich su migration nong_nghiep.__ef_migrations_history) va script Core da ap (collation core.vi_vn).
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem trung-tam 0002).
-- Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen khong co trong CREATE TABLE.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'nong_nghiep') THEN
            CREATE SCHEMA nong_nghiep;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE TABLE nong_nghiep.crop_group (
        id uuid NOT NULL,
        field character varying(20) NOT NULL,
        yield_unit character varying(20) NOT NULL,
        base_unit character varying(20) NOT NULL,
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
        CONSTRAINT pk_crop_group PRIMARY KEY (id),
        CONSTRAINT ck_crop_group_base_unit CHECK (base_unit IN ('cay', 'cong', 'goc', 'ha', 'm2')),
        CONSTRAINT ck_crop_group_field CHECK (field IN ('CROP')),
        CONSTRAINT ck_crop_group_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_crop_group_source CHECK (source IN ('ENTERPRISE', 'INHERITED')),
        CONSTRAINT ck_crop_group_yield_unit CHECK (yield_unit IN ('kg', 'ta', 'tan', 'yen'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE TABLE nong_nghiep.crop_species (
        id uuid NOT NULL,
        crop_group_id uuid NOT NULL,
        scientific_name character varying(200),
        yield_unit character varying(20) NOT NULL,
        base_unit character varying(20) NOT NULL,
        growth_days integer,
        harvest_days integer,
        rest_days integer,
        citation character varying(500),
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
        CONSTRAINT pk_crop_species PRIMARY KEY (id),
        CONSTRAINT ck_crop_species_base_unit CHECK (base_unit IN ('cay', 'cong', 'goc', 'ha', 'm2')),
        CONSTRAINT ck_crop_species_growth_days CHECK (growth_days IS NULL OR growth_days >= 0),
        CONSTRAINT ck_crop_species_harvest_days CHECK (harvest_days IS NULL OR harvest_days >= 0),
        CONSTRAINT ck_crop_species_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_crop_species_rest_days CHECK (rest_days IS NULL OR rest_days >= 0),
        CONSTRAINT ck_crop_species_source CHECK (source IN ('ENTERPRISE', 'INHERITED')),
        CONSTRAINT ck_crop_species_yield_unit CHECK (yield_unit IN ('kg', 'ta', 'tan', 'yen')),
        CONSTRAINT fk_crop_species_crop_group_id FOREIGN KEY (crop_group_id) REFERENCES nong_nghiep.crop_group (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE TABLE nong_nghiep.agri_product (
        id uuid NOT NULL,
        crop_species_id uuid NOT NULL,
        unit character varying(20) NOT NULL,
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
        CONSTRAINT pk_agri_product PRIMARY KEY (id),
        CONSTRAINT ck_agri_product_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_agri_product_source CHECK (source IN ('ENTERPRISE', 'INHERITED')),
        CONSTRAINT ck_agri_product_unit CHECK (unit IN ('kg', 'ta', 'tan', 'yen')),
        CONSTRAINT fk_agri_product_crop_species_id FOREIGN KEY (crop_species_id) REFERENCES nong_nghiep.crop_species (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE TABLE nong_nghiep.crop_species_stage (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        crop_species_id uuid NOT NULL,
        sort_order integer NOT NULL,
        name character varying(200) NOT NULL,
        description character varying(1000),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_crop_species_stage PRIMARY KEY (id),
        CONSTRAINT ck_crop_species_stage_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_crop_species_stage_crop_species_id FOREIGN KEY (crop_species_id) REFERENCES nong_nghiep.crop_species (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE TABLE nong_nghiep.crop_variety (
        id uuid NOT NULL,
        crop_species_id uuid NOT NULL,
        unit character varying(20) NOT NULL,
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
        CONSTRAINT pk_crop_variety PRIMARY KEY (id),
        CONSTRAINT ck_crop_variety_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_crop_variety_source CHECK (source IN ('ENTERPRISE', 'INHERITED')),
        CONSTRAINT ck_crop_variety_unit CHECK (unit IN ('kg', 'ta', 'tan', 'yen')),
        CONSTRAINT fk_crop_variety_crop_species_id FOREIGN KEY (crop_species_id) REFERENCES nong_nghiep.crop_species (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE INDEX ix_agri_product_crop_species_id ON nong_nghiep.agri_product (crop_species_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE INDEX ix_agri_product_tenant_crop_species_active ON nong_nghiep.agri_product (tenant_id, crop_species_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE UNIQUE INDEX ux_agri_product_tenant_code_active ON nong_nghiep.agri_product (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE UNIQUE INDEX ux_agri_product_tenant_library_key_active ON nong_nghiep.agri_product (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE UNIQUE INDEX ux_crop_group_tenant_code_active ON nong_nghiep.crop_group (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE UNIQUE INDEX ux_crop_group_tenant_library_key_active ON nong_nghiep.crop_group (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE INDEX ix_crop_species_crop_group_id ON nong_nghiep.crop_species (crop_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE INDEX ix_crop_species_tenant_crop_group_active ON nong_nghiep.crop_species (tenant_id, crop_group_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE UNIQUE INDEX ux_crop_species_tenant_code_active ON nong_nghiep.crop_species (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE UNIQUE INDEX ux_crop_species_tenant_library_key_active ON nong_nghiep.crop_species (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE INDEX ix_crop_species_stage_crop_species_id ON nong_nghiep.crop_species_stage (crop_species_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE INDEX ix_crop_species_stage_tenant_crop_species_active ON nong_nghiep.crop_species_stage (tenant_id, crop_species_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE INDEX ix_crop_variety_crop_species_id ON nong_nghiep.crop_variety (crop_species_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE INDEX ix_crop_variety_tenant_crop_species_active ON nong_nghiep.crop_variety (tenant_id, crop_species_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE UNIQUE INDEX ux_crop_variety_tenant_code_active ON nong_nghiep.crop_variety (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    CREATE UNIQUE INDEX ux_crop_variety_tenant_library_key_active ON nong_nghiep.crop_variety (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128100000_ThemBangDanhMucNuoiTrong') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261128100000_ThemBangDanhMucNuoiTrong', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0003__nong-nghiep__them-bang-danh-muc-nuoi-trong.sql',
        '7b31ebb07e9366b13859393a423552113949f275632e7c7d08eced42ff629d78',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
