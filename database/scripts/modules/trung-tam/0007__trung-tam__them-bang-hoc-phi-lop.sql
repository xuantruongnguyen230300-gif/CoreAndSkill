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

-- Module `trung-tam`, khoi M7: bang trung_tam.class_fee (hoc phi lop theo thang, menu Lop hoc) - docs/adr/0167 quyet dinh 4, spec/trung-tam-day-them/lop-hoc/business-rules.md §5.
-- Moi dong la mot muc co hieu luc TU mot thang (fee_month = ngay dau thang); thang khong co dong thi ke thua muc cua thang nhap gan nhat (LH-BR-05).
-- Can script 0006 da ap: class_fee co khoa ngoai toi trung_tam.class. Khong cot nao mang COLLATE nen khong phai sua tay sau khi EF sinh.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152913_ThemBangHocPhiLop') THEN
    CREATE TABLE trung_tam.class_fee (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        class_id uuid NOT NULL,
        fee_month date NOT NULL,
        amount numeric(18,0) NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_class_fee PRIMARY KEY (id),
        CONSTRAINT ck_class_fee_amount CHECK (amount >= 0),
        CONSTRAINT ck_class_fee_month_first_day CHECK (EXTRACT(DAY FROM fee_month) = 1),
        CONSTRAINT fk_class_fee_class_id FOREIGN KEY (class_id) REFERENCES trung_tam.class (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152913_ThemBangHocPhiLop') THEN
    CREATE INDEX ix_class_fee_class_id ON trung_tam.class_fee (class_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152913_ThemBangHocPhiLop') THEN
    CREATE UNIQUE INDEX ux_class_fee_tenant_class_month_active ON trung_tam.class_fee (tenant_id, class_id, fee_month) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152913_ThemBangHocPhiLop') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261121152913_ThemBangHocPhiLop', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0007__trung-tam__them-bang-hoc-phi-lop.sql',
        '86981cd7ae80869be8aee2ff3bc48c83e04ffc63c7db20547e717ec7644900d6',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
