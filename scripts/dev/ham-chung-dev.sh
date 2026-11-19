# shellcheck shell=bash
# scripts/dev/ham-chung-dev.sh — hàm dùng chung của các lệnh máy dev (ADR-0157 quyết định 23): scripts/dev/dung-may-dev.sh,
# scripts/dev/ap-db-dev.sh, scripts/dev/chuan-bi-may-dev.sh và scripts/dev-config-check.sh. Chỉ định nghĩa hàm, KHÔNG chạy gì,
# KHÔNG nối database — như database/van-hanh/ham-chung.sh.
#
#   . "<thư mục của lệnh gọi>/ham-chung-dev.sh"        (lệnh gọi tự tìm đường tới tệp này theo vị trí của chính nó)
#
# Luật tìm project host chỉ có MỘT bản, ở đây: host là thư mục DUY NHẤT dưới src/BE/ có appsettings.Development.json. Lệnh máy dev không
# viết tên project host — dự án hạ nguồn đổi tên host thì không phải sửa lệnh nào (Dockerfile của host và khối build của
# docker-compose.yml là tệp vùng dự án, sửa cùng lúc).

# dev_tim_host <gốc repo> — đặt ba biến cho người gọi:
#   DEV_HOST_DIR     đường dẫn tuyệt đối tới thư mục host (không dấu / cuối)
#   DEV_HOST_NAME    tên thư mục host — cũng là tên project cho `dotnet run --project`
#   DEV_HOST_APPSET  đường dẫn tới appsettings.Development.json của host
# Không thấy, hay thấy hơn một thư mục: in một dòng "ABORT — …" nêu luật rồi trả 2; người gọi thoát 2 (CHƯA ghi gì).
dev_tim_host() {
  local goc="$1" d thay="" so=0
  DEV_HOST_DIR=""; DEV_HOST_NAME=""; DEV_HOST_APPSET=""
  for d in "$goc"/src/BE/*/; do
    [ -f "${d}appsettings.Development.json" ] || continue
    thay="${thay:+$thay, }$(basename "$d")"; so=$((so + 1))
    [ -n "$DEV_HOST_DIR" ] || DEV_HOST_DIR="${d%/}"
  done
  if [ -z "$DEV_HOST_DIR" ]; then
    echo "ABORT — không thấy thư mục nào dưới src/BE/ có appsettings.Development.json. Project host là thư mục DUY NHẤT dưới src/BE/ có tệp đó (ADR-0157 quyết định 23)."
    DEV_HOST_DIR=""
    return 2
  fi
  if [ "$so" -gt 1 ]; then
    echo "ABORT — thấy hơn một thư mục dưới src/BE/ có appsettings.Development.json ($thay), không biết đâu là project host. Project host là thư mục DUY NHẤT dưới src/BE/ có tệp đó (ADR-0157 quyết định 23)."
    DEV_HOST_DIR=""
    return 2
  fi
  DEV_HOST_NAME="$(basename "$DEV_HOST_DIR")"
  DEV_HOST_APPSET="$DEV_HOST_DIR/appsettings.Development.json"
  return 0
}
