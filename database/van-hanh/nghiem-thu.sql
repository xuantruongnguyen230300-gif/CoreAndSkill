-- NGHIEM THU database sau khi ap script schema va cap quyen - ADR-0136 quyet dinh 6 (tep nay la ban DUY NHAT cua cac cau nghiem thu).
-- Dung voi MOI database da ap database/scripts/ va database/van-hanh/cap-quyen.sql. Cac phep chi dung SAU bootstrap
-- (luat M16, M17, don vi he thong) khong o day.
--
--   psql -v ON_ERROR_STOP=1 -c "SET coreandskill.vai_chu = '<ten role chu>'" -c "SET coreandskill.vai_ung_dung = '<ten role ung dung>'" \
--        -f database/van-hanh/nghiem-thu.sql      (thoat 0 = dat, khac 0 = lech)
--
-- TEN HAI ROLE khong nam o tep nay (ADR-0157 quyet dinh 19): doc tu hai thiet lap phien, cung phien, TRUOC tep -
-- coreandskill.vai_chu (role chu) va coreandskill.vai_ung_dung (role ung dung). Gia tri mac dinh cua bo cai: database/van-hanh/ham-chung.sh.
-- DBeaver: hai cau SET trong cung cua so, truoc noi dung tep. Thieu hoac rong mot thiet lap thi tep dung o khoi dau tien, noi ten
-- thiet lap va cau SET can chay.
--
-- Chi DOC: giao dich READ ONLY, khong cau lenh nao ghi. Moi phep lech thi RAISE EXCEPTION, nen psql thoat khac 0 qua ON_ERROR_STOP;
-- thong diep bat dau bang "NGHIEM THU LECH [ma phep]", roi ten phep va doi tuong lech. Chay bang role chu (hoac postgres sau SET ROLE <role chu>): information_schema chi hien bang ma tai khoan chay co quyen.
-- Moi phep ghi muc nguon: docs/database/schema-core.md muc 11 (phep 1-6), docs/database/script-runbook.md muc 3.3 (bang nghiem thu),
-- muc 3.6 (luat M13). Thieu mot phep o day la thieu mot lop bat loi: khong chu thich bo phep de cai cho xong.
-- Tep nam NGOAI database/scripts/ nen khong vong ap script nao nhat no, va khong bang lich su nao ghi no.

BEGIN TRANSACTION READ ONLY;

-- ============================================================================================================================
-- Hai thiet lap phien mang ten role - khoi DAU TIEN cua tep (ADR-0157 quyet dinh 19). Cac khoi sau doc lai bang current_setting nghiem
-- (khong tham so thu hai): toi day thi thiet lap da chac chan co.
-- ============================================================================================================================
DO $nt$
BEGIN
  IF nullif(current_setting('coreandskill.vai_chu', true), '') IS NULL THEN
    RAISE EXCEPTION 'Thieu thiet lap coreandskill.vai_chu - chay truoc tep nay, cung phien: SET coreandskill.vai_chu = ''<ten role chu>''; DUNG, chua nghiem thu gi';
  END IF;
  IF nullif(current_setting('coreandskill.vai_ung_dung', true), '') IS NULL THEN
    RAISE EXCEPTION 'Thieu thiet lap coreandskill.vai_ung_dung - chay truoc tep nay, cung phien: SET coreandskill.vai_ung_dung = ''<ten role ung dung>''; DUNG, chua nghiem thu gi';
  END IF;
END $nt$;

-- ============================================================================================================================
-- Buoc 1 cua bang nghiem thu muc 3.3 - hai tai khoan va ma hoa
-- ============================================================================================================================

-- [B1-vai-tro] runbook muc 3.3, bang nghiem thu, hang buoc 1 (cot 1): dung HAI role, ba co rolsuper/rolcreatedb/rolcreaterole deu false;
-- rieng role chu them hai co rolreplication/rolbypassrls deu false (luat M13).
DO $nt$
DECLARE
  vai_chu      constant text := current_setting('coreandskill.vai_chu');
  vai_ung_dung constant text := current_setting('coreandskill.vai_ung_dung');
  so_dong integer;
  lech    text;
