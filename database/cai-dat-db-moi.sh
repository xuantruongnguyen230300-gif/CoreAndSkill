#!/usr/bin/env bash
# database/cai-dat-db-moi.sh — cài DATABASE TRỐNG bằng một lệnh: tạo role và database, áp script Core rồi module, cấp quyền,
# nghiệm thu. ADR-0136; cách gọi: docs/database/script-runbook.md §3.3.
#
# 🛑 NGƯỜI DÙNG CHẠY trên database thật. Agent không chạy tệp này trên database của người dùng; test của repo chạy nó
#    trong container Postgres tạm (src/BE/Tests/.../OperationsInstallScriptTests).
# 🛑 Gọi từ Git Bash trên Windows (gõ `bash` trong PowerShell có thể vào bash của WSL), hoặc bash trên Linux. Chạy từ đâu cũng được:
#    lệnh tự tìm gốc repo theo vị trí tệp.
#
#   PGHOST=<máy> PGPORT=<cổng> PGADMIN=<tài khoản quản trị cụm> PGDATABASE=<tên database ứng dụng> bash database/cai-dat-db-moi.sh
#   bash database/cai-dat-db-moi.sh --compose        # bản cài Docker Compose: mọi thứ lấy từ .env, không biến PG*
#
# Hai chế độ: THƯỜNG (trên) dùng psql của máy chạy lệnh, nối theo PGHOST/PGPORT. --compose chạy MỌI psql qua
# `docker compose exec -T db`, nối bằng socket trong container; mật khẩu hai role, tên hai role và tên database đi từ .env qua Compose
# vào môi trường của container `db` (COREANDSKILL_*_PASSWORD, COREANDSKILL_*_ROLE, COREANDSKILL_DB_NAME) — lệnh KHÔNG đọc .env,
# KHÔNG thấy mật khẩu; tên role không bí mật nên lệnh đọc giá trị từ môi trường container.
#
# TÊN HAI ROLE (ADR-0157 quyết định 17–22): chế độ thường lấy từ biến POSTGRES_OWNER_ROLE, POSTGRES_APP_ROLE — không đặt thì mặc định
# ở database/van-hanh/ham-chung.sh; --compose lấy từ môi trường container db. Sai khuôn tên (hàm vh_nhan_ten_vai) hoặc .env thiếu khoá
# thì từ chối mã 2 trước lệnh ghi đầu tiên. Tên chọn MỘT lần lúc dựng: lệnh từ chối database không trống và không đổi tên role nào.
# Mọi tệp SQL của lệnh (cấp quyền, nghiệm thu) nhận tên qua hai thiết lập phiên coreandskill.vai_chu, coreandskill.vai_ung_dung —
# lệnh chạy hai câu SET trước từng tệp, trong cùng phiên psql.
#
# Chỉ cài database TRỐNG. Dừng TRƯỚC mọi lệnh ghi, thoát mã 2, khi: thiếu tham số hay công cụ · tên đích là database hệ thống ·
# tên role sai khuôn · database có sẵn schema `core`, hoặc bảng/view/sequence ngoài schema hệ thống · database có sẵn mà chủ hay
# mã hoá sai · tài khoản quản trị không đổi vai được sang role chủ · (--compose) .env không có, thiếu hai khoá tên role, hoặc còn
# giá trị mẫu của .env.example.
# Database đã có dữ liệu đi runbook §3.4, từng tệp một.
#
# Làm theo đúng thứ tự (ADR-0136 quyết định 3), mọi bước từ 3 đến 7 trong phiên đã `SET ROLE <role chủ>` (quyết định 4):
#   1. Role chưa có thì tạo, kèm mật khẩu. Role đã có thì giữ nguyên, kể cả mật khẩu.
#   2. Database chưa có thì tạo (chủ là role chủ, UTF8, mẫu template0).
#   3. Câu kiểm "đang ở đâu, là ai".
#   4. Áp database/scripts/core/*.sql rồi database/scripts/modules/*/*.sql, từng tệp một lần gọi psql, ON_ERROR_STOP,
#      bỏ BOM theo byte; dừng ở tệp lỗi đầu tiên.
#   5. Đối chiếu core.schema_script_history với số tệp vừa áp.
#   6. database/van-hanh/cap-quyen.sql.   7. database/van-hanh/nghiem-thu.sql.
#   8. Thường: IN lệnh bootstrap và lệnh nghiệm thu sau bootstrap (database/van-hanh/nghiem-thu-sau-bootstrap.sql) — KHÔNG chạy:
#      lệnh không biết ứng dụng được triển khai ở đâu.
#      --compose: CHẠY `docker compose run --rm api core bootstrap`, rồi nghiệm thu sau bootstrap; cuối in `docker compose up -d`.
# Giá trị dev công khai (database/dev/) không có đường nào vào tệp này.
#
# --compose làm thêm TRƯỚC bước 1: kiểm .env (có, không còn giá trị mẫu của .env.example — và .env.example VẪN còn chúng,
# nếu không phép dừng im lặng vô hiệu), khởi động RIÊNG container db (`docker compose up -d --wait db`), chờ nhận kết nối TCP
# (healthcheck gốc chỉ hỏi qua socket — pass cả khi máy chủ tạm của lần khởi tạo đầu còn chạy), kiểm môi trường container
# đủ biến. Tài khoản quản trị là `postgres` qua socket trong container — không mật khẩu (ADR-0120 QC4).
#
# Mật khẩu: KHÔNG nằm trong tham số lệnh, tệp mới hay lịch sử lệnh.
#   - Tài khoản quản trị cụm: PGPASSWORD hoặc ~/.pgpass nếu có; không có thì lệnh hỏi một lần (read -s). (--compose: không cần.)
#   - Hai role: chỉ cần khi PHẢI TẠO role. Lấy từ POSTGRES_OWNER_PASSWORD / POSTGRES_APP_PASSWORD nếu có (cho người gọi
#     không tương tác như test); không có thì hỏi (read -s). 🛑 Người gõ tay KHÔNG `export` chúng: lệnh export vào lịch sử shell.
#     (--compose: psql trong container lấy bằng \getenv từ môi trường container db — lệnh không đọc giá trị.)
#   - Câu CREATE ROLE mang mật khẩu đi vào psql qua stdin; lỗi của nó (psql kèm nguyên câu lệnh) đi qua bộ che trước khi in.
#   - Phía MÁY CHỦ: câu CREATE ROLE tới máy chủ mang mật khẩu dạng rõ. Ngay trước nó, cùng phiên, lệnh tắt log_statement, log câu lỗi
#     (log_min_error_statement), log câu chậm/lấy mẫu và pg_stat_statements.track_utility — chỉ superuser đặt được, nên phải tạo role
#     mà quản trị không phải superuser thì lệnh từ chối (mã 2).
#
# Thoát: 0 xong · 1 dừng SAU KHI đã ghi (đọc dòng DỪNG; database dở dang thì xoá rồi chạy lại) · 2 từ chối, CHƯA ghi gì.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)" || exit 2
cd "$ROOT" || exit 2
# shellcheck source=van-hanh/ham-chung.sh
. "$ROOT/database/van-hanh/ham-chung.sh"

