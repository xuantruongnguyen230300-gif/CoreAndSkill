#!/usr/bin/env bash
# scripts/tests/fe-gate-f71.test.sh — canary tự động cho luật F71 của scripts/fe-gate.sh (màu literal, px khác 0/1).
#
# Khác canary F6/F7 cũ ở MỘT điểm: không chạy trên bản sao code thật. Hôm nay code thật còn màu literal và px
# (ADR-0132 quyết định 8, "Trong lô"), nên bản sao nguyên vẹn đỏ — một ca XANH trên nó không dựng được. Canary dựng
# một cây TỐI GIẢN sạch (một tệp *.scss không vi phạm) rồi cắm đúng một thứ mỗi ca, gọi THẲNG scripts/fe-gate.sh qua
# biến FE, chấm ĐÍCH DANH theo riêng khối output của section F71 (_fixture-that.sh): ca đỏ phải nêu đúng tệp:dòng bị
# cắm; ca xanh phải in "tệp đã quét" — bằng chứng bộ dò đã đọc được đầu vào, không xanh rỗng (RULES.md §8 luật T6).
# Bảng miễn trừ lấy từ bảng THẬT ở docs/wiki-core/fe/trien-khai/05-gate.md §8.4; ba ca về bảng chạy trên một repo
# giả (bản sao script, bộ dò và bảng) để sửa bảng mà không chạm repo thật.
#
# Các điều canary này ghim:
#   - mỗi loại một cặp xanh/đỏ: hex trong SCSS, hàm màu trong SCSS, màu trong chuỗi style của .ts và .html, px;
#   - miễn trừ THEO TỆP ĐÚNG ĐƯỜNG DẪN: không theo tên tệp ở thư mục khác, không theo cả thư mục, đúng loại được miễn;
#   - miễn trừ theo CÚ PHÁP rgb(var(--x) / a), và bẫy: dòng có cả dạng được tha lẫn literal trần vẫn đỏ;
#   - không có lối miễn từng dòng (chú thích miễn không có tác dụng);
#   - chốt tập rỗng: không tệp nào để quét → đỏ; bảng miễn trừ đọc ra 0 dòng → đỏ; dòng bảng không miễn gì → đỏ;
#   - tệp sinh-nguyen-thuy.css của tầng token mang literal: miễn ĐÚNG loại của dòng ở bảng thật, theo đường dẫn đầy đủ,
#     không theo tên tệp, không theo mẫu sinh-*; tệp sinh-ngu-nghia.css không có dòng miễn; bỏ dòng khỏi bảng thì tệp đỏ
#     lại. Cổng không còn đọc danh sách tệp sinh của công cụ chép NXT (đã xoá): biến DS_SINH trỏ danh sách rỗng, hay danh sách vắng, không làm đổi kết quả.
#
# T12:cap-xanh-do — mọi ca kỳ vọng XANH có một ca kỳ vọng ĐỎ đi qua cùng cơ chế dò, khác đúng một thứ được cắm
# (RULES.md §8 luật T12); chú thích "cặp đỏ:" / "cặp xanh:" ngay trên mỗi ca nói cặp ở đâu.
#
# Chạy từ gốc repo:
#     bash scripts/tests/fe-gate-f71.test.sh
#
# Thoát 0 = mọi ca đúng kỳ vọng · 1 = có ca sai kỳ vọng · 2 = không chạy được.

set -uo pipefail

T="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$T/../.." && pwd)"
BANG_THAT="$REPO/docs/wiki-core/fe/trien-khai/05-gate.md"
BO_DO="$REPO/scripts/fe-do-gia-tri-viet-cung.mjs"
[ -f "$REPO/scripts/fe-gate.sh" ] || { echo "ABORT — không thấy scripts/fe-gate.sh"; exit 2; }
[ -f "$BO_DO" ] || { echo "ABORT — không thấy scripts/fe-do-gia-tri-viet-cung.mjs"; exit 2; }
[ -f "$BANG_THAT" ] || { echo "ABORT — không thấy $BANG_THAT"; exit 2; }
command -v node >/dev/null 2>&1 || { echo "ABORT — không có node"; exit 2; }
cd "$REPO" || exit 2
# shellcheck source=_fixture-that.sh
. "$T/_fixture-that.sh"

