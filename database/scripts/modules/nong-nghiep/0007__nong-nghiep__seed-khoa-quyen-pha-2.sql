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

-- Module `nong-nghiep`, pha 2 (sau 0006): khoa quyen cua MOI man trong spec pha 2 - 8 tai nguyen, 31 khoa - docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md
-- quyet dinh 2.3 (khoa quyen theo pha), docs/adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md quyet dinh 4.1 (luot nen cua pha).
-- Tai nguyen: production-processes, disease-regulations, seasons, production-plans, cost-plans, tasks, disease-diaries, yield-forecasts; thao tac rieng: library, update-status, launch, transition, assign, report, approve, close.
-- Mot migration TIEN, chi INSERT ... ON CONFLICT DO NOTHING vao core.permission_resource, core.permission (ngoai le co ten cua luat E6, nhu 0002); id co dinh day 6e6e0000-... (tai nguyen, noi tiep tu 0x12), 6e6e0001-... (khoa, noi tiep tu 0x68).
-- KHONG gan quyen cho vai tro nao: module khong seed vai tro - quan tri don vi tu cap o man Vai tro. Can script 0001 cua module da ap (schema nong_nghiep, bang lich su migration) va script Core da ap (hai bang dich, index ux_permission_code_active).
-- Chua tao bang nao: bang quy trinh va quy dinh o 0008; bang mua vu, ke hoach, cong viec, nhat ky, du bao o cac luot sau cua pha 2.

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128140000_SeedKhoaQuyenNongNghiepPha2') THEN
    INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('6e6e0000-0000-7000-8000-000000000012', 'nong-nghiep.production-processes', 'resource.nong-nghiep.production-processes', 'nong-nghiep', 470, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000013', 'nong-nghiep.disease-regulations', 'resource.nong-nghiep.disease-regulations', 'nong-nghiep', 480, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000014', 'nong-nghiep.seasons', 'resource.nong-nghiep.seasons', 'nong-nghiep', 490, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000015', 'nong-nghiep.production-plans', 'resource.nong-nghiep.production-plans', 'nong-nghiep', 500, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000016', 'nong-nghiep.cost-plans', 'resource.nong-nghiep.cost-plans', 'nong-nghiep', 510, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000017', 'nong-nghiep.tasks', 'resource.nong-nghiep.tasks', 'nong-nghiep', 520, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000018', 'nong-nghiep.disease-diaries', 'resource.nong-nghiep.disease-diaries', 'nong-nghiep', 530, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000019', 'nong-nghiep.yield-forecasts', 'resource.nong-nghiep.yield-forecasts', 'nong-nghiep', 540, false, now(), 'system', now(), 'system')
    ON CONFLICT (key) DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128140000_SeedKhoaQuyenNongNghiepPha2') THEN
    INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('6e6e0001-0000-7000-8000-000000000068', 'nong-nghiep.production-processes.read', 'nong-nghiep.production-processes', 'read', 'permission.nong-nghiep.production-processes.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000069', 'nong-nghiep.production-processes.create', 'nong-nghiep.production-processes', 'create', 'permission.nong-nghiep.production-processes.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000006a', 'nong-nghiep.production-processes.update', 'nong-nghiep.production-processes', 'update', 'permission.nong-nghiep.production-processes.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000006b', 'nong-nghiep.production-processes.delete', 'nong-nghiep.production-processes', 'delete', 'permission.nong-nghiep.production-processes.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000006c', 'nong-nghiep.production-processes.library', 'nong-nghiep.production-processes', 'library', 'permission.nong-nghiep.production-processes.library', true, 70, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000006d', 'nong-nghiep.disease-regulations.read', 'nong-nghiep.disease-regulations', 'read', 'permission.nong-nghiep.disease-regulations.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000006e', 'nong-nghiep.disease-regulations.create', 'nong-nghiep.disease-regulations', 'create', 'permission.nong-nghiep.disease-regulations.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000006f', 'nong-nghiep.disease-regulations.update', 'nong-nghiep.disease-regulations', 'update', 'permission.nong-nghiep.disease-regulations.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000070', 'nong-nghiep.disease-regulations.delete', 'nong-nghiep.disease-regulations', 'delete', 'permission.nong-nghiep.disease-regulations.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000071', 'nong-nghiep.disease-regulations.update-status', 'nong-nghiep.disease-regulations', 'update-status', 'permission.nong-nghiep.disease-regulations.update-status', true, 80, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000072', 'nong-nghiep.seasons.read', 'nong-nghiep.seasons', 'read', 'permission.nong-nghiep.seasons.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000073', 'nong-nghiep.seasons.create', 'nong-nghiep.seasons', 'create', 'permission.nong-nghiep.seasons.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000074', 'nong-nghiep.seasons.update', 'nong-nghiep.seasons', 'update', 'permission.nong-nghiep.seasons.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000075', 'nong-nghiep.seasons.delete', 'nong-nghiep.seasons', 'delete', 'permission.nong-nghiep.seasons.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000076', 'nong-nghiep.seasons.launch', 'nong-nghiep.seasons', 'launch', 'permission.nong-nghiep.seasons.launch', true, 90, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000077', 'nong-nghiep.seasons.transition', 'nong-nghiep.seasons', 'transition', 'permission.nong-nghiep.seasons.transition', true, 100, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000078', 'nong-nghiep.seasons.assign', 'nong-nghiep.seasons', 'assign', 'permission.nong-nghiep.seasons.assign', true, 110, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000079', 'nong-nghiep.production-plans.read', 'nong-nghiep.production-plans', 'read', 'permission.nong-nghiep.production-plans.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000007a', 'nong-nghiep.cost-plans.read', 'nong-nghiep.cost-plans', 'read', 'permission.nong-nghiep.cost-plans.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000007b', 'nong-nghiep.tasks.read', 'nong-nghiep.tasks', 'read', 'permission.nong-nghiep.tasks.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000007c', 'nong-nghiep.tasks.create', 'nong-nghiep.tasks', 'create', 'permission.nong-nghiep.tasks.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000007d', 'nong-nghiep.tasks.update', 'nong-nghiep.tasks', 'update', 'permission.nong-nghiep.tasks.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000007e', 'nong-nghiep.tasks.report', 'nong-nghiep.tasks', 'report', 'permission.nong-nghiep.tasks.report', true, 120, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000007f', 'nong-nghiep.tasks.approve', 'nong-nghiep.tasks', 'approve', 'permission.nong-nghiep.tasks.approve', true, 130, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000080', 'nong-nghiep.disease-diaries.read', 'nong-nghiep.disease-diaries', 'read', 'permission.nong-nghiep.disease-diaries.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000081', 'nong-nghiep.disease-diaries.create', 'nong-nghiep.disease-diaries', 'create', 'permission.nong-nghiep.disease-diaries.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000082', 'nong-nghiep.yield-forecasts.read', 'nong-nghiep.yield-forecasts', 'read', 'permission.nong-nghiep.yield-forecasts.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000083', 'nong-nghiep.yield-forecasts.create', 'nong-nghiep.yield-forecasts', 'create', 'permission.nong-nghiep.yield-forecasts.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000084', 'nong-nghiep.yield-forecasts.update', 'nong-nghiep.yield-forecasts', 'update', 'permission.nong-nghiep.yield-forecasts.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000085', 'nong-nghiep.yield-forecasts.report', 'nong-nghiep.yield-forecasts', 'report', 'permission.nong-nghiep.yield-forecasts.report', true, 120, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000086', 'nong-nghiep.yield-forecasts.close', 'nong-nghiep.yield-forecasts', 'close', 'permission.nong-nghiep.yield-forecasts.close', true, 140, false, now(), 'system', now(), 'system')
    ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261128140000_SeedKhoaQuyenNongNghiepPha2') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261128140000_SeedKhoaQuyenNongNghiepPha2', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0007__nong-nghiep__seed-khoa-quyen-pha-2.sql',
        '212e9f1fc43316a4b26bbdf01eec14024bd956738eb392a4f2567fc5056c03fd',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
