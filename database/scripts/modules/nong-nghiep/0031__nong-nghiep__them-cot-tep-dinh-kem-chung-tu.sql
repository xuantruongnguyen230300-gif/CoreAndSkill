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

-- Module `nong-nghiep`, tep dinh kem cua chung tu (sau 0027): them cot attachment_file_ids uuid[] NOT NULL DEFAULT '{}' vao bon bang chu cua tep dinh kem - nong_nghiep.stock_document (phieu nhap, xuat, dieu chuyen cua vat tu va nong san),
-- nong_nghiep.stocktake (dot kiem ke), nong_nghiep.opening_balance (ban ton dau ky), nong_nghiep.purchase_order (phieu thu mua). Cot giu id tep (core.file.id) theo thu tu hien thi; toi da 5 id la gioi han cua ung dung (khong CHECK).
-- Khong khoa ngoai: tep nam o schema core, module chi giu id tran nhu core.file.owner_id giu id chung tu. Mo ta tep (ten, kieu, co) khong luu o module - doc tu core.file luc doc chi tiet. Chung tu co tu truoc nhan mang rong.
-- docs/adr/0183-nhanh-du-an-tep-dinh-kem-chung-tu-kho-va-thu-mua-qua-core-files-purpose-checker-cot-id-tep-tren-ban-ghi-chu-khong-cham-core.md, docs/contracts/du-an/document-attachments.md.
-- Can script 0012 (stock_document, stocktake, opening_balance), 0022 (purchase_order) cua module da ap.

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261202100000_ThemCotTepDinhKem') THEN
    ALTER TABLE nong_nghiep.stocktake ADD attachment_file_ids uuid[] NOT NULL DEFAULT ('{}'::uuid[]);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261202100000_ThemCotTepDinhKem') THEN
    ALTER TABLE nong_nghiep.stock_document ADD attachment_file_ids uuid[] NOT NULL DEFAULT ('{}'::uuid[]);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261202100000_ThemCotTepDinhKem') THEN
    ALTER TABLE nong_nghiep.purchase_order ADD attachment_file_ids uuid[] NOT NULL DEFAULT ('{}'::uuid[]);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261202100000_ThemCotTepDinhKem') THEN
    ALTER TABLE nong_nghiep.opening_balance ADD attachment_file_ids uuid[] NOT NULL DEFAULT ('{}'::uuid[]);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM nong_nghiep.__ef_migrations_history WHERE "migration_id" = '20261202100000_ThemCotTepDinhKem') THEN
    INSERT INTO nong_nghiep.__ef_migrations_history (migration_id, product_version)
    VALUES ('20261202100000_ThemCotTepDinhKem', '10.0.14');
    END IF;
END $EF$;

-- Ghi nhận đã áp — docs/database/script-runbook.md §3.1. Checksum tính trên nội dung file NGAY
-- TRƯỚC khối này (§3.2: grep -abm1 '^-- Ghi nhận đã áp' rồi head -c "$offset" | sha256sum).
INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
VALUES ('0031__nong-nghiep__them-cot-tep-dinh-kem-chung-tu.sql',
        '4b44d7f939604bfbf9e87eb7e3ebe6f5b1f344ba1e1ab87c99ac42d757f61bb3',
        'nong-nghiep',
        current_user,
        NULL)
ON CONFLICT (script_name) DO NOTHING;

COMMIT;