NFAIL=0
ca() { cham_dot_bien F71 "$@"; }
XANH_RONG='cổng sẽ xanh rỗng'
SCSS=src/app/zz/zz.component.scss
# Chuỗi của lối miễn từng dòng đã bỏ; ghép lúc chạy để canary không mang chính chuỗi đó.
MIEN_DONG="n"'xt-allow: color-literal'

# dung_toi_gian — DIR = cây tối giản SẠCH: một *.scss không màu literal, không px khác 0/1. Cắm thêm bằng `cam`.
dung_toi_gian() {
  DIR="$(mktemp -d)" || { echo "ABORT — mktemp -d thất bại"; exit 2; }
  mkdir -p "$DIR/src/app/zz" "$DIR/src/styles"
  cam "$SCSS" '.zz { color: var(--core-x); padding: 0; margin: 1px; border: 0px solid var(--core-y); }'
}

# ---- ba ca về bảng miễn trừ: repo giả ----
GATE="$REPO/scripts/fe-gate.sh"; REPO2=""
dung_repo_gia() {
  REPO2="$(mktemp -d)" || { echo "ABORT — mktemp -d thất bại"; exit 2; }
  mkdir -p "$REPO2/scripts" "$REPO2/docs/wiki-core/fe/trien-khai"
  cp "$REPO/scripts/fe-gate.sh" "$BO_DO" "$REPO2/scripts/"
  BANG_GIA="$REPO2/docs/wiki-core/fe/trien-khai/05-gate.md"
  cp "$BANG_THAT" "$BANG_GIA"
  GATE="$REPO2/scripts/fe-gate.sh"
}
# them_dong_gia — thêm vào bảng giả hai dòng mà bảng thật không còn: một dòng miễn CẢ HAI loại (`_zz-mau.scss`) và
# một dòng mẫu `*` (miễn px cho src/styles/_tp-*.scss). Bảng thật chỉ còn hai dòng miễn px (ADR-0132 quyết định 7,
# ADR-0138 gỡ dòng _tp-*.scss, tệp token cũ đã xoá), nên ca về miễn cả hai loại và về mẫu `*` dựng dòng của riêng nó.
# Neo vào dòng `_spacing.scss` của bảng thật.
them_dong_gia() {
  LC_ALL=C sed -i 's/^\(| `src\/styles\/_spacing.scss` |.*\)$/\1\n| `src\/styles\/_zz-mau.scss` | ✔ | ✔ |\n| `src\/styles\/_tp-*.scss` | | ✔ |/' "$BANG_GIA"
  grep -qF '| `src/styles/_zz-mau.scss` | ✔ | ✔ |' "$BANG_GIA" && grep -qF '| `src/styles/_tp-*.scss` | | ✔ |' "$BANG_GIA" \
    || { echo "ABORT — thêm dòng mẫu vào bảng giả không vào"; exit 2; }
}
# cham_repo_gia <tên ca> <do|xanh> [chuỗi]... — như cham_dich_danh nhưng chạy script của repo giả
cham_repo_gia() {
  local name="$1" expect="$2"; shift 2
  local out sec actual thieu="" s
  out="$(FE="$DIR" bash "$GATE" 2>&1)"
  rm -rf "$DIR" "$REPO2"; REPO2=""; GATE="$REPO/scripts/fe-gate.sh"
  sec="$(khoi_section F71 "$out")"
  if printf '%s\n' "$sec" | grep -q 'FAIL'; then actual=do
  elif printf '%s\n' "$sec" | grep -q 'OK'; then actual=xanh
  else actual=khong-thay-section; fi
  for s in "$@"; do
    case "$s" in
      '!'*) printf '%s\n' "$sec" | LC_ALL=C grep -qF -- "${s#!}" && thieu="$thieu    KHÔNG được có trong khối: ${s#!}"$'\n' ;;
      *)    printf '%s\n' "$sec" | LC_ALL=C grep -qF -- "$s" || thieu="$thieu    thiếu trong khối: $s"$'\n' ;;
    esac
  done
  if [ "$actual" = "$expect" ] && [ -z "$thieu" ]; then
    printf '  \033[32mOK\033[0m    %-78s F71=%s (kỳ vọng %s)\n' "$name" "$actual" "$expect"
  else
    printf '  \033[31mFAIL\033[0m  %-78s F71=%s (kỳ vọng %s)\n' "$name" "$actual" "$expect"
    [ -n "$thieu" ] && printf '%s' "$thieu"
    printf '%s\n' "$sec"
    NFAIL=$((NFAIL + 1))
  fi
}

