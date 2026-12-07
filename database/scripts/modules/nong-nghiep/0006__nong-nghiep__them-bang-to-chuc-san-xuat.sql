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

-- Module `nong-nghiep`, pha 1 (sau 0005): 4 bang cua 3 tai nguyen To chuc san xuat - nong_nghiep.production_group (Nhom san xuat), household (Nong ho, co cot user_id lien ket tai
-- khoan dang nhap), plot (Vuon; card goi la gardens, khoa quyen va duong dan la plots), management_board_member (Ban quan ly cua nhom) -
-- docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md,
-- docs/adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md quyet dinh 4 (dia chi nam cot),
-- docs/adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md quyet dinh 1, 4,
-- spec/nong-nghiep/{nhom-san-xuat,nong-ho,vuon-ao-chuong,ban-quan-ly}/business-rules.md §5. Moi bang co tenant_id (khong khoa ngoai toi core.tenant - luat E5).
-- production_group va household co chi muc duy nhat (tenant_id, code_key) loc is_deleted = false (ma duy nhat, khong phan biet hoa thuong); household.user_id la id tran toi core.app_user
-- (KHONG khoa ngoai xuyen schema - luat E5) voi chi muc duy nhat (tenant_id, user_id) WHERE user_id IS NOT NULL AND is_deleted = false (mot tai khoan - mot nong ho); household.production_group_id
-- cho phep NULL (ho bi Loai bo khoi nhom). plot khong co code_key: ma `<ma nong ho>.nnn` do he thong cap, duy nhat (tenant_id, code) loc is_deleted = false. management_board_member duy nhat
-- (tenant_id, production_group_id, household_id) loc is_deleted = false. Hai bang co chu the nong ho (plot, management_board_member) co chi muc (tenant_id, household_id) cho bo loc HouseholdScope.
-- Khoa ngoai THAT cung schema, khong xoa lan (loai cay trong, san pham nong nghiep <- nhom san xuat; nhom san xuat <- nong ho, ban quan ly; nong ho <- vuon, ban quan ly).
-- Can script 0003 cua module da ap (bang crop_species, agri_product) va script Core da ap (collation core.vi_vn). Kinh do / vi do numeric(9,6), dien tich numeric(12,4), nang luc numeric(8,2).
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem trung-tam 0002).
-- Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen khong co trong CREATE TABLE.

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE TABLE nong_nghiep.production_group (
        id uuid NOT NULL,
        field character varying(20) NOT NULL,
        standard character varying(60) NOT NULL,
        crop_species_id uuid NOT NULL,
        main_product_id uuid NOT NULL,
        planting_area_code character varying(50),
        is_public boolean NOT NULL,
        longitude numeric(9,6) NOT NULL,
        latitude numeric(9,6) NOT NULL,
        address_detail character varying(200),
        province_code character varying(10) NOT NULL,
        province_name character varying(100) NOT NULL,
        ward_code character varying(10) NOT NULL,
        ward_name character varying(100) NOT NULL,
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
        CONSTRAINT pk_production_group PRIMARY KEY (id),
        CONSTRAINT ck_production_group_field CHECK (field IN ('CROP')),
        CONSTRAINT ck_production_group_latitude CHECK (latitude BETWEEN -90 AND 90),
        CONSTRAINT ck_production_group_longitude CHECK (longitude BETWEEN -180 AND 180),
        CONSTRAINT ck_production_group_standard CHECK (standard IN ('VIETGAP', 'GLOBALGAP', 'LOCALGAP', 'TCVN_11041', 'ND_109_2018', 'EU_ORGANIC', 'USDA_ORGANIC', 'JAS_ORGANIC', 'CANADA_ORGANIC_COR', 'PGS_VIETNAM', 'HACCP', 'ISO_22000', 'FSSC_22000', 'BRCGS', 'ASC', 'MSC', 'RAINFOREST_ALLIANCE', 'FAIRTRADE', 'GRASP', 'ISO_22005', 'ISO_14064', 'HALAL')),
        CONSTRAINT fk_production_group_crop_species_id FOREIGN KEY (crop_species_id) REFERENCES nong_nghiep.crop_species (id) ON DELETE RESTRICT,
        CONSTRAINT fk_production_group_main_product_id FOREIGN KEY (main_product_id) REFERENCES nong_nghiep.agri_product (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE TABLE nong_nghiep.household (
        id uuid NOT NULL,
        phone character varying(20),
        email character varying(200),
        gender character varying(10),
        date_of_birth date,
        id_number character varying(20),
        id_issue_place character varying(200),
        id_issue_date date,
        production_group_id uuid,
        user_id uuid,
        address_detail character varying(200),
        province_code character varying(10) NOT NULL,
        province_name character varying(100) NOT NULL,
        ward_code character varying(10) NOT NULL,
        ward_name character varying(100) NOT NULL,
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
        CONSTRAINT pk_household PRIMARY KEY (id),
        CONSTRAINT ck_household_gender CHECK (gender IS NULL OR gender IN ('MALE', 'FEMALE')),
        CONSTRAINT ck_household_phone CHECK (phone IS NULL OR phone ~ '^0[0-9]{9}$'),
        CONSTRAINT fk_household_production_group_id FOREIGN KEY (production_group_id) REFERENCES nong_nghiep.production_group (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE TABLE nong_nghiep.management_board_member (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        production_group_id uuid NOT NULL,
        household_id uuid NOT NULL,
        role_type character varying(100) NOT NULL,
        role_name character varying(100) NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_management_board_member PRIMARY KEY (id),
        CONSTRAINT fk_management_board_member_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT,
        CONSTRAINT fk_management_board_member_production_group_id FOREIGN KEY (production_group_id) REFERENCES nong_nghiep.production_group (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE TABLE nong_nghiep.plot (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        household_id uuid NOT NULL,
        code character varying(60) COLLATE core.vi_vn NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        area_ha numeric(12,4) NOT NULL,
        production_area_ha numeric(12,4),
        production_capacity numeric(8,2),
        land_tenure character varying(100),
        lease_expires_on date,
        is_active boolean NOT NULL,
        address_detail character varying(200),
        province_code character varying(10) NOT NULL,
        province_name character varying(100) NOT NULL,
        ward_code character varying(10) NOT NULL,
        ward_name character varying(100) NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_plot PRIMARY KEY (id),
        CONSTRAINT ck_plot_area CHECK (area_ha > 0),
        CONSTRAINT ck_plot_production_area CHECK (production_area_ha IS NULL OR (production_area_ha > 0 AND production_area_ha <= area_ha)),
        CONSTRAINT ck_plot_production_capacity CHECK (production_capacity IS NULL OR production_capacity >= 0),
        CONSTRAINT fk_plot_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE INDEX ix_household_production_group_id ON nong_nghiep.household (production_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE INDEX ix_household_tenant_production_group_active ON nong_nghiep.household (tenant_id, production_group_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE UNIQUE INDEX ux_household_tenant_code_active ON nong_nghiep.household (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE UNIQUE INDEX ux_household_tenant_user_active ON nong_nghiep.household (tenant_id, user_id) WHERE user_id IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE INDEX ix_management_board_member_household_id ON nong_nghiep.management_board_member (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE INDEX ix_management_board_member_production_group_id ON nong_nghiep.management_board_member (production_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE INDEX ix_management_board_member_tenant_household_active ON nong_nghiep.management_board_member (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE UNIQUE INDEX ux_management_board_member_tenant_group_household_active ON nong_nghiep.management_board_member (tenant_id, production_group_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE INDEX ix_plot_household_id ON nong_nghiep.plot (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE INDEX ix_plot_tenant_household_active ON nong_nghiep.plot (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE UNIQUE INDEX ux_plot_tenant_code_active ON nong_nghiep.plot (tenant_id, code) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE INDEX ix_production_group_crop_species_id ON nong_nghiep.production_group (crop_species_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE INDEX ix_production_group_main_product_id ON nong_nghiep.production_group (main_product_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE INDEX ix_production_group_tenant_crop_species_active ON nong_nghiep.production_group (tenant_id, crop_species_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE INDEX ix_production_group_tenant_main_product_active ON nong_nghiep.production_group (tenant_id, main_product_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    CREATE UNIQUE INDEX ux_production_group_tenant_code_active ON nong_nghiep.production_group (tenant_id, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128130000_ThemBangToChucSanXuat') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261128130000_ThemBangToChucSanXuat', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0006__nong-nghiep__them-bang-to-chuc-san-xuat.sql',
        '656e94e62bd0cdde8d9d9cf1e36dace7458c5cf98ae5e1cd75d3e7bc7fa8af58',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
