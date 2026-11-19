# shellcheck shell=bash
# database/van-hanh/ham-chung.sh — hàm dùng chung của MỌI lệnh bash áp script schema (ADR-0136 quyết định 7):
# database/cai-dat-db-moi.sh và scripts/dev/ap-db-dev.sh. Chỉ định nghĩa hàm và biến, KHÔNG chạy gì, KHÔNG nối database.
#
#   . "$ROOT/database/van-hanh/ham-chung.sh"        (sau khi `cd` về gốc repo — các đường dẫn dưới đây tính từ gốc repo)
#
# Mỗi thứ dưới đây chỉ có MỘT bản: sửa ở đây, hai lệnh cùng đổi. Chép sang lệnh khác là tạo bản thứ hai (ADR-0136 hệ quả).

# Script schema là UTF-8; psql trên Windows mặc định lấy bảng mã của console.
export PGCLIENTENCODING=UTF8
# Thứ tự áp là thứ tự tên theo byte, không theo locale của máy.
export LC_ALL=C

# Cờ gọi psql của mọi lần áp: -X bỏ ~/.psqlrc (một psqlrc lạ đổi hành vi của lệnh cài); ON_ERROR_STOP vì mặc định psql chạy tiếp
# sau câu lỗi và thoát mã 0 (runbook §3.3).
VH_PSQL_FLAGS=(-X -v ON_ERROR_STOP=1)

# vh_bo_bom <tệp nguồn> <tệp đích> — chép <nguồn> sang <đích>, bỏ BOM UTF-8 (EF BB BF) ở đầu nếu có. Bỏ theo BYTE, không theo
# hành vi của một phiên bản psql: script schema mang BOM, và phiên bản psql đang chạy có tự bỏ hay không không phải thứ lệnh được phụ thuộc.
# Checksum ở khối ghi lịch sử của script không đổi: giá trị lưu nằm sẵn trong tệp, phép so đọc tệp gốc (runbook §3.2).
vh_bo_bom() {
  if [ "$(head -c 3 "$1" | od -An -tx1 | tr -d ' \n')" = "efbbbf" ]; then
    tail -c +4 "$1" > "$2"
  else
    cp "$1" "$2"
  fi
}

# Tên mặc định của hai role — nguồn DUY NHẤT của chúng (ADR-0157 quyết định 18). Tệp SQL không mang tên role, không mang giá trị mặc định.
VH_VAI_CHU_MAC_DINH=coreandskill_owner
VH_VAI_UNG_DUNG_MAC_DINH=coreandskill_app

# vh_nhan_ten_vai <tên role chủ> <tên role ứng dụng> — nhận và KIỂM hai tên (ADR-0157 quyết định 18). Người gọi tự quyết giá trị đến từ đâu
# (biến môi trường kèm mặc định ở trên, môi trường container db, hay tệp vùng dự án) rồi đưa vào đây. Đúng: trả 0, đặt VH_VAI_CHU và
# VH_VAI_UNG_DUNG. Sai: trả 1, đặt VH_LOI_VAI (một câu, không mang bí mật), người gọi từ chối mã 2 TRƯỚC lệnh ghi đầu tiên.
# Sai là: không khớp ^[a-z_][a-z0-9_]{0,62}$ (kể cả rỗng) · mở đầu pg_ · là postgres · hai tên trùng nhau.
vh_nhan_ten_vai() {
  local ten nhan
  VH_VAI_CHU=""; VH_VAI_UNG_DUNG=""; VH_LOI_VAI=""
  for nhan in "chủ|$1" "ứng dụng|$2"; do
    ten="${nhan#*|}"; nhan="${nhan%%|*}"
    if ! [[ "$ten" =~ ^[a-z_][a-z0-9_]{0,62}$ ]]; then
      VH_LOI_VAI="tên role $nhan '$ten' không hợp lệ (chỉ chữ thường a-z, số, dấu gạch dưới; không bắt đầu bằng số; tối đa 63 ký tự)"; return 1
    fi
    case "$ten" in
      pg_*)     VH_LOI_VAI="tên role $nhan '$ten' mở đầu bằng pg_ (tiền tố dành riêng của PostgreSQL)"; return 1 ;;
      postgres) VH_LOI_VAI="tên role $nhan 'postgres' là tài khoản quản trị cụm, không dùng làm role của ứng dụng"; return 1 ;;
    esac
  done
  if [ "$1" = "$2" ]; then
    VH_LOI_VAI="hai tên role trùng nhau ('$1') — role chủ và role ứng dụng phải là hai role khác nhau"; return 1
  fi
  VH_VAI_CHU="$1"; VH_VAI_UNG_DUNG="$2"
  return 0
}

# vh_liet_ke_script — in mỗi dòng một đường dẫn script schema, theo THỨ TỰ ÁP: mọi database/scripts/core/*.sql, rồi mọi
# database/scripts/modules/*/*.sql; trong mỗi bên theo thứ tự tên. Thư mục module chưa có thì không in gì cho phần đó.
# Glob, không allowlist: script mới tự được áp (runbook cấm danh sách tên tay).
vh_liet_ke_script() {
  local f
  for f in database/scripts/core/*.sql database/scripts/modules/*/*.sql; do
    [ -f "$f" ] && printf '%s\n' "$f"
  done
  return 0
}
