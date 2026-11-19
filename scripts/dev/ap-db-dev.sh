#!/usr/bin/env bash
# scripts/dev/ap-db-dev.sh — lệnh MỘT CHẠM dựng database CỤC BỘ của máy dev (ADR-0136 quyết định 7).
#
# 🛑 NGƯỜI DÙNG CHẠY. Agent chỉ viết, không chạy: lệnh chạm database là việc của người dùng.
# 🛑 CHỈ máy dev, Postgres trên chính máy này. Không chạy trên máy chủ dùng chung hay bản cài thật —
#    tệp database/dev/tao-db-local.sql mang mật khẩu công khai trên GitHub (docs/database/script-runbook.md §6).
#
#   bash scripts/dev/ap-db-dev.sh
#
# DATABASE DEV CHƯA CÓ — làm trọn từ đầu:
#   1. database/dev/tao-db-local.sql bằng tài khoản quản trị cụm, nối vào database `postgres`
#      (hai role với mật khẩu dev công khai, database trống).
#   2. database/cai-dat-db-moi.sh ở chế độ thường: áp script Core rồi module, cấp quyền, nghiệm thu.
#   3. `core bootstrap` qua `dotnet run` (một lần), rồi database/van-hanh/nghiem-thu-sau-bootstrap.sql.
#   Giá trị dev công khai chỉ có ở tao-db-local.sql và appsettings.Development.json: lệnh cài KHÔNG biết chúng (ADR-0110).
# DATABASE DEV ĐÃ CÓ — áp phần còn thiếu:
#   1. Câu kiểm "đang ở đâu, là ai", kiểm gói unaccent, rồi áp TỪNG script còn thiếu bằng coreandskill_owner,
#      ON_ERROR_STOP, dừng ở tệp lỗi đầu tiên (runbook §3.3 bước 2, §3.4).
#   2. So checksum đã ghi trong database với tệp trong repo (runbook §3.5).
#   3. database/van-hanh/cap-quyen.sql rồi database/van-hanh/nghiem-thu.sql (chạy lại bao nhiêu lần cũng cùng kết quả).
#   4. core.tenant RỖNG (chưa bootstrap, hay bootstrap hỏng giữa chừng lần trước) thì chạy `core bootstrap` như nhánh trên;
#      có đơn vị rồi thì không chạy lại. Rồi LUÔN chạy database/van-hanh/nghiem-thu-sau-bootstrap.sql (chỉ đọc).
# Dựng lại từ đầu khi lỡ tay: runbook §6 — script không xoá gì.
#
# Tên database mặc định đọc từ câu CREATE DATABASE của database/dev/tao-db-local.sql (nguồn duy nhất); PGDATABASE đặt tay thắng —
# khi đó nhánh "chưa có" tạo database theo tên đặt tay (bản chép tạm của tao-db-local.sql, tệp gốc không đổi).
#
# Hàm bỏ BOM, cờ gọi psql, thứ tự áp script, hàm kiểm tên role: database/van-hanh/ham-chung.sh — MỘT bản, dùng chung với lệnh cài
# (PGCLIENTENCODING=UTF8 và LC_ALL=C đặt ở đó).
# Tên hai role (ADR-0157 quyết định 20) đọc từ tệp vùng dự án, không viết cứng: role chủ là OWNER của câu CREATE DATABASE trong
# database/dev/tao-db-local.sql; role ứng dụng là Username= của ConnectionStrings:Core trong appsettings.Development.json của project host
# (ArchTest S23 vế b giữ hai tệp đó khớp nhau). Không đọc được, hay tên sai khuôn: thoát 2, chưa ghi gì. Lệnh chuyển hai tên cho lệnh cài
# qua POSTGRES_OWNER_ROLE, POSTGRES_APP_ROLE, và chạy hai câu SET coreandskill.vai_chu/vai_ung_dung trước mọi tệp SQL nó áp trực tiếp.
# Project host: thư mục DUY NHẤT dưới src/BE có appsettings.Development.json — scripts/dev/ham-chung-dev.sh (quyết định 23).
#
# Biến (mặc định = bảng "Biến của §3.3" ở runbook §6): PGHOST, PGADMIN, PGDATABASE, PGPORT (nếu Postgres không ở 5432 —
# nhưng chuỗi nối của BE ở appsettings.Development.json là cổng 5432: đổi cổng thì đổi cả chỗ đó).
# Mật khẩu: hỏi một lần cho tài khoản quản trị cụm (read -s; chuyển cho lệnh cài qua môi trường tiến trình con, không qua tham số).
# Mật khẩu coreandskill_owner đọc từ tao-db-local.sql (nguồn duy nhất của giá trị dev công khai đó), không chép vào đây.
# Thoát 0 = xong · 1 = DUNG (đọc dòng DUNG) · 2 = không chạy được, CHƯA ghi gì.
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT" || exit 2
# shellcheck source=../../database/van-hanh/ham-chung.sh
. "$ROOT/database/van-hanh/ham-chung.sh"
[ -f "$ROOT/scripts/dev/ham-chung-dev.sh" ] || { echo "ABORT — không thấy scripts/dev/ham-chung-dev.sh"; exit 2; }
# shellcheck source=ham-chung-dev.sh
. "$ROOT/scripts/dev/ham-chung-dev.sh"
dev_tim_host "$ROOT" || exit 2
APPSET="$DEV_HOST_APPSET"
OWNER=""   # đọc từ TAO_DB bên dưới
APP=""     # đọc từ APPSET bên dưới
TAO_DB=database/dev/tao-db-local.sql
INSTALL=database/cai-dat-db-moi.sh
GRANT_SQL=database/van-hanh/cap-quyen.sql
VERIFY_SQL=database/van-hanh/nghiem-thu.sql
AFTER_BOOTSTRAP_SQL=database/van-hanh/nghiem-thu-sau-bootstrap.sql

