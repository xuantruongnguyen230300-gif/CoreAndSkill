#!/usr/bin/env bash
# scripts/tests/sinh-token.test.sh — canary của bộ sinh token scripts/sinh-token.mjs (ADR-0144 quyết định 2, 3).
#
# Mỗi ca dựng một BẢN SAO của docs/Design/DESIGN.md trong thư mục tạm, đổi đúng một chỗ (đổi đã kiểm là vào được bản
# sao), gọi bộ sinh với --design / --ra trỏ vào bản sao, chấm theo mã thoát và một chuỗi trong output. Không sửa tệp
# thật nào của repo.
#
# T12:cap-xanh-do — mỗi ca XANH có ca ĐỎ cùng cơ chế dò (bộ sinh trên bản sao DESIGN.md), khác đúng một chỗ bị đổi;
# xanh X1 (bảng thật sinh được) ↔ đỏ D2–D8; X2 (--kiem khớp) ↔ D1; X3 (giảm chuyển động) ↔ D8;
# X4 (cú pháp `cubic-bezier` và giảm chuyển động theo loại) ↔ D9–D13.
#
# Ca xanh: bảng thật sinh được và --kiem khớp ngay sau khi sinh; giảm chuyển động làm chậm bậc có token
# `-duration-reduced`, bậc khác về `instant`; dấu mốc trích trong backtick ở văn xuôi (bảng khuôn
# §12.1) không bị tính là dấu mốc.
# Ca đỏ: sửa một byte CSS đã sinh → --kiem thoát 1; bảng 0 hàng, bí danh trỏ tên lạ, bí danh quay vòng, vế hai của
# mix không phải nguyên thuỷ, token màu thiếu giá trị tối, dấu mốc thật vắng (chỉ còn bản trích) → thoát 2.
#
# Chạy từ gốc repo:   bash scripts/tests/sinh-token.test.sh
# Thoát 0 = mọi ca đúng kỳ vọng · 1 = có ca sai kỳ vọng · 2 = không chạy được.

set -uo pipefail

T="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$T/../.." && pwd)"
cd "$REPO" || exit 2
SINH=scripts/sinh-token.mjs
DESIGN=docs/Design/DESIGN.md
[ -f "$SINH" ] || { echo "ABORT — không thấy $SINH"; exit 2; }
[ -f "$DESIGN" ] || { echo "ABORT — không thấy $DESIGN"; exit 2; }
command -v node >/dev/null || { echo "ABORT — không có node"; exit 2; }

TMP="$(mktemp -d)" || exit 2
trap 'rm -rf "$TMP"' EXIT
NFAIL=0

# Dựng bản sao sạch: DESIGN.md và một thư mục đầu ra rỗng. Bản sao giữ nguyên xuống dòng của tệp thật (có thể CRLF
# trên Windows) — ca X1–X3 vì thế cũng thử bộ sinh với CRLF.
dung() { rm -rf "$TMP/ca"; mkdir -p "$TMP/ca/ra"; cp "$DESIGN" "$TMP/ca/DESIGN.md"; }
# doi <biểu thức perl> <chuỗi phải có sau khi đổi> — đưa bản sao về LF (biểu thức viết theo LF), đổi, kiểm phép đổi
# đã vào; chuỗi kiểm nhiều dòng so trên cả tệp, không theo từng dòng. Chuỗi kiểm bắt đầu bằng `re:` thì phần sau là
# biểu thức chính quy perl (khớp trên cả tệp) — dùng khi giá trị trong bảng có thể đổi và chuỗi kiểm phải dựng theo KHUÔN.
doi() {
  perl -0777 -pi -e 's/\r\n/\n/g' "$TMP/ca/DESIGN.md"
  perl -0777 -pi -e "$1" "$TMP/ca/DESIGN.md"
  if ! KIEM="$2" perl -0777 -ne 'my $k = $ENV{KIEM}; if ($k =~ s/^re://) { exit(/$k/ ? 0 : 1) } exit(index($_, $k) < 0 ? 1 : 0)' "$TMP/ca/DESIGN.md"; then
    echo "ABORT — phép đổi không vào được bản sao: $1"; exit 2
  fi
}
chay() { OUT=$(node "$SINH" --design "$TMP/ca/DESIGN.md" --ra "$TMP/ca/ra" "$@" 2>&1); RC=$?; }
# cham <tên ca> <mã thoát mong đợi> <chuỗi phải có trong output>
cham() {
  if [ "$RC" -eq "$2" ] && printf '%s\n' "$OUT" | grep -qF -- "$3"; then
    printf '  \033[32mĐÚNG\033[0m  %s\n' "$1"
  else
    printf '  \033[31mSAI\033[0m   %s — mong thoát %s và "%s", được thoát %s:\n%s\n' "$1" "$2" "$3" "$RC" "$OUT"
    NFAIL=$((NFAIL + 1))
  fi
}

