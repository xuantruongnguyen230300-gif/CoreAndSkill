#!/usr/bin/env bash
# scripts/tests/fe-gate-f27.test.sh — canary tự động cho luật F27 của scripts/fe-gate.sh.
#
# Dựng fixture TẠM (mktemp -d) đóng vai src/FE giả, KHÔNG đụng src/FE thật, rồi gọi THẲNG
# scripts/fe-gate.sh (không chép lại logic F27) qua biến môi trường FE để trỏ gate vào fixture.
# Đúng tinh thần T1 (docs/RULES.md §8) — kiểm chính detector đang chạy thật, không kiểm bản sao.
#
# Fixture tối giản KHÔNG làm mọi section khác xanh (F5 đỏ vì allowlist trỏ tới tệp không có trong
# fixture, F25 đỏ vì fixture không có màn danh sách nào), nên exit code toàn script không cô lập
# được F27 — ca được chấm theo riêng khối output của section F27, cùng cách fe-gate-f3.test.sh.
# "exit" trong bảng ca dưới đây là exit của RIÊNG section F27: 1 = khối có FAIL, 0 = khối có OK.
#
# Chạy từ gốc repo:
#     bash scripts/tests/fe-gate-f27.test.sh
#
# Thoát 0 = mọi ca đúng kỳ vọng · 1 = có ca sai kỳ vọng · 2 = không chạy được (thiếu script).

set -uo pipefail

T="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$T/../.." && pwd)"
GATE="$REPO/scripts/fe-gate.sh"

[ -f "$GATE" ] || { echo "ABORT — không thấy $GATE"; exit 2; }

NFAIL=0

# section_exit <mã section> <output của gate> — "exit code" của RIÊNG một section: 1 khi khối
# output của section có dòng FAIL, 0 khi có OK mà không FAIL, 99 khi không thấy section.
section_exit() {
  local sec
  sec="$(printf '%s
' "$2" | awk -v m="== $1 " 'index($0, m) {f=1; print; next} /== F[0-9]/ || /fe-gate[.]sh (PASS|FAIL)/ {f=0} f')"
  if printf '%s
' "$sec" | grep -q 'FAIL'; then echo 1
  elif printf '%s
' "$sec" | grep -q 'OK'; then echo 0
  else echo 99
  fi
}


make_fixture() {
  local dir
  dir="$(mktemp -d)" || { echo "ABORT — mktemp -d thất bại"; exit 2; }
  mkdir -p "$dir/src/app/core"
  mkdir -p "$dir/src/app/platform/shell"
  printf 'export const routes = [];\n' > "$dir/src/app/app.routes.ts"
  printf 'module.exports = { BUSINESS_MODULES: [] };\n' > "$dir/eslint.boundaries.cjs"
  printf '%s' "$dir"
}

# run_case <tên ca> <tạo file: yes/no> <nội dung shell.component.html> <exit code kỳ vọng>
run_case() {
  local name="$1" create="$2" html="$3" expect="$4"
  local dir; dir="$(make_fixture)"
  if [ "$create" = "yes" ]; then
    printf '%s' "$html" > "$dir/src/app/platform/shell/shell.component.html"
  fi

  local out actual
  out="$(FE="$dir" bash "$GATE" 2>&1)"
  rm -rf "$dir"
  actual="$(section_exit F27 "$out")"

  if [ "$actual" -eq "$expect" ]; then
    printf '  \033[32mOK\033[0m    %-70s exit=%s (kỳ vọng %s)\n' "$name" "$actual" "$expect"
  else
    printf '  \033[31mFAIL\033[0m  %-70s exit=%s (kỳ vọng %s)\n' "$name" "$actual" "$expect"
    printf '%s\n' "$out" | sed -n '/== F27/,/^$/p'
    NFAIL=$((NFAIL + 1))
  fi
}

printf '\n\033[1m== canary F27 — gọi thẳng scripts/fe-gate.sh qua fixture tạm ==\033[0m\n'

OK3='<core-app-shell><core-sidenav></core-sidenav><core-topbar></core-topbar><router-outlet></router-outlet></core-app-shell>'

# --- Cặp xanh/đỏ: một ca xanh đứng cạnh các ca đỏ chỉ khác đúng một điểm ---
run_case "xanh: đủ ba thẻ core-app-shell, core-sidenav, core-topbar, không markup tay -> PASS" \
  yes "$OK3" 0

run_case "xanh: thẻ có thuộc tính, xuống dòng giữa thẻ (như shell thật) -> PASS" \
  yes '<core-app-shell [activeRoute]="x">
  <core-sidenav
    [items]="m"
  ></core-sidenav>
  <core-topbar [user]="u" />
</core-app-shell>' 0

