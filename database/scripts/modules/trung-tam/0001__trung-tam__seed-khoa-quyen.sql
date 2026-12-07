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

-- Module `trung-tam`: khoa quyen cua ca module vao core.permission_resource, core.permission — docs/adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md
-- quyet dinh 4, 5. Schema trung_tam va bang lich su migration (khoi mo dau cua EF --idempotent) dat SAU khoi tu chan: schema thuoc chu schema core.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'trung_tam') THEN
        CREATE SCHEMA trung_tam;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS trung_tam.__ef_migrations_history (
    migration_id character varying(150) NOT NULL,
    product_version character varying(32) NOT NULL,
    CONSTRAINT pk___ef_migrations_history PRIMARY KEY (migration_id)
);

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121143301_SeedKhoaQuyenTrungTam') THEN
    INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('7c1a0000-0000-7000-8000-000000000001', 'trung-tam.students', 'resource.trung-tam.students', 'trung-tam', 100, false, now(), 'system', now(), 'system'),
        ('7c1a0000-0000-7000-8000-000000000002', 'trung-tam.teachers', 'resource.trung-tam.teachers', 'trung-tam', 110, false, now(), 'system', now(), 'system'),
        ('7c1a0000-0000-7000-8000-000000000003', 'trung-tam.subjects', 'resource.trung-tam.subjects', 'trung-tam', 120, false, now(), 'system', now(), 'system'),
        ('7c1a0000-0000-7000-8000-000000000004', 'trung-tam.rooms', 'resource.trung-tam.rooms', 'trung-tam', 130, false, now(), 'system', now(), 'system'),
        ('7c1a0000-0000-7000-8000-000000000005', 'trung-tam.classes', 'resource.trung-tam.classes', 'trung-tam', 140, false, now(), 'system', now(), 'system'),
        ('7c1a0000-0000-7000-8000-000000000006', 'trung-tam.enrollments', 'resource.trung-tam.enrollments', 'trung-tam', 150, false, now(), 'system', now(), 'system'),
        ('7c1a0000-0000-7000-8000-000000000007', 'trung-tam.attendance', 'resource.trung-tam.attendance', 'trung-tam', 160, false, now(), 'system', now(), 'system'),
        ('7c1a0000-0000-7000-8000-000000000008', 'trung-tam.receivables', 'resource.trung-tam.receivables', 'trung-tam', 170, false, now(), 'system', now(), 'system'),
        ('7c1a0000-0000-7000-8000-000000000009', 'trung-tam.payments', 'resource.trung-tam.payments', 'trung-tam', 180, false, now(), 'system', now(), 'system'),
        ('7c1a0000-0000-7000-8000-00000000000a', 'trung-tam.reports', 'resource.trung-tam.reports', 'trung-tam', 190, false, now(), 'system', now(), 'system')
    ON CONFLICT (key) DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121143301_SeedKhoaQuyenTrungTam') THEN
    INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('7c1a0001-0000-7000-8000-000000000001', 'trung-tam.students.read', 'trung-tam.students', 'read', 'permission.trung-tam.students.read', true, 10, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000002', 'trung-tam.students.create', 'trung-tam.students', 'create', 'permission.trung-tam.students.create', true, 20, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000003', 'trung-tam.students.update', 'trung-tam.students', 'update', 'permission.trung-tam.students.update', true, 30, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000004', 'trung-tam.students.delete', 'trung-tam.students', 'delete', 'permission.trung-tam.students.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000005', 'trung-tam.students.export', 'trung-tam.students', 'export', 'permission.trung-tam.students.export', true, 50, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000006', 'trung-tam.students.import', 'trung-tam.students', 'import', 'permission.trung-tam.students.import', true, 60, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000007', 'trung-tam.teachers.read', 'trung-tam.teachers', 'read', 'permission.trung-tam.teachers.read', true, 10, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000008', 'trung-tam.teachers.create', 'trung-tam.teachers', 'create', 'permission.trung-tam.teachers.create', true, 20, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000009', 'trung-tam.teachers.update', 'trung-tam.teachers', 'update', 'permission.trung-tam.teachers.update', true, 30, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000000a', 'trung-tam.teachers.delete', 'trung-tam.teachers', 'delete', 'permission.trung-tam.teachers.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000000b', 'trung-tam.subjects.read', 'trung-tam.subjects', 'read', 'permission.trung-tam.subjects.read', true, 10, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000000c', 'trung-tam.subjects.create', 'trung-tam.subjects', 'create', 'permission.trung-tam.subjects.create', true, 20, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000000d', 'trung-tam.subjects.update', 'trung-tam.subjects', 'update', 'permission.trung-tam.subjects.update', true, 30, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000000e', 'trung-tam.subjects.delete', 'trung-tam.subjects', 'delete', 'permission.trung-tam.subjects.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000000f', 'trung-tam.rooms.read', 'trung-tam.rooms', 'read', 'permission.trung-tam.rooms.read', true, 10, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000010', 'trung-tam.rooms.create', 'trung-tam.rooms', 'create', 'permission.trung-tam.rooms.create', true, 20, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000011', 'trung-tam.rooms.update', 'trung-tam.rooms', 'update', 'permission.trung-tam.rooms.update', true, 30, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000012', 'trung-tam.rooms.delete', 'trung-tam.rooms', 'delete', 'permission.trung-tam.rooms.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000013', 'trung-tam.classes.read', 'trung-tam.classes', 'read', 'permission.trung-tam.classes.read', true, 10, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000014', 'trung-tam.classes.create', 'trung-tam.classes', 'create', 'permission.trung-tam.classes.create', true, 20, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000015', 'trung-tam.classes.update', 'trung-tam.classes', 'update', 'permission.trung-tam.classes.update', true, 30, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000016', 'trung-tam.classes.delete', 'trung-tam.classes', 'delete', 'permission.trung-tam.classes.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000017', 'trung-tam.classes.export', 'trung-tam.classes', 'export', 'permission.trung-tam.classes.export', true, 50, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000018', 'trung-tam.classes.set-fee', 'trung-tam.classes', 'set-fee', 'permission.trung-tam.classes.set-fee', true, 70, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000019', 'trung-tam.enrollments.read', 'trung-tam.enrollments', 'read', 'permission.trung-tam.enrollments.read', true, 10, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000001a', 'trung-tam.enrollments.create', 'trung-tam.enrollments', 'create', 'permission.trung-tam.enrollments.create', true, 20, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000001b', 'trung-tam.enrollments.update', 'trung-tam.enrollments', 'update', 'permission.trung-tam.enrollments.update', true, 30, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000001c', 'trung-tam.enrollments.delete', 'trung-tam.enrollments', 'delete', 'permission.trung-tam.enrollments.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000001d', 'trung-tam.attendance.read', 'trung-tam.attendance', 'read', 'permission.trung-tam.attendance.read', true, 10, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000001e', 'trung-tam.attendance.create', 'trung-tam.attendance', 'create', 'permission.trung-tam.attendance.create', true, 20, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000001f', 'trung-tam.attendance.update', 'trung-tam.attendance', 'update', 'permission.trung-tam.attendance.update', true, 30, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000020', 'trung-tam.receivables.read', 'trung-tam.receivables', 'read', 'permission.trung-tam.receivables.read', true, 10, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000021', 'trung-tam.receivables.create', 'trung-tam.receivables', 'create', 'permission.trung-tam.receivables.create', true, 20, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000022', 'trung-tam.receivables.update', 'trung-tam.receivables', 'update', 'permission.trung-tam.receivables.update', true, 30, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000023', 'trung-tam.receivables.delete', 'trung-tam.receivables', 'delete', 'permission.trung-tam.receivables.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000024', 'trung-tam.receivables.export', 'trung-tam.receivables', 'export', 'permission.trung-tam.receivables.export', true, 50, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000025', 'trung-tam.receivables.mark-paid', 'trung-tam.receivables', 'mark-paid', 'permission.trung-tam.receivables.mark-paid', true, 70, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000026', 'trung-tam.payments.read', 'trung-tam.payments', 'read', 'permission.trung-tam.payments.read', true, 10, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000027', 'trung-tam.payments.create', 'trung-tam.payments', 'create', 'permission.trung-tam.payments.create', true, 20, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000028', 'trung-tam.payments.delete', 'trung-tam.payments', 'delete', 'permission.trung-tam.payments.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-000000000029', 'trung-tam.reports.read', 'trung-tam.reports', 'read', 'permission.trung-tam.reports.read', true, 10, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000002a', 'trung-tam.reports.export', 'trung-tam.reports', 'export', 'permission.trung-tam.reports.export', true, 50, false, now(), 'system', now(), 'system')
    ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121143301_SeedKhoaQuyenTrungTam') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261121143301_SeedKhoaQuyenTrungTam', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0001__trung-tam__seed-khoa-quyen.sql',
        'b0a5345ea685e7081fea4b12b40ca63f9e2df5c0faab3cfceeb660ba27d99b06',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
