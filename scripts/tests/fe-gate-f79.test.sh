#!/usr/bin/env bash
# scripts/tests/fe-gate-f79.test.sh — canary tự động cho luật F79 của scripts/fe-gate.sh (`backdrop-filter` chỉ ở thư mục thẻ
# (card/), trong @supports, kèm @media giảm trong suốt — ADR-0146 quyết định 7, ADR-0171; bộ dò scripts/fe-do-gia-tri-viet-cung.mjs,
# chế độ `--chi backdrop-filter --kinh <thư mục>`).
#
# Chạy trên BẢN SAO của code thật (scripts/tests/_fixture-that.sh), gọi THẲNG scripts/fe-gate.sh qua biến FE, chấm ĐÍCH DANH
# theo khối output của section F79: ca đỏ nêu đúng tệp vi phạm; ca xanh in số tệp đã quét (bằng chứng cổng đã đọc đầu vào,
# không xanh rỗng — RULES-CHUNG.md luật T6).
#
# T12:cap-xanh-do — mỗi ca XANH có một ca ĐỎ cùng cơ chế dò, khác đúng một chỗ; chú thích "cặp đỏ:" / "cặp xanh:".
#
# Chạy từ gốc repo:
#     bash scripts/tests/fe-gate-f79.test.sh
#
# Thoát 0 = mọi ca đúng kỳ vọng · 1 = có ca sai kỳ vọng · 2 = không chạy được.

set -uo pipefail

T="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$T/../.." && pwd)"
[ -f "$REPO/scripts/fe-gate.sh" ] || { echo "ABORT — không thấy scripts/fe-gate.sh"; exit 2; }
[ -d "$REPO/src/FE/src/app" ] || { echo "ABORT — không thấy src/FE/src/app để chép"; exit 2; }
command -v node >/dev/null || { echo "ABORT — không có node"; exit 2; }
cd "$REPO" || exit 2
# shellcheck source=_fixture-that.sh
. "$T/_fixture-that.sh"

NFAIL=0
ca() { cham_dich_danh F79 "$@"; }
XANH_RONG='không có tệp nào để quét'
SCSS=src/app/shared/components/zz/zz.component.scss
TS=src/app/shared/components/zz/zz.component.ts
HTML=src/app/shared/components/zz/zz.component.html
CSS=src/styles/zz-tay.css

printf '\n\033[1m== canary F79 — bản sao code thật, gọi thẳng scripts/fe-gate.sh ==\033[0m\n'

# Số khai báo kính mà code thật đang mang (đếm bằng bộ dò, cùng danh sách thư mục với section F79 ở scripts/fe-gate.sh): bản sao
# mang đúng số đó, nên ca xanh chấm số đã đếm = số gốc + phần cắm thêm, không chấm một con số viết cứng.
BO_DO="$REPO/scripts/fe-do-gia-tri-viet-cung.mjs"
KINH_DIRS=(--kinh src/app/shared/components/card/)
TOM_GOC="$(node "$BO_DO" --goc "$REPO/src/FE" --chi backdrop-filter "${KINH_DIRS[@]}" 2>&1 | tail -1)"
BASE_N="$(printf '%s\n' "$TOM_GOC" | LC_ALL=C grep -oE '· [0-9]+ khai' | LC_ALL=C grep -oE '[0-9]+')"
BASE_M="$(printf '%s\n' "$TOM_GOC" | LC_ALL=C grep -oE '[0-9]+ [^0-9 ]+$' | LC_ALL=C grep -oE '^[0-9]+')"
case "$BASE_N$BASE_M" in ''|*[!0-9]*) echo "ABORT — không đọc được số khai báo kính của code thật từ: $TOM_GOC"; exit 2 ;; esac
# kinh_sau <số khai báo thêm> <số tệp thêm> — chuỗi tóm tắt kỳ vọng sau khi cắm thêm
kinh_sau() { printf '· %s khai báo kính ở %s tệp' "$((BASE_N + $1))" "$((BASE_M + $2))"; }

