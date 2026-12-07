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

-- Module `nong-nghiep`, pha 3 (sau 0010): khoa quyen cua MOI man trong spec pha 3 - 8 tai nguyen, 35 khoa - docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md
-- quyet dinh 2.3 (khoa quyen theo pha), docs/adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md quyet dinh 4.1 (luot nen cua pha).
-- Tai nguyen: material-warehouse-config, material-warehouses, material-opening-stocks, material-receipts, material-issues, material-transfers, material-stocktakes, material-requisitions; thao tac rieng: post, close, carry-forward, approve.
-- Mot migration TIEN, chi INSERT ... ON CONFLICT DO NOTHING vao core.permission_resource, core.permission (ngoai le co ten cua luat E6, nhu 0007); id co dinh day 6e6e0000-... (tai nguyen, 0x301-0x308), 6e6e0001-... (khoa, 0x301-0x323) - dai cua luot kho vat tu.
-- KHONG gan quyen cho vai tro nao: module khong seed vai tro - quan tri don vi tu cap o man Vai tro; vai tro thu kho can them material-warehouses.read de chon lo (ADR-0180 quyet dinh 8). Can script 0001 cua module da ap (schema nong_nghiep, bang lich su migration) va script Core da ap.
-- Chua tao bang nao: bang cua loi chung tu kho o 0012.

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010000_SeedKhoaQuyenNongNghiepPha3') THEN
    INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('6e6e0000-0000-7000-8000-000000000301', 'nong-nghiep.material-warehouse-config', 'resource.nong-nghiep.material-warehouse-config', 'nong-nghiep', 800, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000302', 'nong-nghiep.material-warehouses', 'resource.nong-nghiep.material-warehouses', 'nong-nghiep', 810, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000303', 'nong-nghiep.material-opening-stocks', 'resource.nong-nghiep.material-opening-stocks', 'nong-nghiep', 820, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000304', 'nong-nghiep.material-receipts', 'resource.nong-nghiep.material-receipts', 'nong-nghiep', 830, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000305', 'nong-nghiep.material-issues', 'resource.nong-nghiep.material-issues', 'nong-nghiep', 840, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000306', 'nong-nghiep.material-transfers', 'resource.nong-nghiep.material-transfers', 'nong-nghiep', 850, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000307', 'nong-nghiep.material-stocktakes', 'resource.nong-nghiep.material-stocktakes', 'nong-nghiep', 860, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000308', 'nong-nghiep.material-requisitions', 'resource.nong-nghiep.material-requisitions', 'nong-nghiep', 870, false, now(), 'system', now(), 'system')
    ON CONFLICT (key) DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010000_SeedKhoaQuyenNongNghiepPha3') THEN
    INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('6e6e0001-0000-7000-8000-000000000301', 'nong-nghiep.material-warehouse-config.read', 'nong-nghiep.material-warehouse-config', 'read', 'permission.nong-nghiep.material-warehouse-config.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000302', 'nong-nghiep.material-warehouse-config.update', 'nong-nghiep.material-warehouse-config', 'update', 'permission.nong-nghiep.material-warehouse-config.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000303', 'nong-nghiep.material-warehouses.read', 'nong-nghiep.material-warehouses', 'read', 'permission.nong-nghiep.material-warehouses.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000304', 'nong-nghiep.material-warehouses.create', 'nong-nghiep.material-warehouses', 'create', 'permission.nong-nghiep.material-warehouses.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000305', 'nong-nghiep.material-warehouses.update', 'nong-nghiep.material-warehouses', 'update', 'permission.nong-nghiep.material-warehouses.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000306', 'nong-nghiep.material-warehouses.delete', 'nong-nghiep.material-warehouses', 'delete', 'permission.nong-nghiep.material-warehouses.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000307', 'nong-nghiep.material-opening-stocks.read', 'nong-nghiep.material-opening-stocks', 'read', 'permission.nong-nghiep.material-opening-stocks.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000308', 'nong-nghiep.material-opening-stocks.create', 'nong-nghiep.material-opening-stocks', 'create', 'permission.nong-nghiep.material-opening-stocks.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000309', 'nong-nghiep.material-opening-stocks.update', 'nong-nghiep.material-opening-stocks', 'update', 'permission.nong-nghiep.material-opening-stocks.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000030a', 'nong-nghiep.material-opening-stocks.delete', 'nong-nghiep.material-opening-stocks', 'delete', 'permission.nong-nghiep.material-opening-stocks.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000030b', 'nong-nghiep.material-opening-stocks.close', 'nong-nghiep.material-opening-stocks', 'close', 'permission.nong-nghiep.material-opening-stocks.close', true, 140, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000030c', 'nong-nghiep.material-opening-stocks.carry-forward', 'nong-nghiep.material-opening-stocks', 'carry-forward', 'permission.nong-nghiep.material-opening-stocks.carry-forward', true, 150, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000030d', 'nong-nghiep.material-receipts.read', 'nong-nghiep.material-receipts', 'read', 'permission.nong-nghiep.material-receipts.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000030e', 'nong-nghiep.material-receipts.create', 'nong-nghiep.material-receipts', 'create', 'permission.nong-nghiep.material-receipts.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000030f', 'nong-nghiep.material-receipts.update', 'nong-nghiep.material-receipts', 'update', 'permission.nong-nghiep.material-receipts.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000310', 'nong-nghiep.material-receipts.delete', 'nong-nghiep.material-receipts', 'delete', 'permission.nong-nghiep.material-receipts.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000311', 'nong-nghiep.material-receipts.post', 'nong-nghiep.material-receipts', 'post', 'permission.nong-nghiep.material-receipts.post', true, 160, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000312', 'nong-nghiep.material-issues.read', 'nong-nghiep.material-issues', 'read', 'permission.nong-nghiep.material-issues.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000313', 'nong-nghiep.material-issues.create', 'nong-nghiep.material-issues', 'create', 'permission.nong-nghiep.material-issues.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000314', 'nong-nghiep.material-issues.update', 'nong-nghiep.material-issues', 'update', 'permission.nong-nghiep.material-issues.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000315', 'nong-nghiep.material-issues.delete', 'nong-nghiep.material-issues', 'delete', 'permission.nong-nghiep.material-issues.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000316', 'nong-nghiep.material-issues.post', 'nong-nghiep.material-issues', 'post', 'permission.nong-nghiep.material-issues.post', true, 160, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000317', 'nong-nghiep.material-transfers.read', 'nong-nghiep.material-transfers', 'read', 'permission.nong-nghiep.material-transfers.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000318', 'nong-nghiep.material-transfers.create', 'nong-nghiep.material-transfers', 'create', 'permission.nong-nghiep.material-transfers.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000319', 'nong-nghiep.material-transfers.update', 'nong-nghiep.material-transfers', 'update', 'permission.nong-nghiep.material-transfers.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000031a', 'nong-nghiep.material-transfers.delete', 'nong-nghiep.material-transfers', 'delete', 'permission.nong-nghiep.material-transfers.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000031b', 'nong-nghiep.material-transfers.post', 'nong-nghiep.material-transfers', 'post', 'permission.nong-nghiep.material-transfers.post', true, 160, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000031c', 'nong-nghiep.material-stocktakes.read', 'nong-nghiep.material-stocktakes', 'read', 'permission.nong-nghiep.material-stocktakes.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000031d', 'nong-nghiep.material-stocktakes.create', 'nong-nghiep.material-stocktakes', 'create', 'permission.nong-nghiep.material-stocktakes.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000031e', 'nong-nghiep.material-stocktakes.update', 'nong-nghiep.material-stocktakes', 'update', 'permission.nong-nghiep.material-stocktakes.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000031f', 'nong-nghiep.material-stocktakes.delete', 'nong-nghiep.material-stocktakes', 'delete', 'permission.nong-nghiep.material-stocktakes.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000320', 'nong-nghiep.material-stocktakes.post', 'nong-nghiep.material-stocktakes', 'post', 'permission.nong-nghiep.material-stocktakes.post', true, 160, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000321', 'nong-nghiep.material-requisitions.read', 'nong-nghiep.material-requisitions', 'read', 'permission.nong-nghiep.material-requisitions.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000322', 'nong-nghiep.material-requisitions.create', 'nong-nghiep.material-requisitions', 'create', 'permission.nong-nghiep.material-requisitions.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000323', 'nong-nghiep.material-requisitions.approve', 'nong-nghiep.material-requisitions', 'approve', 'permission.nong-nghiep.material-requisitions.approve', true, 130, false, now(), 'system', now(), 'system')
    ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129010000_SeedKhoaQuyenNongNghiepPha3') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261129010000_SeedKhoaQuyenNongNghiepPha3', '10.0.14');
    END IF;
END $EF$;


-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0011__nong-nghiep__seed-khoa-quyen-pha-3.sql',
        '7099713f85801dc9a80f150844a810da7110cad0c1b38d658bd8ae8e0af8dcec',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
