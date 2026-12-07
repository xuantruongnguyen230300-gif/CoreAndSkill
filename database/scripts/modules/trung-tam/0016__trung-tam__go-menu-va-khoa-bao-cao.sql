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

-- Module `trung-tam`, trang chu doanh thu (sau 0015): theo nguoi dung chot 27/11/2026 (spec/trung-tam-day-them/README.md §8 muc J, Q-53, Q-67) - BO muc menu Bao cao nhanh, BO xuat bao cao, va trang chu doanh thu mo cho MOI nguoi dung da xac thuc nen KHONG con khoa quyen rieng.
-- Mot migration TIEN gom bon viec, chi trong nhanh du an (ADR-0168): (1) xoa muc menu `trung-tam-reports` cua moi don vi; (2) xoa gan quyen vai tro cua hai khoa `trung-tam.reports.read`, `trung-tam.reports.export`; (3) xoa hai khoa do; (4) xoa tai nguyen `trung-tam.reports`.
-- Khong bang nao doi. Module khong seed vai tro nen khong co gan quyen mac dinh; gan quyen do quan tri don vi tu cap se mat cung khoa (ADR-0168, khong thong bao).
-- Moi cau xoa mang hai vi tu theo migration-policy.md §1 (id co dinh da seed o 0001 + resource_key / module_key cua module); thu tu menu_item -> role_permission -> permission -> permission_resource. Cau xoa menu_item, role_permission chay tren MOI don vi (ca toan he co chu dich cua luat M6).
-- Nghiem thu sau khi ap (dem tay, ca ba phai ra 0): SELECT count(*) FROM core.menu_item WHERE code = 'trung-tam-reports' AND module_key = 'trung-tam'; SELECT count(*) FROM core.permission WHERE resource_key = 'trung-tam.reports'; SELECT count(*) FROM core.permission_resource WHERE key = 'trung-tam.reports'.
-- Can script 0001..0015 da ap. Id sai khong bao loi - chi cau dem nghiem thu moi bat duoc.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261127071047_GoMenuVaKhoaBaoCao') THEN
    DELETE FROM core.menu_item WHERE code = 'trung-tam-reports' AND module_key = 'trung-tam';

    DELETE FROM core.role_permission WHERE permission_id IN (
        '7c1a0001-0000-7000-8000-000000000029',
        '7c1a0001-0000-7000-8000-00000000002a');

    DELETE FROM core.permission WHERE id IN (
        '7c1a0001-0000-7000-8000-000000000029',
        '7c1a0001-0000-7000-8000-00000000002a') AND resource_key = 'trung-tam.reports';

    DELETE FROM core.permission_resource WHERE id = '7c1a0000-0000-7000-8000-00000000000a' AND module_key = 'trung-tam';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261127071047_GoMenuVaKhoaBaoCao') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261127071047_GoMenuVaKhoaBaoCao', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0016__trung-tam__go-menu-va-khoa-bao-cao.sql',
        'd47082127b3d16359d2b2ed83baff89ea336c85d6f27763c3cc0c23aadd1425d',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
