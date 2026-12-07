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

-- Module `trung-tam`, khoi M6: bang trung_tam.class va trung_tam.class_schedule (menu Lop hoc) - docs/adr/0167 quyet dinh 4, spec/trung-tam-day-them/lop-hoc/business-rules.md §5.
-- Ten bang `class` giu nguyen (Q-29, ADR-0167 quyet dinh 3): `class` khong phai tu khoa danh rieng cua PostgreSQL, khong can ngoac kep.
-- Lop KHONG co phong: khong cot room_id, khong khoa ngoai toi room (nguoi dung chot 21/11/2026, di truoc spec).
-- Can script 0003 (subject) va 0005 (teacher) da ap: class co khoa ngoai toi hai bang do. Bang class_fee o script 0007.
-- Sua tay sau khi EF sinh: COLLATE "core.vi_vn" -> COLLATE core.vi_vn (EF bao nhay kep ca ten co schema; xem 0002).
-- Cot xmin (token dong thoi) cua class la cot he thong cua PostgreSQL nen khong co trong CREATE TABLE.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152900_ThemBangLopHoc') THEN
    CREATE TABLE trung_tam.class (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        name character varying(200) COLLATE core.vi_vn NOT NULL,
        subject_id uuid NOT NULL,
        teacher_id uuid,
        start_date date NOT NULL,
        end_date date,
        note character varying(1000),
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_class PRIMARY KEY (id),
        CONSTRAINT ck_class_dates CHECK (end_date IS NULL OR end_date >= start_date),
        CONSTRAINT fk_class_subject_id FOREIGN KEY (subject_id) REFERENCES trung_tam.subject (id) ON DELETE RESTRICT,
        CONSTRAINT fk_class_teacher_id FOREIGN KEY (teacher_id) REFERENCES trung_tam.teacher (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152900_ThemBangLopHoc') THEN
    CREATE TABLE trung_tam.class_schedule (
        id uuid NOT NULL,
        tenant_id uuid NOT NULL,
        class_id uuid NOT NULL,
        day_of_week smallint NOT NULL,
        start_time time without time zone NOT NULL,
        end_time time without time zone NOT NULL,
        created_by character varying(100),
        updated_by character varying(100),
        created_at timestamp with time zone,
        updated_at timestamp with time zone,
        is_deleted boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT pk_class_schedule PRIMARY KEY (id),
        CONSTRAINT ck_class_schedule_day CHECK (day_of_week BETWEEN 1 AND 7),
        CONSTRAINT ck_class_schedule_time CHECK (end_time > start_time),
        CONSTRAINT fk_class_schedule_class_id FOREIGN KEY (class_id) REFERENCES trung_tam.class (id) ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152900_ThemBangLopHoc') THEN
    CREATE INDEX ix_class_subject_id ON trung_tam.class (subject_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152900_ThemBangLopHoc') THEN
    CREATE INDEX ix_class_teacher_id ON trung_tam.class (teacher_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152900_ThemBangLopHoc') THEN
    CREATE INDEX ix_class_tenant_subject ON trung_tam.class (tenant_id, subject_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152900_ThemBangLopHoc') THEN
    CREATE INDEX ix_class_schedule_class_id ON trung_tam.class_schedule (class_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152900_ThemBangLopHoc') THEN
    CREATE UNIQUE INDEX ux_class_schedule_tenant_cls_day_start_active ON trung_tam.class_schedule (tenant_id, class_id, day_of_week, start_time) WHERE is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121152900_ThemBangLopHoc') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261121152900_ThemBangLopHoc', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0006__trung-tam__them-bang-lop-hoc.sql',
        '11ac88c843f76348abe6910dbb924c2293c4e69fdd182d6f9707c51debe4a45c',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
