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

-- Module `nong-nghiep`, pha 4 (luong C; sau 0017): khoa quyen cua MOI man trong spec pha 4 - 4 tai nguyen, 16 khoa - docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md
-- quyet dinh 2.3 (khoa quyen theo pha), docs/adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md quyet dinh 4.1 (luot nen cua pha).
-- Tai nguyen: procurement-plans, harvests, purchase-orders, sale-requests; thao tac rieng: confirm (chot, hoan thanh ke hoach thu mua; xac nhan, tu choi yeu cau ban hang), complete (hoan thanh phieu thu mua). Thu hoach chi co read (ban dau chi xem).
-- Mot migration TIEN, chi INSERT ... ON CONFLICT DO NOTHING vao core.permission_resource, core.permission (ngoai le co ten cua luat E6, nhu 0002, 0007); id co dinh day 6e6e0000-... (tai nguyen), 6e6e0001-... (khoa) tu 0x400 (dai cua luong C).
-- KHONG gan quyen cho vai tro nao: module khong seed vai tro - quan tri don vi tu cap o man Vai tro. Can script 0001 cua module da ap (schema nong_nghiep, bang lich su migration) va script Core da ap (hai bang dich, index ux_permission_code_active).
-- Chua tao bang nao: bang thu mua, thu hoach o 0022.
-- DOI SO SCRIPT KHI HOP NHAT: luong C dung dai 0021-0025 (luong A 0011-0015, luong B 0016-0020); neu phien chinh danh so lien tuc thi doi ten tep va tinh lai checksum (script-runbook.md 3.2).

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129100000_SeedKhoaQuyenNongNghiepPha4') THEN
    INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('6e6e0000-0000-7000-8000-000000000400', 'nong-nghiep.procurement-plans', 'resource.nong-nghiep.procurement-plans', 'nong-nghiep', 600, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000401', 'nong-nghiep.harvests', 'resource.nong-nghiep.harvests', 'nong-nghiep', 610, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000402', 'nong-nghiep.purchase-orders', 'resource.nong-nghiep.purchase-orders', 'nong-nghiep', 620, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000403', 'nong-nghiep.sale-requests', 'resource.nong-nghiep.sale-requests', 'nong-nghiep', 630, false, now(), 'system', now(), 'system')
    ON CONFLICT (key) DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129100000_SeedKhoaQuyenNongNghiepPha4') THEN
    INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('6e6e0001-0000-7000-8000-000000000400', 'nong-nghiep.procurement-plans.read', 'nong-nghiep.procurement-plans', 'read', 'permission.nong-nghiep.procurement-plans.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000401', 'nong-nghiep.procurement-plans.create', 'nong-nghiep.procurement-plans', 'create', 'permission.nong-nghiep.procurement-plans.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000402', 'nong-nghiep.procurement-plans.update', 'nong-nghiep.procurement-plans', 'update', 'permission.nong-nghiep.procurement-plans.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000403', 'nong-nghiep.procurement-plans.delete', 'nong-nghiep.procurement-plans', 'delete', 'permission.nong-nghiep.procurement-plans.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000404', 'nong-nghiep.procurement-plans.export', 'nong-nghiep.procurement-plans', 'export', 'permission.nong-nghiep.procurement-plans.export', true, 50, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000405', 'nong-nghiep.procurement-plans.confirm', 'nong-nghiep.procurement-plans', 'confirm', 'permission.nong-nghiep.procurement-plans.confirm', true, 190, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000406', 'nong-nghiep.harvests.read', 'nong-nghiep.harvests', 'read', 'permission.nong-nghiep.harvests.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000407', 'nong-nghiep.purchase-orders.read', 'nong-nghiep.purchase-orders', 'read', 'permission.nong-nghiep.purchase-orders.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000408', 'nong-nghiep.purchase-orders.create', 'nong-nghiep.purchase-orders', 'create', 'permission.nong-nghiep.purchase-orders.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000409', 'nong-nghiep.purchase-orders.update', 'nong-nghiep.purchase-orders', 'update', 'permission.nong-nghiep.purchase-orders.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000040a', 'nong-nghiep.purchase-orders.delete', 'nong-nghiep.purchase-orders', 'delete', 'permission.nong-nghiep.purchase-orders.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000040b', 'nong-nghiep.purchase-orders.export', 'nong-nghiep.purchase-orders', 'export', 'permission.nong-nghiep.purchase-orders.export', true, 50, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000040c', 'nong-nghiep.purchase-orders.complete', 'nong-nghiep.purchase-orders', 'complete', 'permission.nong-nghiep.purchase-orders.complete', true, 200, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000040d', 'nong-nghiep.sale-requests.read', 'nong-nghiep.sale-requests', 'read', 'permission.nong-nghiep.sale-requests.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000040e', 'nong-nghiep.sale-requests.create', 'nong-nghiep.sale-requests', 'create', 'permission.nong-nghiep.sale-requests.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000040f', 'nong-nghiep.sale-requests.confirm', 'nong-nghiep.sale-requests', 'confirm', 'permission.nong-nghiep.sale-requests.confirm', true, 190, false, now(), 'system', now(), 'system')
    ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129100000_SeedKhoaQuyenNongNghiepPha4') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261129100000_SeedKhoaQuyenNongNghiepPha4', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0021__nong-nghiep__seed-khoa-quyen-pha-4.sql',
        '458fd0dbd10b47fd7e46193db6da46374ca6c13610c3f7230c3a74b7d85da496',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