# Cặp đỏ: mọi ca đỏ bên dưới — cùng bản sao, thêm đúng một khai báo.
dung_ban_sao
ca "bản sao nguyên vẹn -> PASS, có in số tệp đã quét, số khai báo kính bằng code thật" xanh "tệp đã quét" "$(kinh_sau 0 0)" "!$XANH_RONG" "!FAIL"

# ---------------------------------------------------------------- vế 1: ngoài thư mục thẻ — giữ nguyên, mọi khai báo đỏ
dung_ban_sao
cam "$SCSS" ".zz { backdrop-filter: blur(4px); }"
ca "SCSS khai backdrop-filter -> FAIL, nêu đúng tệp" do "zz.component.scss:1" "!$XANH_RONG"

# Cặp đỏ: ca ngay trên — cùng tệp SCSS, chỉ còn chú thích nhắc tên thuộc tính và một lớp tên chứa "backdrop".
dung_ban_sao
cam "$SCSS" "// Hộp nổi, không \`backdrop-filter\`.
/* nhiều dòng:
   backdrop-filter: blur(4px) — đã bỏ
*/
.core-dialog-backdrop { background: var(--core-color-bg-overlay); }"
ca "SCSS chỉ NHẮC backdrop-filter trong chú thích, lớp .core-dialog-backdrop -> PASS" xanh "tệp đã quét" "!zz.component.scss"

dung_ban_sao
cam "$CSS" ".zz { -webkit-backdrop-filter: blur(2px); }"
ca "CSS khai -webkit-backdrop-filter -> FAIL" do "zz-tay.css:1"

# Mọi khai báo đều tính ngoài thư mục miễn, kể cả giá trị none — không có lối lách bằng "chỉ đặt none".
dung_ban_sao
cam "$SCSS" ".zz { backdrop-filter: none; }"
ca "SCSS khai backdrop-filter: none -> FAIL (mọi khai báo đều tính)" do "zz.component.scss:1"

# Cặp đỏ: ca ngay trên — cùng thư mục ngoài miễn, ở đây khai trong @supports kèm @media: vẫn đỏ.
dung_ban_sao
cam "$SCSS" "@supports (backdrop-filter: blur(1rem)) {
  .zz { backdrop-filter: blur(4px); }
}"
ca "SCSS ngoài thư mục miễn khai kính trong @supports -> FAIL (vỏ @supports không miễn)" do "zz.component.scss:2" "!$XANH_RONG"

# ---------------------------------------------------------------- chuỗi style trong ts, html
dung_ban_sao
cam "$TS" "export const ZZ = { host: { style: 'backdrop-filter: blur(4px)' } };"
ca "chuỗi style trong .ts mang backdrop-filter -> FAIL" do "zz.component.ts:1"

# Cặp đỏ: ca ngay trên — cùng .ts, chỉ ĐỌC giá trị đã tính, không khai.
dung_ban_sao
cam "$TS" "export const doc = (e: Element): string => getComputedStyle(e).backdropFilter;
export const sosanh = (e: Element): boolean => getComputedStyle(e).backdropFilter === 'none';"
ca "mã .ts chỉ ĐỌC backdropFilter đã tính (không khai) -> PASS" xanh "tệp đã quét" "!zz.component.ts"

dung_ban_sao
cam "$TS" "export function bat(e: HTMLElement): void { e.style.backdropFilter = 'blur(2px)'; }"
ca "mã .ts gán el.style.backdropFilter -> FAIL" do "zz.component.ts:1"

dung_ban_sao
cam "$TS" "export function bat(e: HTMLElement): void { e.style.setProperty('backdrop-filter', 'blur(2px)'); }"
ca "mã .ts gọi setProperty('backdrop-filter', …) -> FAIL" do "zz.component.ts:1"

dung_ban_sao
cam "$HTML" "<div style=\"backdrop-filter: blur(2px)\">x</div>"
ca "template .html có style backdrop-filter -> FAIL" do "zz.component.html:1"

