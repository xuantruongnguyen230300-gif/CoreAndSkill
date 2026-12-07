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

-- Module `nong-nghiep`, pha 6 (sau 0015): khoa quyen cua MOI man trong spec pha 6 tru trang chu - 7 tai nguyen, 29 khoa - docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md
-- quyet dinh 2.3 (khoa quyen theo pha), docs/adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md quyet dinh 4.1 (luot nen cua pha), ADR-0181 quyet dinh 2 (quyen send cua thong bao).
-- Tai nguyen: question-groups, questions, question-sets, control-plans, control-assessments, system-notices, notice-history; thao tac rieng: lock, cancel (ke hoach), perform (thuc hien danh gia), send (thong bao).
-- Mot migration TIEN, chi INSERT ... ON CONFLICT DO NOTHING vao core.permission_resource, core.permission (ngoai le co ten cua luat E6, nhu 0007); id co dinh day RIENG 6e6e0000-...-0000000006a0 (tai nguyen), 6e6e0001-...-0000000006c0 (khoa) de khong dung day cua luong pha 3-5.
-- KHONG gan quyen cho vai tro nao: module khong seed vai tro - quan tri don vi tu cap o man Vai tro. Can script 0001 cua module da ap (schema nong_nghiep, bang lich su migration) va script Core da ap (hai bang dich, index ux_permission_code_active).
-- Chua tao bang nao: bang cua pha 6 o 0017. LUU Y so script: luong pha 3 dung 0011-0015 - neu runbook doi so lien tuc khong khoang trong thi phien chinh doi so luc hop nhat.

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129050000_SeedKhoaQuyenNongNghiepPha6') THEN
    INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('6e6e0000-0000-7000-8000-0000000006a0', 'nong-nghiep.question-groups', 'resource.nong-nghiep.question-groups', 'nong-nghiep', 700, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-0000000006a1', 'nong-nghiep.questions', 'resource.nong-nghiep.questions', 'nong-nghiep', 710, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-0000000006a2', 'nong-nghiep.question-sets', 'resource.nong-nghiep.question-sets', 'nong-nghiep', 720, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-0000000006a3', 'nong-nghiep.control-plans', 'resource.nong-nghiep.control-plans', 'nong-nghiep', 730, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-0000000006a4', 'nong-nghiep.control-assessments', 'resource.nong-nghiep.control-assessments', 'nong-nghiep', 740, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-0000000006a5', 'nong-nghiep.system-notices', 'resource.nong-nghiep.system-notices', 'nong-nghiep', 750, false, now(), 'system', now(), 'system'),
        ('6e6e0000-0000-7000-8000-0000000006a6', 'nong-nghiep.notice-history', 'resource.nong-nghiep.notice-history', 'nong-nghiep', 760, false, now(), 'system', now(), 'system')
    ON CONFLICT (key) DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129050000_SeedKhoaQuyenNongNghiepPha6') THEN
    INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('6e6e0001-0000-7000-8000-0000000006c0', 'nong-nghiep.question-groups.read', 'nong-nghiep.question-groups', 'read', 'permission.nong-nghiep.question-groups.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006c1', 'nong-nghiep.question-groups.create', 'nong-nghiep.question-groups', 'create', 'permission.nong-nghiep.question-groups.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006c2', 'nong-nghiep.question-groups.update', 'nong-nghiep.question-groups', 'update', 'permission.nong-nghiep.question-groups.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006c3', 'nong-nghiep.question-groups.delete', 'nong-nghiep.question-groups', 'delete', 'permission.nong-nghiep.question-groups.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006c4', 'nong-nghiep.questions.read', 'nong-nghiep.questions', 'read', 'permission.nong-nghiep.questions.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006c5', 'nong-nghiep.questions.create', 'nong-nghiep.questions', 'create', 'permission.nong-nghiep.questions.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006c6', 'nong-nghiep.questions.update', 'nong-nghiep.questions', 'update', 'permission.nong-nghiep.questions.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006c7', 'nong-nghiep.questions.delete', 'nong-nghiep.questions', 'delete', 'permission.nong-nghiep.questions.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006c8', 'nong-nghiep.questions.export', 'nong-nghiep.questions', 'export', 'permission.nong-nghiep.questions.export', true, 50, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006c9', 'nong-nghiep.questions.import', 'nong-nghiep.questions', 'import', 'permission.nong-nghiep.questions.import', true, 60, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006ca', 'nong-nghiep.question-sets.read', 'nong-nghiep.question-sets', 'read', 'permission.nong-nghiep.question-sets.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006cb', 'nong-nghiep.question-sets.create', 'nong-nghiep.question-sets', 'create', 'permission.nong-nghiep.question-sets.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006cc', 'nong-nghiep.question-sets.update', 'nong-nghiep.question-sets', 'update', 'permission.nong-nghiep.question-sets.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006cd', 'nong-nghiep.question-sets.delete', 'nong-nghiep.question-sets', 'delete', 'permission.nong-nghiep.question-sets.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006ce', 'nong-nghiep.question-sets.export', 'nong-nghiep.question-sets', 'export', 'permission.nong-nghiep.question-sets.export', true, 50, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006cf', 'nong-nghiep.control-plans.read', 'nong-nghiep.control-plans', 'read', 'permission.nong-nghiep.control-plans.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006d0', 'nong-nghiep.control-plans.create', 'nong-nghiep.control-plans', 'create', 'permission.nong-nghiep.control-plans.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006d1', 'nong-nghiep.control-plans.update', 'nong-nghiep.control-plans', 'update', 'permission.nong-nghiep.control-plans.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006d2', 'nong-nghiep.control-plans.delete', 'nong-nghiep.control-plans', 'delete', 'permission.nong-nghiep.control-plans.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006d3', 'nong-nghiep.control-plans.lock', 'nong-nghiep.control-plans', 'lock', 'permission.nong-nghiep.control-plans.lock', true, 150, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006d4', 'nong-nghiep.control-plans.cancel', 'nong-nghiep.control-plans', 'cancel', 'permission.nong-nghiep.control-plans.cancel', true, 160, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006d5', 'nong-nghiep.control-assessments.read', 'nong-nghiep.control-assessments', 'read', 'permission.nong-nghiep.control-assessments.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006d6', 'nong-nghiep.control-assessments.perform', 'nong-nghiep.control-assessments', 'perform', 'permission.nong-nghiep.control-assessments.perform', true, 170, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006d7', 'nong-nghiep.system-notices.read', 'nong-nghiep.system-notices', 'read', 'permission.nong-nghiep.system-notices.read', true, 10, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006d8', 'nong-nghiep.system-notices.create', 'nong-nghiep.system-notices', 'create', 'permission.nong-nghiep.system-notices.create', true, 20, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006d9', 'nong-nghiep.system-notices.update', 'nong-nghiep.system-notices', 'update', 'permission.nong-nghiep.system-notices.update', true, 30, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006da', 'nong-nghiep.system-notices.delete', 'nong-nghiep.system-notices', 'delete', 'permission.nong-nghiep.system-notices.delete', true, 40, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006db', 'nong-nghiep.system-notices.send', 'nong-nghiep.system-notices', 'send', 'permission.nong-nghiep.system-notices.send', true, 180, false, now(), 'system', now(), 'system'),
        ('6e6e0001-0000-7000-8000-0000000006dc', 'nong-nghiep.notice-history.read', 'nong-nghiep.notice-history', 'read', 'permission.nong-nghiep.notice-history.read', true, 10, false, now(), 'system', now(), 'system')
    ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261129050000_SeedKhoaQuyenNongNghiepPha6') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261129050000_SeedKhoaQuyenNongNghiepPha6', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0016__nong-nghiep__seed-khoa-quyen-pha-6.sql',
        'a69b47ca7ac802eca72a6b57955fc917d61b799b0c588f06e3214a9258c0a257',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