BEGIN
  SELECT count(*) INTO so_dong FROM pg_roles WHERE rolname IN (vai_chu, vai_ung_dung);
  IF so_dong <> 2 THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [B1-vai-tro] phai co dung 2 role % va %, dang co %', vai_chu, vai_ung_dung, so_dong;
  END IF;

  SELECT string_agg(format('%s (rolsuper=%s, rolcreatedb=%s, rolcreaterole=%s)', rolname, rolsuper, rolcreatedb, rolcreaterole), '; ' ORDER BY rolname)
  INTO lech
  FROM pg_roles
  WHERE rolname IN (vai_chu, vai_ung_dung)
    AND (rolsuper OR rolcreatedb OR rolcreaterole);
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [B1-vai-tro] role mang co dac quyen: %', lech;
  END IF;

  -- Luat M13: role chu cung KHONG mang rolreplication hay rolbypassrls (hai co ngoai ba co tren; o role app, hai co nay do phep
  -- [B1-app-khong-thua-dac-quyen] ben duoi canh, nen o day chi xet chu - xet ca app thi mot role app mang co se do o phep nay truoc, sai ten phep).
  SELECT format('%s (rolreplication=%s, rolbypassrls=%s)', rolname, rolreplication, rolbypassrls)
  INTO lech
  FROM pg_roles
  WHERE rolname = vai_chu
    AND (rolreplication OR rolbypassrls);
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [B1-vai-tro] role chu mang co dac quyen cap cum: %', lech;
  END IF;
END $nt$;

-- [B1-app-khong-la-thanh-vien-owner] runbook muc 3.3, hang buoc 1 (cot 2): role ung dung KHONG la thanh vien cua role chu.
DO $nt$
DECLARE
  vai_chu      constant text := current_setting('coreandskill.vai_chu');
  vai_ung_dung constant text := current_setting('coreandskill.vai_ung_dung');
BEGIN
  IF pg_has_role(vai_ung_dung, vai_chu, 'MEMBER') THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [B1-app-khong-la-thanh-vien-owner] % la thanh vien cua %', vai_ung_dung, vai_chu;
  END IF;
END $nt$;

-- [B1-app-khong-thua-dac-quyen] luat M13, runbook muc 3.6: role ung dung KHONG co dac quyen cap cum, ke ca khi ke thua: khong role nao
-- trong chuoi thanh vien (truc tiep hay gian tiep, de quy qua pg_auth_members, bat ke co INHERIT hay khong - SET ROLE van doi vai duoc)
-- co rolsuper, rolcreaterole, rolcreatedb, rolreplication hoac rolbypassrls. Chinh role ung dung cung duoc xet: phep [B1-vai-tro] chi
-- xet ba co dau, con rolreplication va rolbypassrls o role app chi phep nay thay. Khong mien tru role nao: role chu khong mang co
-- nao nen khong can, va viec app la thanh vien chu da la loi rieng o phep tren.
DO $nt$
DECLARE
  vai_ung_dung constant text := current_setting('coreandskill.vai_ung_dung');
  lech text;
BEGIN
  WITH RECURSIVE chuoi(oid, rolname, duong) AS (
    SELECT r.oid, r.rolname, r.rolname::text
    FROM pg_roles r
    WHERE r.rolname = vai_ung_dung
    UNION
    SELECT g.oid, g.rolname, chuoi.duong || ' -> ' || g.rolname
    FROM chuoi
    JOIN pg_auth_members m ON m.member = chuoi.oid
    JOIN pg_roles g ON g.oid = m.roleid
  )
  SELECT string_agg(format('%s (%s)', c.duong,
                           concat_ws(', ',
                                     CASE WHEN g.rolsuper       THEN 'rolsuper'       END,
                                     CASE WHEN g.rolcreaterole  THEN 'rolcreaterole'  END,
                                     CASE WHEN g.rolcreatedb    THEN 'rolcreatedb'    END,
                                     CASE WHEN g.rolreplication THEN 'rolreplication' END,
                                     CASE WHEN g.rolbypassrls   THEN 'rolbypassrls'   END)),
                    '; ' ORDER BY c.duong)
  INTO lech
  FROM chuoi c
  JOIN pg_roles g ON g.oid = c.oid
  WHERE g.rolsuper OR g.rolcreaterole OR g.rolcreatedb OR g.rolreplication OR g.rolbypassrls;
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [B1-app-khong-thua-dac-quyen] % mang dac quyen cap cum qua chuoi thanh vien: %', vai_ung_dung, lech;
  END IF;