# Spec không bị quét: spec đo giá trị đã tính nên mang tên thuộc tính trong chuỗi.
dung_ban_sao
cam src/app/shared/components/zz/zz.component.spec.ts "it('không backdrop-filter', () => { expect(\"backdrop-filter: blur\").toBeTruthy(); });"
ca "literal trong *.spec.ts -> PASS (spec không bị quét)" xanh "tệp đã quét" "!zz.component.spec.ts"

# ---------------------------------------------------------------- vế 2, 3: thư mục thẻ được khai kính
# Khối hợp lệ H: nền đặc ngoài khối · khối @supports (backdrop-filter: …) chứa nền trong suốt và kính ·
# khối @media (prefers-reduced-transparency: reduce) chứa nền đặc và `backdrop-filter: none`.
NEN='.zz { background: var(--core-color-bg-surface); }'
KINH='.zz { background: var(--core-color-bg-glass); backdrop-filter: blur(var(--zz)); }'
GIAM='.zz { background: var(--core-color-bg-surface); backdrop-filter: none; }'
H_SUPPORTS="@supports (backdrop-filter: blur(1rem)) {
  $KINH
}"
H_MEDIA="@media (prefers-reduced-transparency: reduce) {
  $GIAM
}"
H="$NEN
$H_SUPPORTS
$H_MEDIA"
THE=src/app/shared/components/card/src/zz.scss
SAU=src/app/shared/components/card/src/lop-sau/hon/zz.scss
LUOI=src/app/shared/components/data-grid/zz.scss
SAI_CHO='chỉ được ở thư mục thẻ'
NGOAI_SUPPORTS='nằm ngoài khối @supports'
THIEU_NONE='thiếu `backdrop-filter: none`'

# Cặp đỏ: D1 (bỏ vỏ @supports), D3 (bỏ @media), D10 (@media not), D5 (cùng H, thư mục khác), D6 (tiền tố gần giống), D8 (src/styles/).
dung_ban_sao
cam "$THE" "$H"
ca "X1: H trong tệp dưới card/src/ -> PASS, đếm thêm 1 khai báo ở 1 tệp" xanh "$(kinh_sau 1 1)" "!$XANH_RONG" "!FAIL"

dung_ban_sao
cam "$SAU" "$H"
ca "X4: H trong tệp lồng sâu dưới card/ -> PASS, đếm thêm 1 khai báo ở 1 tệp" xanh "$(kinh_sau 1 1)" "!FAIL"

# Cặp đỏ: D1 — cùng khai báo kính; ở đây @supports lồng trong selector, @media lồng trong @layer.
dung_ban_sao
cam "$THE" ".zz {
  background: var(--core-color-bg-surface);
  @supports (backdrop-filter: blur(1rem)) {
    background: var(--core-color-bg-glass);
    backdrop-filter: blur(var(--zz));
  }
}
@layer core {
  @media (prefers-reduced-transparency: reduce) {
    .zz { backdrop-filter: none; }
  }
}"
ca "X2: @supports lồng trong selector, @media lồng trong @layer -> PASS" xanh "$(kinh_sau 1 1)" "!FAIL"

# Cặp đỏ: D1 — phần mở đầu @supports xuống dòng, điều kiện không nằm cùng dòng với @supports.
dung_ban_sao
cam "$THE" "$NEN
@supports
  (backdrop-filter: blur(1rem))
{
  .zz { -webkit-backdrop-filter: blur(var(--zz)); backdrop-filter: blur(var(--zz)); }
}
$H_MEDIA"
ca "X5: phần mở đầu @supports nhiều dòng, hai khai báo kính trong khối -> PASS, đếm 2" xanh "$(kinh_sau 2 1)" "!FAIL"

# Cặp đỏ: D3 — thiếu @media; ở đây không có khai báo kính nào nên không cần @media.
dung_ban_sao
cam "$THE" ".zz { backdrop-filter: none; }"
ca "X3: chỉ một dòng backdrop-filter: none trong tệp ở card/ -> PASS, không thêm khai báo kính" xanh "$(kinh_sau 0 0)" "!FAIL"

