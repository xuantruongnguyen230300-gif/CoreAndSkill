#!/usr/bin/env bash
# scripts/dev/dung-may-dev.sh — MỘT lệnh vào của máy dev: từ clone tới lúc chỉ còn chạy BE, FE (ADR-0157 quyết định 4–9).
# Chủ của đoạn mô tả: docs/quy-uoc/chay-may-dev.md, đoạn "Lệnh vào". Chạy trong Git Bash (Windows) hay bash (Linux, macOS).
#
#   bash scripts/dev/dung-may-dev.sh --kiem-tra   # CHỈ ĐỌC: kiểm điều kiện, không build, không ghi, không nối database
#   bash scripts/dev/dung-may-dev.sh              # NGƯỜI DÙNG CHẠY — có chạm database dev (qua scripts/dev/ap-db-dev.sh)
#
# Gọi lần lượt, dừng ở bước hỏng đầu tiên:
#   1. scripts/dev/chuan-bi-may-dev.sh — điều kiện, chứng chỉ HTTPS dev, kho tệp, npm ci (chỉ khi cần).
#   2. psql có trong PATH; Postgres trả lời ở localhost theo PGPORT. Chưa trả lời mà có Docker: HỎI y/N rồi bật hay tạo
#      container Postgres dev. Không có Docker: dừng, nêu hai đường.
#   3. dotnet build project API — lỗi biên dịch dừng trước khi chạm database.
#   4. scripts/dev/ap-db-dev.sh — tạo/áp/cấp quyền/nghiệm thu/bootstrap (hỏi mật khẩu tài khoản quản trị cụm).
#   5. In lệnh chạy BE, FE và tài khoản đăng nhập (đọc lúc chạy từ appsettings.Development.json).
#
# KHÔNG tự khởi chạy BE, FE. KHÔNG cài .NET, Node, Postgres, Docker — chỉ nói thiếu gì.
# 🛑 CHỈ máy dev, Postgres trên chính máy này (PGHOST chỉ nhận localhost, 127.0.0.1, ::1).
#
# Không viết cứng tên riêng của dự án: giá trị đọc từ tệp (docker-compose.yml, appsettings.Development.json) lúc chạy.
# NGOẠI LỆ DUY NHẤT — tham số container Postgres dev, khối "Container Postgres dev" dưới: script là NGUỒN của chúng
# (docs/database/script-runbook.md §6 trỏ vào đây). Đè được bằng biến môi trường.
# Biến: PGHOST (mặc định localhost), PGPORT (mặc định 5432 — chuỗi nối của BE ở appsettings.Development.json cũng là 5432),
#       PGADMIN, PGDATABASE (do ap-db-dev.sh đọc), DEV_PG_CONTAINER.
# Thoát 0 = xong · 1 = dừng, dòng "DUNG — …" (--kiem-tra: còn mục THIEU) · 2 = không chạy được, CHƯA ghi gì.
set -uo pipefail

KIEM_TRA=0
case "${1:-}" in
  --kiem-tra) KIEM_TRA=1 ;;
  "") ;;
  *) echo "Dùng: bash scripts/dev/dung-may-dev.sh [--kiem-tra]"; exit 2 ;;
esac

ROOT="${DEV_ROOT:-$(cd "$(dirname "$0")/../.." && pwd)}"
cd "$ROOT" || exit 2

# ---- Container Postgres dev — tham số lấy từ docs/database/script-runbook.md §6, khối lệnh docker run cũ (nay trỏ vào đây).
# Cổng chỉ mở cho chính máy (127.0.0.1): mật khẩu của database dev công khai trên GitHub. Phiên bản theo docker-compose.yml.
CONTAINER="${DEV_PG_CONTAINER:-coreandskill-db}"
ADMIN_PW_CONTAINER="dev"
PG_HOST="${PGHOST:-localhost}"
PG_PORT="${PGPORT:-5432}"

COMPOSE="$ROOT/docker-compose.yml"
for f in "$ROOT/scripts/dev/chuan-bi-may-dev.sh" "$ROOT/scripts/dev/ap-db-dev.sh" "$ROOT/scripts/dev/ham-chung-dev.sh" "$COMPOSE"; do
  [ -f "$f" ] || { echo "ABORT — không thấy ${f#"$ROOT"/}"; exit 2; }
