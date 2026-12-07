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

-- Module `trung-tam`, khoi M5: bang trung_tam.teacher va trung_tam.teacher_subject (menu Giao vien) - docs/adr/0167 quyet dinh 4, spec/trung-tam-day-them/giao-vien/business-rules.md §5.
-- Cot user_id (uuid, id tran toi core.app_user, KHONG FK) chua dung: chua cho giao vien co dang nhap (Q-01, GV-BR-05).
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem 0002).
-- Cot xmin (token dong thoi) la cot he thong cua PostgreSQL nen khong co trong CREATE TABLE.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121150529_ThemBangGiaoVien') THEN
    CREATE TABLE trung_tam.teacher (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        full_name character varying(200) COLLATE core.vi_vn NOT NULL,
        phone character varying(20),
        status character varying(20) NOT NULL DEFAULT ('active'),
        note character varying(1000),
        user_id uuid,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_teacher PRIMARY KEY (id),
        CONSTRAINT ck_teacher_status CHECK (status IN ('active', 'inactive'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121150529_ThemBangGiaoVien') THEN
    CREATE TABLE trung_tam.teacher_subject (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        teacher_id uuid NOT NULL,
        subject_id uuid NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_teacher_subject PRIMARY KEY (id),
        CONSTRAINT fk_teacher_subject_subject_id FOREIGN KEY (subject_id) REFERENCES trung_tam.subject (id) ON DELETE RESTRICT,
        CONSTRAINT fk_teacher_subject_teacher_id FOREIGN KEY (teacher_id) REFERENCES trung_tam.teacher (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121150529_ThemBangGiaoVien') THEN
    CREATE UNIQUE INDEX ux_teacher_tenant_user_id_active ON trung_tam.teacher (tenant_id, user_id) WHERE user_id IS NOT NULL AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121150529_ThemBangGiaoVien') THEN
    CREATE INDEX ix_teacher_subject_subject_id ON trung_tam.teacher_subject (subject_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121150529_ThemBangGiaoVien') THEN
    CREATE INDEX ix_teacher_subject_teacher_id ON trung_tam.teacher_subject (teacher_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121150529_ThemBangGiaoVien') THEN
    CREATE UNIQUE INDEX ux_teacher_subject_tenant_pair_active ON trung_tam.teacher_subject (tenant_id, teacher_id, subject_id) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121150529_ThemBangGiaoVien') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261121150529_ThemBangGiaoVien', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0005__trung-tam__them-bang-giao-vien.sql',
        'c29270abb90e8c7a837ab40522abc1670eb191d56cca47e94e430e239d0af92c',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
