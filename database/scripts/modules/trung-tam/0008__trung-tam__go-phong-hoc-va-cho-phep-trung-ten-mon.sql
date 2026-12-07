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

-- Module `trung-tam`, khoi M4 (go) + M2 (doi): theo nguoi dung chot 21/11/2026 (spec/trung-tam-day-them/README.md §8 Q-16) - BO HAN Phong hoc va CHO PHEP TRUNG ten mon.
-- Gom ba viec trong mot migration TIEN (khong dung `migrations remove`: bang room va khoa quyen rooms da ap o 0004, 0001):
--   (1) Xoa du lieu Phong hoc da seed: muc menu `trung-tam-rooms` cua moi don vi, gan quyen vai tro, bon khoa `trung-tam.rooms.*`, tai nguyen `trung-tam.rooms`.
--   (2) DROP TABLE trung_tam.room (bang va du lieu cua no mat han).
--   (3) DROP INDEX ux_subject_tenant_name_active (ten mon duoc trung).
-- Can script 0001..0007 da ap. Thu tu (1) quan trong: menu_item (FK RESTRICT toi permission) -> role_permission -> permission -> permission_resource (FK RESTRICT toi key).
-- Khong cot nao mang COLLATE nen khong phai sua tay sau khi EF sinh. Khoi DELETE vuot ngoai le E6 cua migration-policy.md §1, §4.1 - dang cho architect ghi quyet dinh.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121153803_GoPhongHocVaChoPhepTrungTenMon') THEN
    DELETE FROM core.menu_item WHERE code = 'trung-tam-rooms' AND module_key = 'trung-tam';

    DELETE FROM core.role_permission WHERE permission_id IN (
        '7c1a0001-0000-7000-8000-00000000000f',
        '7c1a0001-0000-7000-8000-000000000010',
        '7c1a0001-0000-7000-8000-000000000011',
        '7c1a0001-0000-7000-8000-000000000012');

    DELETE FROM core.permission WHERE id IN (
        '7c1a0001-0000-7000-8000-00000000000f',
        '7c1a0001-0000-7000-8000-000000000010',
        '7c1a0001-0000-7000-8000-000000000011',
        '7c1a0001-0000-7000-8000-000000000012');

    DELETE FROM core.permission_resource WHERE id = '7c1a0000-0000-7000-8000-000000000004';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121153803_GoPhongHocVaChoPhepTrungTenMon') THEN
    DROP TABLE trung_tam.room;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121153803_GoPhongHocVaChoPhepTrungTenMon') THEN
    DROP INDEX trung_tam.ux_subject_tenant_name_active;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261121153803_GoPhongHocVaChoPhepTrungTenMon') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261121153803_GoPhongHocVaChoPhepTrungTenMon', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0008__trung-tam__go-phong-hoc-va-cho-phep-trung-ten-mon.sql',
        '5f50a2bf6d91a6fe420083ab73780da684869e596c9d51257953a9ba8479181d',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