END $nt$;

-- [B1-app-khong-thanh-vien-role-he-thong] luat M13, runbook muc 3.6: role ung dung KHONG la thanh vien (truc tiep hay gian tiep, de quy qua
-- pg_auth_members, bat ke INHERIT/NOINHERIT hay `WITH INHERIT FALSE` - SET ROLE hoac GRANT van dua duoc quyen ve) cua role co san cho phep doc/ghi
-- tep hoac chay chuong trinh tren may chu CSDL, hay doc/ghi MOI du lieu: pg_execute_server_program, pg_read_server_files, pg_write_server_files,
-- pg_read_all_data, pg_write_all_data. Cac role nay KHONG mang co rol* nen phep tren khong thay. `WITH SET FALSE` van do (an toan: khong de lot).
DO $nt$
DECLARE
  vai_ung_dung constant text := current_setting('coreandskill.vai_ung_dung');
  lech text;
BEGIN
  WITH RECURSIVE chuoi(oid, rolname, duong) AS (
    SELECT r.oid, r.rolname, r.rolname::text
    FROM pg_roles r
    WHERE r.rolname = vai_ung_dung
    UNION
    SELECT g.oid, g.rolname, chuoi.duong || ' -> ' || g.rolname
    FROM chuoi
    JOIN pg_auth_members m ON m.member = chuoi.oid
    JOIN pg_roles g ON g.oid = m.roleid
  )
  SELECT string_agg(c.duong, '; ' ORDER BY c.duong)
  INTO lech
  FROM chuoi c
  WHERE c.rolname IN ('pg_execute_server_program', 'pg_read_server_files', 'pg_write_server_files', 'pg_read_all_data', 'pg_write_all_data');
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [B1-app-khong-thanh-vien-role-he-thong] % la thanh vien cua role he thong cap cum qua chuoi thanh vien: %', vai_ung_dung, lech;
  END IF;
END $nt$;

-- [B1-ma-hoa] runbook muc 3.3, hang buoc 1 (cot 3): database dang noi ma hoa UTF8.
DO $nt$
DECLARE
  ma_hoa text;
BEGIN
  SELECT pg_encoding_to_char(encoding) INTO ma_hoa FROM pg_database WHERE datname = current_database();
  IF ma_hoa IS DISTINCT FROM 'UTF8' THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [B1-ma-hoa] database % co ma hoa %, can UTF8', current_database(), ma_hoa;
  END IF;
END $nt$;

-- ============================================================================================================================
-- Buoc 2 - schema-core.md muc 11 (phep 1-6) va hai hang buoc 2 con lai cua bang nghiem thu muc 3.3
-- ============================================================================================================================

-- [S11-1-public-rong] schema-core.md muc 11 phep (1): schema public phai RONG - khong bang nao.
DO $nt$
DECLARE
  lech text;
BEGIN
  SELECT string_agg(format('public.%I', tablename), ', ' ORDER BY tablename) INTO lech FROM pg_tables WHERE schemaname = 'public';
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [S11-1-public-rong] schema public co bang: %', lech;
  END IF;
END $nt$;

-- Bon phep S11-2, S11-3, S11-5, S11-6 duoi day chay tren schema core VA MOI schema thuoc role chu (ADR-0167 quyet dinh 8, H1) - cung
-- cach cap-quyen.sql chon schema ung dung: schema co nspowner la role chu. Module moi khong phai sua tep nay (tru ngoai le co ten o S11-3).

-- [S11-2-cot-audit] schema-core.md muc 11 phep (2): moi bang ke thua BaseEntity phai du 5 cot audit.
-- Schema core: danh sach la danh sach bang cua cac script da co. Bang tao o pha sau them vao day CUNG LUOT voi script tao no - them som
-- thi phep nay do oan. core.outbox_message KHONG co o day: no khong mang khoi audit (schema-core.md muc 8).
-- Moi schema khac cua role chu (schema module): MOI bang deu phai du 5 cot, tru bang lich su migration EF (__ef_migrations_history).
DO $nt$
DECLARE
  vai_chu constant text := current_setting('coreandskill.vai_chu');
  lech text;
