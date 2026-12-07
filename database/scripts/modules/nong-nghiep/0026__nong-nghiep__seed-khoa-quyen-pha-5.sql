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

-- Module `nong-nghiep`, pha 5 (kho nong san; sau 0022): khoa quyen cua MOI man trong spec pha 5 - 8 tai nguyen, 37 khoa - docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md
-- quyet dinh 2.3 (khoa quyen theo pha), docs/adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md quyet dinh 4.1 (luot nen cua pha).
-- Tai nguyen: produce-warehouse-config, produce-warehouses, produce-opening-stocks, produce-receipts, produce-issues, produce-transfers, produce-stocktakes, classification (Phan loai san pham);
-- thao tac rieng: close, carry-forward, post, receive-approve (kho nhan duyet, tu choi phieu nhap cho duyet).
-- Mot migration TIEN, chi INSERT ... ON CONFLICT DO NOTHING vao core.permission_resource, core.permission (ngoai le co ten cua luat E6, nhu 0021); id co dinh day 6e6e0000-... (tai nguyen, 0x501-0x508),
-- 6e6e0001-... (khoa, 0x501-0x525) - dai cua luot kho nong san; display_order tai nguyen 900-970.
-- KHONG gan quyen cho vai tro nao: module khong seed vai tro - quan tri don vi tu cap o man Vai tro; vai tro thu kho can them classification.read de chon phan loai va produce-warehouses.read de chon lo (ADR-0180 quyet dinh 8).
-- Can script 0001 cua module da ap (schema nong_nghiep, bang lich su migration) va script Core da ap. Chua tao bang nao: bang va cot cua kho nong san o 0027.
-- DOI SO SCRIPT KHI HOP NHAT: luot kho nong san dung dai 0026-0030; neu phien chinh danh so lien tuc thi doi ten tep va tinh lai checksum (script-runbook.md 3.2).

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150000_SeedKhoaQuyenNongNghiepPha5') THEN
    INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('6e6e0000-0000-7000-8000-000000000501', 'nong-nghiep.produce-warehouse-config', 'resource.nong-nghiep.produce-warehouse-config', 'nong-nghiep', 900, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000502', 'nong-nghiep.produce-warehouses', 'resource.nong-nghiep.produce-warehouses', 'nong-nghiep', 910, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000503', 'nong-nghiep.produce-opening-stocks', 'resource.nong-nghiep.produce-opening-stocks', 'nong-nghiep', 920, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000504', 'nong-nghiep.produce-receipts', 'resource.nong-nghiep.produce-receipts', 'nong-nghiep', 930, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000505', 'nong-nghiep.produce-issues', 'resource.nong-nghiep.produce-issues', 'nong-nghiep', 940, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000506', 'nong-nghiep.produce-transfers', 'resource.nong-nghiep.produce-transfers', 'nong-nghiep', 950, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000507', 'nong-nghiep.produce-stocktakes', 'resource.nong-nghiep.produce-stocktakes', 'nong-nghiep', 960, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-000000000508', 'nong-nghiep.classification', 'resource.nong-nghiep.classification', 'nong-nghiep', 970, false, now(), 'system', now(), 'system')
    ON CONFLICT (key) DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150000_SeedKhoaQuyenNongNghiepPha5') THEN
    INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('6e6e0001-0000-7000-8000-000000000501', 'nong-nghiep.produce-warehouse-config.read', 'nong-nghiep.produce-warehouse-config', 'read', 'permission.nong-nghiep.produce-warehouse-config.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000502', 'nong-nghiep.produce-warehouse-config.update', 'nong-nghiep.produce-warehouse-config', 'update', 'permission.nong-nghiep.produce-warehouse-config.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000503', 'nong-nghiep.produce-warehouses.read', 'nong-nghiep.produce-warehouses', 'read', 'permission.nong-nghiep.produce-warehouses.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000504', 'nong-nghiep.produce-warehouses.create', 'nong-nghiep.produce-warehouses', 'create', 'permission.nong-nghiep.produce-warehouses.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000505', 'nong-nghiep.produce-warehouses.update', 'nong-nghiep.produce-warehouses', 'update', 'permission.nong-nghiep.produce-warehouses.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000506', 'nong-nghiep.produce-warehouses.delete', 'nong-nghiep.produce-warehouses', 'delete', 'permission.nong-nghiep.produce-warehouses.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000507', 'nong-nghiep.produce-opening-stocks.read', 'nong-nghiep.produce-opening-stocks', 'read', 'permission.nong-nghiep.produce-opening-stocks.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000508', 'nong-nghiep.produce-opening-stocks.create', 'nong-nghiep.produce-opening-stocks', 'create', 'permission.nong-nghiep.produce-opening-stocks.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000509', 'nong-nghiep.produce-opening-stocks.update', 'nong-nghiep.produce-opening-stocks', 'update', 'permission.nong-nghiep.produce-opening-stocks.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000050a', 'nong-nghiep.produce-opening-stocks.delete', 'nong-nghiep.produce-opening-stocks', 'delete', 'permission.nong-nghiep.produce-opening-stocks.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000050b', 'nong-nghiep.produce-opening-stocks.close', 'nong-nghiep.produce-opening-stocks', 'close', 'permission.nong-nghiep.produce-opening-stocks.close', true, 140, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000050c', 'nong-nghiep.produce-opening-stocks.carry-forward', 'nong-nghiep.produce-opening-stocks', 'carry-forward', 'permission.nong-nghiep.produce-opening-stocks.carry-forward', true, 150, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000050d', 'nong-nghiep.produce-receipts.read', 'nong-nghiep.produce-receipts', 'read', 'permission.nong-nghiep.produce-receipts.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000050e', 'nong-nghiep.produce-receipts.create', 'nong-nghiep.produce-receipts', 'create', 'permission.nong-nghiep.produce-receipts.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000050f', 'nong-nghiep.produce-receipts.update', 'nong-nghiep.produce-receipts', 'update', 'permission.nong-nghiep.produce-receipts.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000510', 'nong-nghiep.produce-receipts.delete', 'nong-nghiep.produce-receipts', 'delete', 'permission.nong-nghiep.produce-receipts.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000511', 'nong-nghiep.produce-receipts.post', 'nong-nghiep.produce-receipts', 'post', 'permission.nong-nghiep.produce-receipts.post', true, 160, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000512', 'nong-nghiep.produce-receipts.receive-approve', 'nong-nghiep.produce-receipts', 'receive-approve', 'permission.nong-nghiep.produce-receipts.receive-approve', true, 190, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000513', 'nong-nghiep.produce-issues.read', 'nong-nghiep.produce-issues', 'read', 'permission.nong-nghiep.produce-issues.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000514', 'nong-nghiep.produce-issues.create', 'nong-nghiep.produce-issues', 'create', 'permission.nong-nghiep.produce-issues.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000515', 'nong-nghiep.produce-issues.update', 'nong-nghiep.produce-issues', 'update', 'permission.nong-nghiep.produce-issues.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000516', 'nong-nghiep.produce-issues.delete', 'nong-nghiep.produce-issues', 'delete', 'permission.nong-nghiep.produce-issues.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000517', 'nong-nghiep.produce-issues.post', 'nong-nghiep.produce-issues', 'post', 'permission.nong-nghiep.produce-issues.post', true, 160, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000518', 'nong-nghiep.produce-transfers.read', 'nong-nghiep.produce-transfers', 'read', 'permission.nong-nghiep.produce-transfers.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000519', 'nong-nghiep.produce-transfers.create', 'nong-nghiep.produce-transfers', 'create', 'permission.nong-nghiep.produce-transfers.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000051a', 'nong-nghiep.produce-transfers.update', 'nong-nghiep.produce-transfers', 'update', 'permission.nong-nghiep.produce-transfers.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000051b', 'nong-nghiep.produce-transfers.delete', 'nong-nghiep.produce-transfers', 'delete', 'permission.nong-nghiep.produce-transfers.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000051c', 'nong-nghiep.produce-transfers.post', 'nong-nghiep.produce-transfers', 'post', 'permission.nong-nghiep.produce-transfers.post', true, 160, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000051d', 'nong-nghiep.produce-stocktakes.read', 'nong-nghiep.produce-stocktakes', 'read', 'permission.nong-nghiep.produce-stocktakes.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000051e', 'nong-nghiep.produce-stocktakes.create', 'nong-nghiep.produce-stocktakes', 'create', 'permission.nong-nghiep.produce-stocktakes.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-00000000051f', 'nong-nghiep.produce-stocktakes.update', 'nong-nghiep.produce-stocktakes', 'update', 'permission.nong-nghiep.produce-stocktakes.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000520', 'nong-nghiep.produce-stocktakes.delete', 'nong-nghiep.produce-stocktakes', 'delete', 'permission.nong-nghiep.produce-stocktakes.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000521', 'nong-nghiep.produce-stocktakes.post', 'nong-nghiep.produce-stocktakes', 'post', 'permission.nong-nghiep.produce-stocktakes.post', true, 160, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000522', 'nong-nghiep.classification.read', 'nong-nghiep.classification', 'read', 'permission.nong-nghiep.classification.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000523', 'nong-nghiep.classification.create', 'nong-nghiep.classification', 'create', 'permission.nong-nghiep.classification.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000524', 'nong-nghiep.classification.update', 'nong-nghiep.classification', 'update', 'permission.nong-nghiep.classification.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-000000000525', 'nong-nghiep.classification.delete', 'nong-nghiep.classification', 'delete', 'permission.nong-nghiep.classification.delete', true, 40, false, now(), 'system', now(), 'system')
    ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129150000_SeedKhoaQuyenNongNghiepPha5') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261129150000_SeedKhoaQuyenNongNghiepPha5', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0026__nong-nghiep__seed-khoa-quyen-pha-5.sql',
        '7f1c1d96c5f737539660cbfb8ae707bbab0f0dff138314a6da5ac4d936e0181c',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
