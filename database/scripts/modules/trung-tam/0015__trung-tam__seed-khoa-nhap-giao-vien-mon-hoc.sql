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

-- Module `trung-tam`, khoi M1/M2 (sau 0014): hai khoa quyen NHAP TEP moi `trung-tam.teachers.import`, `trung-tam.subjects.import` - theo nguoi dung duyet 23/11/2026 (spec/trung-tam-day-them/README.md §8 Q-50, CH-BR-15).
-- `trung-tam.students.import` da co tu 0001. Mot migration TIEN, chi INSERT ... ON CONFLICT DO NOTHING vao core.permission (ngoai le co ten cua luat E6, nhu 0001); id co dinh tiep day 7c1a0001-... (2b, 2c).
-- KHONG gan quyen cho vai tro nao: module khong seed vai tro - quan tri trung tam tu cap o man Vai tro. Can script 0001 da ap (bang core.permission, index ux_permission_code_active).
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261123091045_SeedKhoaNhapGiaoVienMonHoc') THEN
    INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
    VALUES
        ('7c1a0001-0000-7000-8000-00000000002b', 'trung-tam.teachers.import', 'trung-tam.teachers', 'import', 'permission.trung-tam.teachers.import', true, 60, false, now(), 'system', now(), 'system'),
        ('7c1a0001-0000-7000-8000-00000000002c', 'trung-tam.subjects.import', 'trung-tam.subjects', 'import', 'permission.trung-tam.subjects.import', true, 60, false, now(), 'system', now(), 'system')
    ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261123091045_SeedKhoaNhapGiaoVienMonHoc') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261123091045_SeedKhoaNhapGiaoVienMonHoc', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0015__trung-tam__seed-khoa-nhap-giao-vien-mon-hoc.sql',
        'aeeb61774a53ef0eee56813bd6ce50a45dd65f923fe3460cab2279e3c61fa529',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