dung() { echo "DUNG — $1"; exit 1; }

[ -f "$TAO_DB" ] || { echo "ABORT — không thấy $TAO_DB"; exit 2; }
DB_TRONG_TEP="$(sed -n 's/^CREATE DATABASE \([A-Za-z0-9_][A-Za-z0-9_]*\)[ ;].*/\1/p' "$TAO_DB" | tr -d '\r' | head -n1)"
# Hai tên role (ADR-0157 quyết định 20): từ tệp vùng dự án; kiểm bằng hàm chung của lệnh cài TRƯỚC mọi lệnh ghi.
OWNER="$(sed -n 's/^CREATE DATABASE [A-Za-z0-9_][A-Za-z0-9_]* OWNER \([A-Za-z0-9_][A-Za-z0-9_]*\)[ ;].*/\1/p' "$TAO_DB" | tr -d '\r' | head -n1)"
[ -n "$OWNER" ] || { echo "ABORT — không đọc được role chủ (OWNER của câu CREATE DATABASE) trong $TAO_DB"; exit 2; }
APP="$(tr '\n\r\t' '   ' < "$APPSET" \
  | sed -n 's/.*"ConnectionStrings"[[:space:]]*:[[:space:]]*{[^}]*"Core"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' \
  | sed -n 's/.*[Uu]sername=\([^;]*\).*/\1/p' | head -n1)"
[ -n "$APP" ] || { echo "ABORT — không đọc được Username= của ConnectionStrings:Core trong ${APPSET#"$ROOT"/}"; exit 2; }
vh_nhan_ten_vai "$OWNER" "$APP" \
  || { echo "ABORT — $VH_LOI_VAI (role chủ từ $TAO_DB, role ứng dụng từ ${APPSET#"$ROOT"/})"; exit 2; }
: "${PGHOST:=localhost}" "${PGADMIN:=postgres}" "${PGDATABASE:=$DB_TRONG_TEP}"
[ -n "$PGDATABASE" ] || { echo "ABORT — không đọc được tên database từ câu CREATE DATABASE trong $TAO_DB, và PGDATABASE chưa đặt"; exit 2; }
case "$PGDATABASE" in
  *[!A-Za-z0-9_]*) echo "ABORT — PGDATABASE='$PGDATABASE' chỉ được chứa chữ, số, dấu gạch dưới"; exit 2 ;;
esac
export PGHOST PGDATABASE

command -v psql >/dev/null 2>&1 \
  || { echo "ABORT — psql không có trong PATH: docs/wiki-core/be/ly-do/script-runbook.md §6"; exit 2; }
for tep in "$TAO_DB" "$INSTALL" "$GRANT_SQL" "$VERIFY_SQL" "$AFTER_BOOTSTRAP_SQL"; do
  [ -f "$tep" ] || { echo "ABORT — không thấy $tep"; exit 2; }