printf '\n\033[1m== canary F71 — cây tối giản, gọi thẳng scripts/fe-gate.sh ==\033[0m\n'

# ---------------------------------------------------------------- nền
# Cặp đỏ: mọi ca "đỏ" bên dưới — cùng cây tối giản, thêm đúng một thứ.
dung_toi_gian
ca "cây tối giản sạch -> PASS, có in số tệp đã quét" xanh "tệp đã quét" "!$XANH_RONG"

# ---------------------------------------------------------------- hex trong SCSS
# Cặp xanh: "cây tối giản sạch".
dung_toi_gian; cam "$SCSS" '.zz { color: #1a2b3c; }'
ca "SCSS component mang #1a2b3c -> FAIL, nêu đúng tệp" do "zz/zz.component.scss:1:" "!$XANH_RONG"

dung_toi_gian; cam "$SCSS" '.zz { color: #aabbccdd; }'
ca "hex 8 chữ số #aabbccdd -> FAIL" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" '.zz { color: #FFF; }'
ca "hex 3 chữ số #FFF -> FAIL" do "zz/zz.component.scss:1:"

dung_toi_gian; cam src/styles/zz.scss '.zz { color: #FFF; }'
ca "style toàn cục src/styles/*.scss mang #FFF -> FAIL (phạm vi gồm cả styles/)" do "styles/zz.scss:1:"

# Cặp đỏ: ca ngay dưới — cùng dòng, `#{$a}` thay bằng `#abc`.
dung_toi_gian; cam "$SCSS" '.zz { --x: #{$a}; }'
ca "nội suy SCSS #{\$a} -> PASS (không phải hex)" xanh "tệp đã quét"

dung_toi_gian; cam "$SCSS" '.zz { --x: #abc; }'
ca "cùng dòng, #abc thay nội suy -> FAIL" do "zz/zz.component.scss:1:"

# Cặp đỏ: ca ngay dưới — cùng tệp, bỏ dấu chú thích.
dung_toi_gian; cam "$SCSS" $'// #1a2b3c chỉ là chữ trong chú thích\n/* rgb(0 0 0) cũng vậy */\n.zz { color: var(--core-x); }'
ca "hex và rgb() chỉ nằm trong chú thích -> PASS" xanh "tệp đã quét"

dung_toi_gian; cam "$SCSS" $'.zz { color: #1a2b3c; }'
ca "cùng hex, không chú thích -> FAIL" do "zz/zz.component.scss:1:"

# ---------------------------------------------------------------- hàm màu trong SCSS
# Cặp xanh: "cây tối giản sạch".
dung_toi_gian; cam "$SCSS" '.zz { color: rgb(0 0 0); }'
ca "rgb(0 0 0) -> FAIL, nêu đúng tệp" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" '.zz { color: rgba(0, 0, 0, 0.1); }'
ca "rgba(0, 0, 0, 0.1) -> FAIL" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" '.zz { color: hsl(210 50% 40%); }'
ca "hsl(...) -> FAIL (mọi hàm màu CSS, không riêng rgb)" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" '.zz { color: oklch(0.5 0.1 200); }'
ca "oklch(...) -> FAIL" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" '.zz { color: color(display-p3 1 0 0); }'
ca "color(display-p3 ...) -> FAIL" do "zz/zz.component.scss:1:"

# ---------------------------------------------------------------- màu trong chuỗi style của .ts / .html
# Cặp đỏ: ca ngay dưới — cùng tệp, `var(--core-x)` thay bằng #ff0000.
dung_toi_gian; cam src/app/zz/zz.component.ts "export const KIEU = 'color: var(--core-x)';"
ca ".ts chuỗi style đọc token -> PASS" xanh "tệp đã quét"