BEGIN
  SELECT string_agg(format('%s.%s thieu cot %s', t.sch, t.tbl, array_to_string(thieu.cot, ', ')), '; ' ORDER BY t.sch, t.tbl)
  INTO lech
  FROM (
    SELECT 'core'::text AS sch, v.tbl
    FROM (VALUES ('permission'), ('permission_resource'), ('role_permission'),
                 ('menu_item'),
                 ('file'), ('job'), ('notification'), ('notification_recipient'),
                 ('user_list_view')) AS v(tbl)
    UNION ALL
    SELECT n.nspname::text, c.relname::text
    FROM pg_catalog.pg_namespace n
    JOIN pg_catalog.pg_class c ON c.relnamespace = n.oid AND c.relkind IN ('r', 'p')
    WHERE pg_catalog.pg_get_userbyid(n.nspowner) = vai_chu
      AND n.nspname <> 'core'
      AND c.relname <> '__ef_migrations_history'
  ) AS t(sch, tbl)
  CROSS JOIN LATERAL (
    SELECT ARRAY(SELECT c FROM unnest(ARRAY['created_at', 'created_by', 'updated_at', 'updated_by', 'is_deleted']) c
                 WHERE NOT EXISTS (SELECT 1 FROM information_schema.columns
                                   WHERE table_schema = t.sch
                                     AND table_name   = t.tbl
                                     AND column_name  = c)) AS cot
  ) thieu
  WHERE cardinality(thieu.cot) > 0;
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [S11-2-cot-audit] %', lech;
  END IF;
END $nt$;

-- [S11-3-unique-loc-is-deleted] schema-core.md muc 11 phep (3): moi unique index tren bang co is_deleted phai LOC theo is_deleted,
-- TRU dung mot ngoai le da khai: uq_permission_resource_key (schema-core.md muc 5.2) - no khong loc, co chu dich.
-- Va hai index cua core.app_user tu khi bang co is_deleted (ADR-0154 quyet dinh 3): UserNameIndex DU DONG co chu dich - ten dang
-- nhap cua tai khoan da xoa khong dung lai duoc; EmailIndex khong doi - xoa dat email ve NULL nen dong da xoa khong giu email.
-- Loc theo THUOC TINH (unique + bang co cot is_deleted), KHONG theo ten. Khoa chinh bi loai bang pg_index.indisprimary.
-- Ngoai le cua schema core: ba index khai theo bo ba (schema, bang, index) o ben duoi - mot index cung ten o schema khac van phai loc.
-- Ngoai le cua schema KHAC (schema module): do MODULE tu gan DAU, khong khai o day. Dau la COMMENT cua chinh index, bat dau bang
-- `nghiem-thu:unique-khong-loc-is-deleted` roi ly do (COMMENT ON INDEX <schema>.<index> IS 'nghiem-thu:unique-khong-loc-is-deleted - <ly do>').
-- Dau CHI co hieu luc ngoai schema core: dat tren index cua core thi bi bo qua, de module khong tu mien cho core. Module them index khong
-- loc is_deleted co chu dich thi them dau CUNG script voi index do; thieu dau thi phep nay do.
-- Nhanh chot tap dau vao: bo loc khop 0 index thi phep nay dang khong kiem gi - do, khong phai xanh; rieng schema core cung phai co ung vien
-- (schema bat buoc, mat ung vien o core la mat phep kiem chinh no).
DO $nt$
DECLARE
  vai_chu constant text := current_setting('coreandskill.vai_chu');
  so_ung_vien      integer;
  so_ung_vien_core integer;
  lech             text;