OWNER=""   # role chủ — đặt sau khi nhận và kiểm tên (vh_nhan_ten_vai), TRƯỚC mọi lệnh ghi
APP=""     # role ứng dụng — như trên
GRANT_SQL=database/van-hanh/cap-quyen.sql
VERIFY_SQL=database/van-hanh/nghiem-thu.sql
AFTER_BOOTSTRAP_SQL=database/van-hanh/nghiem-thu-sau-bootstrap.sql   # chỉ IN lệnh trỏ tới nó, không chạy: cần bootstrap trước

tu_choi() { echo "TỪ CHỐI — $1" >&2; echo "(Chưa ghi gì vào cụm.)" >&2; exit 2; }
dung()    { echo "DỪNG — $1" >&2; exit 1; }

# ---------------------------------------------------------------- tham số dòng lệnh
CHE_DO=thuong
for tham_so in "$@"; do
  case "$tham_so" in
    --compose) CHE_DO=compose ;;
    -h|--help) awk 'NR > 1 && /^#/ { sub(/^# ?/, ""); print; next } NR > 1 { exit }' "${BASH_SOURCE[0]}"; exit 0 ;;
    *) tu_choi "tham số lạ '$tham_so' — lệnh chỉ nhận --compose hoặc --help; kết nối đặt bằng PGHOST, PGPORT, PGADMIN, PGDATABASE" ;;
  esac
done

# ---------------------------------------------------------------- phép từ chối (mọi phép ở đây CHỈ ĐỌC)
PGHOST_=""; PGADMIN_=""; DB=""
# Tên đi vào câu SQL: chỉ nhận dạng định danh thường — không có đường nào đưa dấu nháy vào câu lệnh.
kiem_ten_db() { # đọc $DB; $1 = chỗ tên đến từ (cho thông điệp)
  [[ "$DB" =~ ^[A-Za-z_][A-Za-z0-9_]{0,62}$ ]] || tu_choi "$1='$DB' không phải tên database hợp lệ (chữ, số, dấu gạch dưới; không bắt đầu bằng số)"
  case "$DB" in
    postgres|template0|template1) tu_choi "$1='$DB' là database hệ thống — không cài vào đó" ;;
  esac
}