run_case "đỏ: thiếu core-app-shell (còn sidenav, topbar) -> FAIL" \
  yes '<core-sidenav></core-sidenav><core-topbar></core-topbar>' 1

run_case "đỏ: thiếu core-sidenav (còn app-shell, topbar) -> FAIL" \
  yes '<core-app-shell><core-topbar></core-topbar></core-app-shell>' 1

run_case "đỏ: thiếu core-topbar (còn app-shell, sidenav) -> FAIL" \
  yes '<core-app-shell><core-sidenav></core-sidenav></core-app-shell>' 1

run_case "đỏ: khuôn cũ <app-sidebar>/<core-topbar> không thay được core-app-shell/core-sidenav -> FAIL" \
  yes '<app-sidebar></app-sidebar><core-topbar></core-topbar>' 1

run_case "đỏ: ba thẻ tiền tố cũ app-app-shell/app-sidenav/app-topbar (trước khi shared/ đổi sang core) -> FAIL" \
  yes '<app-app-shell><app-sidenav></app-sidenav><app-topbar></app-topbar></app-app-shell>' 1

run_case "đỏ: tên gần giống core-sidenav-x không tính là core-sidenav -> FAIL" \
  yes '<core-app-shell><core-sidenav-x></core-sidenav-x><core-topbar></core-topbar></core-app-shell>' 1

run_case "đỏ: ba thẻ chỉ nằm trong chú thích HTML, không thật sự gọi -> FAIL" \
  yes '<!-- <core-app-shell><core-sidenav></core-sidenav><core-topbar></core-topbar></core-app-shell> -->' 1

# --- Markup tay: ba thẻ đủ, chỉ thêm một thẻ cấm. Chỉ được đỏ nhờ nhánh thẻ cấm ---
run_case "đỏ: đủ ba thẻ nhưng thêm <nav> viết tay -> FAIL" \
  yes "${OK3}<nav class=\"x\"></nav>" 1

run_case "đỏ: đủ ba thẻ nhưng thêm <header> viết tay -> FAIL" \
  yes "${OK3}<header role=\"banner\"></header>" 1

run_case "đỏ: đủ ba thẻ nhưng thêm <main> viết tay -> FAIL" \
  yes "${OK3}<main><router-outlet></router-outlet></main>" 1

run_case "đỏ: <nav> không thuộc tính, đóng ngay '>' -> FAIL" \
  yes "${OK3}<nav>x</nav>" 1

run_case "đỏ: <nav> xuống dòng ngay sau tên thẻ, thuộc tính ở dòng sau -> FAIL" \
  yes "${OK3}<nav
  class=\"x\"></nav>" 1

run_case "đỏ: thẻ viết hoa <NAV> vẫn là thẻ nav -> FAIL" \
  yes "${OK3}<NAV></NAV>" 1

run_case "đỏ: <nav> nằm sau một chú thích đã đóng (chú thích không che được thẻ thật) -> FAIL" \
  yes "<!-- ghi chú -->${OK3}<nav></nav>" 1

# --- Chú thích: nhắc thẻ cấm trong chú thích không phải vi phạm ---
run_case "xanh: <nav>, <header>, <main> chỉ nhắc trong chú thích một dòng -> PASS" \
  yes "<!-- ngoài <nav>, <header>, <main> -->${OK3}" 0

run_case "xanh: <nav> trong chú thích nhiều dòng (như shell thật nhắc ngoài <nav>) -> PASS" \
  yes "<!-- dòng 1
  ngoài <nav> dòng 2
  <main> dòng 3 -->
${OK3}" 0

# --- Không báo sai: tên gần giống thẻ cấm ---
run_case "xanh: <header-bar> và <navigation> không phải <header>/<nav> -> PASS" \
  yes "${OK3}<header-bar></header-bar><navigation></navigation>" 0

run_case "xanh: div class=sidebar-wrapper không phải thẻ cấm -> PASS" \
  yes "${OK3}<div class=\"sidebar-wrapper\"></div>" 0

# --- T1: không xanh rỗng ---
run_case "đỏ: shell.component.html rỗng -> FAIL (thiếu ba thẻ)" \
  yes '' 1

run_case "đỏ: shell.component.html không tồn tại -> FAIL" \
  no '' 1

printf '\n'
if [ "$NFAIL" -eq 0 ]; then
  printf '\033[32m✔ fe-gate-f27.test.sh PASS — mọi ca canary đúng kỳ vọng\033[0m\n'
  exit 0
else
  printf '\033[31m✘ fe-gate-f27.test.sh FAIL — %s ca sai kỳ vọng, xem chi tiết ở trên\033[0m\n' "$NFAIL"
  exit 1
fi