printf '\n\033[1m== canary sinh-token — bản sao DESIGN.md, gọi thẳng %s ==\033[0m\n' "$SINH"

# Bản thật phải có bản trích dấu mốc trong backtick (bảng khuôn §12.1) — nếu không, ca X1 không thử được điều nó nói.
grep -qF '`<!-- token:nguyen-thuy:bat-dau -->`' "$DESIGN" || { echo "ABORT — $DESIGN không còn bản trích dấu mốc trong backtick để làm nền cho ca X1"; exit 2; }

# ---------------------------------------------------------------- ca xanh
dung; chay
cham "X1 bảng thật (có bản trích dấu mốc trong backtick ở §12.1) -> sinh được" 0 "đã ghi 3 tệp"
chay --kiem
cham "X2 --kiem ngay sau khi sinh -> khớp" 0 "3 tệp khớp bảng"

# Giảm chuyển động: bậc có token `-duration-reduced` lấy giá trị đó, bậc khác về `instant` (DESIGN.md §7).
# Cặp đỏ: D8 — token chậm không ghép được với bậc nào.
grep -qF '| `--core-motion-loop-duration-reduced` |' "$DESIGN" || { echo "ABORT — $DESIGN không còn --core-motion-loop-duration-reduced để làm nền cho ca X3"; exit 2; }
CHAM_LOOP=$(sed -n 's/^| `--core-motion-loop-duration-reduced` | `\(--core-[a-z0-9-]*\)` |.*/\1/p' "$DESIGN")
TUC_THI=$(sed -n 's/^| `--core-motion-duration-instant` | `\(--core-[a-z0-9-]*\)` |.*/\1/p' "$DESIGN")
dung; chay
OUT="$OUT
$(cat "$TMP/ca/ra/sinh-chuyen-dong.css")"
if printf '%s\n' "$OUT" | grep -qF -- "--core-motion-duration-fast: var($TUC_THI);"; then
  cham "X3 giảm chuyển động: -loop chậm lại theo token -duration-reduced, -fast về instant" 0 "--core-motion-duration-loop: var($CHAM_LOOP);"
else
  RC=9; cham "X3 giảm chuyển động: -fast về instant" 0 "--core-motion-duration-fast: var($TUC_THI);"
fi

# Chuyển động theo loại (ADR-0173 quyết định 8, DESIGN.md §12.1): `cubic-bezier` được nhận; khối giảm chuyển động phát giá
# trị theo loại — độ phóng về 1, khoảng trượt về 0, bước lần lượt về `instant`, đường cong nảy về `-ease-standard`,
# thời lượng có anh em `-duration-reduced` về đó. Chuỗi kiểm dựng theo khuôn tên token, giá trị đọc từ bảng thật.
# Cặp đỏ: D9 (x ngoài 0–1), D10 (không thuộc loại nào), D11 (sai nhóm nguyên thuỷ), D12 (cubic-bezier ngoài nhóm ease),
# D13 (đường cong nảy mà thiếu đích).
for T_ in '--core-motion-scale-pressed' '--core-motion-distance-toast' '--core-motion-stagger-row' '--core-motion-ease-thumb' '--core-motion-ease-standard'; do
  grep -qF "| \`$T_\` |" "$DESIGN" || { echo "ABORT — $DESIGN không còn $T_ để làm nền cho ca X4"; exit 2; }
