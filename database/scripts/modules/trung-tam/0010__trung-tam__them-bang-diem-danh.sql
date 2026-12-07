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

-- Module `trung-tam`, khoi M9: bang trung_tam.class_session (buoi hoc) va trung_tam.attendance (diem danh, menu Diem danh) - docs/adr/0167 quyet dinh 4, spec/trung-tam-day-them/diem-danh/business-rules.md §5.
-- Can script 0006 (class) va 0009 (enrollment) da ap: class_session co khoa ngoai toi class, attendance toi enrollment va class_session. Khong cot nao mang COLLATE nen khong phai sua tay sau khi EF sinh.
-- Unique ux_class_session_tenant_class_date_active: moi lop toi da MOT buoi moi ngay - DD-BR-02. Unique ux_attendance_tenant_session_enrollment_active: moi ghi danh toi da mot dong diem danh trong mot buoi - DD-BR-02.
-- Ca hai deu gom tenant_id va menh de is_deleted = false (hau to _active, erd.md §1). Khong ghi gi vao bang core: khoa quyen attendance da co o script 0001.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121155550_ThemBangDiemDanh') THEN
    CREATE TABLE trung_tam.class_session (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        class_id uuid NOT NULL,
        session_date date NOT NULL,
        note character varying(500),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_class_session PRIMARY KEY (id),
        CONSTRAINT fk_class_session_class_id FOREIGN KEY (class_id) REFERENCES trung_tam.class (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121155550_ThemBangDiemDanh') THEN
    CREATE TABLE trung_tam.attendance (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        session_id uuid NOT NULL,
        enrollment_id uuid NOT NULL,
        status character varying(20) NOT NULL,
        note character varying(500),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_attendance PRIMARY KEY (id),
        CONSTRAINT ck_attendance_status CHECK (status IN ('present', 'excused', 'unexcused')),
        CONSTRAINT fk_attendance_enrollment_id FOREIGN KEY (enrollment_id) REFERENCES trung_tam.enrollment (id) ON DELETE RESTRICT,
        CONSTRAINT fk_attendance_session_id FOREIGN KEY (session_id) REFERENCES trung_tam.class_session (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121155550_ThemBangDiemDanh') THEN
    CREATE INDEX ix_attendance_enrollment_id ON trung_tam.attendance (enrollment_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121155550_ThemBangDiemDanh') THEN
    CREATE INDEX ix_attendance_session_id ON trung_tam.attendance (session_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121155550_ThemBangDiemDanh') THEN
    CREATE INDEX ix_attendance_tenant_enrollment ON trung_tam.attendance (tenant_id, enrollment_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121155550_ThemBangDiemDanh') THEN
    CREATE UNIQUE INDEX ux_attendance_tenant_session_enrollment_active ON trung_tam.attendance (tenant_id, session_id, enrollment_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121155550_ThemBangDiemDanh') THEN
    CREATE INDEX ix_class_session_class_id ON trung_tam.class_session (class_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121155550_ThemBangDiemDanh') THEN
    CREATE UNIQUE INDEX ux_class_session_tenant_class_date_active ON trung_tam.class_session (tenant_id, class_id, session_date) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121155550_ThemBangDiemDanh') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261121155550_ThemBangDiemDanh', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0010__trung-tam__them-bang-diem-danh.sql',
        'c7eb2f758f9d8223e5d71c2e4afeec0d44fe75d428ca5f1214594f017006d7d2',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
