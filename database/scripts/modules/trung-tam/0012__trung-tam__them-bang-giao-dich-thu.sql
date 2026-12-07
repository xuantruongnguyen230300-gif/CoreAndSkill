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

-- Module `trung-tam`, khoi M11: bang trung_tam.payment (giao dich thu, menu Hoc phi) - docs/adr/0167 quyet dinh 4, spec/trung-tam-day-them/hoc-phi/business-rules.md §5.
-- Can script 0011 da ap: payment co khoa ngoai toi trung_tam.receivable. Khong cot nao mang COLLATE nen khong phai sua tay sau khi EF sinh.
-- source (cash | bank_transfer | adjustment) va hai cot external_txn_id, raw_payload CO TU BAN DAU de chua cho giai doan ngan hang (erd.md §4) - chua co loi ghi nao dung chung.
-- Unique ux_payment_tenant_external_txn_id_active: khong ghi hai giao dich cung ma giao dich ngoai - HP-BR-11. Spec §5 chi viet WHERE external_txn_id IS NOT NULL; them is_deleted = false theo luat chung erd.md §1 (hau to _active).
-- Khong ghi gi vao bang core: khoa quyen payments da co o script 0001.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121160717_ThemBangGiaoDichThu') THEN
    CREATE TABLE trung_tam.payment (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        receivable_id uuid NOT NULL,
        amount numeric(18,0) NOT NULL,
        paid_at timestamp with time zone NOT NULL,
        source character varying(20) NOT NULL,
        external_txn_id character varying(100),
        raw_payload jsonb,
        note character varying(500),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_payment PRIMARY KEY (id),
        CONSTRAINT ck_payment_adjustment_note CHECK (source <> 'adjustment' OR note IS NOT NULL),
        CONSTRAINT ck_payment_amount CHECK (amount > 0),
        CONSTRAINT ck_payment_external_has_payload CHECK (external_txn_id IS NULL OR raw_payload IS NOT NULL),
        CONSTRAINT ck_payment_source CHECK (source IN ('cash', 'bank_transfer', 'adjustment')),
        CONSTRAINT fk_payment_receivable_id FOREIGN KEY (receivable_id) REFERENCES trung_tam.receivable (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121160717_ThemBangGiaoDichThu') THEN
    CREATE INDEX ix_payment_receivable_id ON trung_tam.payment (receivable_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121160717_ThemBangGiaoDichThu') THEN
    CREATE INDEX ix_payment_tenant_receivable ON trung_tam.payment (tenant_id, receivable_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121160717_ThemBangGiaoDichThu') THEN
    CREATE UNIQUE INDEX ux_payment_tenant_external_txn_id_active ON trung_tam.payment (tenant_id, external_txn_id) WHERE external_txn_id IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121160717_ThemBangGiaoDichThu') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261121160717_ThemBangGiaoDichThu', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0012__trung-tam__them-bang-giao-dich-thu.sql',
        '7f2fed067abd8137a95a640d5a09829c003d3115f74c55e13d7e75aa2b7757ef',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
