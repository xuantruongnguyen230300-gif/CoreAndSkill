-- NGHIEM THU database SAU lenh bootstrap - ADR-0136 quyet dinh 6 (tep nay la ban DUY NHAT cua cac cau nghiem thu sau bootstrap).
-- Dung voi database da qua nghiem-thu.sql VA da chay `core bootstrap` (buoc 5 cua docs/database/script-runbook.md muc 3.3).
-- Cac phep o day khong co truoc bootstrap (khong co don vi, khong co tai khoan, khong co muc menu): chay truoc bootstrap la do.
--
--   psql -v ON_ERROR_STOP=1 -f database/van-hanh/nghiem-thu-sau-bootstrap.sql      (thoat 0 = dat, khac 0 = lech)
--
-- Chi DOC: giao dich READ ONLY, khong cau lenh nao ghi. Moi phep lech thi RAISE EXCEPTION, nen psql thoat khac 0 qua ON_ERROR_STOP;
-- thong diep bat dau bang "NGHIEM THU LECH [ma phep]", roi ten phep va doi tuong lech. Chay bang role chu (hoac postgres sau
-- SET ROLE <role chu>), nhu nghiem-thu.sql. Tep nay KHONG mang ten role nao va khong doc thiet lap phien nao (ADR-0157 quyet dinh 19).
-- Nguon cua moi phep: docs/database/script-runbook.md muc 3.3, bang "Nghiem thu tung buoc", cac hang cua buoc 5 co cau SQL
-- (hang M16, hang M17, hang cau kiem core.tenant). Cac hang buoc 5 can nguoi hoac trinh duyet (dang nhap, 403, thay du lieu) khong
-- co o day - khong cau SQL nao kiem duoc.
-- Tep nam NGOAI database/scripts/ nen khong vong ap script nao nhat no, va khong bang lich su nao ghi no.

BEGIN TRANSACTION READ ONLY;

-- [BB-1-don-vi-he-thong] runbook muc 3.3, bang nghiem thu, hang buoc 5 (core.tenant): dung MOT don vi he thong.
-- Chi muc ux_tenant_is_system chan >1; khong co dong nao la dau hieu bootstrap chua chay (hoac chay hong giua chung).
DO $nt$
DECLARE
  so_dong integer;
  danh_sach text;
BEGIN
  SELECT count(*), string_agg(code, ', ' ORDER BY code) INTO so_dong, danh_sach FROM core.tenant WHERE is_system;
  IF so_dong <> 1 THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [BB-1-don-vi-he-thong] phai co dung 1 don vi he thong (core.tenant.is_system), dang co % [%]', so_dong, danh_sach;
  END IF;
END $nt$;

-- [BB-2-don-vi-nghiep-vu] runbook muc 3.3, bang nghiem thu, hang buoc 5 (core.tenant): it nhat MOT don vi nghiep vu (is_system = false) -
-- bang noi dung la "dung hai dong" sau bootstrap dau tien; tu don vi thu hai tro di tao qua khu quan tri he thong nen khong co chan tren.
DO $nt$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM core.tenant WHERE NOT is_system) THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [BB-2-don-vi-nghiep-vu] khong co don vi nghiep vu nao (core.tenant.is_system = false) - bootstrap tao don vi he thong ma chua tao don vi nghiep vu dau tien';
  END IF;
END $nt$;

-- [M16] runbook muc 3.3, bang nghiem thu, hang buoc 5 (luat M16): don vi he thong KHONG co tai khoan nao ngoai tai khoan van hanh.
-- Khac 0 thi muc "Don vi" hien cho tai khoan bi 403 khi bam - dau hieu sai 3 cua ADR-0122.
DO $nt$
DECLARE
  so_dong   integer;
  danh_sach text;
BEGIN
  SELECT count(*), string_agg(u.normalized_user_name, ', ' ORDER BY u.normalized_user_name)
  INTO so_dong, danh_sach
  FROM core.app_user u
  JOIN core.tenant t ON t.id = u.tenant_id
  WHERE t.is_system AND NOT u.is_system_operator;
  IF so_dong <> 0 THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [M16] don vi he thong co % tai khoan khong phai tai khoan van hanh (core.app_user): [%]', so_dong, danh_sach;
  END IF;
END $nt$;

-- [M17] runbook muc 3.3, bang nghiem thu, hang buoc 5 (luat M17, ADR-0159 quyet dinh 8): MOI don vi co DUNG MOT muc menu route '/he-thong%'
-- chua xoa, ma he-thong-don-vi, required_permission_id la id cua khoa dac quyen core.tenant.manage. Nguon seed chung cua Core dat muc
-- nay cho moi don vi (khong chi don vi he thong); chi tai khoan van hanh co khoa nen chi tai khoan do thay muc.
DO $nt$
DECLARE
  khoa_id   uuid;
  danh_sach text;
BEGIN
  SELECT p.id INTO khoa_id FROM core.permission p WHERE p.code = 'core.tenant.manage' AND NOT p.is_deleted;
  IF khoa_id IS NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [M17] khong co khoa core.tenant.manage (core.permission) chua xoa de gan cho muc menu route /he-thong%%';
  END IF;

  SELECT string_agg(format('%s (%s dong)', t.code, coalesce(c.so_dong, 0)), ', ' ORDER BY t.code)
  INTO danh_sach
  FROM core.tenant t
  LEFT JOIN (SELECT m.tenant_id, count(*) AS so_dong
             FROM core.menu_item m
             WHERE m.route LIKE '/he-thong%' AND NOT m.is_deleted
             GROUP BY m.tenant_id) c ON c.tenant_id = t.id
  WHERE coalesce(c.so_dong, 0) <> 1;
  IF danh_sach IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [M17] moi don vi phai co dung 1 muc menu route /he-thong%% chua xoa, don vi lech: [%]', danh_sach;
  END IF;

  SELECT string_agg(format('%s (ma %s)', t.code, m.code), ', ' ORDER BY t.code)
  INTO danh_sach
  FROM core.menu_item m
  JOIN core.tenant t ON t.id = m.tenant_id
  WHERE m.route LIKE '/he-thong%' AND NOT m.is_deleted
    AND (m.code <> 'he-thong-don-vi' OR m.required_permission_id IS DISTINCT FROM khoa_id);
  IF danh_sach IS NOT NULL THEN
    RAISE EXCEPTION 'NGHIEM THU LECH [M17] muc menu route /he-thong%% phai co ma he-thong-don-vi va required_permission_id la core.tenant.manage, don vi lech: [%]', danh_sach;
  END IF;
END $nt$;

COMMIT;
