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

-- Module `nong-nghiep`, pha 1 (sau 0003): 8 bang cua 5 tai nguyen Danh muc vat tu - nong_nghiep.active_ingredient (Hoat chat / thanh phan), input_supplier (Doanh nghiep vat tu dau vao),
-- equipment (Thiet bi - dung cu), pesticide (Thuoc bao ve thuc vat) kem pesticide_ingredient (hoat chat) va pesticide_target (doi tuong phong tru), fertilizer (Phan bon) kem
-- fertilizer_ingredient (thanh phan) -
-- docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md,
-- docs/adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md quyet dinh 7 (cot source, library_key),
-- spec/nong-nghiep/{hoat-chat,doanh-nghiep-vat-tu,thiet-bi-dung-cu,thuoc-bvtv,phan-bon}/business-rules.md §5. Moi bang co tenant_id (khong khoa ngoai toi core.tenant - luat E5),
-- chi muc duy nhat (tenant_id, code_key) va (tenant_id, library_key) loc is_deleted = false o 5 bang danh muc; khoa ngoai THAT cung schema, khong xoa lan (doanh nghiep <- thuoc, phan bon;
-- hoat chat <- dong hoat chat / thanh phan; nhom, loai cay trong <- doi tuong phong tru). pesticide_target.disease_id la id tran, CHUA co khoa ngoai (chua co bang Dich benh, dich hai).
-- supplier_id cua thuoc, phan bon cho phep NULL (ban ke thua tu thu vien de trong - TBV §8); bat buoc do lenh Them / Sua giu.
-- Can script 0003 cua module da ap (bang lich su migration nong_nghiep.__ef_migrations_history, bang crop_group / crop_species) va script Core da ap (collation core.vi_vn).
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem trung-tam 0002).
-- Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen khong co trong CREATE TABLE.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE TABLE nong_nghiep.active_ingredient (
        id uuid NOT NULL,
        material_group character varying(30),
        material_class character varying(60),
        control_status character varying(10),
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
        CONSTRAINT pk_active_ingredient PRIMARY KEY (id),
        CONSTRAINT ck_active_ingredient_control_status CHECK (control_status IS NULL OR control_status IN ('BANNED', 'RESTRICTED')),
        CONSTRAINT ck_active_ingredient_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_active_ingredient_material_class CHECK (material_class IS NULL OR (material_group = 'PESTICIDE' AND material_class IN ('INSECTICIDE', 'FUNGICIDE', 'HERBICIDE', 'RODENTICIDE', 'GROWTH_REGULATOR', 'INSECT_ATTRACTANT', 'MOLLUSCICIDE', 'ADJUVANT', 'TERMITICIDE', 'FOREST_PRODUCT_PRESERVATIVE', 'WAREHOUSE_FUMIGANT', 'POST_HARVEST_PRESERVATIVE', 'SEED_TREATMENT')) OR (material_group = 'FERTILIZER' AND material_class IN ('INORGANIC', 'ORGANIC', 'BIOLOGICAL', 'MICROBIAL', 'FOLIAR'))),
        CONSTRAINT ck_active_ingredient_material_group CHECK (material_group IS NULL OR material_group IN ('PESTICIDE', 'FERTILIZER')),
        CONSTRAINT ck_active_ingredient_source CHECK (source IN ('ENTERPRISE', 'INHERITED'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE TABLE nong_nghiep.equipment (
        id uuid NOT NULL,
        equipment_class character varying(40) NOT NULL,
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
        CONSTRAINT pk_equipment PRIMARY KEY (id),
        CONSTRAINT ck_equipment_equipment_class CHECK (equipment_class IN ('EQUIPMENT_TOOL')),
        CONSTRAINT ck_equipment_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_equipment_source CHECK (source IN ('ENTERPRISE', 'INHERITED')),
        CONSTRAINT ck_equipment_unit CHECK (unit IN ('yen', 'ta', 'kg', 'tan', 'ml', 'lit', 'm3', 'bao', 'thung', 'chai', 'lo', 'ong'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE TABLE nong_nghiep.input_supplier (
        id uuid NOT NULL,
        address character varying(300),
        phone character varying(20),
        tax_code character varying(20),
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
        CONSTRAINT pk_input_supplier PRIMARY KEY (id),
        CONSTRAINT ck_input_supplier_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_input_supplier_phone CHECK (phone IS NULL OR phone ~ '^[0-9+ ]+$'),
        CONSTRAINT ck_input_supplier_source CHECK (source IN ('ENTERPRISE', 'INHERITED'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE TABLE nong_nghiep.fertilizer (
        id uuid NOT NULL,
        class character varying(60) NOT NULL,
        unit character varying(20) NOT NULL,
        dosage_form character varying(100),
        color character varying(50),
        distribution_form character varying(30) NOT NULL,
        origin_country character varying(100) NOT NULL,
        supplier_id uuid,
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
        CONSTRAINT pk_fertilizer PRIMARY KEY (id),
        CONSTRAINT ck_fertilizer_class CHECK (class IN ('INORGANIC', 'ORGANIC', 'BIOLOGICAL', 'MICROBIAL', 'FOLIAR')),
        CONSTRAINT ck_fertilizer_distribution_form CHECK (distribution_form IN ('PUBLISHED', 'INTERNAL')),
        CONSTRAINT ck_fertilizer_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_fertilizer_source CHECK (source IN ('ENTERPRISE', 'INHERITED')),
        CONSTRAINT ck_fertilizer_unit CHECK (unit IN ('yen', 'ta', 'ml', 'lit', 'm3', 'kg', 'tan')),
        CONSTRAINT fk_fertilizer_supplier_id FOREIGN KEY (supplier_id) REFERENCES nong_nghiep.input_supplier (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE TABLE nong_nghiep.pesticide (
        id uuid NOT NULL,
        class character varying(60) NOT NULL,
        unit character varying(20) NOT NULL,
        dosage_form character varying(100),
        package_form character varying(20),
        distribution_form character varying(30) NOT NULL,
        origin_country character varying(100) NOT NULL,
        supplier_id uuid,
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
        CONSTRAINT pk_pesticide PRIMARY KEY (id),
        CONSTRAINT ck_pesticide_class CHECK (class IN ('INSECTICIDE', 'FUNGICIDE', 'HERBICIDE', 'RODENTICIDE', 'GROWTH_REGULATOR', 'INSECT_ATTRACTANT', 'MOLLUSCICIDE', 'ADJUVANT', 'TERMITICIDE', 'FOREST_PRODUCT_PRESERVATIVE', 'WAREHOUSE_FUMIGANT', 'POST_HARVEST_PRESERVATIVE', 'SEED_TREATMENT')),
        CONSTRAINT ck_pesticide_distribution_form CHECK (distribution_form IN ('PUBLISHED', 'INTERNAL')),
        CONSTRAINT ck_pesticide_library_key_source CHECK ((source = 'INHERITED') = (library_key IS NOT NULL)),
        CONSTRAINT ck_pesticide_package_form CHECK (package_form IS NULL OR package_form IN ('bao', 'thung', 'chai', 'lo', 'ong')),
        CONSTRAINT ck_pesticide_source CHECK (source IN ('ENTERPRISE', 'INHERITED')),
        CONSTRAINT ck_pesticide_unit CHECK (unit IN ('yen', 'ta', 'ml', 'lit', 'm3', 'kg', 'tan')),
        CONSTRAINT fk_pesticide_supplier_id FOREIGN KEY (supplier_id) REFERENCES nong_nghiep.input_supplier (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE TABLE nong_nghiep.fertilizer_ingredient (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        fertilizer_id uuid NOT NULL,
        sort_order integer NOT NULL,
        active_ingredient_id uuid NOT NULL,
        content numeric(18,4),
        unit character varying(20) NOT NULL,
        is_main boolean NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_fertilizer_ingredient PRIMARY KEY (id),
        CONSTRAINT ck_fertilizer_ingredient_content CHECK (content IS NULL OR content >= 0),
        CONSTRAINT ck_fertilizer_ingredient_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_fertilizer_ingredient_active_ingredient_id FOREIGN KEY (active_ingredient_id) REFERENCES nong_nghiep.active_ingredient (id) ON DELETE RESTRICT,
        CONSTRAINT fk_fertilizer_ingredient_fertilizer_id FOREIGN KEY (fertilizer_id) REFERENCES nong_nghiep.fertilizer (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE TABLE nong_nghiep.pesticide_ingredient (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        pesticide_id uuid NOT NULL,
        sort_order integer NOT NULL,
        active_ingredient_id uuid NOT NULL,
        content numeric(18,4),
        unit character varying(20) NOT NULL,
        is_main boolean NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_pesticide_ingredient PRIMARY KEY (id),
        CONSTRAINT ck_pesticide_ingredient_content CHECK (content IS NULL OR content >= 0),
        CONSTRAINT ck_pesticide_ingredient_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_pesticide_ingredient_active_ingredient_id FOREIGN KEY (active_ingredient_id) REFERENCES nong_nghiep.active_ingredient (id) ON DELETE RESTRICT,
        CONSTRAINT fk_pesticide_ingredient_pesticide_id FOREIGN KEY (pesticide_id) REFERENCES nong_nghiep.pesticide (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE TABLE nong_nghiep.pesticide_target (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        pesticide_id uuid NOT NULL,
        sort_order integer NOT NULL,
        crop_group_id uuid,
        crop_species_id uuid,
        disease_id uuid NOT NULL,
        pre_harvest_days integer,
        reentry_days integer,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_pesticide_target PRIMARY KEY (id),
        CONSTRAINT ck_pesticide_target_pre_harvest_days CHECK (pre_harvest_days IS NULL OR pre_harvest_days >= 0),
        CONSTRAINT ck_pesticide_target_reentry_days CHECK (reentry_days IS NULL OR reentry_days >= 0),
        CONSTRAINT ck_pesticide_target_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_pesticide_target_crop_group_id FOREIGN KEY (crop_group_id) REFERENCES nong_nghiep.crop_group (id) ON DELETE RESTRICT,
        CONSTRAINT fk_pesticide_target_crop_species_id FOREIGN KEY (crop_species_id) REFERENCES nong_nghiep.crop_species (id) ON DELETE RESTRICT,
        CONSTRAINT fk_pesticide_target_pesticide_id FOREIGN KEY (pesticide_id) REFERENCES nong_nghiep.pesticide (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE UNIQUE INDEX ux_active_ingredient_tenant_code_active ON nong_nghiep.active_ingredient (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE UNIQUE INDEX ux_active_ingredient_tenant_library_key_active ON nong_nghiep.active_ingredient (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE UNIQUE INDEX ux_equipment_tenant_code_active ON nong_nghiep.equipment (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE UNIQUE INDEX ux_equipment_tenant_library_key_active ON nong_nghiep.equipment (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_fertilizer_supplier_id ON nong_nghiep.fertilizer (supplier_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_fertilizer_tenant_supplier_active ON nong_nghiep.fertilizer (tenant_id, supplier_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE UNIQUE INDEX ux_fertilizer_tenant_code_active ON nong_nghiep.fertilizer (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE UNIQUE INDEX ux_fertilizer_tenant_library_key_active ON nong_nghiep.fertilizer (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_fertilizer_ingredient_active_ingredient_id ON nong_nghiep.fertilizer_ingredient (active_ingredient_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_fertilizer_ingredient_fertilizer_id ON nong_nghiep.fertilizer_ingredient (fertilizer_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_fertilizer_ingredient_tenant_active_ingredient_active ON nong_nghiep.fertilizer_ingredient (tenant_id, active_ingredient_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_fertilizer_ingredient_tenant_fertilizer_active ON nong_nghiep.fertilizer_ingredient (tenant_id, fertilizer_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE UNIQUE INDEX ux_input_supplier_tenant_code_active ON nong_nghiep.input_supplier (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE UNIQUE INDEX ux_input_supplier_tenant_library_key_active ON nong_nghiep.input_supplier (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_pesticide_supplier_id ON nong_nghiep.pesticide (supplier_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_pesticide_tenant_supplier_active ON nong_nghiep.pesticide (tenant_id, supplier_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE UNIQUE INDEX ux_pesticide_tenant_code_active ON nong_nghiep.pesticide (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE UNIQUE INDEX ux_pesticide_tenant_library_key_active ON nong_nghiep.pesticide (tenant_id, library_key) WHERE library_key IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_pesticide_ingredient_active_ingredient_id ON nong_nghiep.pesticide_ingredient (active_ingredient_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_pesticide_ingredient_pesticide_id ON nong_nghiep.pesticide_ingredient (pesticide_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_pesticide_ingredient_tenant_active_ingredient_active ON nong_nghiep.pesticide_ingredient (tenant_id, active_ingredient_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_pesticide_ingredient_tenant_pesticide_active ON nong_nghiep.pesticide_ingredient (tenant_id, pesticide_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_pesticide_target_crop_group_id ON nong_nghiep.pesticide_target (crop_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_pesticide_target_crop_species_id ON nong_nghiep.pesticide_target (crop_species_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_pesticide_target_pesticide_id ON nong_nghiep.pesticide_target (pesticide_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    CREATE INDEX ix_pesticide_target_tenant_pesticide_active ON nong_nghiep.pesticide_target (tenant_id, pesticide_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128110000_ThemBangDanhMucVatTu') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261128110000_ThemBangDanhMucVatTu', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql',
        '2b7c5dd1b9201191e923c314c6d62a5a20b760de393472ccf4ad460897f308e3',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