done
ls database/scripts/core/*.sql >/dev/null 2>&1 || { echo "ABORT — database/scripts/core/ không có script nào"; exit 2; }
case "$PGHOST" in
  localhost|127.0.0.1|::1) ;;
  *) echo "ABORT — PGHOST='$PGHOST' không phải máy này. Script chỉ cho database cục bộ (runbook §6)."; exit 2 ;;
esac

OWNER_PW="$(sed -n "s/^ALTER ROLE $OWNER PASSWORD '\([^']*\)';.*/\1/p" "$TAO_DB" | tr -d '\r' | head -n1)"
[ -n "$OWNER_PW" ] || { echo "ABORT — không đọc được mật khẩu $OWNER trong $TAO_DB"; exit 2; }

echo "== Database dev: $PGDATABASE trên $PGHOST =="
printf 'Mật khẩu tài khoản quản trị cụm (%s): ' "$PGADMIN"
read -rs ADMIN_PW; echo
admin() { PGPASSWORD="$ADMIN_PW" psql "${VH_PSQL_FLAGS[@]}" -U "$PGADMIN" -d postgres "$@"; }
owner() { PGPASSWORD="$OWNER_PW" psql "${VH_PSQL_FLAGS[@]}" -U "$OWNER" -d "$PGDATABASE" "$@"; }

TMPD="$(mktemp -d)" || exit 2
trap 'rm -rf "$TMPD"' EXIT
ap_tep() { # ap_tep <tệp> <lời dừng> — bản chép đã bỏ BOM (ham-chung.sh), giữ tên tệp để lỗi của psql nêu đúng tên
  local f="$1" c="$TMPD/$(basename "$1")"
  vh_bo_bom "$f" "$c"
  echo ">>> $f"
  # Hai thiết lập phiên mà cap-quyen.sql, nghiem-thu.sql đọc để biết tên role (ADR-0157 quyết định 19): cùng phiên, trước tệp.
  # Tên đã qua vh_nhan_ten_vai nên đưa vào nháy đơn an toàn.
  owner -c "SET coreandskill.vai_chu = '$OWNER'" -c "SET coreandskill.vai_ung_dung = '$APP'" -f "$c" </dev/null || dung "tại $f — $2"
}

thieu_dk_bootstrap() { # in lý do thiếu điều kiện chạy `core bootstrap`; không in gì khi đủ
  command -v dotnet >/dev/null 2>&1 || { echo "dotnet không có trong PATH: bước bootstrap cần .NET SDK (docs/quy-uoc/chay-may-dev.md §1)"; return 0; }
  # Project host đã kiểm ở đầu lệnh (dev_tim_host): không thấy hay thấy hơn một thì lệnh đã thoát 2.
  return 0
}

chay_bootstrap() { # MỘT bản cho cả hai nhánh
  echo ">>> core bootstrap (một lần) — khoá Core:Bootstrap:* ở ${APPSET#"$ROOT"/}"
  # Core:File:RootPath phải trỏ tới thư mục CÓ SẴN (Core không tự tạo) dù bootstrap không dùng kho tệp: trỏ nó vào thư mục tạm,
  # để lần chạy một chạm không phụ thuộc bước tạo thư mục của chuan-bi-may-dev.sh.
  local kho_tam="$TMPD/kho-tep"; mkdir -p "$kho_tam"
  command -v cygpath >/dev/null 2>&1 && kho_tam="$(cygpath -m "$kho_tam")"
  (cd src/BE && Core__File__RootPath="$kho_tam" dotnet run --project "$DEV_HOST_NAME" -- core bootstrap) \
    || dung "bootstrap lỗi — đọc lỗi ở trên. Database đã cài và qua nghiệm thu; sửa nguyên nhân rồi chạy lại lệnh này: database đã có nên nó chỉ áp phần thiếu, nghiệm thu, rồi bootstrap lại nếu core.tenant còn rỗng"
}

nghiem_thu_sau_bootstrap() {
  echo ">>> Nghiệm thu sau bootstrap (chỉ đọc)"
  ap_tep "$AFTER_BOOTSTRAP_SQL" "NGHIỆM THU SAU BOOTSTRAP LỆCH — đọc dòng NGHIEM THU LECH [...] ở trên. Database bootstrap từ bản Core cũ (seed cũ) đỏ ở đây là đúng: dựng lại — docs/database/script-runbook.md §11, đoạn 'Database bootstrap từ seed cũ'"
}