if [ "$CHE_DO" = thuong ]; then
  PGHOST_="${PGHOST:-}"; PGADMIN_="${PGADMIN:-}"; DB="${PGDATABASE:-}"
  [ -n "$PGHOST_" ]  || tu_choi "thiếu PGHOST (máy chạy Postgres)"
  [ -n "$PGADMIN_" ] || tu_choi "thiếu PGADMIN (tài khoản quản trị cụm Postgres)"
  [ -n "$DB" ]       || tu_choi "thiếu PGDATABASE (tên database của ứng dụng)"
  kiem_ten_db PGDATABASE
  # Tên hai role: biến môi trường, không đặt thì mặc định ở ham-chung.sh (ADR-0157 quyết định 18, 20). Kiểm TRƯỚC mọi lệnh ghi.
  vh_nhan_ten_vai "${POSTGRES_OWNER_ROLE:-$VH_VAI_CHU_MAC_DINH}" "${POSTGRES_APP_ROLE:-$VH_VAI_UNG_DUNG_MAC_DINH}" \
    || tu_choi "$VH_LOI_VAI (đặt bằng POSTGRES_OWNER_ROLE, POSTGRES_APP_ROLE)"
  OWNER="$VH_VAI_CHU"; APP="$VH_VAI_UNG_DUNG"
  command -v psql >/dev/null 2>&1 || tu_choi "psql không có trong PATH (cài PostgreSQL client, hoặc thêm thư mục bin của nó vào PATH)"
else
  # Git Bash đổi đường dẫn kiểu /abc thành đường Windows khi gọi docker.exe: tắt, để `-f -` và lệnh trong container đi nguyên văn.
  export MSYS_NO_PATHCONV=1
  # Kết nối do Compose lo: PG* của người gọi không có tác dụng ở đây — nói ra, đừng im lặng bỏ qua.
  [ -z "${PGHOST:-}${PGPORT:-}${PGADMIN:-}${PGDATABASE:-}" ] || echo "Ghi chú: --compose bỏ qua PGHOST/PGPORT/PGADMIN/PGDATABASE — tên database lấy từ .env (POSTGRES_DB), quản trị là postgres trong container." >&2
  unset PGPORT
  command -v docker >/dev/null 2>&1 || tu_choi "docker không có trong PATH"
  docker compose version >/dev/null 2>&1 || tu_choi "'docker compose' không chạy được (cần Docker Compose v2 trở lên)"
  [ -f docker-compose.yml ] || tu_choi "không thấy docker-compose.yml ở $ROOT"
  [ -f .env ] || tu_choi "không thấy .env ở $ROOT — copy .env.example thành .env rồi điền giá trị thật"
  [ -f .env.example ] || tu_choi "không thấy .env.example ở $ROOT — phép kiểm giá trị mẫu cần nó"
  # Hai chuỗi mẫu của .env.example: giá trị bí mật (doi-gia-tri-nay) và tên miền/thư điện tử (doi-thanh-…). Phải CÒN ở .env.example,
  # nếu không phép dừng dưới đây im lặng thành vô hiệu (ai đổi chuỗi mẫu ở đó thì phải đổi cả ở đây).
  # Dòng chú thích (#) không tính: .env copy từ .env.example mang cả lời giải thích của nó.
  dong_gia_tri() { grep -v '^[[:space:]]*#' "$1"; }
  for mau in doi-gia-tri-nay doi-thanh-; do
    dong_gia_tri .env.example | grep -qF -- "$mau" || tu_choi ".env.example không còn giá trị mẫu '$mau' — phép dừng khi .env còn giá trị mẫu sẽ vô hiệu; sửa lệnh này cho khớp .env.example"
    if dong_gia_tri .env | grep -qF -- "$mau"; then
      tu_choi ".env còn giá trị mẫu của .env.example ('$mau') ở khoá: $(dong_gia_tri .env | grep -F -- "$mau" | cut -d= -f1 | tr -d '\r' | tr '\n' ' ')— điền giá trị thật rồi chạy lại"
    fi
  done
  # Hai khoá tên role (ADR-0157 quyết định 21): BẮT BUỘC, không mặc định. Thiếu thì Compose dừng ở mọi lệnh với một câu khó đọc — nói ra
  # trước. Giá trị đã đặt trong môi trường của người gọi cũng được Compose nhận, nên không chỉ nhìn .env.
  for khoa in POSTGRES_OWNER_ROLE POSTGRES_APP_ROLE; do
    dong_gia_tri .env | grep -Eq "^[[:space:]]*${khoa}=[[:space:]]*[^[:space:]]" || [ -n "${!khoa:-}" ] \
      || tu_choi ".env thiếu khoá $khoa — Compose bắt buộc hai khoá POSTGRES_OWNER_ROLE, POSTGRES_APP_ROLE, không có giá trị mặc định; chép hai dòng từ .env.example"
  done
  PGHOST_="container db (docker compose)"; PGADMIN_=postgres
fi

