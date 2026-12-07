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

-- Module `trung-tam`, khoi M3: bang trung_tam.student (menu Hoc sinh) - docs/adr/0167 quyet dinh 4, spec/trung-tam-day-them/hoc-sinh/business-rules.md §5.
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; Core cung viet khong nhay kep o 0009).
-- Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen khong co trong CREATE TABLE.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121144602_ThemBangHocSinh') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'trung_tam') THEN
            CREATE SCHEMA trung_tam;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121144602_ThemBangHocSinh') THEN
    CREATE TABLE trung_tam.student (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        full_name character varying(200) COLLATE core.vi_vn NOT NULL,
        birth_date date,
        school_name character varying(200),
        school_class character varying(50),
        parent_name character varying(200),
        parent_phone character varying(20),
        note character varying(1000),
        status character varying(20) NOT NULL DEFAULT ('studying'),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_student PRIMARY KEY (id),
        CONSTRAINT ck_student_status CHECK (status IN ('studying', 'on_hold', 'left'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121144602_ThemBangHocSinh') THEN
    CREATE INDEX ix_student_tenant_status ON trung_tam.student (tenant_id, status);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121144602_ThemBangHocSinh') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261121144602_ThemBangHocSinh', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0002__trung-tam__them-bang-hoc-sinh.sql',
        'afa5dd7c9aa457f1db40f5598d9d22c3da0cf5a9b40ca7fe6cf1d866f78a0efb',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
