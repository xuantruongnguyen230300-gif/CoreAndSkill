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

-- Module `nong-nghiep`, pha 1 (sau 0004): 5 bang cua 4 tai nguyen - nong_nghiep.disease_location (Vi tri gay benh), pathogen (Tac nhan gay hai), disease (Dich benh, dich hai) kem
-- disease_species (Loai mac benh), price_bank_item (Ngan hang gia) - va khoa ngoai THAT pesticide_target.disease_id -> disease (truoc day la id tran, 0004) -
-- docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md,
-- docs/adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md quyet dinh 7 (cot source, library_key),
-- spec/nong-nghiep/{vi-tri-gay-benh,tac-nhan-gay-hai,dich-benh-dich-hai,ngan-hang-gia}/business-rules.md §5. Moi bang co tenant_id (khong khoa ngoai toi core.tenant - luat E5);
-- 3 bang danh muc (disease_location, pathogen, disease) co chi muc duy nhat (tenant_id, code_key) va (tenant_id, library_key) loc is_deleted = false; khoa ngoai THAT cung schema, khong xoa lan
-- (tac nhan, vi tri <- dich benh; loai cay trong <- loai mac benh; dich benh <- loai mac benh, doi tuong phong tru cua thuoc). price_bank_item KHONG la danh muc: khong code, name, source;
-- material_id la id DA HINH theo material_type (khong khoa ngoai - spec §5); duy nhat (tenant_id, material_type, material_id) loc is_deleted = false (NHG-BR-02).
-- Can script 0004 cua module da ap (bang pesticide_target) va script Core da ap (collation core.vi_vn). Khoa ngoai moi pesticide_target.disease_id dong thoi la ranh gioi: neu bang pesticide_target
-- da co dong cu tro id khong ton tai trong disease thi lenh ADD CONSTRAINT ngat giao dich - 0004 chua tung ap len database nao luc viet nen bang con rong.
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem trung-tam 0002).
-- Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen khong co trong CREATE TABLE.

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE TABLE nong_nghiep.disease_location (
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
        CONSTRAINT pk_disease_location PRIMARY KEY (id),
        CONSTRAINT ck_disease_location_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_disease_location_source CHECK (source IN ('ENTERPRISE', 'INHERITED'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE TABLE nong_nghiep.pathogen (
        id uuid NOT NULL,
        scientific_name character varying(200),
        field character varying(20) NOT NULL,
        pathogen_group character varying(40) NOT NULL,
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
        CONSTRAINT pk_pathogen PRIMARY KEY (id),
        CONSTRAINT ck_pathogen_field CHECK (field IN ('CROP')),
        CONSTRAINT ck_pathogen_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_pathogen_pathogen_group CHECK (pathogen_group IN ('WEED', 'INSECT', 'RODENT_SNAIL', 'PARASITE', 'FUNGUS', 'MITE', 'BACTERIA', 'VIRUS_VIROID')),
        CONSTRAINT ck_pathogen_source CHECK (source IN ('ENTERPRISE', 'INHERITED'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE TABLE nong_nghiep.price_bank_item (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        material_type character varying(30) NOT NULL,
        material_id uuid NOT NULL,
        unit_price numeric(18,0) NOT NULL,
        note character varying(500),
        is_active boolean NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_price_bank_item PRIMARY KEY (id),
        CONSTRAINT ck_price_bank_item_material_type CHECK (material_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'ACTIVE_INGREDIENT', 'EQUIPMENT')),
        CONSTRAINT ck_price_bank_item_unit_price CHECK (unit_price >= 0)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE TABLE nong_nghiep.disease (
        id uuid NOT NULL,
        scientific_name character varying(200),
        field character varying(20) NOT NULL,
        pathogen_id uuid,
        disease_location_id uuid,
        legal_category character varying(60),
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
        CONSTRAINT pk_disease PRIMARY KEY (id),
        CONSTRAINT ck_disease_field CHECK (field IN ('CROP')),
        CONSTRAINT ck_disease_legal_category CHECK (legal_category IS NULL OR legal_category IN ('BANNED_SLAUGHTER_TREATMENT', 'AQUA_SUPPORTED_DAMAGE', 'MUST_DECLARE_EPIDEMIC', 'PERIODIC_MONITORING', 'MANDATORY_VACCINATION', 'AQUA_EMERGING_WATCH', 'AQUA_MUST_DECLARE_EPIDEMIC', 'AQUA_ACTIVE_MONITORING', 'ZOONOSIS', 'QUARANTINE_PLANT_GROUP_1', 'QUARANTINE_PLANT_GROUP_2', 'RISK_ANALYSIS_IMPORT')),
        CONSTRAINT ck_disease_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_disease_source CHECK (source IN ('ENTERPRISE', 'INHERITED')),
        CONSTRAINT fk_disease_disease_location_id FOREIGN KEY (disease_location_id) REFERENCES nong_nghiep.disease_location (id) ON DELETE RESTRICT,
        CONSTRAINT fk_disease_pathogen_id FOREIGN KEY (pathogen_id) REFERENCES nong_nghiep.pathogen (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE TABLE nong_nghiep.disease_species (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        disease_id uuid NOT NULL,
        sort_order integer NOT NULL,
        crop_species_id uuid NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_disease_species PRIMARY KEY (id),
        CONSTRAINT ck_disease_species_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_disease_species_crop_species_id FOREIGN KEY (crop_species_id) REFERENCES nong_nghiep.crop_species (id) ON DELETE RESTRICT,
        CONSTRAINT fk_disease_species_disease_id FOREIGN KEY (disease_id) REFERENCES nong_nghiep.disease (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE INDEX ix_pesticide_target_disease_id ON nong_nghiep.pesticide_target (disease_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE INDEX ix_disease_disease_location_id ON nong_nghiep.disease (disease_location_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE INDEX ix_disease_pathogen_id ON nong_nghiep.disease (pathogen_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE INDEX ix_disease_tenant_disease_location_active ON nong_nghiep.disease (tenant_id, disease_location_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE INDEX ix_disease_tenant_pathogen_active ON nong_nghiep.disease (tenant_id, pathogen_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE UNIQUE INDEX ux_disease_tenant_code_active ON nong_nghiep.disease (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE UNIQUE INDEX ux_disease_tenant_library_key_active ON nong_nghiep.disease (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE UNIQUE INDEX ux_disease_location_tenant_code_active ON nong_nghiep.disease_location (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE UNIQUE INDEX ux_disease_location_tenant_library_key_active ON nong_nghiep.disease_location (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE INDEX ix_disease_species_crop_species_id ON nong_nghiep.disease_species (crop_species_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE INDEX ix_disease_species_disease_id ON nong_nghiep.disease_species (disease_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE INDEX ix_disease_species_tenant_crop_species_active ON nong_nghiep.disease_species (tenant_id, crop_species_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE INDEX ix_disease_species_tenant_disease_active ON nong_nghiep.disease_species (tenant_id, disease_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE UNIQUE INDEX ux_pathogen_tenant_code_active ON nong_nghiep.pathogen (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE UNIQUE INDEX ux_pathogen_tenant_library_key_active ON nong_nghiep.pathogen (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    CREATE UNIQUE INDEX ux_price_bank_item_tenant_material_active ON nong_nghiep.price_bank_item (tenant_id, material_type, material_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    ALTER TABLE nong_nghiep.pesticide_target ADD CONSTRAINT fk_pesticide_target_disease_id FOREIGN KEY (disease_id) REFERENCES nong_nghiep.disease (id) ON DELETE RESTRICT;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128120000_ThemBangDanhMucDichBenhVaNganHangGia') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261128120000_ThemBangDanhMucDichBenhVaNganHangGia', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0005__nong-nghiep__them-bang-danh-muc-dich-benh-va-ngan-hang-gia.sql',
        'a69e5df9c5da122fc708d18e4924583f6c613a40895bd42ec3980edb01b999ba',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
