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

-- Module `nong-nghiep`, pha 3 (sau 0011): 15 bang cua loi chung tu kho dung chung vat tu va nong san (cot item_kind) - docs/adr/0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md quyet dinh 2,
-- docs/adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md, docs/contracts/du-an/material-receipts.md va cac card material-* cung thu muc.
-- warehouse (kho; cap nhom co khoa ngoai production_group; ma duy nhat theo (don vi, loai hang) loc is_deleted = false), warehouse_config + document_numbering (cau hinh va khuon so, mac dinh doc o ung dung khi chua co dong),
-- document_sequence (bo dem so chung tu - chi ghi bang cau INSERT ... ON CONFLICT ... RETURNING cua ung dung, dong khong bao gio xoa), stock_document + stock_document_line (chung tu; doc_no duy nhat KHONG loc is_deleted va mang dau
-- nghiem-thu:unique-khong-loc-is-deleted tren COMMENT cua index), stock_balance (ton hien hanh, duy nhat theo bo chieu NULLS NOT DISTINCT - can PostgreSQL 15 tro len, may dev dung postgres:18), stock_ledger_entry (so bien dong, CHI THEM),
-- fiscal_year_close (dau chot nam), stocktake + stocktake_line (kiem ke; mot dot IN_PROGRESS moi kho - chi muc duy nhat mot phan), opening_balance + opening_balance_line (ton dau ky), material_requisition + material_requisition_line (phieu yeu cau
-- cap phat - ban ghi cap nong ho, co chi muc tren household_id cho bo loc HouseholdScope). Moi bang co tenant_id (khong khoa ngoai toi core.tenant - luat E5). Khoa ngoai THAT cung schema, khong xoa lan. Can script 0006 (production_group,
-- household), 0009 (season - chi la kieu tham chieu khong khoa ngoai), 0010 (disease_diary) cua module da ap va script Core da ap (collation core.vi_vn). Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen khong co trong CREATE TABLE.
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem trung-tam 0002).


DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.document_numbering (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        item_kind character varying(10) NOT NULL,
        doc_type character varying(20) NOT NULL,
        display_name character varying(100),
        prefix character varying(10) NOT NULL,
        separator character varying(1) NOT NULL,
        digits integer NOT NULL,
        max_length integer NOT NULL,
        reset_enabled boolean NOT NULL,
        reset_period character varying(10),
        cycle_separator character varying(1),
        year_format character varying(4),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_document_numbering PRIMARY KEY (id),
        CONSTRAINT ck_document_numbering_digits CHECK (digits BETWEEN 1 AND 10),
        CONSTRAINT ck_document_numbering_doc_type CHECK (doc_type IN ('RECEIPT', 'ISSUE', 'TRANSFER', 'STOCKTAKE')),
        CONSTRAINT ck_document_numbering_item_kind CHECK (item_kind IN ('MATERIAL', 'PRODUCE')),
        CONSTRAINT ck_document_numbering_max_length CHECK (max_length BETWEEN 5 AND 50),
        CONSTRAINT ck_document_numbering_reset CHECK ((reset_enabled AND reset_period IN ('MONTH', 'YEAR') AND year_format IN ('yyyy', 'yy') AND cycle_separator IS NOT NULL) OR (NOT reset_enabled AND reset_period IS NULL AND year_format IS NULL AND cycle_separator IS NULL))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.document_sequence (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        sequence_key character varying(40) NOT NULL,
        period_key character varying(10) NOT NULL,
        last_value bigint NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_document_sequence PRIMARY KEY (id),
        CONSTRAINT ck_document_sequence_last_value CHECK (last_value >= 0)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.stock_document (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        item_kind character varying(10) NOT NULL,
        doc_type character varying(10) NOT NULL,
        business_type character varying(30) NOT NULL,
        status character varying(20) NOT NULL,
        doc_no character varying(60) NOT NULL,
        doc_date date NOT NULL,
        note character varying(1000),
        is_system_generated boolean NOT NULL,
        source_document_id uuid,
        origin_type character varying(20),
        origin_id uuid,
        recipient_type character varying(20),
        recipient_id uuid,
        posted_at timestamp with time zone,
        posted_by character varying(100),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_stock_document PRIMARY KEY (id),
        CONSTRAINT ck_stock_document_business_type CHECK (business_type IN ('REINSTATE', 'OTHER_IN', 'FROM_SUPPLIER', 'FROM_GROUP', 'TRANSFER_IN', 'STOCKTAKE_IN', 'YEAR_CLOSE_IN', 'OPENING', 'TO_GROUP', 'DISPOSAL', 'RETURN', 'TO_HOUSEHOLD', 'TRANSFER_OUT', 'STOCKTAKE_OUT', 'YEAR_CLOSE_OUT', 'RETURN_TO_SUPPLIER', 'USE_UP', 'OTHER_OUT', 'TRANSFER')),
        CONSTRAINT ck_stock_document_doc_type CHECK (doc_type IN ('RECEIPT', 'ISSUE', 'TRANSFER')),
        CONSTRAINT ck_stock_document_item_kind CHECK (item_kind IN ('MATERIAL', 'PRODUCE')),
        CONSTRAINT ck_stock_document_origin_type CHECK (origin_type IS NULL OR origin_type IN ('STOCKTAKE', 'REQUISITION', 'OPENING_BALANCE', 'YEAR_CLOSE')),
        CONSTRAINT ck_stock_document_posted CHECK ((status = 'POSTED') = (posted_at IS NOT NULL)),
        CONSTRAINT ck_stock_document_recipient_type CHECK (recipient_type IS NULL OR recipient_type IN ('PRODUCTION_GROUP', 'HOUSEHOLD')),
        CONSTRAINT ck_stock_document_status CHECK (status IN ('DRAFT', 'PENDING_RECEIPT', 'POSTED', 'REJECTED')),
        CONSTRAINT fk_stock_document_source_document_id FOREIGN KEY (source_document_id) REFERENCES nong_nghiep.stock_document (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.warehouse (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        item_kind character varying(10) NOT NULL,
        code character varying(50) COLLATE core.vi_vn NOT NULL,
        code_key character varying(50) NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        warehouse_type character varying(10) NOT NULL,
        production_group_id uuid,
        province_code character varying(10),
        province_name character varying(100),
        ward_code character varying(10),
        ward_name character varying(100),
        address_detail character varying(200),
        responsible_user_id uuid,
        area_m2 numeric(12,2),
        capacity_tons numeric(12,2),
        description character varying(500),
        is_active boolean NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_warehouse PRIMARY KEY (id),
        CONSTRAINT ck_warehouse_item_kind CHECK (item_kind IN ('MATERIAL', 'PRODUCE')),
        CONSTRAINT ck_warehouse_measures CHECK ((area_m2 IS NULL OR area_m2 > 0) AND (capacity_tons IS NULL OR capacity_tons > 0)),
        CONSTRAINT ck_warehouse_physical_fields CHECK (warehouse_type <> 'PHYSICAL' OR (province_code IS NOT NULL AND ward_code IS NOT NULL AND responsible_user_id IS NOT NULL AND area_m2 IS NOT NULL AND capacity_tons IS NOT NULL)),
        CONSTRAINT ck_warehouse_type CHECK (warehouse_type IN ('PHYSICAL', 'VIRTUAL')),
        CONSTRAINT fk_warehouse_production_group_id FOREIGN KEY (production_group_id) REFERENCES nong_nghiep.production_group (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.warehouse_config (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        item_kind character varying(10) NOT NULL,
        company_warehouse_type character varying(10) NOT NULL,
        warehouse_code_mode character varying(10) NOT NULL,
        warehouse_code_prefix character varying(10),
        warehouse_code_separator character varying(1) NOT NULL,
        warehouse_code_digits integer NOT NULL,
        warehouse_code_max_length integer NOT NULL,
        fiscal_year_start_month integer NOT NULL,
        fiscal_year_start_day integer NOT NULL,
        allow_negative_stock boolean NOT NULL,
        track_by_lot boolean NOT NULL,
        allow_negative_by_lot boolean NOT NULL,
        track_expiry boolean NOT NULL,
        expiry_warning_days integer,
        track_by_season boolean NOT NULL,
        allow_negative_by_season boolean NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_warehouse_config PRIMARY KEY (id),
        CONSTRAINT ck_warehouse_config_code_digits CHECK (warehouse_code_digits BETWEEN 1 AND 10),
        CONSTRAINT ck_warehouse_config_code_max_length CHECK (warehouse_code_max_length BETWEEN 5 AND 50),
        CONSTRAINT ck_warehouse_config_code_mode CHECK (warehouse_code_mode IN ('AUTO', 'MANUAL')),
        CONSTRAINT ck_warehouse_config_company_type CHECK (company_warehouse_type IN ('PHYSICAL', 'VIRTUAL')),
        CONSTRAINT ck_warehouse_config_expiry_warning CHECK ((track_expiry AND expiry_warning_days > 0) OR (NOT track_expiry AND expiry_warning_days IS NULL)),
        CONSTRAINT ck_warehouse_config_fiscal_start CHECK (fiscal_year_start_month BETWEEN 1 AND 12 AND fiscal_year_start_day BETWEEN 1 AND 31),
        CONSTRAINT ck_warehouse_config_item_kind CHECK (item_kind IN ('MATERIAL', 'PRODUCE'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.material_requisition (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        doc_no character varying(60) NOT NULL,
        household_id uuid NOT NULL,
        request_date date NOT NULL,
        status character varying(10) NOT NULL,
        note character varying(500),
        disease_diary_id uuid,
        approved_by character varying(100),
        approved_at timestamp with time zone,
        reject_reason character varying(500),
        issue_document_id uuid,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_material_requisition PRIMARY KEY (id),
        CONSTRAINT ck_material_requisition_processed CHECK ((status = 'PENDING') = (approved_at IS NULL)),
        CONSTRAINT ck_material_requisition_reject_reason CHECK ((status = 'REJECTED') = (reject_reason IS NOT NULL)),
        CONSTRAINT ck_material_requisition_status CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
        CONSTRAINT fk_material_requisition_disease_diary_id FOREIGN KEY (disease_diary_id) REFERENCES nong_nghiep.disease_diary (id) ON DELETE RESTRICT,
        CONSTRAINT fk_material_requisition_household_id FOREIGN KEY (household_id) REFERENCES nong_nghiep.household (id) ON DELETE RESTRICT,
        CONSTRAINT fk_material_requisition_issue_document_id FOREIGN KEY (issue_document_id) REFERENCES nong_nghiep.stock_document (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.fiscal_year_close (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        item_kind character varying(10) NOT NULL,
        warehouse_id uuid NOT NULL,
        fiscal_year integer NOT NULL,
        closed_at timestamp with time zone NOT NULL,
        closed_by character varying(100),
        opening_balance_id uuid,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_fiscal_year_close PRIMARY KEY (id),
        CONSTRAINT ck_fiscal_year_close_item_kind CHECK (item_kind IN ('MATERIAL', 'PRODUCE')),
        CONSTRAINT fk_fiscal_year_close_warehouse_id FOREIGN KEY (warehouse_id) REFERENCES nong_nghiep.warehouse (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.opening_balance (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        item_kind character varying(10) NOT NULL,
        doc_no character varying(60) NOT NULL,
        warehouse_id uuid NOT NULL,
        fiscal_year integer NOT NULL,
        origin character varying(20) NOT NULL,
        status character varying(10) NOT NULL,
        declared_at timestamp with time zone NOT NULL,
        closed_at timestamp with time zone,
        closed_by character varying(100),
        note character varying(500),
        stock_document_id uuid,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_opening_balance PRIMARY KEY (id),
        CONSTRAINT ck_opening_balance_closed CHECK ((status = 'CLOSED') = (closed_at IS NOT NULL)),
        CONSTRAINT ck_opening_balance_item_kind CHECK (item_kind IN ('MATERIAL', 'PRODUCE')),
        CONSTRAINT ck_opening_balance_origin CHECK (origin IN ('INITIAL', 'CARRY_FORWARD')),
        CONSTRAINT ck_opening_balance_status CHECK (status IN ('DRAFT', 'CLOSED')),
        CONSTRAINT ck_opening_balance_year CHECK (fiscal_year BETWEEN 2000 AND 2100),
        CONSTRAINT fk_opening_balance_stock_document_id FOREIGN KEY (stock_document_id) REFERENCES nong_nghiep.stock_document (id) ON DELETE RESTRICT,
        CONSTRAINT fk_opening_balance_warehouse_id FOREIGN KEY (warehouse_id) REFERENCES nong_nghiep.warehouse (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.stock_balance (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        warehouse_id uuid NOT NULL,
        item_type character varying(30) NOT NULL,
        item_id uuid NOT NULL,
        lot_no character varying(50),
        season_id uuid,
        grade_id uuid,
        expiry_date date,
        quantity numeric(18,4) NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_stock_balance PRIMARY KEY (id),
        CONSTRAINT ck_stock_balance_item_type CHECK (item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT', 'AGRI_PRODUCT')),
        CONSTRAINT fk_stock_balance_warehouse_id FOREIGN KEY (warehouse_id) REFERENCES nong_nghiep.warehouse (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.stock_document_line (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        stock_document_id uuid NOT NULL,
        sort_order integer NOT NULL,
        warehouse_id uuid,
        counter_warehouse_id uuid,
        item_type character varying(30) NOT NULL,
        item_id uuid NOT NULL,
        item_code character varying(50) NOT NULL,
        item_name character varying(200) NOT NULL,
        base_unit character varying(20) NOT NULL,
        unit character varying(20) NOT NULL,
        quantity numeric(18,4) NOT NULL,
        base_quantity numeric(18,4) NOT NULL,
        lot_no character varying(50),
        expiry_date date,
        season_id uuid,
        grade_id uuid,
        reason character varying(200),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_stock_document_line PRIMARY KEY (id),
        CONSTRAINT ck_stock_document_line_item_type CHECK (item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT', 'AGRI_PRODUCT')),
        CONSTRAINT ck_stock_document_line_quantity CHECK (quantity > 0 AND base_quantity > 0),
        CONSTRAINT ck_stock_document_line_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_stock_document_line_counter_warehouse_id FOREIGN KEY (counter_warehouse_id) REFERENCES nong_nghiep.warehouse (id) ON DELETE RESTRICT,
        CONSTRAINT fk_stock_document_line_stock_document_id FOREIGN KEY (stock_document_id) REFERENCES nong_nghiep.stock_document (id) ON DELETE RESTRICT,
        CONSTRAINT fk_stock_document_line_warehouse_id FOREIGN KEY (warehouse_id) REFERENCES nong_nghiep.warehouse (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.stocktake (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        item_kind character varying(10) NOT NULL,
        doc_no character varying(60) NOT NULL,
        name character varying(200) NOT NULL,
        warehouse_id uuid NOT NULL,
        stocktake_at timestamp with time zone NOT NULL,
        note character varying(1000),
        status character varying(20) NOT NULL,
        balanced_at timestamp with time zone,
        balanced_by character varying(100),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_stocktake PRIMARY KEY (id),
        CONSTRAINT ck_stocktake_balanced CHECK ((status = 'BALANCED') = (balanced_at IS NOT NULL)),
        CONSTRAINT ck_stocktake_item_kind CHECK (item_kind IN ('MATERIAL', 'PRODUCE')),
        CONSTRAINT ck_stocktake_status CHECK (status IN ('IN_PROGRESS', 'BALANCED')),
        CONSTRAINT fk_stocktake_warehouse_id FOREIGN KEY (warehouse_id) REFERENCES nong_nghiep.warehouse (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.material_requisition_line (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        requisition_id uuid NOT NULL,
        sort_order integer NOT NULL,
        item_type character varying(30) NOT NULL,
        item_id uuid NOT NULL,
        item_code character varying(50) NOT NULL,
        item_name character varying(200) NOT NULL,
        unit character varying(20) NOT NULL,
        quantity numeric(18,4) NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_material_requisition_line PRIMARY KEY (id),
        CONSTRAINT ck_material_requisition_line_item_type CHECK (item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT')),
        CONSTRAINT ck_material_requisition_line_quantity CHECK (quantity > 0),
        CONSTRAINT ck_material_requisition_line_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_material_requisition_line_requisition_id FOREIGN KEY (requisition_id) REFERENCES nong_nghiep.material_requisition (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.opening_balance_line (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        opening_balance_id uuid NOT NULL,
        sort_order integer NOT NULL,
        item_type character varying(30) NOT NULL,
        item_id uuid NOT NULL,
        item_code character varying(50) NOT NULL,
        item_name character varying(200) NOT NULL,
        base_unit character varying(20) NOT NULL,
        unit character varying(20) NOT NULL,
        quantity numeric(18,4) NOT NULL,
        lot_no character varying(50),
        expiry_date date,
        season_id uuid,
        grade_id uuid,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_opening_balance_line PRIMARY KEY (id),
        CONSTRAINT ck_opening_balance_line_item_type CHECK (item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT', 'AGRI_PRODUCT')),
        CONSTRAINT ck_opening_balance_line_quantity CHECK (quantity > 0),
        CONSTRAINT ck_opening_balance_line_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_opening_balance_line_opening_balance_id FOREIGN KEY (opening_balance_id) REFERENCES nong_nghiep.opening_balance (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.stock_ledger_entry (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        stock_document_id uuid NOT NULL,
        stock_document_line_id uuid NOT NULL,
        warehouse_id uuid NOT NULL,
        item_type character varying(30) NOT NULL,
        item_id uuid NOT NULL,
        lot_no character varying(50),
        season_id uuid,
        grade_id uuid,
        quantity_delta numeric(18,4) NOT NULL,
        balance_after numeric(18,4) NOT NULL,
        posted_at timestamp with time zone NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_stock_ledger_entry PRIMARY KEY (id),
        CONSTRAINT ck_stock_ledger_entry_item_type CHECK (item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT', 'AGRI_PRODUCT')),
        CONSTRAINT fk_stock_ledger_entry_stock_document_id FOREIGN KEY (stock_document_id) REFERENCES nong_nghiep.stock_document (id) ON DELETE RESTRICT,
        CONSTRAINT fk_stock_ledger_entry_stock_document_line_id FOREIGN KEY (stock_document_line_id) REFERENCES nong_nghiep.stock_document_line (id) ON DELETE RESTRICT,
        CONSTRAINT fk_stock_ledger_entry_warehouse_id FOREIGN KEY (warehouse_id) REFERENCES nong_nghiep.warehouse (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE TABLE nong_nghiep.stocktake_line (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        stocktake_id uuid NOT NULL,
        sort_order integer NOT NULL,
        item_type character varying(30) NOT NULL,
        item_id uuid NOT NULL,
        item_code character varying(50) NOT NULL,
        item_name character varying(200) NOT NULL,
        base_unit character varying(20) NOT NULL,
        lot_no character varying(50),
        expiry_date date,
        season_id uuid,
        grade_id uuid,
        book_quantity numeric(18,4) NOT NULL,
        actual_quantity numeric(18,4) NOT NULL,
        reason character varying(200),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_stocktake_line PRIMARY KEY (id),
        CONSTRAINT ck_stocktake_line_actual CHECK (actual_quantity >= 0),
        CONSTRAINT ck_stocktake_line_item_type CHECK (item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT', 'AGRI_PRODUCT')),
        CONSTRAINT ck_stocktake_line_sort_order CHECK (sort_order >= 1),
        CONSTRAINT fk_stocktake_line_stocktake_id FOREIGN KEY (stocktake_id) REFERENCES nong_nghiep.stocktake (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_document_numbering_tenant_kind_type_active ON nong_nghiep.document_numbering (tenant_id, item_kind, doc_type) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_document_sequence_tenant_key_period_active ON nong_nghiep.document_sequence (tenant_id, sequence_key, period_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_fiscal_year_close_warehouse_id ON nong_nghiep.fiscal_year_close (warehouse_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_fiscal_year_close_tenant_warehouse_year_active ON nong_nghiep.fiscal_year_close (tenant_id, warehouse_id, fiscal_year) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_material_requisition_disease_diary_id ON nong_nghiep.material_requisition (disease_diary_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_material_requisition_household_id ON nong_nghiep.material_requisition (household_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_material_requisition_issue_document_id ON nong_nghiep.material_requisition (issue_document_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_material_requisition_tenant_date_active ON nong_nghiep.material_requisition (tenant_id, request_date) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_material_requisition_tenant_household_active ON nong_nghiep.material_requisition (tenant_id, household_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_material_requisition_tenant_doc_no_active ON nong_nghiep.material_requisition (tenant_id, doc_no) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_material_requisition_line_requisition_id ON nong_nghiep.material_requisition_line (requisition_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_opening_balance_stock_document_id ON nong_nghiep.opening_balance (stock_document_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_opening_balance_warehouse_id ON nong_nghiep.opening_balance (warehouse_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_opening_balance_tenant_kind_doc_no_active ON nong_nghiep.opening_balance (tenant_id, item_kind, doc_no) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_opening_balance_tenant_warehouse_year_active ON nong_nghiep.opening_balance (tenant_id, warehouse_id, fiscal_year) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_opening_balance_line_opening_balance_id ON nong_nghiep.opening_balance_line (opening_balance_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_balance_tenant_item_active ON nong_nghiep.stock_balance (tenant_id, item_type, item_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_balance_warehouse_id ON nong_nghiep.stock_balance (warehouse_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_stock_balance_tenant_dimension_active ON nong_nghiep.stock_balance (tenant_id, warehouse_id, item_type, item_id, lot_no, season_id, grade_id) NULLS NOT DISTINCT WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_document_source_document_id ON nong_nghiep.stock_document (source_document_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_document_tenant_kind_type_date_active ON nong_nghiep.stock_document (tenant_id, item_kind, doc_type, doc_date) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_document_tenant_origin_active ON nong_nghiep.stock_document (tenant_id, origin_type, origin_id) WHERE is_deleted = false AND origin_id IS NOT NULL;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_stock_document_tenant_kind_doc_no ON nong_nghiep.stock_document (tenant_id, item_kind, doc_no);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_document_line_counter_warehouse_id ON nong_nghiep.stock_document_line (counter_warehouse_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_document_line_stock_document_id ON nong_nghiep.stock_document_line (stock_document_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_document_line_tenant_item_active ON nong_nghiep.stock_document_line (tenant_id, item_type, item_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_document_line_tenant_warehouse_active ON nong_nghiep.stock_document_line (tenant_id, warehouse_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_document_line_warehouse_id ON nong_nghiep.stock_document_line (warehouse_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_ledger_entry_stock_document_id ON nong_nghiep.stock_ledger_entry (stock_document_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_ledger_entry_stock_document_line_id ON nong_nghiep.stock_ledger_entry (stock_document_line_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_ledger_entry_tenant_warehouse_item ON nong_nghiep.stock_ledger_entry (tenant_id, warehouse_id, item_type, item_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stock_ledger_entry_warehouse_id ON nong_nghiep.stock_ledger_entry (warehouse_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stocktake_tenant_at_active ON nong_nghiep.stocktake (tenant_id, stocktake_at) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stocktake_warehouse_id ON nong_nghiep.stocktake (warehouse_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_stocktake_tenant_kind_doc_no_active ON nong_nghiep.stocktake (tenant_id, item_kind, doc_no) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_stocktake_tenant_warehouse_in_progress ON nong_nghiep.stocktake (tenant_id, warehouse_id) WHERE status = 'IN_PROGRESS' AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_stocktake_line_stocktake_id ON nong_nghiep.stocktake_line (stocktake_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_warehouse_production_group_id ON nong_nghiep.warehouse (production_group_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE INDEX ix_warehouse_tenant_group_active ON nong_nghiep.warehouse (tenant_id, production_group_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_warehouse_tenant_kind_code_active ON nong_nghiep.warehouse (tenant_id, item_kind, code_key) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    CREATE UNIQUE INDEX ux_warehouse_config_tenant_kind_active ON nong_nghiep.warehouse_config (tenant_id, item_kind) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    COMMENT ON INDEX nong_nghiep.ux_stock_document_tenant_kind_doc_no IS 'nghiem-thu:unique-khong-loc-is-deleted - so chung tu duy nhat vinh vien, ke ca nhap da xoa, khong cap lai (KHO-AC-03.2, ADR-0180)';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010100_ThemBangKhoVatTu') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261129010100_ThemBangKhoVatTu', '10.0.14');
    END IF;
END $EF$;



-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0012__nong-nghiep__them-bang-kho-vat-tu.sql',
        '7256b6c67761db887f03323605200b4df28a688b29054d0ef3e76b26137e9f69',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
