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

-- Module `nong-nghiep`, pha 5 (kho nong san; sau 0026): bang nong_nghiep.product_classification (Phan loai san pham hai cap: cha tu tham chieu, ten duy nhat trong cung cap khong phan biet hoa thuong -
-- unique tren name_key NULLS NOT DISTINCT trong ban chua xoa, xmin) va cot moi cua cac bang loi chung tu kho (pha 3, 0012) - warehouse_config.track_by_grade, use_group_warehouse (cong tac phan loai va kho nhom san xuat,
-- mac dinh false); stock_document.source_party (nguon nhap), reject_reason, rejected_at, rejected_by (tu choi nhan hang) - va viet lai ba rang buoc CHECK cua stock_document: business_type them PURCHASE_IN, HARVEST_IN,
-- PURCHASE_OUT, TO_DNLK; origin_type them PURCHASE_ORDER; moi ck_stock_document_source_party. Cot grade_id da co san o stock_balance, stock_document_line, stocktake_line, opening_balance_line, stock_ledger_entry (0012) -
-- docs/adr/0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md,
-- docs/contracts/du-an/produce-classifications.md, produce-receipts.md, produce-warehouse-config.md, spec/nong-nghiep/nong-san-*/business-rules.md. Bang moi co tenant_id (khong khoa ngoai toi core.tenant - luat E5).
-- Khoa ngoai THAT cung schema (product_classification.parent_id). Can script 0001..0012 cua module da ap (stock_document, warehouse_config) va script Core da ap (collation core.vi_vn). Cot xmin (token dong thoi) la cot he thong
-- cua PostgreSQL nen EF khong sinh ra trong CREATE TABLE.
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem trung-tam 0002).
-- DOI SO SCRIPT KHI HOP NHAT: luot kho nong san dung dai 0026-0030; neu phien chinh danh so lien tuc thi doi ten tep va tinh lai checksum (script-runbook.md 3.2).

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    ALTER TABLE nong_nghiep.stock_document DROP CONSTRAINT ck_stock_document_business_type;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    ALTER TABLE nong_nghiep.stock_document DROP CONSTRAINT ck_stock_document_origin_type;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    ALTER TABLE nong_nghiep.warehouse_config ADD track_by_grade boolean NOT NULL DEFAULT FALSE;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    ALTER TABLE nong_nghiep.warehouse_config ADD use_group_warehouse boolean NOT NULL DEFAULT FALSE;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    ALTER TABLE nong_nghiep.stock_document ADD reject_reason character varying(500);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    ALTER TABLE nong_nghiep.stock_document ADD rejected_at timestamp with time zone;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    ALTER TABLE nong_nghiep.stock_document ADD rejected_by character varying(100);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    ALTER TABLE nong_nghiep.stock_document ADD source_party character varying(20);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    CREATE TABLE nong_nghiep.product_classification (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        parent_id uuid,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        name_key character varying(200) NOT NULL,
        sort_order integer NOT NULL,
        is_active boolean NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_product_classification PRIMARY KEY (id),
        CONSTRAINT ck_product_classification_sort_order CHECK (sort_order >= 0),
        CONSTRAINT fk_product_classification_parent_id FOREIGN KEY (parent_id) REFERENCES nong_nghiep.product_classification (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    ALTER TABLE nong_nghiep.stock_document ADD CONSTRAINT ck_stock_document_business_type CHECK (business_type IN ('REINSTATE', 'OTHER_IN', 'FROM_SUPPLIER', 'FROM_GROUP', 'TRANSFER_IN', 'STOCKTAKE_IN', 'YEAR_CLOSE_IN', 'OPENING', 'PURCHASE_IN', 'HARVEST_IN', 'TO_GROUP', 'DISPOSAL', 'RETURN', 'TO_HOUSEHOLD', 'TRANSFER_OUT', 'STOCKTAKE_OUT', 'YEAR_CLOSE_OUT', 'RETURN_TO_SUPPLIER', 'USE_UP', 'OTHER_OUT', 'PURCHASE_OUT', 'TO_DNLK', 'TRANSFER'));
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    ALTER TABLE nong_nghiep.stock_document ADD CONSTRAINT ck_stock_document_origin_type CHECK (origin_type IS NULL OR origin_type IN ('STOCKTAKE', 'REQUISITION', 'OPENING_BALANCE', 'YEAR_CLOSE', 'PURCHASE_ORDER'));
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    ALTER TABLE nong_nghiep.stock_document ADD CONSTRAINT ck_stock_document_source_party CHECK (source_party IS NULL OR source_party IN ('AGENT', 'LINKED_HOUSEHOLD', 'EXTERNAL_SUPPLIER'));
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    CREATE INDEX ix_product_classification_parent_id ON nong_nghiep.product_classification (parent_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    CREATE INDEX ix_product_classification_tenant_parent_active ON nong_nghiep.product_classification (tenant_id, parent_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    CREATE UNIQUE INDEX ux_product_classification_tenant_parent_name_active ON nong_nghiep.product_classification (tenant_id, parent_id, name_key) NULLS NOT DISTINCT WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150100_ThemBangKhoNongSan') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261129150100_ThemBangKhoNongSan', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0027__nong-nghiep__them-bang-kho-nong-san.sql',
        '0345a3fcc604dd22f6f8c60bf831ec9d5f0033d96e8cd7c168e45b4765456a01',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