done
grep -qE '^\| `--core-ease-[a-z0-9-]+` \| `cubic-bezier\(' "$DESIGN" || { echo "ABORT — $DESIGN không còn nguyên thuỷ cubic-bezier để làm nền cho ca X4"; exit 2; }
dung; chay
KHOI_GIAM="$(cat "$TMP/ca/ra/sinh-chuyen-dong.css")"
OUT="$OUT
$KHOI_GIAM"
if printf '%s\n' "$KHOI_GIAM" | grep -qF -- "--core-motion-scale-pressed: var(--core-scale-100);" \
  && printf '%s\n' "$KHOI_GIAM" | grep -qF -- "--core-motion-distance-toast: var(--core-space-0);" \
  && printf '%s\n' "$KHOI_GIAM" | grep -qF -- "--core-motion-stagger-row: var($TUC_THI);" \
  && ! printf '%s\n' "$KHOI_GIAM" | grep -qF -- "--core-motion-ease-standard:"; then
  cham "X4 giảm chuyển động theo loại: scale về 1, distance về 0, stagger về instant, đường cong nảy về -ease-standard" 0 "--core-motion-ease-thumb: var(--core-motion-ease-standard);"
else
  RC=9; cham "X4 giảm chuyển động theo loại: scale về 1, distance về 0, stagger về instant, -ease-standard không phát" 0 "--core-motion-scale-pressed: var(--core-scale-100);"
fi

# ---------------------------------------------------------------- ca đỏ
dung; chay
perl -pi -e 's/^(  --core-color-neutral-0: )#ffffff;/${1}#fffffe;/' "$TMP/ca/ra/sinh-nguyen-thuy.css"
grep -qF '#fffffe' "$TMP/ca/ra/sinh-nguyen-thuy.css" || { echo "ABORT — không sửa được một byte của CSS đã sinh"; exit 2; }
chay --kiem
cham "D1 sửa một byte CSS đã sinh -> --kiem đỏ" 1 "KHÁC"

dung
doi 's/(<!-- token:ngu-nghia:bat-dau -->\n\| tên \| sáng \| tối \| vai \|\n\| --- \| --- \| --- \| --- \|\n)(?:\|[^\n]*\n)+/$1/' '| --- | --- | --- | --- |
<!-- token:ngu-nghia:ket-thuc -->'
chay
cham "D2 bảng ngữ nghĩa 0 hàng -> dừng" 2 "0 hàng"

# D3, D6 đổi hàng `--core-color-text-default`: ô sáng, ô tối của nó là tên nguyên thuỷ trần (không `mix()`), nên D3 thử
# đúng nhánh "tên trỏ thẳng" của bộ kiểm tham chiếu — `mix()` có nhánh báo lỗi riêng. Phép đổi VÀ chuỗi kiểm của D5, D6
# (biểu thức chính quy `re:`) nhắm theo KHUÔN (`--core-color-[a-z0-9-]+`, `[0-9]+%`), không gắn bậc màu, phần trăm,
# tên nguyên thuỷ hay chữ ở cột vai: bảng đổi bộ màu thì ca không gãy.
dung
doi 's/(\| `--core-color-text-default` \| )`--core-color-[a-z0-9-]+`/$1`--core-color-khong-co`/' '| `--core-color-text-default` | `--core-color-khong-co` |'
chay
cham "D3 giá trị trỏ tên lạ -> dừng" 2 "trỏ tên không có --core-color-khong-co"

dung
# Cặp xanh: X1. `-text-link-hover` là bí danh của `-text-link` (bảng thật); ô sáng của `-text-link` đọc theo khuôn, không
# theo công thức cụ thể — đổi thành bí danh ngược về `-text-link-hover` thì vòng khép lại.
doi 's/(\| `--core-color-text-link` \| )[^|]+?( \| )/$1`--core-color-text-link-hover`$2/' '| `--core-color-text-link` | `--core-color-text-link-hover` |'
chay
cham "D4 bí danh quay vòng (text-link -> text-link-hover -> text-link) -> dừng" 2 "bí danh quay vòng"

