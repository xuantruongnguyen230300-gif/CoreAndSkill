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

-- Module `trung-tam`, khoi M1 (sau 0013): BO HAN truong "Truong" (school_name) cua Hoc sinh - theo nguoi dung chot 23/11/2026 (spec/trung-tam-day-them/README.md §8 muc G, hoc-sinh/business-rules.md HS-BR-05).
-- Mot migration TIEN (khong dung `migrations remove`): DROP COLUMN trung_tam.student.school_name. DU LIEU DA NHAP O COT NAY MAT HAN - nguoi dung da chap nhan.
-- Cot school_class (Lop pho thong) GIU NGUYEN. Can script 0002 da ap (cot co san). Khong co index nao tren cot nay.
DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261123085910_BoCotTruongHocSinh') THEN
    ALTER TABLE trung_tam.student DROP COLUMN school_name;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM trung_tam.__ef_migrations_history WHERE "migration_id" = '20261123085910_BoCotTruongHocSinh') THEN
    INSERT INTO trung_tam.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261123085910_BoCotTruongHocSinh', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0014__trung-tam__bo-cot-truong-hoc-sinh.sql',
        '8838b7dbc517b4a60a8fad245538c2be0c4c1cb9eeb8dec05bbccdd1c65475fb',
        'trung-tam',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
