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

-- Module `trung-tam`, khoi M8: bang trung_tam.enrollment (ghi danh, menu Ghi danh) - docs/adr/0167 quyet dinh 4, spec/trung-tam-day-them/ghi-danh/business-rules.md §5.
-- Can script 0002 (student) va 0006 (class) da ap: enrollment co khoa ngoai toi hai bang do. Khong cot nao mang COLLATE nen khong phai sua tay sau khi EF sinh.
-- Unique ux_enrollment_tenant_student_class_active: mot ghi danh MO (chua co ngay ra) cho moi (hoc sinh, lop) - GD-BR-02. Menh de loc them is_deleted = false (hau to _active, erd.md §1)
-- de ghi danh nham da huy khong chan ghi danh lai; spec §5 chi viet `WHERE end_date IS NULL`.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121154502_ThemBangGhiDanh') THEN
    CREATE TABLE trung_tam.enrollment (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        student_id uuid NOT NULL,
        class_id uuid NOT NULL,
        start_date date NOT NULL,
        end_date date,
        note character varying(500),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_enrollment PRIMARY KEY (id),
        CONSTRAINT ck_enrollment_dates CHECK (end_date IS NULL OR end_date >= start_date),
        CONSTRAINT fk_enrollment_class_id FOREIGN KEY (class_id) REFERENCES trung_tam.class (id) ON DELETE RESTRICT,
        CONSTRAINT fk_enrollment_student_id FOREIGN KEY (student_id) REFERENCES trung_tam.student (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121154502_ThemBangGhiDanh') THEN
    CREATE INDEX ix_enrollment_class_id ON trung_tam.enrollment (class_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121154502_ThemBangGhiDanh') THEN
    CREATE INDEX ix_enrollment_student_id ON trung_tam.enrollment (student_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121154502_ThemBangGhiDanh') THEN
    CREATE INDEX ix_enrollment_tenant_class ON trung_tam.enrollment (tenant_id, class_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121154502_ThemBangGhiDanh') THEN
    CREATE INDEX ix_enrollment_tenant_student ON trung_tam.enrollment (tenant_id, student_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121154502_ThemBangGhiDanh') THEN
    CREATE UNIQUE INDEX ux_enrollment_tenant_student_class_active ON trung_tam.enrollment (tenant_id, student_id, class_id) WHERE end_date IS NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121154502_ThemBangGhiDanh') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261121154502_ThemBangGhiDanh', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0009__trung-tam__them-bang-ghi-danh.sql',
        '51b3baad1f10131b3daf157cbd787f35067e5dd8af600e8af5c3a02c7bb79422',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