# Cặp đỏ: D1 — chú thích nhắc kính ngoài @supports không phải khai báo.
dung_ban_sao
cam "$THE" "// backdrop-filter: blur(4px) — nền thẻ đục.
/* backdrop-filter: blur(4px) */
$NEN"
ca "X6: chú thích nhắc backdrop-filter trong card/ -> PASS, không thêm khai báo kính" xanh "$(kinh_sau 0 0)" "!FAIL"

# Cặp đỏ: D11 — cùng điều kiện, khác giá trị (no-preference). Ở đây khoảng trắng quanh dấu hai chấm khác H: không có, và nhiều.
dung_ban_sao
cam "$THE" "$NEN
$H_SUPPORTS
@media (prefers-reduced-transparency:reduce) {
  $GIAM
}
@media (prefers-reduced-transparency   :   reduce) {
  $GIAM
}"
ca "X7: @media prefers-reduced-transparency:reduce, khoảng trắng quanh dấu hai chấm tuỳ ý -> PASS" xanh "$(kinh_sau 1 1)" "!FAIL"

dung_ban_sao
cam "$THE" "$NEN
$KINH
$H_MEDIA"
ca "D1: H bỏ vỏ @supports (cặp của X1) -> FAIL, nêu tệp và dòng" do "zz.scss:2" "$NGOAI_SUPPORTS" "!$XANH_RONG" "vế 2:"

dung_ban_sao
cam "$THE" "$NEN
@supports not (backdrop-filter: blur(1rem)) {
  $KINH
}
$H_MEDIA"
ca "D2: @supports not (…) -> FAIL" do "zz.scss:3" "$NGOAI_SUPPORTS" "vế 2:"

dung_ban_sao
cam "$THE" "$NEN
$H_SUPPORTS"
ca "D3: thiếu khối @media (cặp của X1) -> FAIL" do "zz.scss" "$THIEU_NONE" "vế 3:"

dung_ban_sao
cam "$THE" "$NEN
$H_SUPPORTS
@media (prefers-reduced-transparency: reduce) {
  .zz { background: var(--core-color-bg-surface); }
}"
ca "D4: khối @media không có backdrop-filter: none -> FAIL" do "zz.scss" "$THIEU_NONE" "vế 3:"

# D11, D12, D13: `none` có nhưng ngoài @media / @media nói no-preference / @media của điều kiện khác — cùng cặp với X1.
dung_ban_sao
cam "$THE" "$NEN
$H_SUPPORTS
$GIAM"
ca "D12: backdrop-filter: none nằm ngoài mọi @media -> FAIL" do "zz.scss" "$THIEU_NONE" "vế 3:"

dung_ban_sao
cam "$THE" "$NEN
$H_SUPPORTS
@media (prefers-reduced-transparency: no-preference) {
  $GIAM
}"
ca "D11: @media prefers-reduced-transparency: no-preference (không phải reduce) -> FAIL" do "zz.scss" "$THIEU_NONE" "vế 3:"

dung_ban_sao
cam "$THE" "$NEN
$H_SUPPORTS
@media (prefers-reduced-motion: reduce) {
  $GIAM
}"
ca "D13: @media prefers-reduced-motion (không phải transparency) -> FAIL" do "zz.scss" "$THIEU_NONE" "vế 3:"

# D10: @media có `not` không phải khối tắt kính — cặp của X1, đổi đúng điều kiện @media thành `not (…)`.
dung_ban_sao
cam "$THE" "$NEN
$H_SUPPORTS
@media not (prefers-reduced-transparency: reduce) {
  $GIAM
}"
ca "D10: @media not (prefers-reduced-transparency: reduce) -> FAIL (khối có not không tính)" do "zz.scss" "$THIEU_NONE" "vế 3:"

dung_ban_sao
cam src/app/shared/components/zz/zz.component.scss "$H"
ca "D5: H trong shared/components/zz/ -> FAIL (ngoài thư mục miễn)" do "zz.component.scss" "$SAI_CHO" "vế 1:"

