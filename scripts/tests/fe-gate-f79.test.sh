#!/usr/bin/env bash
# scripts/tests/fe-gate-f79.test.sh — canary tự động cho luật F79 của scripts/fe-gate.sh (Core FE không dùng
# `backdrop-filter` ở bất kỳ đâu — ADR-0146 quyết định 7; bộ dò scripts/fe-do-gia-tri-viet-cung.mjs, chế độ `--chi backdrop-filter`).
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

# Cặp đỏ: mọi ca đỏ bên dưới — cùng bản sao, thêm đúng một khai báo.
dung_ban_sao
ca "bản sao nguyên vẹn -> PASS, có in số tệp đã quét" xanh "tệp đã quét" "!$XANH_RONG" "!FAIL"

# ---------------------------------------------------------------- style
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

# Mọi khai báo đều tính, kể cả giá trị none — không có lối lách bằng "chỉ đặt none".
dung_ban_sao
cam "$SCSS" ".zz { backdrop-filter: none; }"
ca "SCSS khai backdrop-filter: none -> FAIL (mọi khai báo đều tính)" do "zz.component.scss:1"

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

# ---------------------------------------------------------------- chốt tập rỗng (T6)
# Cặp xanh: ca "bản sao nguyên vẹn" ở đầu tệp.
dung_ban_sao; find "$DIR/src" -type f \( -name '*.css' -o -name '*.scss' -o -name '*.ts' -o -name '*.html' \) -delete
ca "không còn tệp style/ts/html nào dưới src -> FAIL (không xanh rỗng)" do "không chạy được" "!OK    "

ket_thuc fe-gate-f79.test.sh