CO_DB="$(admin -At -c "SELECT 1 FROM pg_database WHERE datname = '$PGDATABASE'")" \
  || dung "không nối được vào database postgres bằng $PGADMIN — sai mật khẩu, hay Postgres chưa chạy"

# ================================================================ database CHƯA CÓ: dựng trọn từ đầu
if [ "$CO_DB" != "1" ]; then
  # Mọi điều kiện của bước bootstrap kiểm TRƯỚC lệnh ghi đầu tiên: không để lộ ra sau khi database đã dựng.
  LY_DO="$(thieu_dk_bootstrap)"
  [ -z "$LY_DO" ] || { echo "ABORT — $LY_DO"; exit 2; }
  [ -n "$DB_TRONG_TEP" ] || { echo "ABORT — $TAO_DB không có câu CREATE DATABASE đọc được: không biết tạo database nào"; exit 2; }

  # Tên database đặt tay khác tên trong tệp: tạo theo tên đặt tay bằng bản chép tạm; tệp gốc không đổi.
  TAO_TEP="$TAO_DB"
  if [ "$PGDATABASE" != "$DB_TRONG_TEP" ]; then
    TAO_TEP="$TMPD/tao-db-local.sql"
    sed "s/^CREATE DATABASE $DB_TRONG_TEP\([ ;]\)/CREATE DATABASE $PGDATABASE\1/" "$TAO_DB" > "$TAO_TEP"
  fi

  echo ">>> Bước 1: database $PGDATABASE chưa có — $TAO_DB"
  admin -f "$TAO_TEP" || dung "bước 1 hỏng — đọc lỗi ở trên"

  echo ">>> Bước 2: $INSTALL (chế độ thường: role đã có nên lệnh cài không cần mật khẩu role nào)"
  echo "    Lệnh cài cuối cùng in hướng dẫn bootstrap cho người dùng thường; script này làm luôn bước đó ở dưới."
  # PGPASSWORD chỉ vào môi trường của tiến trình con này, không qua tham số dòng lệnh. PGPORT (nếu có) đi cùng.
  # Hai tên role đi cùng, cũng qua môi trường (ADR-0157 quyết định 20): lệnh cài không biết tệp vùng dự án.
  PGADMIN="$PGADMIN" PGPASSWORD="$ADMIN_PW" POSTGRES_OWNER_ROLE="$OWNER" POSTGRES_APP_ROLE="$APP" bash "$INSTALL" \
    || dung "lệnh cài hỏng ($INSTALL) — đọc dòng TỪ CHỐI/DỪNG ở trên. Database $PGDATABASE đã có role nhưng có thể dở dang: xoá database (runbook §6, 'Dựng lại từ đầu khi lỡ tay') rồi chạy lại"

  echo ">>> Bước 3: bootstrap"
  chay_bootstrap
  nghiem_thu_sau_bootstrap

  cat <<EOF

XONG: database $PGDATABASE đã dựng, cấp quyền, bootstrap và qua nghiệm thu.
Còn lại (thư mục kho tệp, chứng chỉ, npm ci, chạy BE, FE): bash scripts/dev/dung-may-dev.sh — hay docs/quy-uoc/chay-may-dev.md §2.
EOF
  exit 0
fi

# ================================================================ database ĐÃ CÓ: áp phần còn thiếu, cấp quyền, nghiệm thu
echo ">>> Database $PGDATABASE đã có — áp phần còn thiếu. Dựng lại từ đầu: runbook §6 'Dựng lại từ đầu khi lỡ tay'."

echo ">>> Câu kiểm 'đang ở đâu, là ai'"
O="$(owner -At -c 'SELECT current_database(), current_user, inet_server_addr()')" \
  || dung "không nối được vào $PGDATABASE bằng $OWNER"
echo "    $O"
case "$O" in
  "$PGDATABASE|$OWNER|"*) ;;
  *) dung "mong đợi '$PGDATABASE|$OWNER|…', nhận '$O'" ;;
esac

[ "$(owner -At -c "SELECT count(*) FROM pg_available_extensions WHERE name = 'unaccent'")" = "1" ] \
  || dung "cụm thiếu gói contrib (unaccent) — runbook §3.3 'Cụm phải có ICU và gói contrib'"