dung_toi_gian; cam src/app/zz/zz.component.ts "export const KIEU = 'color: #ff0000';"
ca ".ts chuỗi style mang #ff0000 -> FAIL, nêu đúng tệp" do "zz/zz.component.ts:1:"

dung_toi_gian; cam src/app/zz/zz.component.ts "export const MAU = '#ff0000';"
ca ".ts hằng là cả một chuỗi hex -> FAIL" do "zz/zz.component.ts:1:"

dung_toi_gian; cam src/app/zz/zz.component.ts "export const KIEU = 'color: rgb(1, 2, 3)';"
ca ".ts chuỗi style mang rgb(1, 2, 3) -> FAIL" do "zz/zz.component.ts:1:"

# Cặp đỏ: ca ngay dưới — cùng tệp, `var(--core-x)` thay bằng #ff0000.
dung_toi_gian; cam src/app/zz/zz.component.html '<div style="color: var(--core-x)">a</div>'
ca ".html style đọc token -> PASS" xanh "tệp đã quét"

dung_toi_gian; cam src/app/zz/zz.component.html '<div style="color: #ff0000">a</div>'
ca ".html style mang #ff0000 -> FAIL, nêu đúng tệp" do "zz/zz.component.html:1:"

dung_toi_gian; cam src/app/zz/zz.component.html '<div style="color: rgb(1, 2, 3)">a</div>'
ca ".html style mang rgb(1, 2, 3) -> FAIL" do "zz/zz.component.html:1:"

# Cặp xanh: ca ".ts chuỗi style mang #ff0000" ở trên — cùng dòng, tệp là .spec.ts.
dung_toi_gian; cam src/app/zz/zz.component.spec.ts "export const KIEU = 'color: #ff0000';"
ca "*.spec.ts mang #ff0000 -> PASS (phạm vi trừ spec)" xanh "tệp đã quét"

# ---------------------------------------------------------------- px
# Cặp xanh: "cây tối giản sạch" (0, 0px, 1px).
dung_toi_gian; cam "$SCSS" '.zz { padding: 12px; }'
ca "padding: 12px -> FAIL, nêu đúng tệp" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" '.zz { padding: 0.5px; }'
ca "0.5px -> FAIL (chỉ 0 và 1 được tha)" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" '.zz { margin: -12px; }'
ca "-12px -> FAIL (giá trị âm không lọt)" do "zz/zz.component.scss:1:"

# Cặp đỏ: ca ngay dưới — cùng giá trị 768px, đặt ở dòng không phải @media.
dung_toi_gian; cam "$SCSS" '@media (min-width: 768px) { .zz { padding: 0; } }'
ca "768px trên dòng @media -> PASS (điểm ngắt)" xanh "tệp đã quét"

dung_toi_gian; cam "$SCSS" '@container (min-width: 400px) { .zz { padding: 0; } }'
ca "400px trên dòng @container -> PASS" xanh "tệp đã quét"

dung_toi_gian; cam "$SCSS" '.zz { min-width: 768px; }'
ca "cùng 768px ở dòng thường -> FAIL" do "zz/zz.component.scss:1:"

dung_toi_gian; cam src/app/zz/zz.component.html '<div style="padding: 12px">a</div>'
ca ".html style mang 12px -> FAIL" do "zz/zz.component.html:1:"

# Cặp xanh: ca ngay trên — cùng tệp, 12px thay bằng 1px.
dung_toi_gian; cam src/app/zz/zz.component.html '<div style="padding: 1px">a</div>'
ca ".html style mang 1px -> PASS" xanh "tệp đã quét"

# Cặp đỏ: ca "padding: 12px" ở trên — cùng nội dung ở tệp *.css.
dung_toi_gian; cam src/zz.css '.zz { padding: 12px; }'
ca "*.css mang 12px -> FAIL (phạm vi gồm cả *.css)" do "src/zz.css:1:"