done
case "$PG_HOST" in
  localhost|127.0.0.1|::1) ;;
  *) echo "ABORT — PGHOST='$PG_HOST' không phải máy này. Lệnh chỉ cho database cục bộ (docs/database/script-runbook.md §6)."; exit 2 ;;
esac

# Project API: thư mục DUY NHẤT dưới src/BE có appsettings.Development.json — host thuộc vùng dự án, tên do dự án đặt.
# Luật nằm ở MỘT chỗ, scripts/dev/ham-chung-dev.sh (ADR-0157 quyết định 23); không thấy hay thấy hơn một thì hàm in ABORT, ta thoát 2.
# shellcheck source=ham-chung-dev.sh
. "$ROOT/scripts/dev/ham-chung-dev.sh" || exit 2
dev_tim_host "$ROOT" || exit 2
API_DIR="$DEV_HOST_DIR"
API_NAME="$DEV_HOST_NAME"
APPSET="$DEV_HOST_APPSET"
API_CSPROJ="$(ls "$API_DIR"/*.csproj 2>/dev/null | head -n1)"
[ -n "$API_CSPROJ" ] || { echo "ABORT — không thấy tệp .csproj trong ${API_DIR#"$ROOT"/}"; exit 2; }

NTHIEU=0
ok()    { printf '  OK     %s\n' "$1"; }
canh()  { printf '  CANH   %s\n' "$1"; }
thieu() { printf '  THIEU  %s\n' "$1"; NTHIEU=$((NTHIEU + 1)); }
lam()   { printf '  LAM    %s\n' "$1"; }
dung()  { echo "DUNG — $1"; exit 1; }
# Thiếu: --kiem-tra thì ghi nhận và đi tiếp để liệt kê hết; chế độ làm việc thì dừng ngay ở bước hỏng đầu tiên.
bao_thieu() { if [ "$KIEM_TRA" -eq 1 ]; then thieu "$1"; else dung "$1"; fi; }
gop() { tr '\n\r\t' '   ' < "$1"; }
gia_tri() { gop "$APPSET" | sed -n "s/.*\"$1\"[[:space:]]*:[[:space:]]*\"\\([^\"]*\\)\".*/\\1/p" | head -n1; }

pg_dang_tra_loi() { # cùng phép với pg_isready; thiếu pg_isready thì thử mở cổng TCP bằng bash
  if command -v pg_isready >/dev/null 2>&1; then pg_isready -q -h "$PG_HOST" -p "$PG_PORT"; return $?; fi
  (exec 3<>"/dev/tcp/$PG_HOST/$PG_PORT") 2>/dev/null
}

hoi_yn() { # hoi_yn <câu hỏi> — 0 khi trả lời y/Y; không có terminal thì coi là không
  local tl=""
  [ -t 0 ] || return 1
  read -r -p "$1 [y/N] " tl
  case "$tl" in y|Y|yes|YES) return 0 ;; *) return 1 ;; esac
}

HAI_DUONG="Hai đường: (a) bật Postgres đã cài trên máy này (dịch vụ Postgres, nghe $PG_HOST:$PG_PORT); (b) cài Docker rồi chạy lại lệnh này — lệnh sẽ hỏi có tạo container không."

echo "== Bước 1/4 — chuẩn bị máy (scripts/dev/chuan-bi-may-dev.sh) =="
if [ "$KIEM_TRA" -eq 1 ]; then
  DUNG_MAY_DEV=1 bash "$ROOT/scripts/dev/chuan-bi-may-dev.sh" --kiem-tra
  rc=$?
  case "$rc" in
    0) ;;
    1) thieu "chuan-bi-may-dev.sh --kiem-tra báo THIEU — đọc ở trên" ;;
    *) echo "ABORT — chuan-bi-may-dev.sh không chạy được (mã $rc)"; exit 2 ;;
  esac
else
  DUNG_MAY_DEV=1 bash "$ROOT/scripts/dev/chuan-bi-may-dev.sh"
  rc=$?
  case "$rc" in
    0) ;;
    2) echo "ABORT — chuan-bi-may-dev.sh không chạy được (mã 2)"; exit 2 ;;
    *) dung "chuan-bi-may-dev.sh dừng (mã $rc) — đọc dòng DUNG/THIEU ở trên, sửa rồi chạy lại" ;;
  esac