BEGIN
  WITH ung_vien AS (
    SELECT i.schemaname, i.indexname,
           (i.indexdef LIKE '%is_deleted%'
            OR (i.schemaname, i.tablename, i.indexname) IN (('core', 'app_user', 'UserNameIndex'),
                                                            ('core', 'app_user', 'EmailIndex'),
                                                            ('core', 'permission_resource', 'uq_permission_resource_key'))
            OR (i.schemaname <> 'core'
                AND starts_with(coalesce(pg_catalog.obj_description(format('%I.%I', i.schemaname, i.indexname)::regclass, 'pg_class'), ''),
                                'nghiem-thu:unique-khong-loc-is-deleted'))) AS co_loc
    FROM pg_indexes i
    WHERE (i.schemaname = 'core'
           OR i.schemaname IN (SELECT n.nspname FROM pg_catalog.pg_namespace n WHERE pg_catalog.pg_get_userbyid(n.nspowner) = vai_chu))
      AND i.indexdef LIKE '%UNIQUE%'
      AND NOT EXISTS (
            SELECT 1 FROM pg_index x
            WHERE x.indexrelid = format('%I.%I', i.schemaname, i.indexname)::regclass
              AND x.indisprimary)
      AND EXISTS (
            SELECT 1 FROM information_schema.columns c
            WHERE c.table_schema = i.schemaname
              AND c.table_name   = i.tablename
              AND c.column_name  = 'is_deleted')
  )
  SELECT count(*), count(*) FILTER (WHERE schemaname = 'core'),
         string_agg(format('%I.%I', schemaname, indexname), ', ' ORDER BY schemaname, indexname) FILTER (WHERE NOT co_loc)
  INTO so_ung_vien, so_ung_vien_core, lech
  FROM ung_vien;

  IF so_ung_vien = 0 OR so_ung_vien_core = 0 THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [S11-3-unique-loc-is-deleted] KHONG CO UNIQUE INDEX NAO TREN BANG CO is_deleted (tong %, o schema core %) - phep kiem dang khong kiem gi', so_ung_vien, so_ung_vien_core;
  END IF;
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [S11-3-unique-loc-is-deleted] unique index khong loc theo is_deleted: %', lech;
  END IF;
END $nt$;

-- [S11-4-fk-vuot-schema] schema-core.md muc 11 phep (4) - luat E5: KHONG co foreign key nao vuot ranh gioi schema.
DO $nt$
DECLARE
  lech text;
BEGIN
  SELECT string_agg(format('%s (%s -> %s)', con.conname, ns_src.nspname, ns_dst.nspname), '; ' ORDER BY con.conname)
  INTO lech
  FROM pg_constraint con
  JOIN pg_class     c_src  ON c_src.oid  = con.conrelid
  JOIN pg_namespace ns_src ON ns_src.oid = c_src.relnamespace
  JOIN pg_class     c_dst  ON c_dst.oid  = con.confrelid
  JOIN pg_namespace ns_dst ON ns_dst.oid = c_dst.relnamespace
  WHERE con.contype = 'f'
    AND ns_src.nspname <> ns_dst.nspname;
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [S11-4-fk-vuot-schema] foreign key vuot ranh gioi schema: %', lech;
  END IF;
END $nt$;

-- [S11-5-tenant-id] schema-core.md muc 11 phep (5): moi bang core phai co tenant_id, TRU danh sach mien tru o schema-core.md muc 1.3.
-- Danh sach mien tru la ban sao cua bang o muc 1.3 - them mot bang vao mot cho thi phai them vao cho kia cung luot. Danh sach nay CHI ap
-- cho schema core. Moi schema khac cua role chu (schema module): moi bang deu phai co tenant_id, tru bang lich su migration EF.
DO $nt$
DECLARE
  vai_chu constant text := current_setting('coreandskill.vai_chu');
  lech text;
BEGIN
  SELECT string_agg(format('%I.%I', t.table_schema, t.table_name), ', ' ORDER BY t.table_schema, t.table_name)
  INTO lech
  FROM information_schema.tables t
  JOIN pg_catalog.pg_namespace n ON n.nspname = t.table_schema
  WHERE (t.table_schema = 'core' OR pg_catalog.pg_get_userbyid(n.nspowner) = vai_chu)
    AND t.table_type   = 'BASE TABLE'
    AND t.table_name  <> '__ef_migrations_history'
    AND NOT (t.table_schema = 'core'
             AND t.table_name IN ('tenant', 'permission', 'permission_resource',
                                  'schema_script_history', 'data_protection_key'))
    AND NOT EXISTS (SELECT 1 FROM information_schema.columns c
                    WHERE c.table_schema = t.table_schema
                      AND c.table_name   = t.table_name
                      AND c.column_name  = 'tenant_id');
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [S11-5-tenant-id] bang khong co tenant_id (chua cach ly tenant): %', lech;
  END IF;