# ---------------------------------------------------------------- miễn trừ theo tệp
# Bốn ca đầu chạy trên bảng thật — hai dòng miễn px: `_spacing.scss`, `_font.scss`.
# Cặp đỏ: ca ngay dưới — cùng tệp, px thay bằng màu.
dung_toi_gian; cam src/styles/_spacing.scss ':root { --b: 12px; }'
ca "px trong _spacing.scss (miễn px) -> PASS" xanh "tệp đã quét"

dung_toi_gian; cam src/styles/_spacing.scss ':root { --a: #1a2b3c; }'
ca "màu trong _spacing.scss (chỉ miễn px) -> FAIL (đúng loại được miễn)" do "styles/_spacing.scss:1:"

# Cặp xanh: ca "px trong _spacing.scss" ngay trên — cùng dòng, đặt ở tệp khác.
dung_toi_gian; cam src/styles/_zz.scss ':root { --b: 12px; }'
ca "cùng px, tệp khác CÙNG thư mục styles/ không có tên trong bảng -> FAIL" do "styles/_zz.scss:1:"

dung_toi_gian; cam src/app/zz/_spacing.scss ':root { --b: 12px; }'
ca "cùng px, tệp CÙNG TÊN _spacing.scss ở thư mục khác -> FAIL (không miễn theo tên)" do "app/zz/_spacing.scss:1:"

# Ca về dòng miễn cả hai loại và mẫu `*` chạy trên repo giả có thêm hai dòng — xem them_dong_gia.
# Cặp đỏ: bốn ca ngay dưới — cùng dòng cắm, đặt ở tệp khác; ca thứ ba đổi px thành màu.
dung_repo_gia; them_dong_gia; dung_toi_gian; cam src/styles/_zz-mau.scss ':root { --a: #1a2b3c; --b: 12px; }'
cham_repo_gia "màu và px trong _zz-mau.scss (dòng miễn cả hai) -> PASS" xanh "tệp đã quét"

dung_repo_gia; them_dong_gia; dung_toi_gian; cam src/app/zz/_zz-mau.scss ':root { --a: #1a2b3c; --b: 12px; }'
cham_repo_gia "cùng dòng, tệp CÙNG TÊN _zz-mau.scss ở thư mục khác -> FAIL (không miễn theo tên)" do "app/zz/_zz-mau.scss:1:"

# Cặp đỏ: ca ngay dưới — cùng tệp _tp-button.scss, px thay bằng màu.
dung_repo_gia; them_dong_gia; dung_toi_gian; cam src/styles/_tp-button.scss ':root { --b: 12px; }'
cham_repo_gia "px trong _tp-button.scss (khớp mẫu _tp-*.scss, miễn px) -> PASS" xanh "tệp đã quét"

dung_repo_gia; them_dong_gia; dung_toi_gian; cam src/styles/_tp-button.scss ':root { --a: #1a2b3c; }'
cham_repo_gia "màu trong _tp-button.scss (chỉ miễn px) -> FAIL" do "styles/_tp-button.scss:1:"

dung_repo_gia; them_dong_gia; dung_toi_gian; cam src/app/zz/_tp-button.scss ':root { --b: 12px; }'
cham_repo_gia "cùng px ở app/zz/_tp-button.scss (mẫu _tp-*.scss chỉ áp ở styles/) -> FAIL" do "app/zz/_tp-button.scss:1:"

# ---------------------------------------------------------------- dòng miễn của tầng token mang literal
# Bảng thật chỉ còn MỘT dòng `sinh-*.css`: sinh-nguyen-thuy.css, miễn cả hai loại (ADR-0144). Không dùng danh sách tệp
# sinh nào; tệp token ngữ nghĩa (sinh-ngu-nghia.css) chỉ mang `var()` nên không có dòng miễn.
# Tầng nguyên thuỷ do scripts/sinh-token.mjs phát: tệp duy nhất mang literal, dòng miễn cả hai.
# Cặp đỏ: ca "sinh-ngu-nghia.css", "sinh-khac.css", thư mục khác và "bảng bỏ dòng" dưới — cùng dòng, một thứ khác.
dung_toi_gian; cam src/styles/sinh-nguyen-thuy.css ':root { --a: #1a2b3c; --b: 12px; }'
ca "màu và px trong sinh-nguyen-thuy.css (dòng miễn cả hai) -> PASS" xanh "tệp đã quét"

