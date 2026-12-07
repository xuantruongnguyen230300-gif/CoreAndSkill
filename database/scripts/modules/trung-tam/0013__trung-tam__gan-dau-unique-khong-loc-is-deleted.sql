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

-- Module `trung-tam`, khoi M11 (sau 0012): gan DAU "unique khong loc is_deleted co chu dich" len trung_tam.ux_receivable_tenant_reference_code - ADR-0167 quyet dinh 8 (H1), HP-BR-10.
-- Index nay duy nhat tren (tenant_id, reference_code) va CO Y khong co menh de is_deleted (script 0011): ma tham chieu duy nhat MAI MAI, ke ca khoan da xoa, de doi chieu ngan hang.
-- Phep S11-3 cua database/van-hanh/nghiem-thu.sql bo qua mot unique index NGOAI schema core khi va chi khi COMMENT cua no bat dau bang `nghiem-thu:unique-khong-loc-is-deleted`.
-- EF Core / Npgsql khong mo ta duoc comment cua index nen migration dung migrationBuilder.Sql. Chi ghi COMMENT len index cua chinh module, khong cham bang core.
-- Can script 0011 da ap (index co san). COMMENT ON INDEX ghi de comment cu nen chay lai khong loi.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261122073750_GanDauUniqueKhongLocIsDeleted') THEN
    COMMENT ON INDEX trung_tam.ux_receivable_tenant_reference_code IS 'nghiem-thu:unique-khong-loc-is-deleted - ma tham chieu duy nhat vinh vien, tinh ca khoan da xoa, de doi chieu ngan hang (HP-BR-10, ADR-0167)';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261122073750_GanDauUniqueKhongLocIsDeleted') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261122073750_GanDauUniqueKhongLocIsDeleted', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0013__trung-tam__gan-dau-unique-khong-loc-is-deleted.sql',
        'eef57dd2b2f5253fa1b5dd4eff92cb24ea9622faa033b184b0ffc908216428e7',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