dung
# Hàng `-bg-surface-hover` có ô sáng `mix(<gốc> N%, <nguyên thuỷ>)`; vế hai đổi sang `--core-color-bg-surface` (ngữ nghĩa).
doi 's/(\| `--core-color-bg-surface-hover` \| `mix\(--core-color-[a-z0-9-]+ [0-9]+%, )--core-color-[a-z0-9-]+\)`/$1--core-color-bg-surface)`/' 're:\| `--core-color-bg-surface-hover` \| `mix\(--core-color-[a-z0-9-]+ [0-9]+%, --core-color-bg-surface\)` \|'
chay
cham "D5 vế hai của mix là token ngữ nghĩa -> dừng" 2 "vế hai của mix phải là tên nguyên thuỷ"

dung
doi 's/(\| `--core-color-text-default` \| `--core-color-[a-z0-9-]+` \| )`--core-color-[a-z0-9-]+`/$1—/' 're:\| `--core-color-text-default` \| `--core-color-[a-z0-9-]+` \| — \|'
chay
cham "D6 token màu thiếu giá trị tối -> dừng" 2 "phải có giá trị tối"

dung
doi 's/^<!-- token:nguyen-thuy:bat-dau -->$/<!-- dau-moc-da-go -->/m' '<!-- dau-moc-da-go -->'
chay
cham "D7 dấu mốc thật vắng, chỉ còn bản trích trong backtick -> dừng" 2 "cần đúng một cặp, thấy 0 / 1"

dung
doi 's/\| `--core-motion-loop-duration-reduced` \|/| `--core-motion-khong-co-duration-reduced` |/' '`--core-motion-khong-co-duration-reduced`'
chay
cham "D8 token -duration-reduced không có bậc --core-motion-duration-<x> tương ứng -> dừng" 2 "không có bậc --core-motion-duration-khong-co"

dung
doi 's/^(\| `--core-ease-overshoot` \| `cubic-bezier\()[0-9.]+/${1}1.5/m' '| `--core-ease-overshoot` | `cubic-bezier(1.5,'
chay
cham "D9 cubic-bezier có x1 ngoài đoạn 0–1 -> dừng" 2 "ngoài cú pháp §12.1"

dung
doi 's/^\| `--core-motion-scale-pressed` \|/| `--core-motion-xyz-pressed` |/m' '| `--core-motion-xyz-pressed` |'
chay
cham "D10 token --core-motion-* không thuộc loại nào -> dừng" 2 "không thuộc loại nào"

dung
doi 's/^(\| `--core-motion-scale-pressed` \| )`--core-scale-[0-9]+`/$1`--core-duration-100`/m' '| `--core-motion-scale-pressed` | `--core-duration-100`'
chay
cham "D11 loại độ phóng trỏ nguyên thuỷ nhóm khác -> dừng" 2 "phải trỏ một nguyên thuỷ --core-scale-"

dung
doi 's/^(\| `--core-scale-100` \| )`1`/$1`cubic-bezier(0.2, 0, 0, 1)`/m' '| `--core-scale-100` | `cubic-bezier(0.2, 0, 0, 1)`'
chay
cham "D12 cubic-bezier ở nguyên thuỷ ngoài nhóm ease -> dừng" 2 "cubic-bezier chỉ cho nhóm --core-ease-*"

dung
doi 's/^(\| `--core-motion-ease-standard` \| )`--core-ease-[a-z0-9-]+`/$1`--core-ease-overshoot`/m' '| `--core-motion-ease-standard` | `--core-ease-overshoot`'
chay
cham "D13 đường cong chuẩn là đường cong nảy, không làm đích được -> dừng" 2 "không thể làm đích"

echo
if [ "$NFAIL" -gt 0 ]; then
  printf '\033[31m✘ canary sinh-token: %s ca sai kỳ vọng\033[0m\n' "$NFAIL"; exit 1
fi
printf '\033[32m✔ canary sinh-token: mọi ca đúng kỳ vọng\033[0m\n'