fi

echo
echo "== Bước 2/4 — PostgreSQL ($PG_HOST:$PG_PORT) =="
if command -v psql >/dev/null 2>&1; then
  ok "psql có trong PATH"
else
  bao_thieu "psql không có trong PATH — cài PostgreSQL (kèm psql) hay thêm thư mục bin của nó vào PATH; Windows: docs/wiki-core/be/ly-do/script-runbook.md §6, mục 'Windows — psql không có trong PATH'. Script không tự cài."
fi

if pg_dang_tra_loi; then
  ok "Postgres đang trả lời ở $PG_HOST:$PG_PORT"
elif ! command -v docker >/dev/null 2>&1; then
  bao_thieu "Postgres không trả lời ở $PG_HOST:$PG_PORT và máy không có docker. $HAI_DUONG"
elif ! docker info >/dev/null 2>&1; then
  bao_thieu "Postgres không trả lời ở $PG_HOST:$PG_PORT; có docker nhưng daemon chưa chạy — mở Docker Desktop (hay bật dịch vụ docker) rồi chạy lại. Hoặc bật Postgres đã cài."
else
  PG_IMAGE_VER="$(sed -n 's/^[[:space:]]*image:[[:space:]]*postgres:\([0-9][0-9]*\).*/\1/p' "$COMPOSE" | head -n1)"
  TRANG_THAI="$(docker container inspect -f '{{.State.Running}}' "$CONTAINER" 2>/dev/null | tr -d '\r')" || TRANG_THAI=""
  if [ "$TRANG_THAI" = "true" ]; then
    CAU_HOI=""; HANH_DONG="chờ"
  elif [ "$TRANG_THAI" = "false" ]; then
    CAU_HOI="Postgres chưa trả lời. Bật container đã có '$CONTAINER'?"; HANH_DONG="bật"
  else
    [ -n "$PG_IMAGE_VER" ] || { echo "ABORT — không đọc được dòng 'image: postgres:<bản>' trong docker-compose.yml"; exit 2; }
    CAU_HOI="Postgres chưa trả lời. Tạo container '$CONTAINER' (postgres:$PG_IMAGE_VER, cổng chỉ mở ở 127.0.0.1:$PG_PORT, mật khẩu quản trị '$ADMIN_PW_CONTAINER')?"
    HANH_DONG="tạo"
  fi

  if [ "$KIEM_TRA" -eq 1 ]; then
    case "$HANH_DONG" in
      chờ)  thieu "container '$CONTAINER' đang chạy mà Postgres chưa trả lời ở $PG_HOST:$PG_PORT — đợi khởi động xong, hay xem 'docker logs $CONTAINER'" ;;
      bật)  thieu "Postgres chưa trả lời; container '$CONTAINER' đã có nhưng đang tắt — lệnh đầy đủ sẽ hỏi y/N rồi 'docker start'" ;;
      *)    thieu "Postgres chưa trả lời; có docker, chưa có container '$CONTAINER' — lệnh đầy đủ sẽ hỏi y/N rồi tạo (postgres:${PG_IMAGE_VER:-?})" ;;
    esac
  else
    if [ -n "$CAU_HOI" ]; then
      hoi_yn "$CAU_HOI" || dung "Postgres chưa chạy và bạn không đồng ý (hay không có terminal để hỏi) việc $HANH_DONG container. $HAI_DUONG"
    fi
    case "$HANH_DONG" in
      bật) lam "docker start $CONTAINER"
           docker start "$CONTAINER" >/dev/null || dung "docker start $CONTAINER hỏng — đọc lỗi ở trên" ;;
      tạo) lam "docker run -d --name $CONTAINER … postgres:$PG_IMAGE_VER (cổng 127.0.0.1:$PG_PORT)"
           docker run -d --name "$CONTAINER" -e POSTGRES_PASSWORD="$ADMIN_PW_CONTAINER" -p "127.0.0.1:$PG_PORT:5432" "postgres:$PG_IMAGE_VER" >/dev/null \
             || dung "docker run hỏng — đọc lỗi ở trên (cổng $PG_PORT có thể đang bận, hay không tải được image)" ;;
    esac
    printf '  ...    đợi Postgres trả lời (tối đa 60 giây)'
    SAN_SANG=0
    for ((i = 0; i < 60; i++)); do
      if pg_dang_tra_loi; then SAN_SANG=1; break; fi
      printf '.'; sleep 1
    done
    echo
    [ "$SAN_SANG" -eq 1 ] || dung "container '$CONTAINER' chạy mà Postgres không trả lời ở $PG_HOST:$PG_PORT sau 60 giây — xem 'docker logs $CONTAINER'"
    ok "Postgres đã trả lời. Mật khẩu tài khoản quản trị cụm ('postgres') của container: $ADMIN_PW_CONTAINER — bước 4 sẽ hỏi."
  fi