dung_ban_sao
cam src/app/shared/components/card-khac/zz.scss "$H"
ca "D6: H trong card-khac/ (tiền tố gần giống card/) -> FAIL" do "card-khac/zz.scss" "$SAI_CHO" "vế 1:"

dung_ban_sao
cam src/app/shared/components/card/zz.ts "export function bat(e: HTMLElement): void { e.style.backdropFilter = 'blur(2px)'; }"
ca "D7: style.backdropFilter = trong .ts dưới card/ -> FAIL (chỉ *.scss, *.css được miễn)" do "card/zz.ts:1" "$SAI_CHO" "vế 1:"

dung_ban_sao
cam src/styles/zz-tay.css "$H"
ca "D8: H trong src/styles/ -> FAIL" do "zz-tay.css" "$SAI_CHO" "vế 1:"

# Khung lưới đã lùi nền đặc: data-grid/ nằm ngoài phạm vi miễn. Cặp xanh: X1 — cùng H, thư mục card/.
dung_ban_sao
cam "$LUOI" "$H"
ca "D9: H dưới data-grid/ (lưới lùi nền đặc, ngoài phạm vi miễn) -> FAIL" do "data-grid/zz.scss" "$SAI_CHO" "vế 1:"

# Cặp đỏ: X1 — cùng thư mục card/, nhưng là .html thay vì style.
dung_ban_sao
cam src/app/shared/components/card/zz.html "<div style=\"backdrop-filter: blur(2px)\">x</div>"
ca "D14: style backdrop-filter trong .html dưới card/ -> FAIL (chỉ *.scss, *.css được miễn)" do "card/zz.html:1" "$SAI_CHO" "vế 1:"

# ---------------------------------------------------------------- đối số --kinh của bộ dò (thoát 2)
# thoat <tên ca> <mã thoát mong đợi> [đối số bộ dò]... — chạy bộ dò trên src/FE thật, chỉ chấm mã thoát
thoat() {
  local ten="$1" mong="$2" rc; shift 2
  node "$BO_DO" --goc "$REPO/src/FE" "$@" >/dev/null 2>&1; rc=$?
  if [ "$rc" -eq "$mong" ]; then
    printf '  \033[32mOK\033[0m    %-78s thoát=%s (kỳ vọng %s)\n' "$ten" "$rc" "$mong"
  else
    printf '  \033[31mFAIL\033[0m  %-78s thoát=%s (kỳ vọng %s)\n' "$ten" "$rc" "$mong"
    NFAIL=$((NFAIL + 1))
  fi
}
# Cặp đỏ: mọi ca thoát 2 bên dưới — cùng lệnh, sai đúng một đối số.
thoat "--kinh thư mục thẻ -> thoát 0" 0 --chi backdrop-filter --kinh src/app/shared/components/card/
thoat "--kinh tuyệt đối (kiểu POSIX) -> thoát 2" 2 --chi backdrop-filter --kinh /src/app/shared/components/card/
thoat "--kinh tuyệt đối (kiểu ổ đĩa) -> thoát 2" 2 --chi backdrop-filter --kinh C:/src/app/shared/components/card/
thoat "--kinh có .. -> thoát 2" 2 --chi backdrop-filter --kinh src/app/shared/components/../components/card/
thoat "--kinh trỏ thư mục không có -> thoát 2" 2 --chi backdrop-filter --kinh src/app/shared/components/khong-co-thu-muc/
thoat "--kinh không kèm giá trị -> thoát 2" 2 --chi backdrop-filter --kinh
thoat "--kinh không kèm --chi backdrop-filter -> thoát 2" 2 --kinh src/app/shared/components/card/

# ---------------------------------------------------------------- chốt tập rỗng (T6)
# Cặp xanh: ca "bản sao nguyên vẹn" ở đầu tệp.
dung_ban_sao; find "$DIR/src" -type f \( -name '*.css' -o -name '*.scss' -o -name '*.ts' -o -name '*.html' \) -delete
ca "không còn tệp style/ts/html nào dưới src -> FAIL (không xanh rỗng)" do "không chạy được" "!OK    "

ket_thuc fe-gate-f79.test.sh
