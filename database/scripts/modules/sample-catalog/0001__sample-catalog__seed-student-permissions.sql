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

-- Module mau `sample-catalog` vao bang quyen — docs/adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md
-- quyet dinh 7. CHI CHO BAN DEV: man `Hoc sinh` (sample-catalog.students) cung sau thao tac chuan, de bang quyen cua vai tro co
-- mot man cua module de thu. Khong migration, khong C#: module mau khong co BE. Khong nguon C# nao khai cac khoa nay nen phep kiem
-- khoi dong va cong B7 khong thay chung; bang quyen thay vi hang dung tu database.
-- Du an ha nguon xoa script nay cung module: docs/quy-uoc/repo-artifact.md §15.6.
-- Idempotent: ON CONFLICT DO NOTHING (lap nguyen van vi tu cua index mot phan ux_permission_code_active), id co dinh.
INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
VALUES
    ('5a3c0000-0000-7000-8000-000000000001', 'sample-catalog.students', 'resource.sample-catalog.students', 'sample-catalog', 100, false, now(), 'system', now(), 'system')
ON CONFLICT (key) DO NOTHING;

INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
VALUES
    ('5a3c0001-0000-7000-8000-000000000001', 'sample-catalog.students.read',   'sample-catalog.students', 'read',   'permission.sample-catalog.students.read',   true, 10, false, now(), 'system', now(), 'system'),
    ('5a3c0001-0000-7000-8000-000000000002', 'sample-catalog.students.create', 'sample-catalog.students', 'create', 'permission.sample-catalog.students.create', true, 20, false, now(), 'system', now(), 'system'),
    ('5a3c0001-0000-7000-8000-000000000003', 'sample-catalog.students.update', 'sample-catalog.students', 'update', 'permission.sample-catalog.students.update', true, 30, false, now(), 'system', now(), 'system'),
    ('5a3c0001-0000-7000-8000-000000000004', 'sample-catalog.students.delete', 'sample-catalog.students', 'delete', 'permission.sample-catalog.students.delete', true, 40, false, now(), 'system', now(), 'system'),
    ('5a3c0001-0000-7000-8000-000000000005', 'sample-catalog.students.export', 'sample-catalog.students', 'export', 'permission.sample-catalog.students.export', true, 50, false, now(), 'system', now(), 'system'),
    ('5a3c0001-0000-7000-8000-000000000006', 'sample-catalog.students.import', 'sample-catalog.students', 'import', 'permission.sample-catalog.students.import', true, 60, false, now(), 'system', now(), 'system')
ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0001__sample-catalog__seed-student-permissions.sql',
        '928d145f8a4f87f74113d4d2465bb42ff0bc870ec44d79dd5453d13d06cf2ecb',
        'sample-catalog',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