END $nt$;

-- [S11-6-unique-gom-tenant-id] schema-core.md muc 11 phep (6) - luat M3: moi index DUY NHAT tren bang co tenant_id phai GOM tenant_id.
-- Khoa chinh bi loai bang pg_index.indisprimary - cung ly do phep (3). Nhanh chot tap dau vao: cung ly do phep (3).
-- Chay tren schema core va moi schema thuoc role chu (cung cach phep (2)); schema core van phai co ung vien rieng.
DO $nt$
DECLARE
  vai_chu constant text := current_setting('coreandskill.vai_chu');
  so_ung_vien      integer;
  so_ung_vien_core integer;
  lech             text;
BEGIN
  WITH ung_vien AS (
    SELECT i.schemaname, i.indexname, (i.indexdef LIKE '%tenant_id%') AS co_tenant
    FROM   pg_indexes i
    WHERE  (i.schemaname = 'core'
            OR i.schemaname IN (SELECT n.nspname FROM pg_catalog.pg_namespace n WHERE pg_catalog.pg_get_userbyid(n.nspowner) = vai_chu))
      AND  i.indexdef LIKE '%UNIQUE%'
      AND  NOT EXISTS (
             SELECT 1 FROM pg_index x
             WHERE x.indexrelid = format('%I.%I', i.schemaname, i.indexname)::regclass
               AND x.indisprimary)
      AND  EXISTS (SELECT 1 FROM information_schema.columns c
                   WHERE c.table_schema = i.schemaname
                     AND c.table_name   = i.tablename
                     AND c.column_name  = 'tenant_id')
  )
  SELECT count(*), count(*) FILTER (WHERE schemaname = 'core'),
         string_agg(format('%I.%I', schemaname, indexname), ', ' ORDER BY schemaname, indexname) FILTER (WHERE NOT co_tenant)
  INTO so_ung_vien, so_ung_vien_core, lech
  FROM ung_vien;

  IF so_ung_vien = 0 OR so_ung_vien_core = 0 THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [S11-6-unique-gom-tenant-id] KHONG CO UNIQUE INDEX NAO TREN BANG CO tenant_id (tong %, o schema core %) - phep kiem dang khong kiem gi', so_ung_vien, so_ung_vien_core;
  END IF;
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [S11-6-unique-gom-tenant-id] unique index khong gom tenant_id: %', lech;
  END IF;
END $nt$;

-- [B2-chu-bang] runbook muc 3.3, bang nghiem thu, hang buoc 2 (chu bang): moi bang schema core thuoc role chu, DUNG MOT chu.
-- Ten khac nghia la buoc ap script chay nham tai khoan - dung lai tu dau.
DO $nt$
DECLARE
  vai_chu constant text := current_setting('coreandskill.vai_chu');
  chu text;
BEGIN
  SELECT string_agg(DISTINCT tableowner, ', ' ORDER BY tableowner) INTO chu FROM pg_tables WHERE schemaname = 'core';
  IF chu IS DISTINCT FROM vai_chu THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [B2-chu-bang] bang schema core co chu [%], can dung mot chu %', chu, vai_chu;
  END IF;
END $nt$;

-- [B2-danh-muc-quyen] runbook muc 3.3, bang nghiem thu, hang buoc 2 (danh muc quyen): core.permission khac 0 dong -
-- danh muc quyen di cung script schema (migration-policy.md muc 4.1).
DO $nt$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM core.permission) THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [B2-danh-muc-quyen] core.permission khong co dong nao';
  END IF;
END $nt$;

-- ============================================================================================================================
-- Buoc 3 - luat M13: bang quyen cua role ung dung (runbook muc 3.6)
-- ============================================================================================================================