# Cặp xanh: ca "màu và px trong sinh-nguyen-thuy.css" ngay trên — cùng dòng, tệp khác tên / cùng tên ở thư mục khác.
dung_toi_gian; cam src/styles/sinh-ngu-nghia.css ':root { --a: #1a2b3c; --b: 12px; }'
ca "cùng dòng, sinh-ngu-nghia.css không có dòng miễn ở bảng -> FAIL (tầng ngữ nghĩa chỉ mang var())" do "styles/sinh-ngu-nghia.css:1:"

dung_toi_gian; cam src/styles/sinh-khac.css ':root { --a: #1a2b3c; --b: 12px; }'
ca "cùng dòng, sinh-khac.css không có tên ở bảng -> FAIL (không miễn theo mẫu sinh-*)" do "styles/sinh-khac.css:1:"

dung_toi_gian; cam src/app/zz/sinh-nguyen-thuy.css ':root { --a: #1a2b3c; --b: 12px; }'
ca "cùng dòng, tệp CÙNG TÊN sinh-nguyen-thuy.css ở thư mục khác -> FAIL (miễn theo đường dẫn)" do "app/zz/sinh-nguyen-thuy.css:1:"

# Cặp xanh: ca "màu và px trong sinh-nguyen-thuy.css" ngay trên — cùng tệp, bảng giả bỏ dòng của nó.
dung_repo_gia; dung_toi_gian; cam src/styles/sinh-nguyen-thuy.css ':root { --a: #1a2b3c; --b: 12px; }'
LC_ALL=C sed -i '/^| `src\/styles\/sinh-nguyen-thuy.css` |/d' "$BANG_GIA"
cmp -s "$BANG_GIA" "$BANG_THAT" && { echo "ABORT — sửa bảng không vào"; exit 2; }
cham_repo_gia "bảng bỏ dòng sinh-nguyen-thuy.css: cùng tệp, cùng dòng -> FAIL (miễn đọc từ bảng lúc chạy)" do "styles/sinh-nguyen-thuy.css:1:"

# Cặp xanh: "cây tối giản sạch" — cùng cây, biến DS_SINH (của cơ chế đã gỡ) trỏ một tệp rỗng hay không tồn tại.
dung_toi_gian; DS_RONG="$(mktemp)" || { echo "ABORT — mktemp thất bại"; exit 2; }
export DS_SINH="$DS_RONG"
ca "biến DS_SINH trỏ danh sách rỗng -> vẫn PASS (cổng không còn đọc danh sách tệp sinh)" xanh "tệp đã quét" "!không biết tệp nào là tệp sinh"
unset DS_SINH; rm -f "$DS_RONG"

dung_toi_gian; export DS_SINH="$DS_RONG.vang"
ca "biến DS_SINH trỏ tệp vắng -> vẫn PASS" xanh "tệp đã quét" "!không biết tệp nào là tệp sinh"
unset DS_SINH

# Cặp xanh: "không có lối miễn từng dòng" ngay dưới là ca đỏ của "cây sạch".
dung_toi_gian; cam "$SCSS" ".zz { color: #1a2b3c; } /* $MIEN_DONG */"
ca "chú thích miễn từng dòng đứng cạnh hex -> FAIL (không có lối miễn từng dòng)" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" $'/* '"$MIEN_DONG"$' */\n.zz { color: #1a2b3c; }'
ca "chú thích miễn ở dòng trên hex -> FAIL" do "zz/zz.component.scss:2:"

# ---------------------------------------------------------------- miễn trừ theo cú pháp rgb(var(--x) / a)
# Cặp đỏ: hai ca ngay dưới — cùng dòng, `var(--x)` thay bằng literal / thêm literal trần.
dung_toi_gian; cam "$SCSS" '.zz { color: rgb(var(--core-overlay) / 0.5); }'
ca "rgb(var(--x) / a) -> PASS" xanh "tệp đã quét"

dung_toi_gian; cam "$SCSS" '.zz { color: rgb(var(--core-overlay) / calc(var(--core-a) * 0.5)); }'
ca "rgb(var(--x) / calc(...)) -> PASS (phần alpha có ngoặc lồng)" xanh "tệp đã quét"