fi

if [ "$KIEM_TRA" -eq 1 ]; then
  echo
  if [ "$NTHIEU" -eq 0 ]; then echo "KIEM TRA: đủ. (Chưa build, chưa nối database — chạy không có --kiem-tra để làm.)"; exit 0; fi
  echo "KIEM TRA: $NTHIEU mục THIEU ở trên — sửa rồi chạy lại; hết THIEU thì chạy không có --kiem-tra."; exit 1
fi

echo
echo "== Bước 3/4 — dotnet build ${API_CSPROJ#"$ROOT"/} =="
command -v dotnet >/dev/null 2>&1 || dung "dotnet không có trong PATH — cài .NET SDK theo src/BE/global.json"
# Chạy trong src/BE để dotnet đọc global.json. BE đang chạy trong IDE khoá thư mục bin: tắt BE rồi chạy lại.
(cd "$ROOT/src/BE" && dotnet build "$API_CSPROJ" --nologo -v minimal) \
  || dung "dotnet build hỏng — sửa lỗi biên dịch ở trên (BE đang chạy trong IDE khoá thư mục bin thì tắt nó). Chưa chạm database."

echo
echo "== Bước 4/4 — database (scripts/dev/ap-db-dev.sh) =="
bash "$ROOT/scripts/dev/ap-db-dev.sh"
rc=$?
case "$rc" in
  0) ;;
  2) echo "ABORT — ap-db-dev.sh không chạy được (mã 2), chưa ghi gì — đọc dòng ABORT ở trên."; exit 2 ;;
  *) dung "ap-db-dev.sh dừng (mã $rc) — đọc dòng DUNG ở trên; hướng dẫn: docs/database/script-runbook.md §6" ;;
esac

# ---- Bước cuối: in lệnh và tài khoản. Giá trị đọc lúc chạy, không chép vào script.
SYS_CODE="$(gia_tri SystemTenantCode)"
OP_USER="$(gia_tri OperatorUserName)";  OP_PW="$(gia_tri OperatorPassword)"
AD_USER="$(gia_tri AdminUserName)";     AD_PW="$(gia_tri AdminPassword)"
FIRST_CODE="$(gia_tri FirstTenantCode)"
echo
echo "XONG. Còn lại hai lệnh — mỗi lệnh một cửa sổ Git Bash, giữ mở:"
echo
echo "  BE:  (cd src/BE && dotnet run --project $API_NAME)"
echo "  FE:  cd src/FE && npm start      # rồi mở đúng địa chỉ https://localhost:<cổng> mà log in ra"
echo
echo "Tài khoản đăng nhập (đọc từ ${APPSET#"$ROOT"/}):"
echo "  Quản trị đơn vị ${FIRST_CODE:-?}:   $AD_USER / $AD_PW    — form hai ô ở /dang-nhap (không gõ mã đơn vị)"
echo "  Vận hành hệ thống:   $OP_USER / $OP_PW    — liên kết 'Quản trị hệ thống' ở trang đăng nhập, gõ mã đơn vị hệ thống ${SYS_CODE:-?}"
echo "Lần đầu đăng nhập buộc đổi mật khẩu; đã đổi rồi thì mật khẩu in ở đây hết dùng được cho tài khoản đó."
echo "Gặp lỗi khi chạy BE, FE: docs/quy-uoc/chay-may-dev.md §4 (triệu chứng → nguyên nhân)."
exit 0