-- [M13-a] runbook muc 3.6, cau nghiem thu (a): bang co ten co dinh cua Core. Moi dong lech la mot quyen sai bang muc 3.6.
DO $nt$
DECLARE
  vai_ung_dung constant text := current_setting('coreandskill.vai_ung_dung');
  bang_thieu text;
  lech       text;
BEGIN
  -- has_table_privilege ne loi tho khi bang khong ton tai; bao ro ten bang thieu thay vi loi 42P01.
  SELECT string_agg(b, ', ' ORDER BY b) INTO bang_thieu
  FROM unnest(ARRAY['core.audit_log', 'core.permission', 'core.permission_resource', 'core.schema_script_history']) b
  WHERE to_regclass(b) IS NULL;
  IF bang_thieu IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [M13-a] khong co bang can kiem quyen: %', bang_thieu;
  END IF;

  SELECT string_agg(format('%s %s: dang %s, mong doi %s',
                           v.bang, v.quyen,
                           has_table_privilege(vai_ung_dung, v.bang, v.quyen), v.mong_doi), '; ' ORDER BY v.bang, v.quyen)
  INTO lech
  FROM (VALUES
    ('core.audit_log',           'SELECT',   true),
    ('core.audit_log',           'INSERT',   true),
    ('core.audit_log',           'UPDATE',   false),
    ('core.audit_log',           'DELETE',   false),
    ('core.audit_log',           'TRUNCATE', false),
    ('core.permission',          'SELECT',   true),
    ('core.permission',          'INSERT',   false),
    ('core.permission',          'UPDATE',   false),
    ('core.permission',          'DELETE',   false),
    ('core.permission',          'TRUNCATE', false),
    ('core.permission_resource', 'SELECT',   true),
    ('core.permission_resource', 'INSERT',   false),
    ('core.permission_resource', 'UPDATE',   false),
    ('core.permission_resource', 'DELETE',   false),
    ('core.permission_resource', 'TRUNCATE', false),
    ('core.schema_script_history',   'SELECT',   true),
    ('core.schema_script_history',   'INSERT',   false),
    ('core.schema_script_history',   'UPDATE',   false),
    ('core.schema_script_history',   'DELETE',   false),
    ('core.schema_script_history',   'TRUNCATE', false)
  ) AS v(bang, quyen, mong_doi)
  WHERE has_table_privilege(vai_ung_dung, v.bang, v.quyen) IS DISTINCT FROM v.mong_doi;
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [M13-a] quyen % lech bang muc 3.6: %', vai_ung_dung, lech;
  END IF;
END $nt$;

-- [M13-b] runbook muc 3.6, cau nghiem thu (b): bang lich su migration EF cua MOI schema - khuon ten o migration-policy.md muc 1.
DO $nt$
DECLARE
  vai_ung_dung constant text := current_setting('coreandskill.vai_ung_dung');
  lech text;
BEGIN
  SELECT string_agg(format('%I.%I %s: dang %s, mong doi %s',
                           t.schemaname, t.tablename, q.quyen,
                           has_table_privilege(vai_ung_dung, format('%I.%I', t.schemaname, t.tablename), q.quyen), q.mong_doi),
                    '; ' ORDER BY t.schemaname, q.quyen)
  INTO lech
  FROM pg_catalog.pg_tables t
  CROSS JOIN (VALUES ('SELECT', true), ('INSERT', false), ('UPDATE', false),
                     ('DELETE', false), ('TRUNCATE', false)) AS q(quyen, mong_doi)
  WHERE t.tablename = '__ef_migrations_history'
    AND has_table_privilege(vai_ung_dung, format('%I.%I', t.schemaname, t.tablename), q.quyen)
        IS DISTINCT FROM q.mong_doi;
  IF lech IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [M13-b] quyen % tren bang lich su migration EF lech: %', vai_ung_dung, lech;
  END IF;
END $nt$;

-- [M13-c] runbook muc 3.6, cau nghiem thu (c): chot tap dau vao (luat T6) - khong thay bang lich su nao thi phep (b) dang khong kiem gi.
DO $nt$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_tables WHERE tablename = '__ef_migrations_history') THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [M13-c] KHONG THAY __ef_migrations_history NAO - phep M13-b dang khong kiem gi';
  END IF;
END $nt$;

COMMIT;
