-- CAP QUYEN cho tai khoan ung dung - docs/database/script-runbook.md muc 3.6 (bang quyen: dinh nghia CAI GI),
-- ADR-0136 quyet dinh 6 (tep nay la ban DUY NHAT cua cau lenh cap quyen).
--
-- TEN HAI ROLE khong nam o tep nay (ADR-0157 quyet dinh 19): doc tu hai thiet lap phien, cung phien, TRUOC tep:
--   coreandskill.vai_chu       ten role chu cac schema ung dung
--   coreandskill.vai_ung_dung  ten role ung dung duoc cap quyen
-- Gia tri mac dinh cua bo cai: database/van-hanh/ham-chung.sh. Thieu hoac rong mot thiet lap thi tep dung o khoi dau tien, noi ten thiet lap va cau SET can chay, chua cap gi.
--
-- Chay bang role chu, hoac tai khoan dong duoc vai do (postgres sau SET ROLE <role chu>), SAU MOI LAN ap
-- script schema (muc 3.3 buoc 3, muc 3.4 buoc 4). Chay lai bao nhieu lan cung cho cung mot ket qua. KHONG dung ALTER DEFAULT PRIVILEGES.
--
--   psql -v ON_ERROR_STOP=1 -c "SET coreandskill.vai_chu = '<ten role chu>'" -c "SET coreandskill.vai_ung_dung = '<ten role ung dung>'" \
--        -f database/van-hanh/cap-quyen.sql
--   (DBeaver: hai cau SET trong cung cua so, truoc noi dung tep.)
--
-- Phu moi schema cua ung dung bang mot vong tren catalog - schema ung dung la schema thuoc role chu - nen module moi
-- khong phai sua tep nay. Chi cac bang Core o bang muc 3.6 co ten rieng.
-- Moi cau co ten role nam trong khoi DO va dung format('%I'): ten role di vao cau lenh duoi dang dinh danh da bao ve, khong ghep chuoi.
-- Tep nam NGOAI database/scripts/ nen khong vong ap script nao nhat no, va khong bang lich su nao ghi no.

BEGIN;

DO $cap$
DECLARE
  chu_ung_dung text := nullif(current_setting('coreandskill.vai_chu', true), '');
  vai_ung_dung text := nullif(current_setting('coreandskill.vai_ung_dung', true), '');
  ten_schema   text;
  ten_bang     text;
  so_schema    integer := 0;
  so_lich_su   integer := 0;
BEGIN
  -- Khoi dau tien: hai thiet lap phien phai co. Thieu thi dung o day, truoc moi cau GRANT/REVOKE.
  IF chu_ung_dung IS NULL THEN
    RAISE EXCEPTION 'Thieu thiet lap coreandskill.vai_chu - chay truoc tep nay, cung phien: SET coreandskill.vai_chu = ''<ten role chu>''; DUNG, chua cap quyen gi';
  END IF;
  IF vai_ung_dung IS NULL THEN
    RAISE EXCEPTION 'Thieu thiet lap coreandskill.vai_ung_dung - chay truoc tep nay, cung phien: SET coreandskill.vai_ung_dung = ''<ten role ung dung>''; DUNG, chua cap quyen gi';
  END IF;

  -- GRANT cua nguoi khong co quyen cap chi canh bao, khong loi: dung han o day thay vi cap thieu im lang.
  IF NOT pg_has_role(current_user, chu_ung_dung, 'MEMBER') THEN
    RAISE EXCEPTION 'Tai khoan % khong dong duoc vai % (chu cac schema ung dung) - DUNG, chua cap quyen gi', current_user, chu_ung_dung;
  END IF;

  -- Moi schema ung dung: ba dong GRANT cua muc 3.6, hang cuoi bang ("moi bang khac").
  FOR ten_schema IN
    SELECT n.nspname
    FROM pg_catalog.pg_namespace n
    WHERE pg_catalog.pg_get_userbyid(n.nspowner) = chu_ung_dung
    ORDER BY n.nspname
  LOOP
    EXECUTE format('GRANT USAGE ON SCHEMA %I TO %I', ten_schema, vai_ung_dung);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA %I TO %I', ten_schema, vai_ung_dung);
    EXECUTE format('GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA %I TO %I', ten_schema, vai_ung_dung);
    so_schema := so_schema + 1;
  END LOOP;

  IF so_schema = 0 THEN
    RAISE EXCEPTION 'Khong co schema nao thuoc % - sai database hay chua ap script schema, DUNG', chu_ung_dung;
  END IF;

  -- Bang lich su migration EF cua MOI schema: chi SELECT (muc 3.6 hang "bang lich su"; migration-policy.md muc 1).
  FOR ten_schema, ten_bang IN
    SELECT n.nspname, c.relname
    FROM pg_catalog.pg_class c
    JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    WHERE c.relname = '__ef_migrations_history'
      AND c.relkind IN ('r', 'p')
      AND pg_catalog.pg_get_userbyid(n.nspowner) = chu_ung_dung
    ORDER BY n.nspname
  LOOP
    EXECUTE format('REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON %I.%I FROM %I', ten_schema, ten_bang, vai_ung_dung);
    so_lich_su := so_lich_su + 1;
  END LOOP;

  -- Cac bang Core co quyen rieng - muc 3.6. Ten bang cuc bo cua Core, khong phai ten module.
  EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE ON core.audit_log FROM %I', vai_ung_dung);
  EXECUTE format('REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON core.permission, core.permission_resource FROM %I', vai_ung_dung);
  EXECUTE format('REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON core.schema_script_history FROM %I', vai_ung_dung);

  RAISE NOTICE 'Da cap quyen cho % schema ung dung, thu hep % bang lich su migration EF', so_schema, so_lich_su;
END $cap$;

COMMIT;