# Đọc sớm (chỉ đọc) số đơn vị: biết database chưa bootstrap thì kiểm điều kiện của bootstrap TRƯỚC lệnh ghi đầu tiên.
# Bảng core.tenant chưa có (database áp dở) thì đọc lỗi, bỏ qua — đọc lại ở dưới sau khi đã áp.
SO_DON_VI_SOM="$(owner -At -c 'SELECT count(*) FROM core.tenant' 2>/dev/null | tr -d '\r')" || SO_DON_VI_SOM=""
if [ "$SO_DON_VI_SOM" = "0" ]; then
  LY_DO="$(thieu_dk_bootstrap)"
  [ -z "$LY_DO" ] || { echo "ABORT — core.tenant rỗng nên cần bootstrap, mà $LY_DO"; exit 2; }
fi

DA_AP="$(owner -At -c "SELECT script_name FROM core.schema_script_history" 2>/dev/null | tr -d '\r' || true)"

SO_AP=0
# Thứ tự áp và glob: vh_liet_ke_script (ham-chung.sh) — Core trước, module sau; thư mục module chưa có thì không in gì.
while IFS= read -r f; do
  [ -n "$f" ] || continue
  if printf '%s\n' "$DA_AP" | grep -qxF "$(basename "$f")"; then continue; fi
  ap_tep "$f" "đọc lỗi, sửa, dựng lại từ đầu (runbook §3.3 bước 2)"; SO_AP=$((SO_AP + 1))
done < <(vh_liet_ke_script)
echo ">>> Áp $SO_AP script còn thiếu."

# ---------------------------------------------------------------- checksum (runbook §3.5)
echo ">>> So checksum: database ↔ tệp trong repo"
LECH=0; SO_SO=0
while IFS=',' read -r name db_hash; do
  [ -n "$name" ] || continue
  SO_SO=$((SO_SO + 1))
  file="$(find database/scripts -name "$name" | head -n1)"
  if [ -z "$file" ]; then echo "    LECH: $name — database có, repo không có"; LECH=$((LECH + 1)); continue; fi
  offset="$(grep -abm1 '^-- Ghi nhận đã áp' "$file" | cut -d: -f1)"
  real_hash="$(head -c "$offset" "$file" | sha256sum | cut -d' ' -f1)"
  [ "$db_hash" = "$real_hash" ] || { echo "    LECH: $name (DB=$db_hash, file=$real_hash)"; LECH=$((LECH + 1)); }
done < <(owner -At -F',' -c "SELECT script_name, checksum_sha256 FROM core.schema_script_history" | tr -d '\r')
[ "$SO_SO" -gt 0 ] || dung "core.schema_script_history rỗng — không có gì để so, áp script chưa ghi lịch sử"
[ "$LECH" -eq 0 ] || dung "$LECH script lệch checksum — runbook §3.2"
echo "    khớp $SO_SO script."

# ---------------------------------------------------------------- cấp quyền và nghiệm thu: hai tệp, MỘT bản (ADR-0136 quyết định 6)
echo ">>> Cấp quyền"
ap_tep "$GRANT_SQL" "cấp quyền hỏng"
echo ">>> Nghiệm thu"
ap_tep "$VERIFY_SQL" "NGHIỆM THU LỆCH — đọc dòng NGHIEM THU LECH [...] ở trên"

# ---------------------------------------------------------------- bootstrap khi core.tenant rỗng, rồi nghiệm thu sau bootstrap
SO_DON_VI="$(owner -At -c 'SELECT count(*) FROM core.tenant' | tr -d '\r')" \
  || dung "không đọc được core.tenant sau khi áp script"
case "$SO_DON_VI" in
  ''|*[!0-9]*) dung "core.tenant trả '$SO_DON_VI', không phải số" ;;
esac
if [ "$SO_DON_VI" -eq 0 ]; then
  echo ">>> core.tenant rỗng (chưa bootstrap, hay lần bootstrap trước hỏng) — chạy bootstrap"
  LY_DO="$(thieu_dk_bootstrap)"
  [ -z "$LY_DO" ] || dung "core.tenant rỗng nên cần bootstrap, mà $LY_DO"
  chay_bootstrap
else
  echo ">>> core.tenant đã có $SO_DON_VI đơn vị — không chạy lại bootstrap"
fi
nghiem_thu_sau_bootstrap

echo
echo "XONG: database $PGDATABASE đã áp đủ script, khớp checksum, cấp quyền, qua nghiệm thu và nghiệm thu sau bootstrap."
echo "Còn lại (thư mục kho tệp, chứng chỉ, npm ci, chạy BE, FE): bash scripts/dev/dung-may-dev.sh — hay docs/quy-uoc/chay-may-dev.md §2."