dung_toi_gian; cam "$SCSS" '.zz { color: rgb(0 0 0 / 0.5); }'
ca "cùng dòng, giá trị literal thay var(--x) -> FAIL (không miễn theo giá trị)" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" '.zz { box-shadow: 0 0 0 1px rgb(var(--core-overlay) / 0.5), 0 1px 2px rgba(0, 0, 0, 0.1); }'
ca "BẪY: một dòng có cả dạng được tha lẫn rgba() trần -> FAIL" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" '.zz { background: rgb(var(--core-overlay) / 0.5) #1a2b3c; }'
ca "BẪY: một dòng có cả dạng được tha lẫn hex trần -> FAIL" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" '.zz { box-shadow: rgb(var(--core-overlay) / 0.5) 0 12px; }'
ca "BẪY: một dòng có cả dạng được tha lẫn 12px trần -> FAIL" do "zz/zz.component.scss:1:"

dung_toi_gian; cam "$SCSS" '.zz { color: rgb(var(--core-overlay)); }'
ca "rgb(var(--x)) không có alpha -> FAIL (chỉ tha đúng dạng có '/ a')" do "zz/zz.component.scss:1:"

# ---------------------------------------------------------------- chốt tập rỗng (T6)
# Cặp xanh: "cây tối giản sạch".
dung_toi_gian; rm -f "$DIR/$SCSS"
ca "không còn tệp nào để quét -> FAIL (không xanh rỗng)" do "không có tệp nào để quét" "!OK    "

dung_toi_gian; rm -rf "$DIR/src"
ca "không có thư mục src -> FAIL (không xanh rỗng)" do "!OK    "

# ---------------------------------------------------------------- bảng miễn trừ (T6) — repo giả
# Cặp đỏ: hai ca ngay dưới — cùng repo giả, cùng cây tối giản, sửa bảng.
dung_repo_gia; dung_toi_gian
cham_repo_gia "repo giả với bảng nguyên vẹn -> PASS" xanh "tệp đã quét"

dung_repo_gia; dung_toi_gian
LC_ALL=C sed -i 's/Miễn trừ F71 theo tệp/Mien tru F71/' "$BANG_GIA"
cmp -s "$BANG_GIA" "$BANG_THAT" && { echo "ABORT — sửa bảng không vào"; exit 2; }
cham_repo_gia "tiêu đề bảng đổi chữ, đọc ra 0 dòng -> FAIL (bảng rỗng thì đỏ)" do "không đọc được dòng nào của bảng miễn trừ F71" "!OK    "

dung_repo_gia; dung_toi_gian
LC_ALL=C sed -i 's/^\(| `src\/styles\/_spacing.scss` |\) | ✔ |/\1 | |/' "$BANG_GIA"
cmp -s "$BANG_GIA" "$BANG_THAT" && { echo "ABORT — sửa bảng không vào"; exit 2; }
cham_repo_gia "một dòng bảng không có ✔ nào -> FAIL (dòng miễn không miễn gì)" do "không miễn gì" "src/styles/_spacing.scss"

# Cặp đỏ: ca ngay dưới — cùng tệp, cùng px, bảng bỏ dòng _spacing.scss.
dung_repo_gia; dung_toi_gian; cam src/styles/_spacing.scss ':root { --b: 12px; }'
cham_repo_gia "bảng nguyên vẹn: px trong _spacing.scss -> PASS" xanh "tệp đã quét"

dung_repo_gia; dung_toi_gian; cam src/styles/_spacing.scss ':root { --b: 12px; }'
LC_ALL=C sed -i '/^| `src\/styles\/_spacing.scss` |/d' "$BANG_GIA"
cmp -s "$BANG_GIA" "$BANG_THAT" && { echo "ABORT — sửa bảng không vào"; exit 2; }
cham_repo_gia "bảng bỏ dòng _spacing.scss: cùng tệp, cùng px -> FAIL (miễn trừ đọc từ bảng lúc chạy)" do "styles/_spacing.scss:1:"

ket_thuc fe-gate-f71.test.sh
