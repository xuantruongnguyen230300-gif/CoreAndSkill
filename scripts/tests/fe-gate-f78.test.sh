#!/usr/bin/env bash
# scripts/tests/fe-gate-f78.test.sh — canary tự động cho luật F78 của scripts/fe-gate.sh (CSS token sinh khớp bảng token
# ở DESIGN.md, so từng byte; tên icon sinh khớp bảng §5.2 của Icons.md, so tên — ADR-0144 quyết định 3).
#
# Chạy trên BẢN SAO của code thật (scripts/tests/_fixture-that.sh), gọi THẲNG scripts/fe-gate.sh qua biến FE; hai biến
# F78_DESIGN, F78_ICONS đổi nguồn bảng sang một bản sao đã đột biến (cấu hình chỉ dành cho canary này). Chấm ĐÍCH DANH
# theo khối output của section F78. Mỗi đột biến được KIỂM đã vào bản sao trước khi chấm (`doi`, hoặc `doi_bang` dưới đây):
# đột biến không vào = ca xanh rỗng.
#
# T12:cap-xanh-do — mỗi ca XANH có một ca ĐỎ cùng cơ chế dò, khác đúng một chỗ; chú thích "cặp đỏ:" / "cặp xanh:".
#
# Chạy từ gốc repo:
#     bash scripts/tests/fe-gate-f78.test.sh
#
# Thoát 0 = mọi ca đúng kỳ vọng · 1 = có ca sai kỳ vọng · 2 = không chạy được.

set -uo pipefail

T="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$T/../.." && pwd)"
[ -f "$REPO/scripts/fe-gate.sh" ] || { echo "ABORT — không thấy scripts/fe-gate.sh"; exit 2; }
[ -f "$REPO/docs/Design/DESIGN.md" ] || { echo "ABORT — không thấy docs/Design/DESIGN.md"; exit 2; }
[ -f "$REPO/docs/Design/Icons.md" ] || { echo "ABORT — không thấy docs/Design/Icons.md"; exit 2; }
command -v node >/dev/null || { echo "ABORT — không có node"; exit 2; }
cd "$REPO" || exit 2
# shellcheck source=_fixture-that.sh
. "$T/_fixture-that.sh"

NFAIL=0
ca() { cham_dot_bien F78 "$@"; }
CSS_NT=src/styles/sinh-nguyen-thuy.css
CSS_NN=src/styles/sinh-ngu-nghia.css
TEP_ICON=src/app/shared/components/icon/sinh-du-lieu-icon.ts
TMPB="$(mktemp -d)" || exit 2
trap 'rm -rf "$TMPB"' EXIT

# doi_bang <DESIGN|ICONS> <chương trình perl> <dấu phải có sau đột biến> — dựng bản sao của DESIGN.md hay Icons.md ở
# $TMPB (đưa về LF), đổi, KIỂM đột biến vào được (tệp đổi và dấu có mặt), rồi export F78_DESIGN hay F78_ICONS trỏ vào đó.
# Không vào: ghi FAIL, đặt HONG=1 để `cham_dot_bien` bỏ chấm ca.
doi_bang() {
  local loai="$1" nguon bien
  case "$loai" in
    DESIGN) nguon="$REPO/docs/Design/DESIGN.md"; bien=F78_DESIGN ;;
    ICONS)  nguon="$REPO/docs/Design/Icons.md";  bien=F78_ICONS ;;
  esac
  LC_ALL=C perl -0777 -pe 's/\r\n/\n/g' "$nguon" > "$TMPB/goc"
  LC_ALL=C perl -0777 -pe "$2" "$TMPB/goc" > "$TMPB/$loai.md"
  if cmp -s "$TMPB/goc" "$TMPB/$loai.md" || { [ -n "${3:-}" ] && ! LC_ALL=C grep -qF -- "$3" "$TMPB/$loai.md"; }; then
    printf '  \033[31mFAIL\033[0m  đột biến KHÔNG vào được bản sao %s (dấu: "%s")\n' "$loai" "${3:-}"
    NFAIL=$((NFAIL + 1)); HONG=1
  fi
  export "$bien=$TMPB/$loai.md"
}
bo_bang() { unset F78_DESIGN F78_ICONS; }