mapfile -t SCRIPTS < <(vh_liet_ke_script)
ls database/scripts/core/*.sql >/dev/null 2>&1 || tu_choi "database/scripts/core/ không có script nào — sai thư mục hay clone hỏng"
for tep in "$GRANT_SQL" "$VERIFY_SQL"; do
  [ -f "$tep" ] || tu_choi "không thấy $tep"
done
# --compose chạy cả nghiệm thu sau bootstrap: thiếu tệp thì dừng NGAY, không để lộ ra sau khi đã ghi.
[ "$CHE_DO" = thuong ] || [ -f "$AFTER_BOOTSTRAP_SQL" ] || tu_choi "không thấy $AFTER_BOOTSTRAP_SQL"

TMPD="$(mktemp -d)" || exit 2
trap 'rm -rf "$TMPD"' EXIT

# Cửa DUY NHẤT vào tài khoản quản trị cụm; mọi `psql` của lệnh này đi qua đây, ở cả hai chế độ.
# -w: không bao giờ tự hỏi mật khẩu — lệnh hỏi bằng read -s ở dưới, hoặc dừng.
# pg_stdin: stdin do người gọi cấp (câu CREATE ROLE, `-f -`). pg: không cấp stdin — `docker compose exec -T` mà để nguyên stdin
# của lệnh cài thì nuốt phím gõ của người dùng.
pg_stdin() {
  if [ "$CHE_DO" = compose ]; then
    docker compose exec -T -e PGCLIENTENCODING=UTF8 db psql "${VH_PSQL_FLAGS[@]}" -q -w -U postgres "$@"
  else
    psql "${VH_PSQL_FLAGS[@]}" -q -w -U "$PGADMIN_" "$@"
  fi
}
pg() { pg_stdin "$@" </dev/null; }

if [ "$CHE_DO" = compose ]; then
  # Khởi động RIÊNG db (không kéo api, caddy). --wait chờ healthcheck gốc; healthcheck hỏi qua socket nên cũng pass khi máy chủ
  # tạm của lần khởi tạo đầu còn chạy → vòng dưới chờ máy chủ thật nhận kết nối TCP.
  echo ">>> Khởi động riêng container db và chờ healthy"
  docker compose up -d --wait db </dev/null >&2 || tu_choi "không khởi động được container db (docker compose up -d --wait db) — đọc lỗi ở trên"
  for _ in $(seq 1 30); do
    docker compose exec -T db pg_isready -q -h 127.0.0.1 -U postgres </dev/null && break
    sleep 2
  done
  docker compose exec -T db pg_isready -q -h 127.0.0.1 -U postgres </dev/null || tu_choi "container db không nhận kết nối TCP sau 60 giây — docker compose logs db"
  # Môi trường của container db phải đủ ba biến (ADR-0136 quyết định 5). Chỉ in TÊN biến thiếu, không in giá trị.
  BIEN_THIEU="$(docker compose exec -T db sh -c 'for v in COREANDSKILL_DB_NAME COREANDSKILL_OWNER_ROLE COREANDSKILL_APP_ROLE COREANDSKILL_OWNER_PASSWORD COREANDSKILL_APP_PASSWORD; do eval "val=\${$v:-}"; [ -n "$val" ] || printf "%s " "$v"; done' </dev/null)" \
    || tu_choi "không đọc được môi trường của container db"
  [ -z "$BIEN_THIEU" ] || tu_choi "container db thiếu biến môi trường: ${BIEN_THIEU}— docker-compose.yml service db phải khai chúng, và .env phải đặt POSTGRES_OWNER_ROLE, POSTGRES_APP_ROLE, POSTGRES_OWNER_PASSWORD, POSTGRES_APP_PASSWORD (POSTGRES_DB nếu muốn tên khác 'coreandskill')"
  DB="$(docker compose exec -T db printenv COREANDSKILL_DB_NAME </dev/null | tr -d '\r\n')"
  kiem_ten_db "POSTGRES_DB (.env)"
  # Tên role: từ môi trường container db (Compose lấy từ .env) — không bí mật nên đọc được giá trị (ADR-0157 quyết định 20).
  TEN_CHU="$(docker compose exec -T db printenv COREANDSKILL_OWNER_ROLE </dev/null | tr -d '\r\n')"
  TEN_UNG_DUNG="$(docker compose exec -T db printenv COREANDSKILL_APP_ROLE </dev/null | tr -d '\r\n')"
  vh_nhan_ten_vai "$TEN_CHU" "$TEN_UNG_DUNG" || tu_choi "$VH_LOI_VAI (POSTGRES_OWNER_ROLE, POSTGRES_APP_ROLE ở .env)"
  OWNER="$VH_VAI_CHU"; APP="$VH_VAI_UNG_DUNG"
fi

echo "== Cài database trống: $DB trên $PGHOST_${PGPORT:+:$PGPORT}, quản trị bằng $PGADMIN_ =="

if ! LOI="$(pg -d postgres -At -c 'SELECT 1' 2>&1 >/dev/null)"; then
  if [ "$CHE_DO" = compose ]; then
    tu_choi "không nối được vào cụm trong container db: $LOI"
  elif [ -z "${PGPASSWORD:-}" ] && [ -t 0 ]; then
    printf 'Mật khẩu tài khoản quản trị cụm (%s): ' "$PGADMIN_"
    read -rs PGPASSWORD; echo
    export PGPASSWORD
    LOI="$(pg -d postgres -At -c 'SELECT 1' 2>&1 >/dev/null)" || tu_choi "không nối được vào cụm bằng $PGADMIN_: $LOI"
  else
    tu_choi "không nối được vào cụm bằng $PGADMIN_: $LOI — đặt PGPASSWORD hoặc ~/.pgpass, hoặc chạy trên terminal để lệnh hỏi"
  fi
fi

# Hai role: có chưa, có đặc quyền thừa không.
ROLE_INFO="$(pg -d postgres -At -F '|' -c "SELECT rolname, rolsuper, rolcreatedb, rolcreaterole FROM pg_roles WHERE rolname IN ('$OWNER', '$APP')")" \
  || tu_choi "không đọc được pg_roles"
CO_OWNER=0; CO_APP=0
while IFS='|' read -r ten sieu tao_db tao_role; do
  [ -n "$ten" ] || continue
  if [ "$sieu" = t ] || [ "$tao_db" = t ] || [ "$tao_role" = t ]; then
    tu_choi "role $ten đã có và mang đặc quyền thừa (superuser=$sieu, createdb=$tao_db, createrole=$tao_role) — mô hình quyền của Core không cho"
  fi
  [ "$ten" = "$OWNER" ] && CO_OWNER=1
  [ "$ten" = "$APP" ] && CO_APP=1
done <<< "$ROLE_INFO"

# Quyền của tài khoản quản trị: đổi vai được sang chủ (quyết định 4), và tạo được database.
QUYEN_QUAN_TRI="$(pg -d postgres -At -F '|' -c "SELECT rolsuper, rolcreatedb FROM pg_roles WHERE rolname = current_user")" \
  || tu_choi "không đọc được quyền của $PGADMIN_"
LA_SIEU="${QUYEN_QUAN_TRI%%|*}"; DUOC_TAO_DB="${QUYEN_QUAN_TRI##*|}"
if [ "$CO_OWNER" = 1 ]; then
  VAI="$(pg -d postgres -At -c "SET ROLE $OWNER" -c 'SELECT current_user' 2>&1 | tail -n1)"
  [ "$VAI" = "$OWNER" ] || tu_choi "tài khoản $PGADMIN_ không đổi vai được sang $OWNER ($VAI) — lệnh cần tài khoản quản trị đổi được vai (ADR-0136 quyết định 4)"
else
  [ "$LA_SIEU" = t ] || tu_choi "role $OWNER chưa có và $PGADMIN_ không phải superuser nên không đảm bảo đổi vai được sang nó — dùng tài khoản superuser, hoặc nhờ người quản trị cụm tạo trước hai role"
fi
# Tạo role gửi mật khẩu dạng rõ trong câu CREATE ROLE; chặn log máy chủ ghi câu đó cần superuser (xem KHOI_TAT_LOG_CAU_LENH).
if [ "$CO_APP" = 0 ] && [ "$LA_SIEU" != t ]; then
  tu_choi "role $APP chưa có và $PGADMIN_ không phải superuser: tạo role gửi mật khẩu dạng rõ trong câu CREATE ROLE, mà chỉ superuser mới chặn được log máy chủ ghi câu đó — dùng tài khoản superuser, hoặc nhờ người quản trị cụm tạo trước hai role (runbook §3.3, \\password)"
fi

# Database đích: có chưa; có rồi thì phải TRỐNG, đúng chủ, đúng mã hoá.
CO_DB="$(pg -d postgres -At -F '|' -c "SELECT pg_get_userbyid(datdba), pg_encoding_to_char(encoding) FROM pg_database WHERE datname = '$DB'")" \
  || tu_choi "không đọc được pg_database"
if [ -n "$CO_DB" ]; then
  KIEM_TRONG="$(pg -d "$DB" -At -F '|' -c "
    SELECT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'core'),
           (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
             WHERE c.relkind IN ('r', 'p', 'v', 'm', 'S', 'f')
               AND n.nspname NOT IN ('pg_catalog', 'information_schema')
               AND n.nspname NOT LIKE 'pg\_toast%' AND n.nspname NOT LIKE 'pg\_temp\_%'),
           (SELECT coalesce(string_agg(n.nspname || '.' || c.relname, ', ' ORDER BY n.nspname, c.relname), '')
              FROM (SELECT c.relnamespace, c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
                     WHERE c.relkind IN ('r', 'p', 'v', 'm', 'S', 'f')
                       AND n.nspname NOT IN ('pg_catalog', 'information_schema')
                       AND n.nspname NOT LIKE 'pg\_toast%' AND n.nspname NOT LIKE 'pg\_temp\_%'
                     ORDER BY 1, 2 LIMIT 5) c JOIN pg_namespace n ON n.oid = c.relnamespace)" 2>&1)" \
    || tu_choi "database $DB đã có nhưng $PGADMIN_ không nối được vào để kiểm trống: $KIEM_TRONG"
  IFS='|' read -r CO_CORE SO_DOI_TUONG MAU <<< "$KIEM_TRONG"
  [ "$CO_CORE" = f ] || tu_choi "database $DB không trống: đã có schema core — đã cài, hoặc cài dở. Xoá database rồi chạy lại; database có dữ liệu thì đi runbook §3.4, từng tệp một"
  [ "$SO_DOI_TUONG" = 0 ] || tu_choi "database $DB không trống: có $SO_DOI_TUONG bảng/view/sequence ngoài schema hệ thống (vd: $MAU). Lệnh chỉ cài database trống"
  CHU_DB="${CO_DB%%|*}"; MA_HOA="${CO_DB##*|}"
  [ "$CHU_DB" = "$OWNER" ] || tu_choi "database $DB có chủ là '$CHU_DB', cần $OWNER"
  [ "$MA_HOA" = UTF8 ] || tu_choi "database $DB có mã hoá '$MA_HOA', cần UTF8"
else
  [ "$LA_SIEU" = t ] || [ "$DUOC_TAO_DB" = t ] || tu_choi "$PGADMIN_ không có quyền tạo database"
fi

# Mật khẩu hai role — chỉ khi phải tạo. Hỏi/kiểm HẾT trước lệnh ghi đầu tiên.
hoi_mat_khau() { # hoi_mat_khau <biến nhận kết quả> <biến môi trường> <tên role>
  local dich="$1" env_ten="$2" role="$3" gia_tri lai
  gia_tri="${!env_ten:-}"
  if [ -z "$gia_tri" ]; then
    [ -t 0 ] || tu_choi "role $role chưa có nên cần mật khẩu: đặt biến $env_ten, hoặc chạy trên terminal để lệnh hỏi"
    read -rsp "Mật khẩu cho role $role (sẽ tạo): " gia_tri; echo
    read -rsp "Nhập lại: " lai; echo
    [ "$gia_tri" = "$lai" ] || tu_choi "hai lần nhập mật khẩu của $role không khớp"
  fi
  [ -n "$gia_tri" ] || tu_choi "mật khẩu của $role rỗng"
  printf -v "$dich" '%s' "$gia_tri"
}
MK_OWNER=""; MK_APP=""
# --compose: mật khẩu ở trong container (đã kiểm đủ biến ở trên), lệnh không giữ giá trị nào.
if [ "$CHE_DO" = thuong ]; then
  [ "$CO_OWNER" = 1 ] || hoi_mat_khau MK_OWNER POSTGRES_OWNER_PASSWORD "$OWNER"
  [ "$CO_APP" = 1 ]   || hoi_mat_khau MK_APP POSTGRES_APP_PASSWORD "$APP"
fi

# ---------------------------------------------------------------- từ đây là GHI. Mọi lỗi là mã 1.
NHAY="'"
# Bộ che mật khẩu: mọi chuỗi psql đã in ra đi qua đây. Lỗi cú pháp của psql kèm nguyên câu lệnh, câu CREATE ROLE có mật khẩu.
che_mat_khau() { # che_mat_khau <văn bản>
  local van_ban="$1" mk
  for mk in "$MK_OWNER" "$MK_APP" "${PGPASSWORD:-}"; do
    [ -n "$mk" ] || continue
    van_ban="${van_ban//"$mk"/***}"
    van_ban="${van_ban//"${mk//\'/\'\'}"/***}"
  done
  # Lưới thứ hai cho --compose (lệnh không giữ mật khẩu để che theo giá trị): che mọi literal sau PASSWORD.
  printf '%s\n' "$van_ban" | sed "s/PASSWORD '[^']*'/PASSWORD '***'/g"
}

# Cả hai chế độ gửi mật khẩu DẠNG RÕ trong câu CREATE ROLE tới máy chủ (psql thay :'mat_khau' ở phía client). Máy chủ ghi câu lệnh vào
# log khi log_statement = 'ddl'/'all', hoặc khi câu lỗi (log_min_error_statement, dòng STATEMENT:), hoặc khi chậm (log_min_duration_*),
# hoặc khi được lấy mẫu; pg_stat_statements có thể giữ câu tiện ích. Nên TRƯỚC câu CREATE ROLE, trong CÙNG phiên psql, tắt các đường đó.
# Băm SCRAM ở client (như \password) không làm gọn được bằng bash + psql: \password đọc từ terminal chứ không từ stdin, còn tự băm cần
# openssl đủ mới và đúng phiên bản trong cả máy chạy lệnh lẫn container db. Các tham số dưới đây chỉ superuser đặt được (đặt không được thì
# psql dừng TRƯỚC CREATE ROLE — hỏng kín); phép từ chối ở trên đã đòi superuser khi phải tạo role.
# pg_stat_statements.track_utility: tên không tồn tại khi extension chưa nạp, nên đặt trong khối bắt lỗi — cụm không có extension vẫn cài được.
# standard_conforming_strings = on là điều kiện để chế độ thường thoát mật khẩu chỉ bằng nhân đôi nháy đơn (cụm đặt off thì `\` trong chuỗi
# là ký tự thoát: mật khẩu kết thúc bằng `\` làm câu lỗi và thông điệp lỗi vào log kèm mật khẩu, `\` ở giữa bị nuốt âm thầm). USERSET — không cần quyền.
KHOI_TAT_LOG_CAU_LENH="SET standard_conforming_strings = on;
SET log_statement = 'none';
SET log_min_error_statement = 'panic';
SET log_min_duration_statement = -1;
SET log_min_duration_sample = -1;
SET log_statement_sample_rate = 0;
SET log_transaction_sample_rate = 0;
DO \$tat\$ BEGIN PERFORM set_config('pg_stat_statements.track_utility', 'off', false); EXCEPTION WHEN OTHERS THEN NULL; END \$tat\$;"

# Mật khẩu đi vào psql qua STDIN — không qua tham số (ps đọc được), không qua tệp.
# Thường: câu lệnh mang mật khẩu. --compose: câu lệnh chỉ mang :'mat_khau', psql trong container lấy giá trị bằng \getenv.
tao_role() { # tao_role <role> <mật khẩu> <biến môi trường của container db mang mật khẩu đó>
  local ma="${2//\'/\'\'}" ra
  if [ "$CHE_DO" = compose ]; then
    ra="$(pg_stdin -d postgres 2>&1 <<EOF
\\getenv mat_khau $3
$KHOI_TAT_LOG_CAU_LENH
CREATE ROLE $1 LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD :'mat_khau';
EOF
)" || { che_mat_khau "$ra" >&2; dung "không tạo được role $1"; }
  else
    ra="$({ printf '%s\n' "$KHOI_TAT_LOG_CAU_LENH"
            printf "CREATE ROLE %s LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD '%s';\n" "$1" "$ma"; } | pg_stdin -d postgres 2>&1)" \
      || { che_mat_khau "$ra" >&2; dung "không tạo được role $1"; }
  fi
}

echo ">>> Bước 1: role"
if [ "$CO_OWNER" = 1 ]; then echo "    $OWNER đã có — giữ nguyên, kể cả mật khẩu"; else tao_role "$OWNER" "$MK_OWNER" COREANDSKILL_OWNER_PASSWORD; echo "    đã tạo $OWNER"; fi
if [ "$CO_APP" = 1 ];   then echo "    $APP đã có — giữ nguyên, kể cả mật khẩu";   else tao_role "$APP" "$MK_APP" COREANDSKILL_APP_PASSWORD;     echo "    đã tạo $APP"; fi

echo ">>> Bước 2: database"
if [ -n "$CO_DB" ]; then
  echo "    $DB đã có và trống, chủ $OWNER, UTF8"
else
  # Một lệnh -c riêng: nhiều câu trong một -c chạy trong MỘT transaction, mà CREATE DATABASE không chạy được trong transaction.
  pg -d postgres -c "CREATE DATABASE \"$DB\" OWNER $OWNER ENCODING 'UTF8' TEMPLATE template0" \
    || dung "không tạo được database $DB"
  echo "    đã tạo $DB"
fi

# Phiên dưới vai chủ: mọi đối tượng tạo ra thuộc $OWNER, lệnh không cần mật khẩu của nó. Cùng phiên, trước mọi tệp: hai thiết lập phiên
# mà cap-quyen.sql, nghiem-thu.sql đọc để biết tên role (ADR-0157 quyết định 19) — tên đã qua vh_nhan_ten_vai nên đưa vào nháy đơn an toàn.
PHIEN_CHU=(-c "SET ROLE $OWNER" -c "SET coreandskill.vai_chu = '$OWNER'" -c "SET coreandskill.vai_ung_dung = '$APP'")
chu() { pg -d "$DB" "${PHIEN_CHU[@]}" "$@"; }
chu_stdin() { pg_stdin -d "$DB" "${PHIEN_CHU[@]}" "$@"; }

echo ">>> Bước 3: đang ở đâu, là ai"
VI_TRI="$(chu -At -c "SELECT current_database() || '|' || current_user || '|' || coalesce(inet_server_addr()::text, '')" | tail -n1 | tr -d '\r')" \
  || dung "không nối được vào $DB và đổi vai sang $OWNER"
echo "    $VI_TRI"
case "$VI_TRI" in
  "$DB|$OWNER|"*) ;;
  *) dung "mong đợi '$DB|$OWNER|…', nhận '$VI_TRI'" ;;
esac

chay_tep() { # chay_tep <đường dẫn tệp> <lời dừng> — bản chép đã bỏ BOM, GIỮ tên tệp để lỗi của psql nêu đúng tên
  local f="$1" ban_chep
  ban_chep="$TMPD/$(basename "$f")"
  vh_bo_bom "$f" "$ban_chep"
  echo ">>> $f"
  if [ "$CHE_DO" = compose ]; then
    # Trong container chỉ ./database/scripts được gắn (chỉ-đọc, còn BOM): đưa bản đã bỏ BOM qua stdin. psql gọi tệp này là <stdin>.
    chu_stdin -f - < "$ban_chep" || dung "tại $f — $2"
  else
    chu -f "$ban_chep" || dung "tại $f — $2"
  fi
}

echo ">>> Bước 4: script schema (${#SCRIPTS[@]} tệp, Core trước, module sau)"
for f in "${SCRIPTS[@]}"; do
  chay_tep "$f" "đọc lỗi ở trên, sửa tệp, xoá database $DB rồi chạy lại từ đầu"
done

echo ">>> Bước 5: đối chiếu core.schema_script_history với số tệp"
LICH_SU="$(chu -At -c 'SELECT script_name FROM core.schema_script_history' | tr -d '\r')" \
  || dung "không đọc được core.schema_script_history"
LICH_SU="$(printf '%s\n' "$LICH_SU" | grep -v '^$' | grep -v '^SET$' || true)"
for f in "${SCRIPTS[@]}"; do
  so_dong="$(printf '%s\n' "$LICH_SU" | grep -cxF -- "$(basename "$f")")"
  [ "$so_dong" = 1 ] || dung "$(basename "$f") có $so_dong dòng trong core.schema_script_history, cần đúng 1 — script không tự ghi lịch sử (runbook §3.1)"
done
TONG="$(printf '%s\n' "$LICH_SU" | grep -c .)"
[ "$TONG" = "${#SCRIPTS[@]}" ] || dung "core.schema_script_history có $TONG dòng, có ${#SCRIPTS[@]} tệp đã áp — lịch sử có dòng không thuộc tệp nào"
echo "    khớp: $TONG tệp, $TONG dòng"

echo ">>> Bước 6: cấp quyền"
chay_tep "$GRANT_SQL" "cấp quyền hỏng — xoá database $DB rồi chạy lại"

echo ">>> Bước 7: nghiệm thu"
chay_tep "$VERIFY_SQL" "NGHIỆM THU LỆCH — đọc dòng NGHIEM THU LECH [...] ở trên; xoá database $DB rồi chạy lại sau khi sửa"

if [ "$CHE_DO" = compose ]; then
  echo ">>> Bước 8: bootstrap — docker compose run --rm api core bootstrap (khoá Core:Bootstrap:* lấy từ .env)"
  docker compose run --rm -T api core bootstrap </dev/null \
    || dung "bootstrap lỗi — đọc lỗi ở trên. Database $DB ĐÃ cài và qua nghiệm thu nên lệnh cài không chạy lại được (database không trống): sửa .env (Core:Bootstrap:*) rồi chạy tay 'docker compose run --rm api core bootstrap', sau đó nghiệm thu: docker compose exec -T db psql -X -v ON_ERROR_STOP=1 -U postgres -d $DB -c 'SET ROLE $OWNER' -c \"SET coreandskill.vai_chu = '$OWNER'\" -c \"SET coreandskill.vai_ung_dung = '$APP'\" -f - < $AFTER_BOOTSTRAP_SQL"
  echo ">>> Bước 8b: nghiệm thu sau bootstrap"
  chay_tep "$AFTER_BOOTSTRAP_SQL" "NGHIỆM THU SAU BOOTSTRAP LỆCH — đọc dòng NGHIEM THU LECH [...] ở trên"
  cat <<EOF

XONG: database $DB đã cài, cấp quyền, bootstrap và qua nghiệm thu (${#SCRIPTS[@]} script).

Còn lại — dựng phần chạy thật (api, caddy). Hai tên miền API_DOMAIN và FE_DOMAIN phải trỏ DNS về máy chủ TRƯỚC lệnh này (ADR-0120):
  docker compose up -d
EOF
  exit 0
fi

CONG_ARG="${PGPORT:+ -p $PGPORT}"   # lệnh in ra phải mang cổng của lần chạy này: PGPORT người dùng đặt cùng dòng lệnh, không export
cat <<EOF

XONG: database $DB đã cài, cấp quyền và qua nghiệm thu (${#SCRIPTS[@]} script).

Bước 8 — bootstrap: lệnh KHÔNG tự chạy nó, vì không biết ứng dụng được triển khai ở đâu. Làm một lần, theo
docs/database/script-runbook.md §3.3 bước 4, 5 (khoá Core:Bootstrap:* — bảng "Khoá cấu hình của lệnh bootstrap" cùng mục):
  Bước 4 — đặt khoá Core:Bootstrap:* cho nơi ứng dụng chạy (user-secrets, biến môi trường, hoặc .env của bản cài Compose).
  Bước 5 — chạy bằng chuỗi kết nối của $APP, MỘT lần:
      (cd src/BE && dotnet run --project CoreAndSkill.Api -- core bootstrap)     # máy có mã nguồn
      docker compose run --rm api core bootstrap                                  # bản cài Compose
Mật khẩu của $APP là mật khẩu đã đặt ở bước 1 — đặt nó vào chuỗi kết nối của ứng dụng.

Nghiệm thu sau bootstrap — chạy NGAY SAU lệnh bootstrap thành công (chỉ đọc; thoát 0 = đạt, khác 0 = đọc dòng NGHIEM THU LECH [...]):
  psql -X -v ON_ERROR_STOP=1 -h "$PGHOST_"$CONG_ARG -U "$PGADMIN_" -d "$DB" -c 'SET ROLE $OWNER' -c "SET coreandskill.vai_chu = '$OWNER'" -c "SET coreandskill.vai_ung_dung = '$APP'" -f $AFTER_BOOTSTRAP_SQL
EOF
