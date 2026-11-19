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

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM core.__ef_migrations_history WHERE "migration_id" = '20261118033500_DichQuyenSangManHinhVaThaoTac') THEN
    INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('8f1e0000-0000-7000-8000-000000000006', 'core.audit',  'resource.core.audit',  NULL, 40,  false, now(), 'system', now(), 'system'),
        ('8f1e0000-0000-7000-8000-000000000007', 'core.tenant', 'resource.core.tenant', NULL, 100, false, now(), 'system', now(), 'system')
    ON CONFLICT (key) DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM core.__ef_migrations_history WHERE "migration_id" = '20261118033500_DichQuyenSangManHinhVaThaoTac') THEN
    INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('8f1e0001-0000-7000-8000-00000000000e', 'core.user.create',      'core.user',   'create',      'permission.core.user.create',      true, 20, false, now(), 'system', now(), 'system'),
        ('8f1e0001-0000-7000-8000-00000000000f', 'core.user.update',      'core.user',   'update',      'permission.core.user.update',      true, 25, false, now(), 'system', now(), 'system'),
        ('8f1e0001-0000-7000-8000-000000000010', 'core.user.assign-role', 'core.user',   'assign-role', 'permission.core.user.assign-role', true, 60, false, now(), 'system', now(), 'system'),
        ('8f1e0001-0000-7000-8000-000000000011', 'core.role.create',      'core.role',   'create',      'permission.core.role.create',      true, 20, false, now(), 'system', now(), 'system'),
        ('8f1e0001-0000-7000-8000-000000000012', 'core.role.update',      'core.role',   'update',      'permission.core.role.update',      true, 30, false, now(), 'system', now(), 'system'),
        ('8f1e0001-0000-7000-8000-000000000013', 'core.role.delete',      'core.role',   'delete',      'permission.core.role.delete',      true, 40, false, now(), 'system', now(), 'system'),
        ('8f1e0001-0000-7000-8000-000000000014', 'core.role.grant',       'core.role',   'grant',       'permission.core.role.grant',       true, 50, false, now(), 'system', now(), 'system'),
        ('8f1e0001-0000-7000-8000-000000000015', 'core.audit.read',       'core.audit',  'read',        'permission.core.audit.read',       true, 10, false, now(), 'system', now(), 'system'),
        ('8f1e0001-0000-7000-8000-000000000016', 'core.tenant.manage',    'core.tenant', 'manage',      'permission.core.tenant.manage',    true, 10, false, now(), 'system', now(), 'system')
    ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM core.__ef_migrations_history WHERE "migration_id" = '20261118033500_DichQuyenSangManHinhVaThaoTac') THEN
    INSERT INTO core.role_permission (id, tenant_id, role_id, permission_id, is_deleted, created_at, created_by, updated_at, updated_by)
    SELECT gen_random_uuid(), rp.tenant_id, rp.role_id, newp.id, false, now(), 'system', now(), 'system'
    FROM core.role_permission rp
    JOIN core.permission oldp ON oldp.id = rp.permission_id AND oldp.is_deleted = false
    JOIN (VALUES
            ('core.user.write',       'core.user.create'),
            ('core.user.write',       'core.user.update'),
            ('core.user.role.assign', 'core.user.assign-role'),
            ('core.role.write',       'core.role.create'),
            ('core.role.write',       'core.role.update'),
            ('core.role.write',       'core.role.delete'),
            ('core.permission.read',  'core.role.read'),
            ('core.permission.write', 'core.role.grant')
         ) AS m (old_code, new_code) ON m.old_code = oldp.code
    JOIN core.permission newp ON newp.code = m.new_code AND newp.is_deleted = false
    WHERE rp.is_deleted = false
      AND NOT EXISTS (
          SELECT 1 FROM core.role_permission ex
          WHERE ex.tenant_id = rp.tenant_id AND ex.role_id = rp.role_id
            AND ex.permission_id = newp.id AND ex.is_deleted = false);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM core.__ef_migrations_history WHERE "migration_id" = '20261118033500_DichQuyenSangManHinhVaThaoTac') THEN
    UPDATE core.role_permission rp
    SET is_deleted = true, updated_at = now(), updated_by = 'system'
    FROM core.permission p
    WHERE p.id = rp.permission_id AND rp.is_deleted = false
      AND p.code IN ('core.user.write', 'core.user.role.assign', 'core.role.write',
                     'core.permission.read', 'core.permission.write', 'core.menu.read', 'core.menu.write');
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM core.__ef_migrations_history WHERE "migration_id" = '20261118033500_DichQuyenSangManHinhVaThaoTac') THEN
    UPDATE core.menu_item
    SET is_deleted = true, updated_at = now(), updated_by = 'system'
    WHERE code = 'quan-tri-phan-quyen' AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM core.__ef_migrations_history WHERE "migration_id" = '20261118033500_DichQuyenSangManHinhVaThaoTac') THEN
    UPDATE core.menu_item
    SET required_permission_id = (SELECT id FROM core.permission WHERE code = 'core.tenant.manage' AND is_deleted = false),
        updated_at = now(), updated_by = 'system'
    WHERE code = 'he-thong-don-vi' AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM core.__ef_migrations_history WHERE "migration_id" = '20261118033500_DichQuyenSangManHinhVaThaoTac') THEN
    UPDATE core.permission SET is_deleted = true, updated_at = now(), updated_by = 'system' WHERE code IN ('core.user.write', 'core.user.role.assign', 'core.role.write', 'core.permission.read', 'core.permission.write', 'core.menu.read', 'core.menu.write') AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM core.__ef_migrations_history WHERE "migration_id" = '20261118033500_DichQuyenSangManHinhVaThaoTac') THEN
    UPDATE core.permission_resource SET is_deleted = true, updated_at = now(), updated_by = 'system' WHERE key IN ('core.user.role', 'core.permission', 'core.menu') AND is_deleted = false;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM core.__ef_migrations_history WHERE "migration_id" = '20261118033500_DichQuyenSangManHinhVaThaoTac') THEN
    INSERT INTO core.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261118033500_DichQuyenSangManHinhVaThaoTac', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0013__core__dich-quyen-sang-man-hinh-va-thao-tac.sql',
        '16de53eb4dae53423ed4cfa4e118ccaa1ffc5770820f941524e13f6824333892',
        'core',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
