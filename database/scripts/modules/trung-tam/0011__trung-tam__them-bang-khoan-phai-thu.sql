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

-- Module `trung-tam`, khoi M10: bang trung_tam.receivable (khoan phai thu theo thang, menu Hoc phi) - docs/adr/0167 quyet dinh 4, spec/trung-tam-day-them/hoc-phi/business-rules.md §5.
-- Can script 0009 (enrollment) da ap: receivable co khoa ngoai toi enrollment. Khong cot nao mang COLLATE nen khong phai sua tay sau khi EF sinh. Khong co cot trang thai: trang thai suy ra tu amount va tong payment (HP-BR-05).
-- Unique ux_receivable_tenant_enrollment_month_active: mot khoan cho moi (ghi danh, thang) - HP-BR-01, co menh de is_deleted = false (hau to _active, erd.md §1).
-- Unique ux_receivable_tenant_reference_code: ma tham chieu duy nhat - HP-BR-10 - CO Y KHONG co menh de is_deleted: tinh ca khoan da xoa, de database tu ep "ma khong duoc cap lai" (erd.md §1, ADR-0167).
-- Khong ghi gi vao bang core: khoa quyen receivables da co o script 0001.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121160645_ThemBangKhoanPhaiThu') THEN
    CREATE TABLE trung_tam.receivable (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        enrollment_id uuid NOT NULL,
        billing_month date NOT NULL,
        amount numeric(18,0) NOT NULL,
        reference_code character varying(30) NOT NULL,
        note character varying(500),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_receivable PRIMARY KEY (id),
        CONSTRAINT ck_receivable_amount CHECK (amount >= 0),
        CONSTRAINT ck_receivable_month_first_day CHECK (EXTRACT(DAY FROM billing_month) = 1),
        CONSTRAINT fk_receivable_enrollment_id FOREIGN KEY (enrollment_id) REFERENCES trung_tam.enrollment (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121160645_ThemBangKhoanPhaiThu') THEN
    CREATE INDEX ix_receivable_enrollment_id ON trung_tam.receivable (enrollment_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121160645_ThemBangKhoanPhaiThu') THEN
    CREATE INDEX ix_receivable_tenant_month ON trung_tam.receivable (tenant_id, billing_month);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121160645_ThemBangKhoanPhaiThu') THEN
    CREATE UNIQUE INDEX ux_receivable_tenant_enrollment_month_active ON trung_tam.receivable (tenant_id, enrollment_id, billing_month) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121160645_ThemBangKhoanPhaiThu') THEN
    CREATE UNIQUE INDEX ux_receivable_tenant_reference_code ON trung_tam.receivable (tenant_id, reference_code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121160645_ThemBangKhoanPhaiThu') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261121160645_ThemBangKhoanPhaiThu', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0011__trung-tam__them-bang-khoan-phai-thu.sql',
        '9a8674f37cacae27753cc0a1fcba8eed466376d50adbefa6d972f29764446b2c',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