printf '\n\033[1m== canary F78 — bản sao code thật, gọi thẳng scripts/fe-gate.sh ==\033[0m\n'

# ---------------------------------------------------------------- ca xanh gốc
# Cặp đỏ: mọi ca đỏ bên dưới — cùng bản sao, khác đúng một chỗ.
bo_bang; dung_ban_sao
ca "bản sao nguyên vẹn -> PASS, nêu số tệp, số token và số tên icon" xanh "CSS token: " "tên icon: " "!FAIL"

# ---------------------------------------------------------------- vế 1: CSS token
# Cặp xanh: ca "bản sao nguyên vẹn".
bo_bang; dung_ban_sao
doi "$CSS_NT" 's/(--core-color-neutral-0: )#ffffff/$1#fffffe/' "#fffffe"
ca "sửa một byte của sinh-nguyen-thuy.css -> FAIL, nêu lệch bảng" do "LỆCH bảng token"

bo_bang; dung_ban_sao
rm -f "$DIR/$CSS_NN"
ca "thiếu hẳn một tệp sinh (sinh-ngu-nghia.css) -> FAIL" do "vế token"

bo_bang; dung_ban_sao
doi_bang DESIGN 's/(<!-- token:nguyen-thuy:bat-dau -->\n).*?(<!-- token:nguyen-thuy:ket-thuc -->)/$1$2/s' "token:nguyen-thuy:bat-dau -->
<!-- token:nguyen-thuy:ket-thuc"
ca "bảng nguyên thuỷ 0 hàng -> FAIL, không xanh rỗng (bộ sinh thoát 2)" do "không chạy được"

# Cặp xanh: ca "bản sao nguyên vẹn". Đổi giá trị ngữ nghĩa sáng thành một tên nguyên thuỷ không có → bí danh lạ. Hàng
# `--core-color-text-default`: ô sáng là tên trần, không `mix()` — khuôn `[a-z0-9-]+` khớp được.
bo_bang; dung_ban_sao
doi_bang DESIGN 's/^(\| `--core-color-text-default` \| )`[a-z0-9-]+`/$1`--core-khong-co-that`/m' "--core-khong-co-that"
ca "bí danh ngữ nghĩa trỏ tên nguyên thuỷ lạ -> FAIL (bộ sinh thoát 2)" do "không chạy được"

bo_bang; dung_ban_sao
F78_DESIGN="$TMPB/khong-co.md" ca "nguồn bảng không tồn tại -> FAIL" do "không chạy được"

# ---------------------------------------------------------------- vế 2: tên icon
# Cặp xanh: ca "bản sao nguyên vẹn".
bo_bang; dung_ban_sao
doi "$TEP_ICON" 's/^(  add: \{\n    lucide: .)plus(.)/${1}plus-zz$2/m' "plus-zz"
ca "tệp icon sinh ghi một tên Lucide khác bảng §5.2 -> FAIL, nêu lệch" do "vế icon" "LỆCH"

bo_bang; dung_ban_sao
doi "$TEP_ICON" 's/^  add: \{\n(?:    .*\n)*?  \},\n//m'
ca "tệp icon sinh thiếu một tên của bảng §5.2 -> FAIL, nêu tệp thiếu tên" do "vế icon" "tệp thiếu tên"

bo_bang; dung_ban_sao
doi_bang ICONS 's/(<!-- icon:anh-xa:bat-dau -->\n).*?(<!-- icon:anh-xa:ket-thuc -->)/$1$2/s' "icon:anh-xa:bat-dau -->
<!-- icon:anh-xa:ket-thuc"
ca "bảng §5.2 0 hàng -> FAIL, không xanh rỗng (bộ sinh thoát 2)" do "vế icon" "không chạy được"

bo_bang; dung_ban_sao
rm -f "$DIR/$TEP_ICON"
ca "thiếu tệp sinh-du-lieu-icon.ts -> FAIL" do "vế icon"

bo_bang
ket_thuc fe-gate-f78.test.sh
