#!/usr/bin/env bash
# scripts/fe-gate.sh — cổng SCRIPT của FE (nhóm §3.1 trong docs/wiki-core/fe/trien-khai/05-gate.md)
#
# Chạy từ gốc repo:
#     bash scripts/fe-gate.sh
#
# Thoát 0 = PASS. Thoát 1 = có vi phạm. Thoát 2 = không chạy được (cây repo sai).
#
# 🛑 Đây KHÔNG phải toàn bộ cổng FE — chỉ nhóm chạy bằng script. Nhóm chạy bằng công cụ
# (`ng lint`, `ng build`, `ng test`) PHẢI chạy riêng, đúng thứ tự script → lint → test → build
# — xem docs/wiki-core/fe/trien-khai/05-gate.md §5.
#
# Mỗi section mang ĐÚNG mã luật F của nó — không phải một hệ mã thứ hai (05-gate.md, đầu file).
#
# Phạm vi: mọi section `section "F<mã>"` bên dưới. Danh sách mã đọc bằng lệnh, không chép ở đây:
#     grep -o '^section "F[0-9]*' scripts/fe-gate.sh
# Canary: scripts/tests/fe-gate-f<mã>.test.sh, mỗi mã một tệp.
#
# F25: luật ở docs/RULES-FE.md hàng F25 (seam CORE_SCREEN_EXT — fe-architecture.md §2.7 luật 5). Canary:
# scripts/tests/fe-gate-f25.test.sh.
#
# F27: luật ở docs/RULES-FE.md hàng F27; quyết định remediation ở adr/0037-f2-dung-du-component-core-khong-hoan-ngam.md.
# Tên ba thẻ khung theo tiền tố selector của shared/ (docs/quy-uoc/fe-ui-conventions.md §1.5): core-app-shell, core-sidenav, core-topbar.
#
# F4 so hai TẬP tên (BUSINESS_MODULES với thư mục src/app/modules/ thật) — tập RỖNG khớp tập
# RỖNG là PASS, không phải lỗi: đó là trạng thái đúng vĩnh viễn của chính repo Core (không bao giờ
# có modules/, ADR-0032) và trạng thái tạm thời của một dự án hạ nguồn trước module đầu tiên.
# Đây là ngoại lệ có tên riêng của F4 — KHÔNG suy rộng sang cổng khác. Lý do đầy đủ và nghĩa vụ
# canary khi dự án hạ nguồn thêm module đầu tiên: adr/0036-f4-rong-khop-rong-la-hop-le.md.
#
# F3, F8, F11, F22, F71 đọc danh sách/allowlist/ngưỡng/lệnh từ bảng chủ lúc chạy (05-gate.md §8.1,
# §8.6, §8.8; fe-ui-conventions.md §5.2; quy-uoc/fe-architecture.md §4.5, §5). Mỗi section
# đỏ khi đọc ra 0 phần tử hoặc 0 tệp đầu vào — chốt chống "xanh rỗng" (05-gate.md §8.2: ngoại lệ tập
# rỗng là của riêng F4). Các section còn lại không đọc bảng chủ nào nhưng cũng đếm tập đầu vào mình sẽ
# hỏi và đỏ khi bằng 0 (05-gate.md §8, nguyên tắc 2; RULES.md §8 luật T6) — "OK" chỉ in kèm số tệp đã quét.
#
# Cổng CÔNG CỤ (`ng lint`/`ng build`/...) không thuộc script này: danh sách ở 05-gate.md §3.2.
#
# Biến FE cho phép override thư mục FE gốc (mặc định src/FE) — dùng bởi
# scripts/tests/fe-gate-f4.test.sh để trỏ script này vào một fixture tạm, gọi THẲNG script
# thật thay vì chép lại logic. KHÔNG đổi hành vi mặc định khi chạy bình thường.

set -uo pipefail
cd "$(dirname "$0")/.." || exit 2

FE="${FE:-src/FE}"
FAIL=0
section() { printf '\n\033[1m== %s ==\033[0m\n' "$1"; }
bad()     { printf '  \033[31mFAIL\033[0m  %s\n' "$1"; FAIL=1; }
ok()      { printf '  \033[32mOK\033[0m    %s\n' "$1"; }
# note — thông tin KHÔNG làm cổng đỏ (F22: dòng thô vượt mà dòng mã không vượt — ADR-0081). Chữ in ra
# không được chứa "OK" hay "FAIL": canary chấm section bằng hai chữ đó.
note()    { printf '  \033[33mNOTE\033[0m  %s\n' "$1"; }

# quet_ca_tep <mẫu perl> — đọc danh sách tệp (ngăn bằng NUL) từ stdin, so mẫu trên NỘI DUNG CẢ TỆP
# (`\s` khớp cả xuống dòng) và in `tệp:dòng:dòng chứa chỗ khớp`. Dùng cho luật mà prettier bẻ một
# lời gọi ra nhiều dòng (F19, F21) — grep theo dòng mù trước lời gọi đã bị bẻ. Mẫu dùng `\x27` `\x22`
# `\x60` cho ba loại nháy để khỏi thoát nháy trong shell.
quet_ca_tep() {
  MAU="$1" xargs -0 -r perl -0777 -ne '
    while (/$ENV{MAU}/g) {
      my $vt = $-[0];
      my $dong = 1 + (substr($_, 0, $vt) =~ tr/\n//);
      my $dau = rindex($_, "\n", $vt - 1) + 1;
      my ($txt) = substr($_, $dau) =~ /\A([^\r\n]*)/;
      print "$ARGV:$dong:$txt\n";
    }'
}

[ -d "$FE" ] || { printf '\033[31m❌ ABORT — không thấy %s. Chạy script từ gốc repo.\033[0m\n' "$FE"; exit 2; }

# ================================================================ F3
section "F3 - cấm eslint-disable cho rule trong danh sách cấm tắt"
BANG=docs/quy-uoc/fe-architecture.md
if [ ! -f "$BANG" ]; then
  bad "không thấy $BANG"
elif [ ! -d "$FE/src" ]; then
  bad "không có $FE/src để quét"
else
  RULES=$(awk '/Danh sách rule cấm tắt/ { f = 1; next }
               /^#/ { f = 0 }
               f && /^\| `/' "$BANG" | cut -d'`' -f2 | paste -sd'|' -)
  SO_TEP=$(find "$FE/src" \( -name '*.ts' -o -name '*.html' \) | wc -l)
  if [ -z "$RULES" ]; then
    bad "không đọc được danh sách rule cấm tắt từ $BANG"
  elif [ "$SO_TEP" -eq 0 ]; then
    bad "không có tệp *.ts / *.html nào trong $FE/src để quét — cổng sẽ xanh rỗng"
  else
    HITS=$(grep -rnE "eslint-disable(-next-line|-line)?.*($RULES)" "$FE/src" --include='*.ts' --include='*.html')
    # Dạng KHÔNG kèm tên rule tắt mọi rule, kể cả rule ranh giới — mẫu ở fe-architecture.md §4.5.
    # Sau từ khoá chỉ còn khoảng trắng rồi hết dòng, `*/`, `-->` hoặc phần mô tả `-- ...`.
    HITS_WHOLE=$(grep -rnE 'eslint-disable(-next-line|-line)?[[:space:]]*($|\*/|-->|--[[:space:]])' \
      "$FE/src" --include='*.ts' --include='*.html')
    # Comment mang nhãn `eslint` (cấu hình nội tuyến `/* eslint <rule>: "off" */`) hoặc `eslint-disable…`
    # nhắc tên rule cấm ở BẤT KỲ dòng nào của comment. Hai mẫu dòng ở trên không thấy dạng này, và
    # ESLint thoát 0 với nó — đã thử bằng `npx eslint --stdin`. Quét cả `<!-- -->` trong .ts vì
    # template nội tuyến cũng nhận comment đó. Lệnh gốc: fe-architecture.md §4.5.
    HITS_KHOI=$(find "$FE/src" \( -name '*.ts' -o -name '*.html' \) -print0 \
      | F3_RULES="$RULES" xargs -0 -r perl -0777 -ne '
          my $cam = join "|", map { quotemeta } split /\|/, $ENV{F3_RULES};
          for my $mau (qr{/\*\s*eslint(?:-disable(?:-next-line|-line)?)?(?=\s|\*/)(.*?)(?:\*/|\z)}s,
                       qr{<!--\s*eslint(?:-disable(?:-next-line|-line)?)?(?=\s|-->)(.*?)(?:-->|\z)}s,
                       qr{//[ \t]*eslint(?:-disable(?:-next-line|-line)?)?(?=\s)([^\n]*)}) {
            while (/$mau/g) {
              my ($than, $vt) = ($1, $-[0]);
              next unless $than =~ /$cam/;
              my $dong = 1 + (substr($_, 0, $vt) =~ tr/\n//);
              my ($txt) = substr($_, $vt) =~ /\A([^\r\n]*)/;
              print "$ARGV:$dong:$txt\n";
            }
          }')
    if [ -n "$HITS" ] || [ -n "$HITS_WHOLE" ] || [ -n "$HITS_KHOI" ]; then
      bad "eslint-disable hoặc cấu hình nội tuyến chạm rule trong danh sách cấm tắt:"
      [ -n "$HITS" ] && printf '%s\n' "$HITS"
      [ -n "$HITS_WHOLE" ] && printf '%s\n' "$HITS_WHOLE"
      [ -n "$HITS_KHOI" ] && printf '%s\n' "$HITS_KHOI"
    else
      ok "không có eslint-disable hay cấu hình nội tuyến nào chạm rule trong danh sách cấm tắt ($SO_TEP tệp đã quét)"
    fi
  fi
fi

# ================================================================ F4
section "F4 - BUSINESS_MODULES khớp thư mục modules/ thật (tập rỗng khớp tập rỗng là PASS — ADR-0036)"
BOUNDARIES_CJS="$FE/eslint.boundaries.cjs"
if [ ! -f "$BOUNDARIES_CJS" ]; then
  bad "không có $BOUNDARIES_CJS"
else
  if [ -d "$FE/src/app/modules" ]; then
    FOLDERS=$(ls -1 "$FE/src/app/modules" | sort)
  else
    FOLDERS=""
  fi
  # Truyền đường dẫn qua argv[1] rồi resolve bằng path.resolve — chạy đúng dù $BOUNDARIES_CJS
  # là đường dẫn tương đối (bình thường) hay tuyệt đối (khi FE bị override, xem test F4).
  CONFIG_RAW=$(node -p "require(require('path').resolve(process.argv[1])).BUSINESS_MODULES.join('\n')" \
    "$BOUNDARIES_CJS" 2>&1)
  NODE_EXIT=$?
  if [ "$NODE_EXIT" -ne 0 ]; then
    bad "$BOUNDARIES_CJS lỗi khi đọc BUSINESS_MODULES (node exit $NODE_EXIT) — không phải tập rỗng hợp lệ:"
    printf '%s\n' "$CONFIG_RAW"
  else
    CONFIG=$(printf '%s\n' "$CONFIG_RAW" | sort)
    DIFF=$(diff <(printf '%s\n' "$FOLDERS") <(printf '%s\n' "$CONFIG"))
    if [ -n "$DIFF" ]; then
      bad "BUSINESS_MODULES lệch với thư mục modules/ thật:"; printf '%s\n' "$DIFF"
    else
      ok "BUSINESS_MODULES khớp thư mục modules/ thật (kể cả khi cả hai đều rỗng)"
    fi
  fi
fi

# ================================================================ F71
section "F71 - style không mang màu literal hay px khác 0/1 (miễn trừ theo tệp đọc từ bảng chủ; thay F6, F7)"
BANG=docs/wiki-core/fe/trien-khai/05-gate.md
BO_DO=scripts/fe-do-gia-tri-viet-cung.mjs
if [ ! -f "$BANG" ]; then
  bad "không thấy $BANG"
elif [ ! -f "$BO_DO" ]; then
  bad "không thấy bộ dò $BO_DO"
elif ! command -v node >/dev/null 2>&1; then
  bad "không có node để chạy $BO_DO"
elif [ ! -d "$FE/src" ]; then
  bad "không có $FE/src để quét"
else
  # Bảng chủ: 05-gate.md §8.4, dưới tiêu đề mở đầu bằng `Miễn trừ F71 theo tệp`. Cột 1 là đường dẫn trong backtick
  # (tính từ src/FE/), cột 2 là ✔ miễn màu, cột 3 là ✔ miễn px. In mỗi dòng: <màu 0|1><px 0|1><TAB><đường dẫn>.
  F71_BANG=$(awk -F'|' '/Miễn trừ F71 theo tệp/ { f = 1; next }
                        /^#/ { f = 0 }
                        f && /^\| `/ {
                          p = $2; gsub(/^ *`|` *$/, "", p)
                          m = ($3 ~ /✔/) ? 1 : 0; x = ($4 ~ /✔/) ? 1 : 0
                          print m x "\t" p
                        }' "$BANG")
  if [ -z "$F71_BANG" ]; then
    # Rỗng ở đây là nguồn đọc hỏng, không phải "không miễn gì" (05-gate.md §8.2).
    bad "không đọc được dòng nào của bảng miễn trừ F71 từ $BANG §8.4 — nguồn đọc hỏng, không phải trạng thái hợp lệ"
  elif printf '%s\n' "$F71_BANG" | grep -q '^00'; then
    bad "bảng miễn trừ F71 có dòng không miễn gì (không ✔ nào):"; printf '%s\n' "$F71_BANG" | grep '^00' | cut -f2
  else
    F71_ARGS=()
    while IFS=$'\t' read -r loai p; do
      [ "${loai:0:1}" = 1 ] && F71_ARGS+=(--mien-mau "$p")
      [ "${loai:1:1}" = 1 ] && F71_ARGS+=(--mien-px "$p")
    done <<< "$F71_BANG"
    F71_OUT=$(node "$BO_DO" --goc "$FE" "${F71_ARGS[@]}" 2>&1); F71_RC=$?
    F71_TOM=$(printf '%s\n' "$F71_OUT" | tail -1)
    if [ "$F71_RC" -eq 0 ]; then
      ok "không màu literal, không px khác 0/1 ngoài bảng miễn trừ ($F71_TOM)"
    elif [ "$F71_RC" -eq 1 ]; then
      bad "màu literal hoặc px khác 0/1 ngoài tệp được miễn ở bảng $BANG §8.4:"; printf '%s\n' "$F71_OUT"
    else
      bad "bộ dò $BO_DO không chạy được (mã thoát $F71_RC):"; printf '%s\n' "$F71_OUT"
    fi
  fi
fi

# ================================================================ F8
section "F8 - mọi câu đến từ i18n: template không chứa chữ tiếng Việt, khoá dịch literal có trong vi.json"
if [ ! -d "$FE/src/app" ]; then
  bad "không có $FE/src/app để quét"
else
  # Lệnh gốc: docs/quy-uoc/fe-ui-conventions.md §5.2. Chú thích HTML thay bằng ĐÚNG số dòng nó
  # chiếm để số dòng báo ra khớp tệp thật (05-gate.md §8.6). Ép LC_ALL=C.UTF-8: ở locale C, grep so
  # lớp ký tự theo BYTE và bắt nhầm ký tự UTF-8 khác có chung byte.
  # Miễn trừ có tên của vế 1 — đúng MỘT thư mục, so ĐƯỜNG DẪN ĐẦY ĐỦ (đúng chuỗi `find` in ra), không so
  # tên thư mục: hàng F8 ở docs/RULES-FE.md; phép so và canary ở 05-gate.md §8.6. `*` của `-path` khớp cả
  # `/` nên mọi độ sâu được miễn; dấu `/` cuối giữ `platform/trung-bay-khac/` ở lại trong tập quét.
  # Chỉ vế 1 và chỉ `.html`: vế 2 bên dưới vẫn đọc mọi *.ts, *.html dưới $FE/src/app.
  F8_MIEN="$FE/src/app/platform/trung-bay/"
  # Chốt chống xanh rỗng đếm SAU khi trừ; số tệp được miễn đếm riêng để dòng OK nói ra miễn trừ phủ bao nhiêu.
  SO_TEP=$(find "$FE/src/app" -name '*.html' -not -path "$F8_MIEN*" | wc -l)
  SO_MIEN=$(find "$FE/src/app" -name '*.html' -path "$F8_MIEN*" | wc -l)
  if [ "$SO_TEP" -eq 0 ]; then
    bad "không có tệp *.html nào trong $FE/src/app để quét (ngoài $SO_MIEN tệp được miễn dưới $F8_MIEN) — cổng sẽ xanh rỗng"
  else
    HITS=$(find "$FE/src/app" -name '*.html' -not -path "$F8_MIEN*" | while IFS= read -r f; do
      perl -0777 -pe 's{<!--.*?-->}{ "\n" x (() = ($& =~ /\n/g)) }gse' "$f" \
        | LC_ALL=C.UTF-8 grep -nE '[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]' \
        | sed "s|^|$f:|"
    done)
    if [ -n "$HITS" ]; then
      bad "template chứa chữ tiếng Việt — đưa vào tệp dịch:"; printf '%s\n' "$HITS"
    else
      ok "không template nào chứa chữ tiếng Việt ($SO_TEP tệp đã quét; $SO_MIEN tệp được miễn dưới ${F8_MIEN#"$FE"/})"
    fi
  fi

  # Vế thứ hai của cùng câu luật "mọi câu đến từ i18n": khoá dịch viết LITERAL trong src/app phải có
  # trong tệp dịch vi.json — thiếu thì người dùng thấy chuỗi khoá thô, tức câu đó không đến từ i18n.
  # Tập khoá có = hợp của mọi tầng public/i18n*/vi.json (08-i18n.md §2.3), kể cả nút trung gian.
  # Khoá dùng = `'a.b' | translate`, `translate.instant|stream|get('a.b')` và `title: 'a.b'` của
  # *.routes.ts, so trên nội dung cả tệp vì prettier bẻ khoá và pipe ra hai dòng. Khoá dựng từ biến
  # KHÔNG thấy được (08-i18n.md §9). Lệnh gốc: 05-gate.md §8.6. Canary: scripts/tests/fe-gate-f8.test.sh.
  VI_JSON=$(find "$FE/public" -path "$FE/public/i18n*/vi.json" 2>/dev/null | sort)
  if [ ! -f "$FE/public/i18n/vi.json" ]; then
    bad "không có $FE/public/i18n/vi.json — không có tập khoá để đối chiếu"
  else
    KHOA_CO=$(for j in $VI_JSON; do
      node -e 'const f=(o,p)=>Object.entries(o).flatMap(([k,v])=>v!==null&&typeof v==="object"?[p+k,...f(v,p+k+".")]:[p+k]);
process.stdout.write(f(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")),"").join("\n")+"\n")' "$j" \
        || echo "__LOI_DOC__:$j"
    done 2>/dev/null | sort -u)
    LOI_DOC=$(printf '%s\n' "$KHOA_CO" | grep '^__LOI_DOC__:' | cut -d: -f2-)
    KHOA_DUNG=$(find "$FE/src/app" \( -name '*.ts' -o -name '*.html' \) -not -name '*.spec.ts' -print0 \
      | xargs -0 -r perl -0777 -ne '
          my $k = qr{[A-Za-z][\w-]*(?:\.[\w-]+)+};
          while (/([\x27"])($k)\1\s*\|\s*translate\b/g) { print "$2\n" }
          while (/\btranslate\s*\.\s*(?:instant|stream|get)\s*\(\s*([\x27"])($k)\1/g) { print "$2\n" }
          if ($ARGV =~ /\.routes\.ts$/) { while (/\btitle\s*:\s*([\x27"])($k)\1/g) { print "$2\n" } }' \
      | sort -u)
    SO_KHOA=$(printf '%s' "$KHOA_DUNG" | grep -c .)
    if [ -n "$LOI_DOC" ]; then
      bad "tệp dịch không đọc được thành JSON — không coi là tập khoá rỗng:"; printf '%s\n' "$LOI_DOC"
    elif [ "$SO_KHOA" -eq 0 ]; then
      bad "không trích được khoá dịch literal nào từ $FE/src/app — mẫu trích đã mục? (cổng sẽ xanh rỗng)"
    else
      THIEU=$(comm -23 <(printf '%s\n' "$KHOA_DUNG") <(printf '%s\n' "$KHOA_CO"))
      if [ -n "$THIEU" ]; then
        bad "khoá dịch dùng trong src/app nhưng không có trong tệp dịch — người dùng sẽ thấy khoá thô:"
        printf '%s\n' "$THIEU" | while IFS= read -r k; do
          grep -rnF "$k" "$FE/src/app" --include='*.ts' --include='*.html' | grep -v '\.spec\.ts:' \
            | head -3 | sed "s|^|  $k ← |"
        done
      else
        ok "mọi khoá dịch literal có trong tệp dịch ($SO_KHOA khoá đã so)"
      fi
    fi
  fi
fi

# ================================================================ F9
section "F9 - không còn cú pháp Angular cũ"
if [ ! -d "$FE/src/app" ]; then
  bad "không có $FE/src/app để quét"
else
  SO_TEP=$(find "$FE/src/app" \( -name '*.ts' -o -name '*.html' \) | wc -l)
  if [ "$SO_TEP" -eq 0 ]; then
    bad "không có tệp *.ts / *.html nào trong $FE/src/app để quét — cổng sẽ xanh rỗng"
  else
    HITS=$(grep -rnE '\*ngIf|\*ngFor|\*ngSwitch|@Input\(\)|@Output\(\)|@ViewChild\(|NgModule' \
      "$FE/src/app" --include='*.ts' --include='*.html')
    if [ -n "$HITS" ]; then
      bad "còn cú pháp Angular cũ:"; printf '%s\n' "$HITS"
    else
      ok "không còn cú pháp Angular cũ ($SO_TEP tệp đã quét)"
    fi
  fi
fi

# ================================================================ F10
section "F10 - components/ và pages/ không import DTO trực tiếp"
if [ ! -d "$FE/src/app" ]; then
  bad "không có $FE/src/app để quét"
else
  # Lệnh gốc: fe-api-client.md §4.3 — cùng tập tệp (mã chạy thật dưới một thư mục components/ hoặc pages/, không
  # *.spec.ts: 05-gate.md §8.7), cùng hai phép dò, cùng chốt tập rỗng. Mọi kiểu trong *.dto.ts là DTO, kể cả …Payload;
  # người đọc DTO là services/ hoặc core/<mảng>/ (§4.1) — hai nơi đó nằm ngoài tập tệp, nên không đỏ ở đó.
  #   (1) theo TÊN — định danh kết thúc bằng `Dto`;
  #   (2) theo TỆP — đường nhập trỏ tới một tệp `*.dto`; kiểu dây không mang tên …Dto chỉ (2) thấy.
  # Hai chốt tập rỗng như lệnh gốc: không còn tệp nào trong tập; không còn tệp *.dto.ts nào dưới src/app — khi đó (2)
  # không còn gì để thấy. Section RỘNG HƠN lệnh gốc ở hai chỗ, mỗi chỗ chỉ thêm vi phạm thật (cùng khuôn F19): (2) bắt
  # cả `import('…dto')` (kiểu nhập nội tuyến) và `import '…dto'` bên cạnh `from '…dto'`; và so trên nội dung cả tệp vì
  # prettier bẻ đối số của `import(` sang dòng sau. Canary: scripts/tests/fe-gate-f10.test.sh.
  TEP_F10=$(find "$FE/src/app" -name '*.ts' -not -name '*.spec.ts' | grep -E '/(components|pages)/')
  SO_TEP=$(printf '%s' "$TEP_F10" | grep -c .)
  SO_DTO=$(find "$FE/src/app" -name '*.dto.ts' | wc -l)
  if [ "$SO_TEP" -eq 0 ]; then
    bad "không có tệp *.ts nào dưới components/ hoặc pages/ trong $FE/src/app để quét — cổng sẽ xanh rỗng"
  elif [ "$SO_DTO" -eq 0 ]; then
    bad "không có tệp *.dto.ts nào trong $FE/src/app — phép dò theo đường nhập không còn gì để thấy (cổng sẽ xanh rỗng)"
  else
    MAU_NHAP_DTO='\b(?:from|import)\s*\(?\s*[\x27\x22][^\x27\x22\n]*\.dto[\x27\x22]'
    HITS=$( { printf '%s\n' "$TEP_F10" | tr '\n' '\0' | xargs -0 -r grep -HnE 'Dto\b'
              printf '%s\n' "$TEP_F10" | tr '\n' '\0' | quet_ca_tep "$MAU_NHAP_DTO"
            } | sort -u)
    if [ -n "$HITS" ]; then
      bad "DTO lọt vào components/ hoặc pages/ (theo tên …Dto hoặc theo đường nhập tệp *.dto):"; printf '%s\n' "$HITS"
    else
      ok "không có DTO nào trong components/ hoặc pages/ ($SO_TEP tệp đã quét; $SO_DTO tệp *.dto.ts trong src/app)"
    fi
  fi
fi

# ================================================================ F11
section "F11 - shared/components/ không inject service lấy dữ liệu (token được tha đọc từ bảng chủ)"
BANG=docs/wiki-core/fe/trien-khai/05-gate.md
if [ ! -f "$BANG" ]; then
  bad "không thấy $BANG"
elif [ ! -d "$FE/src/app/shared/components" ]; then
  bad "không có $FE/src/app/shared/components để quét"
else
  # Lệnh gốc: 05-gate.md §8.8. Gỡ dạng được tha ra khỏi dòng TRƯỚC rồi mới hỏi phần còn lại — loại
  # cả dòng thì `inject(DestroyRef)` đứng cạnh một inject service sẽ tha nhầm nguyên dòng.
  # Lỗ mù đã biết (05-gate.md §8.8): không bắt inject qua tham số constructor.
  TOKEN=$(awk '/Token được inject trong component dumb/ { f = 1; next }
               /^#/ { f = 0 }
               f && /^\| `/' "$BANG" | cut -d'`' -f2 | paste -sd'|' -)
  SO_TEP=$(find "$FE/src/app/shared/components" -name '*.ts' -not -name '*.spec.ts' | wc -l)
  if [ -z "$TOKEN" ]; then
    bad "không đọc được allowlist token từ $BANG"
  elif [ "$SO_TEP" -eq 0 ]; then
    bad "không có tệp *.ts nào trong $FE/src/app/shared/components để quét — cổng sẽ xanh rỗng"
  else
    HITS=$(grep -rnE 'inject(<[^()]*>)?\(' "$FE/src/app" --include='*.ts' | grep '/shared/components/' \
      | grep -v '\.spec\.ts:' \
      | sed -E "s/inject(<[^()]*>)?\( *($TOKEN)(<[^()]*>)?( *, *\{[^()]*\})? *\)//g" \
      | sed -E "s/inject\( *new +($TOKEN)\('[^']*'\)( *, *\{[^()]*\})? *\)//g" \
      | grep -E 'inject(<[^()]*>)?\(')
    if [ -n "$HITS" ]; then
      bad "component dumb inject thứ ngoài allowlist token:"; printf '%s\n' "$HITS"
    else
      ok "shared/components/ chỉ inject token được tha ($SO_TEP tệp đã quét)"
    fi
  fi
fi

# ================================================================ F12
section "F12 - mọi *.service.ts có .spec.ts cạnh nó"
if [ ! -d "$FE/src/app" ]; then
  bad "không có $FE/src/app để quét"
else
  SO_TEP=$(find "$FE/src/app" -name '*.service.ts' | wc -l)
  if [ "$SO_TEP" -eq 0 ]; then
    bad "không có tệp *.service.ts nào trong $FE/src/app để đối chiếu — cổng sẽ xanh rỗng"
  else
    MISSING=""
    while IFS= read -r f; do
      [ -f "${f%.ts}.spec.ts" ] || MISSING="$MISSING$f"$'\n'
    done < <(find "$FE/src/app" -name '*.service.ts')
    if [ -n "$MISSING" ]; then
      bad "service thiếu spec:"; printf '%s' "$MISSING"
    else
      ok "mọi *.service.ts đều có .spec.ts cạnh nó ($SO_TEP service đã đối chiếu)"
    fi
  fi
fi

# ================================================================ F18
section "F18 - không đọc data của envelope bằng dạng bị cấm (!, as, ??)"
if [ ! -d "$FE/src" ]; then
  bad "không có $FE/src để quét"
else
  SO_TEP=$(find "$FE/src" -name '*.ts' -not -name '*.spec.ts' | wc -l)
  if [ "$SO_TEP" -eq 0 ]; then
    bad "không có tệp *.ts nào (ngoài *.spec.ts) trong $FE/src để quét — cổng sẽ xanh rỗng"
  else
    HITS=$(grep -rnE '\.data\s*(!|as |\?\?)' "$FE/src" --include='*.ts' | grep -v '\.spec\.ts')
    if [ -n "$HITS" ]; then
      bad "đọc data bằng dạng bị cấm:"; printf '%s\n' "$HITS"
    else
      ok "không có chỗ nào đọc data bằng dạng bị cấm ($SO_TEP tệp đã quét)"
    fi
  fi
fi

# ================================================================ F19
section "F19 - đường dẫn HTTP trong service không mang tiền tố base URL"
if [ ! -d "$FE/src" ]; then
  bad "không có $FE/src để quét"
else
  # Hai mẫu, so trên nội dung cả tệp:
  #   (1) chuỗi mở đầu bằng `/api` ở BẤT KỲ đâu — đường dẫn còn đi qua trường như `duongDan`
  #       trước khi tới lời gọi, nên chỉ nhìn lời gọi là mù;
  #   (2) đối số đầu của một lời gọi HTTP mang tiền tố `api/`, có hay không có `/` đầu — prettier
  #       bẻ `this.http` / `.get<…>(` / đường dẫn ra ba dòng, nên so theo dòng là mù.
  # Canary: scripts/tests/fe-gate-f19.test.sh.
  SO_TEP=$(find "$FE/src" -name '*.ts' -not -name '*.spec.ts' | grep -c .)
  if [ "$SO_TEP" -eq 0 ]; then
    bad "không có tệp *.ts nào trong $FE/src để quét — cổng sẽ xanh rỗng"
  else
    MAU_CHUOI='[\x27\x22\x60]/api(?=[/\x27\x22\x60])'
    MAU_LOI_GOI='\.\s*(?:get|post|put|patch|delete|head|options|request|jsonp)\s*(?:<[^()]*?>)?\s*\(\s*[\x27\x22\x60]/?api/'
    HITS=$( { find "$FE/src" -name '*.ts' -not -name '*.spec.ts' -print0 | quet_ca_tep "$MAU_CHUOI"
              find "$FE/src" -name '*.ts' -not -name '*.spec.ts' -print0 | quet_ca_tep "$MAU_LOI_GOI"
            } | sort -u)
    if [ -n "$HITS" ]; then
      bad "đường dẫn HTTP mang tiền tố base URL:"; printf '%s\n' "$HITS"
    else
      ok "không có đường dẫn HTTP nào mang tiền tố base URL ($SO_TEP tệp đã quét)"
    fi
  fi
fi

# ================================================================ F20
section "F20 - app.routes.ts không import tĩnh component của feature"
ROUTES_FILE="$FE/src/app/app.routes.ts"
if [ ! -f "$ROUTES_FILE" ]; then
  bad "không có $ROUTES_FILE để quét"
else
  HITS=$(grep -nE "^import .* from '\./(platform|modules)/" "$ROUTES_FILE")
  if [ -n "$HITS" ]; then
    bad "app.routes.ts import tĩnh component của feature:"; printf '%s\n' "$HITS"
  else
    ok "app.routes.ts không import tĩnh component của feature"
  fi
fi

# ================================================================ F21
section "F21 - core/ không điều hướng bằng đường dẫn route viết cứng"
if [ ! -d "$FE/src/app/core" ]; then
  bad "không có $FE/src/app/core để quét"
else
  # Bốn API của Router nhận đường dẫn: `navigate([…])`, `createUrlTree([…])` (guard trả UrlTree),
  # `navigateByUrl(…)`, `parseUrl(…)` (RedirectCommand). Đỏ khi phần tử/đối số đầu là chuỗi mở đầu
  # bằng `/`. So trên nội dung cả tệp — prettier bẻ `navigate(` và mảng đường dẫn ra hai dòng khi
  # lời gọi kèm tuỳ chọn. Canary: scripts/tests/fe-gate-f21.test.sh.
  SO_TEP=$(find "$FE/src/app/core" -name '*.ts' -not -name '*.spec.ts' | grep -c .)
  if [ "$SO_TEP" -eq 0 ]; then
    bad "không có tệp *.ts nào trong $FE/src/app/core để quét — cổng sẽ xanh rỗng"
  else
    MAU_DIEU_HUONG='\b(?:(?:navigate|createUrlTree)\s*\(\s*\[\s*|(?:navigateByUrl|parseUrl)\s*\(\s*)[\x27\x22\x60]/'
    HITS=$(find "$FE/src/app/core" -name '*.ts' -not -name '*.spec.ts' -print0 \
      | quet_ca_tep "$MAU_DIEU_HUONG")
    if [ -n "$HITS" ]; then
      bad "core/ điều hướng bằng route viết cứng:"; printf '%s\n' "$HITS"
    else
      ok "core/ không điều hướng bằng route viết cứng ($SO_TEP tệp đã quét)"
    fi
  fi
fi

# ================================================================ F22
section "F22 - không tệp nào vượt ngưỡng cứng tính bằng DÒNG MÃ (loại tệp VÀ ngưỡng đọc từ bảng chủ; dòng thô vượt chỉ ghi chú)"
# Bảng chủ: docs/quy-uoc/fe-architecture.md §5, cột "Ngưỡng cứng". 05-gate.md §3.1 trỏ lệnh của F22
# về đúng bảng đó — bảng là nguồn duy nhất của cả NGƯỠNG lẫn DANH SÁCH LOẠI TỆP.
#
# 🛑 Không viết cứng con số ở đây. Bản trước của section này viết cứng 400 và chỉ đo *.page.ts: đó
# là NƠI THỨ HAI giữ con số, nên đổi ngưỡng ở bảng thì cổng vẫn canh số cũ, im lặng. Liệt kê tay
# danh sách loại tệp là cùng một lỗ đổi chiều: thêm một dòng vào bảng mà cổng không thấy. Dòng bảng
# không dịch được thành lệnh dò thì ĐỎ, không bỏ qua im lặng.
#
# Cột tìm theo TÊN TIÊU ĐỀ ("Loại file", "Ngưỡng cứng"), không theo chỉ số cột — đảo cột trong bảng
# mà cổng vẫn đọc cột thứ ba là một kiểu đọc nhầm im lặng nữa.
#
# Dịch cột "Loại file" thành lệnh dò: `<thư mục>/<mẫu>` → tìm dưới $FE/src/<thư mục>; `<mẫu>` trần
# → tìm dưới $FE/src/app. Miễn trừ *.spec.ts là câu ngay dưới bảng §5.
#
# ĐẾM HAI SỐ mỗi tệp (ADR-0081): DÒNG MÃ vượt ngưỡng cứng là FAIL; DÒNG THÔ (mọi dòng, như awk FNR)
# vượt mà dòng mã không vượt chỉ in NOTE. Phân loại dòng — trống / chú thích / mã — theo ĐÚNG đoạn
# "Phân loại một dòng" ở §5 của chính bảng chủ; bộ bóc F22_DEM dưới đây là bản thi hành của đoạn đó,
# không phải một định nghĩa thứ hai. Ba quy tắc giữ nó đơn giản, cả ba đến từ §5:
#   - dấu chú thích chỉ có hiệu lực khi ĐỨNG ĐẦU DÒNG (sau khi bỏ khoảng trắng) — nên `'https://…'`
#     giữa dòng không bao giờ mở chú thích, và bộ bóc không phải hiểu chuỗi ký tự;
#   - khối mở đầu dòng kéo tới dòng ĐẦU TIÊN chứa dấu đóng; dòng mở/đóng còn ký tự khác ngoài phần
#     chú thích thì là dòng mã (`/* a */ f();`);
#   - mọi chỗ mơ hồ nghiêng về MÃ: khối mở giữa dòng sau mã không được theo dõi.
# Cú pháp chú thích theo đuôi tệp ĐỌC LÚC CHẠY từ gạch "Cú pháp theo đuôi tệp" của §5 (CU_PHAP_5 dưới
# đây) — câu chữ gạch đó là đầu vào của cổng, script không giữ bản chép. Đuôi có trong bảng ngưỡng mà
# gạch đó không khai thì FAIL, không đoán; không đọc được gạch đó thì FAIL.
# Gom nhiều tệp vào một lần gọi awk bằng FNR cho nhanh.
#
# Chốt chống xanh rỗng (05-gate.md §8.2 — ngoại lệ tập rỗng là của riêng F4): đỏ khi bảng đọc ra 0
# dòng ngưỡng, và đỏ khi một loại trong bảng không khớp tệp nào.
#
# `-type f` KHÔNG thừa: `find` khớp cả THƯ MỤC trùng mẫu tên. Một thư mục tên `x.component.ts` từng
# làm SO_TEP đếm nó như một tệp — chốt chống xanh rỗng coi như loại đó có đầu vào, awk chỉ cảnh báo ra
# stderr rồi bỏ qua, và section in OK trong khi KHÔNG tệp `*.component.ts` thật nào được đo.
# Canary: ca "chỉ có một THƯ MỤC trùng mẫu tên".
#
# Lỗ mù đã biết: `*.scss` dưới $FE/src/app đo theo ngưỡng của dòng `*.scss`, kể cả khi nằm trong một
# thư mục tên `styles/` bên trong app — dòng `styles/*.scss` chỉ phủ gốc riêng của nó.
# Canary: scripts/tests/fe-gate-f22.test.sh.
BANG=docs/quy-uoc/fe-architecture.md
F22_AWK='
/^## / { f = ($0 ~ /Ngưỡng kích thước file/) ? 1 : 0; next }
f && /^\|/ {
  if (!hdr) {
    for (i = 1; i <= NF; i++) { c = $i; gsub(/^[ \t]+|[ \t]+$/, "", c)
      if (c == "Loại file") ct = i; if (c == "Ngưỡng cứng") cn = i }
    hdr = 1; next
  }
  if (!ct || !cn || $0 !~ /^\| `/) next
  mau = $ct; sub(/^[^`]*`/, "", mau); sub(/`.*$/, "", mau)
  cung = $cn; gsub(/^[ \t]+|[ \t]+$/, "", cung)
  if (cung ~ /^\*\*[0-9]+\*\*$/) gsub(/\*/, "", cung); else cung = "?"
  if (mau != "") print mau "\t" cung
}'
# BỘ BÓC DÒNG — dùng chung cho F22 (đếm) và các phép dò của F58 (in dòng mã): một bộ bóc, không hai.
# Mặc định in mỗi tệp một dòng `tệp<TAB>dòng thô<TAB>dòng mã`; với `-v in_ma=1` thì in từng dòng mã
# dạng `tệp:số dòng:nguyên văn` (như grep -n) thay cho con số. Biến vào: cm (dấu chú thích dòng, rỗng
# nếu cú pháp không có), mo / dg (dấu mở / đóng khối). So bằng index() — dấu là chuỗi thường, không regex.
# MỌI lời gọi bộ bóc kèm `-v BINMODE=3`. gawk của Git Bash đọc ở chế độ văn bản và tự nuốt `\r` trước
# `\n`; gawk trên Linux thì không. Không có cờ này, phép bỏ `\r` của chính bộ bóc (quy tắc "dòng trống,
# kể cả \r" ở §5) không bao giờ chạy trên máy Windows — tệp CRLF vẫn đếm đúng, nhưng các ca CRLF của
# canary xanh nhờ tầng đọc tệp chứ không nhờ bộ bóc, và một bộ bóc thôi bỏ `\r` lọt qua canary ở đây
# trong khi đỏ trên CI. BINMODE chỉ có nghĩa với gawk trên hệ không POSIX; nơi khác nó là biến thừa.
F22_DEM='
function xuat() { if (!in_ma && tep != "") print tep "\t" tho "\t" ma }
function la_ma() { ma++; if (in_ma) print tep ":" FNR ":" $0 }
FNR == 1 { xuat(); tep = (FILENAME == "") ? "-" : FILENAME; tho = 0; ma = 0; khoi = 0 }
{
  tho++
  t = $0; sub(/^[[:space:]]+/, "", t); sub(/[[:space:]]+$/, "", t)
  if (t == "") next
  if (khoi) {
    p = index(t, dg)
    if (p) { khoi = 0; sau = substr(t, p + length(dg)); sub(/^[[:space:]]+/, "", sau); if (sau != "") la_ma() }
    next
  }
  if (cm != "" && index(t, cm) == 1) next
  if (mo != "" && index(t, mo) == 1) {
    p = index(t, dg)
    if (!p) { khoi = 1; next }
    sau = substr(t, p + length(dg)); sub(/^[[:space:]]+/, "", sau)
    if (sau != "") la_ma()
    next
  }
  la_ma()
}
END { xuat() }'

# CÚ PHÁP CHÚ THÍCH THEO ĐUÔI — đọc LÚC CHẠY từ gạch đầu dòng "Cú pháp theo đuôi tệp" trong mục §5
# của bảng chủ; câu chữ gạch đó là đầu vào của cổng, không có bản chép nào trong script. Mỗi đoạn
# "`*.đuôi` — …" cho một dòng `đuôi<TAB>dấu dòng<TAB>dấu mở khối<TAB>dấu đóng khối`: dấu dòng là cụm
# trong backtick ngay sau chữ "dòng", cặp khối là hai cụm backtick ngay sau chữ "khối" — "không có chú
# thích dòng" không có backtick theo sau nên ra rỗng. Chỉ đọc trong mục "Ngưỡng kích thước file".
CU_PHAP_5=""
if [ -f "$BANG" ]; then
  CU_PHAP_5=$(LC_ALL=C perl -ne '
    if (/^## /) { $f = /Ngưỡng kích thước file/ ? 1 : 0; next }
    next unless $f && /^\s*-\s+\*\*C\S*\s+ph\S*p\s+theo\s+\S+\s+t\S*p:\*\*(.*)$/;
    my $r = $1;
    for my $doan (split /(?=`\*\.[A-Za-z0-9]+`)/, $r) {
      next unless $doan =~ /^`\*\.([A-Za-z0-9]+)`/;
      my $duoi = $1;
      my $cm = $doan =~ /d\S*ng\s+`([^`]+)`/ ? $1 : "";
      my ($mo, $dg) = $doan =~ /kh\S*i\s+`([^`]+)`\s+\S+\s+`([^`]+)`/ ? ($1, $2) : ("", "");
      print "$duoi\t$cm\t$mo\t$dg\n";
    }' "$BANG")
fi
# cu_phap <đuôi> — đặt CM_DONG / CM_MO / CM_DG theo CU_PHAP_5; trả 1 nếu §5 không khai đuôi đó.
cu_phap() {
  local dong
  dong=$(printf '%s\n' "$CU_PHAP_5" | LC_ALL=C awk -F'\t' -v d="$1" '$1 == d { print; exit }')
  [ -n "$dong" ] || return 1
  CM_DONG=$(printf '%s' "$dong" | cut -f2); CM_MO=$(printf '%s' "$dong" | cut -f3); CM_DG=$(printf '%s' "$dong" | cut -f4)
}
if [ ! -f "$BANG" ]; then
  bad "không thấy bảng ngưỡng $BANG"
elif [ ! -d "$FE/src" ]; then
  bad "không có $FE/src để quét"
else
  # LC_ALL=C — tiêu đề mục và tên cột trong chương trình awk là chuỗi BYTE UTF-8 nguyên văn, so theo
  # byte mới đúng.
  F22_BANG=$(LC_ALL=C awk -F'|' "$F22_AWK" "$BANG")
  F22_SO_LOAI=$(printf '%s' "$F22_BANG" | grep -c .)
  # Canary nội tại của bộ bóc (T6): mỗi quy tắc phân loại ở §5 một dòng, dựng tại chỗ, đọc bằng đúng
  # lời gọi cổng dùng. Bộ bóc chết (mọi dòng thành chú thích, hoặc không dòng nào) trông y hệt "không
  # tệp nào vượt".
  #   ts:   // a | /* | * b | */ | /* c */ f(); | f(); // d | x /* e | y */ | 'https://x'; | (trống) | \r
  #         -> 11 dòng thô, 5 dòng mã (dòng 5..9)
  #   html: <!-- | a | --> | <!-- b --> <p> | // c   -> 5 dòng thô, 2 dòng mã (dòng 4, 5)
  F22_CANARY_TS=$(printf '// a\n/*\n * b\n */\n/* c */ f();\nf(); // d\nx /* e\ny */\nconst u = \x27https://x\x27;\n\n  \r\n' \
    | LC_ALL=C awk -v BINMODE=3 -v cm='//' -v mo='/*' -v dg='*/' "$F22_DEM" | cut -f2,3 | tr '\t' ' ')
  F22_CANARY_HTML=$(printf '<!--\n  a\n-->\n<!-- b --> <p>\n// c\n' \
    | LC_ALL=C awk -v BINMODE=3 -v cm='' -v mo='<!--' -v dg='-->' "$F22_DEM" | cut -f2,3 | tr '\t' ' ')
  if [ "$F22_SO_LOAI" -eq 0 ]; then
    bad "không đọc được dòng ngưỡng nào từ $BANG §5 (mất mục, mất cột 'Loại file'/'Ngưỡng cứng', hay bảng rỗng) — nguồn đọc hỏng, không phải trạng thái hợp lệ"
  elif [ -z "$CU_PHAP_5" ]; then
    bad "không đọc được gạch 'Cú pháp theo đuôi tệp' ở $BANG §5 — không có cú pháp chú thích nào để phân loại dòng; cổng không đoán"
  elif [ "$F22_CANARY_TS" != "11 5" ] || [ "$F22_CANARY_HTML" != "5 2" ]; then
    bad "F22 canary bộ bóc hỏng — đoạn dựng sẵn đọc ra ts='$F22_CANARY_TS' (kỳ vọng '11 5'), html='$F22_CANARY_HTML' (kỳ vọng '5 2'); bộ bóc không còn theo §5"
  else
    F22_LOI=""; F22_TOM=""; F22_GHI=""
    while IFS=$'\t' read -r MAU MUC; do
      [ -n "$MAU" ] || continue
      case "$MAU" in
        */*) GOC="$FE/src/${MAU%/*}"; TEN="${MAU##*/}" ;;
        *)   GOC="$FE/src/app";       TEN="$MAU" ;;
      esac
      case "$MUC" in
        ''|*[!0-9]*)
          F22_LOI="${F22_LOI}$MAU: cột 'Ngưỡng cứng' không phải số dạng **N** — cổng không đoán thay bảng"$'\n'
          continue ;;
      esac
      case "$TEN" in
        '*.'?*) ;;
        *)
          F22_LOI="${F22_LOI}$MAU: không dịch được thành mẫu tên tệp (cần '*.ext' hoặc 'thư-mục/*.ext')"$'\n'
          continue ;;
      esac
      # Cú pháp chú thích của đuôi này — đọc từ §5 lúc chạy (CU_PHAP_5). §5 không khai đuôi: FAIL.
      DUOI="${TEN##*.}"
      if ! cu_phap "$DUOI"; then
        F22_LOI="${F22_LOI}$MAU: đuôi '.$DUOI' chưa có cú pháp chú thích ở $BANG §5 — không phân loại được dòng, cổng không đoán"$'\n'
        continue
      fi
      if [ ! -d "$GOC" ]; then
        F22_LOI="${F22_LOI}$MAU: không có thư mục $GOC để quét"$'\n'
        continue
      fi
      SO_TEP=$(find "$GOC" -type f -name "$TEN" -not -name '*.spec.ts' | wc -l | tr -d ' ')
      if [ "$SO_TEP" -eq 0 ]; then
        F22_LOI="${F22_LOI}$MAU: không tệp nào khớp dưới $GOC — section sẽ xanh rỗng cho loại này"$'\n'
        continue
      fi
      DEM=$(find "$GOC" -type f -name "$TEN" -not -name '*.spec.ts' -print0 \
        | LC_ALL=C xargs -0 -r awk -v BINMODE=3 -v cm="$CM_DONG" -v mo="$CM_MO" -v dg="$CM_DG" "$F22_DEM")
      VUOT=$(printf '%s\n' "$DEM" | LC_ALL=C awk -F'\t' -v n="$MUC" \
        'NF == 3 && $3 + 0 > n + 0 { print $1 ": " $3 " dòng mã (thô " $2 ")" }' | sort)
      GHI=$(printf '%s\n' "$DEM" | LC_ALL=C awk -F'\t' -v n="$MUC" \
        'NF == 3 && $3 + 0 <= n + 0 && $2 + 0 > n + 0 { print $1 ": thô " $2 " > " n ", mã " $3 }' | sort)
      [ -n "$GHI" ] && F22_GHI="${F22_GHI}$GHI"$'\n'
      if [ -n "$VUOT" ]; then
        F22_LOI="${F22_LOI}$MAU vượt ngưỡng cứng $MUC dòng mã:"$'\n'"$VUOT"$'\n'
      else
        F22_TOM="$F22_TOM $MAU<=$MUC($SO_TEP tệp)"
      fi
    done <<< "$F22_BANG"
    if [ -n "$F22_LOI" ]; then
      bad "ngưỡng cứng ở $BANG §5 (đếm dòng mã):"; printf '%s' "$F22_LOI"
    else
      ok "không tệp nào vượt ngưỡng cứng tính bằng dòng mã — $F22_SO_LOAI loại đọc từ bảng chủ:$F22_TOM"
    fi
    if [ -n "$F22_GHI" ]; then
      note "dòng thô vượt ngưỡng cứng nhưng dòng mã không vượt — không phải vi phạm (ADR-0081), phần chênh là chú thích và dòng trống:"
      printf '%s' "$F22_GHI" | sed 's/^/    /'
    fi
  fi
fi

# ================================================================ F25
section "F25 - mọi màn danh sách Core trong platform/ đọc CORE_SCREEN_EXT"
# "Màn danh sách" nhận diện bằng dấu hiệu máy đọc được: *.page.ts dưới platform/ dùng
# ListStateStore (trạng thái màn danh sách — fe-architecture.md §2.8). Mỗi tệp như vậy phải có
# `inject(CORE_SCREEN_EXT` (§2.7 luật 5). So trên nội dung đã bỏ khoảng trắng và xuống dòng để
# một lần prettier bẻ dòng không làm cổng đỏ giả. 0 màn danh sách là ĐỎ, không phải xanh rỗng:
# repo Core luôn có màn danh sách, nên 0 nghĩa là dấu hiệu nhận diện đã mục (05-gate.md §8.2).
PLATFORM="$FE/src/app/platform"
if [ ! -d "$PLATFORM" ]; then
  bad "không có $PLATFORM để quét"
else
  LIST_PAGES=$(find "$PLATFORM" -name '*.page.ts' -not -name '*.spec.ts' -exec grep -l 'ListStateStore' {} + 2>/dev/null)
  if [ -z "$LIST_PAGES" ]; then
    bad "không tìm thấy *.page.ts nào dưới $PLATFORM dùng ListStateStore — dấu hiệu nhận diện màn danh sách đã mục?"
  else
    MISSING=""
    while IFS= read -r f; do
      tr -d ' \t\r\n' < "$f" | grep -q 'inject(CORE_SCREEN_EXT' || MISSING="$MISSING$f"$'\n'
    done <<< "$LIST_PAGES"
    if [ -n "$MISSING" ]; then
      bad "màn danh sách Core không đọc CORE_SCREEN_EXT (fe-architecture.md §2.7 luật 5):"
      printf '%s' "$MISSING"
    else
      ok "mọi màn danh sách Core dưới platform/ đọc CORE_SCREEN_EXT ($(printf '%s\n' "$LIST_PAGES" | wc -l | tr -d ' ') tệp)"
    fi
  fi
fi

# ================================================================ F27
section "F27 - platform/shell dựng khung bằng core-app-shell/core-sidenav/core-topbar, không viết tay <nav>/<header>/<main>"
SHELL_HTML="$FE/src/app/platform/shell/shell.component.html"
if [ ! -f "$SHELL_HTML" ]; then
  bad "không có $SHELL_HTML để quét"
else
  # Gỡ chú thích HTML TRƯỚC khi dò (thay bằng đúng số dòng trống để giữ số dòng): tệp có thể nhắc
  # <nav> trong chú thích, và thẻ nằm trong chú thích cũng không tính là đã gọi component.
  # Ranh giới sau tên thẻ: khoảng trắng, '>' , '/' hoặc hết dòng — để <core-sidenav-x> không tính là
  # <core-sidenav>, <header-x> không bị coi là <header>.
  F27_SRC=$(perl -0777 -pe 's{<!--.*?-->}{ "\n" x (() = ($& =~ /\n/g)) }gse' "$SHELL_HTML")
  F27_MISSING=""
  for tag in core-app-shell core-sidenav core-topbar; do
    printf '%s\n' "$F27_SRC" | grep -qE "<$tag([[:space:]>/]|$)" || F27_MISSING="$F27_MISSING <$tag>"
  done
  HITS=$(printf '%s\n' "$F27_SRC" | grep -niE '<(nav|header|main)([[:space:]>/]|$)')
  if [ -n "$HITS" ]; then
    bad "shell.component.html còn viết tay <nav>/<header>/<main> (docs/RULES-FE.md F27, adr/0037):"
    printf '%s\n' "$HITS"
  elif [ -n "$F27_MISSING" ]; then
    bad "shell.component.html không gọi đủ ba thẻ khung, còn thiếu:$F27_MISSING"
  else
    ok "shell.component.html dựng bằng <core-app-shell>/<core-sidenav>/<core-topbar>, không còn <nav>/<header>/<main> tay"
  fi
fi

# ================================================================ F36
section "F36 - LOCALE_ID và registerLocaleData chỉ nằm ở tệp cấp seam core/config/core-i18n.ts"
# ADR-0063. Hai chuỗi `LOCALE_ID` và `registerLocaleData` trong $FE/src/app/**/*.ts (TRỪ *.spec.ts)
# chỉ được khớp ở tệp seam. Quét trên VĂN BẢN, nên một chú thích nhắc tên hai chuỗi này ở tệp khác
# cũng đỏ — có chủ đích: người đọc tệp đó phải đi tới seam, không đọc một bản kể lại.
#
# ĐỎ theo HAI chiều, và chiều thứ hai mới là chiều dễ mục:
#   (a) khớp ở ngoài seam — ai đó "sửa lại cho đúng thói quen Angular" ở app.config.ts;
#   (b) một trong hai chuỗi KHÔNG khớp ở đâu cả — seam đã thôi cấp mã locale hoặc thôi đăng ký dữ
#       liệu locale. Lúc đó pipe date/number im lặng rơi về khuôn Anh-Mỹ và không gì báo; cổng chỉ
#       đếm vi phạm sẽ xanh rỗng đúng lúc luật đã biến mất (05-gate.md §8.2).
# Canary: scripts/tests/fe-gate-f36.test.sh.
SEAM_I18N="$FE/src/app/core/config/core-i18n.ts"
if [ ! -d "$FE/src/app" ]; then
  bad "không có $FE/src/app để quét"
elif [ ! -f "$SEAM_I18N" ]; then
  bad "không có $SEAM_I18N — tệp cấp seam CORE_I18N là nơi DUY NHẤT được giữ hai chuỗi của F36"
else
  SO_TEP=$(find "$FE/src/app" -name '*.ts' -not -name '*.spec.ts' | grep -c .)
  if [ "$SO_TEP" -eq 0 ]; then
    bad "không có tệp *.ts nào trong $FE/src/app để quét — cổng sẽ xanh rỗng"
  else
    LOI=""
    for CHUOI in LOCALE_ID registerLocaleData; do
      HITS=$(find "$FE/src/app" -name '*.ts' -not -name '*.spec.ts' -print0 \
        | xargs -0 -r grep -nE "\b$CHUOI\b")
      # So tiền tố bằng awk, không bằng regex: đường dẫn của $FE mang '.' và '/' — đưa nguyên vào
      # mẫu grep là một bộ lọc lỏng hơn nó trông.
      NGOAI=$(printf '%s\n' "$HITS" | awk -v s="$SEAM_I18N:" 'length($0) && index($0, s) != 1')
      TRONG=$(printf '%s\n' "$HITS" | awk -v s="$SEAM_I18N:" 'index($0, s) == 1' | grep -c .)
      if [ -n "$NGOAI" ]; then
        LOI="${LOI}$CHUOI xuất hiện NGOÀI tệp cấp seam:"$'\n'"$NGOAI"$'\n'
      fi
      if [ "$TRONG" -eq 0 ]; then
        LOI="${LOI}$CHUOI KHÔNG còn xuất hiện trong $SEAM_I18N — seam đã thôi làm việc của nó"$'\n'
      fi
    done
    if [ -n "$LOI" ]; then
      bad "lệch luật F36 (ADR-0063):"; printf '%s' "$LOI"
    else
      ok "LOCALE_ID và registerLocaleData chỉ nằm ở $SEAM_I18N ($SO_TEP tệp đã quét)"
    fi
  fi
fi

# ================================================================ F38
section "F38 - index.html không mang tên sản phẩm (name, shortName đọc từ provideCoreBranding( của app.config.ts)"
# Luật F38 ở docs/RULES.md §7; quy-uoc/fe-routing-guard.md §2.2.
#
# index.html render TRƯỚC khi có injector nên seam CORE_BRANDING không với tới nó, mà tệp lại thuộc
# Core — dự án hạ nguồn không sửa. Chuỗi cấm KHÔNG viết cứng ở đây: nó đọc từ lời gọi
# `provideCoreBranding(` trong composition root của chính dự án đang chạy cổng, nên cổng đi theo
# dự án hạ nguồn mà không phải sửa.
#
# KHỚP NGUYÊN TỪ (`grep -w`), KHÔNG khớp chuỗi con. `shortName` là một mã tắt hai ba chữ cái; khớp
# chuỗi con thì `CS` khớp `CSP` trong chú thích của chính index.html và cổng đỏ trên mã đúng. Cái
# giá: dạng dính liền (`CoreAndSkillApp`) và dạng đổi hoa thường không bị bắt — canary nêu rõ ranh
# giới đó thành ca.
#
# Chú thích // và /* */ của app.config.ts bị bỏ TRƯỚC khi đọc lời gọi: một lời gọi cũ để lại trong
# chú thích sẽ cho cổng một bộ giá trị đã chết để dò, trong khi lời gọi thật không đọc được.
#
# Chốt chống xanh rỗng, mọi chốt là FAIL: thiếu index.html · thiếu app.config.ts · không thấy lời gọi
# `provideCoreBranding(` · không đọc được giá trị literal của `name` HOẶC của `shortName` (đọc được
# một nửa là dò một nửa) · canary nội tại của bộ đọc và của phép khớp. Canary ngoài:
# scripts/tests/fe-gate-f38.test.sh.
F38_CAU_HINH="$FE/src/app/app.config.ts"
F38_INDEX="$FE/src/index.html"

# Bộ đọc: in một dòng `#goi` cho mỗi lời gọi, rồi `khoá<TAB>giá trị` cho mỗi `name`/`shortName`
# literal trong đối số object của lời gọi đó. Nháy viết bằng \x22 \x27 \x60 để khỏi thoát trong shell.
F38_PERL='
  my $chuoi = qr/\x22(?:\\.|[^\x22\\])*\x22|\x27(?:\\.|[^\x27\\])*\x27|\x60(?:\\.|[^\x60\\])*\x60/s;
  s{($chuoi)|//[^\n]*|/\*.*?\*/}{defined $1 ? $1 : " "}gse;
  while (/\bprovideCoreBranding\s*\(\s*(\{(?:$chuoi|[^{}\x22\x27\x60])*\})?/g) {
    print "#goi\n";
    my $obj = defined $1 ? $1 : "";
    while ($obj =~ /(?<![\w\$])(name|shortName)\s*:\s*($chuoi)/g) {
      my ($khoa, $gia) = ($1, substr($2, 1, -1));
      $gia =~ s/\\(.)/$1/gs;
      print "$khoa\t$gia\n";
    }
  }'

if [ ! -f "$F38_INDEX" ]; then
  bad "không có $F38_INDEX — không có gì để dò; F38 sẽ xanh rỗng"
elif [ ! -f "$F38_CAU_HINH" ]; then
  bad "không có $F38_CAU_HINH — không đọc được tên sản phẩm của dự án; F38 sẽ xanh rỗng"
else
  F38_DOC=$(LC_ALL=C perl -0777 -ne "$F38_PERL" "$F38_CAU_HINH")
  F38_SO_GOI=$(printf '%s\n' "$F38_DOC" | grep -c '^#goi$')

  # --- canary nội tại 1: bộ đọc còn sống — dạng prettier bẻ dòng, nháy kép, đảo thứ tự khoá, và
  # một lời gọi giả nằm trong chú thích phải bị bỏ qua.
  F38_CANARY=$(printf '// provideCoreBranding({ name: \x27CHET\x27, shortName: \x27CH\x27 })\nprovideCoreBranding({\n  shortName: "ZZ",\n  /* name: \x27SAI\x27, */\n  name: \x27Zz Canary\x27,\n}),\n' \
    | LC_ALL=C perl -0777 -ne "$F38_PERL" | tr '\t\n' '=;')
  # --- canary nội tại 2: phép khớp nguyên từ — khớp khi đứng riêng, KHÔNG khớp khi là chuỗi con.
  F38_KHOP_RIENG=$(printf '<title>ZZ \302\267 x</title>\n' | LC_ALL=C grep -cwF -- 'ZZ')
  F38_KHOP_CON=$(printf 'ZZP cho script\n' | LC_ALL=C grep -cwF -- 'ZZ')

  if [ "$F38_CANARY" != "#goi;shortName=ZZ;name=Zz Canary;" ]; then
    bad "F38 canary bộ đọc hỏng — không bóc được name/shortName từ một lời gọi dựng sẵn; đọc ra: '$F38_CANARY'"
  elif [ "$F38_KHOP_RIENG" != "1" ] || [ "$F38_KHOP_CON" != "0" ]; then
    bad "F38 canary phép khớp hỏng — grep -w không phân biệt từ riêng ($F38_KHOP_RIENG, kỳ vọng 1) với chuỗi con ($F38_KHOP_CON, kỳ vọng 0)"
  elif [ "$F38_SO_GOI" -eq 0 ]; then
    bad "không thấy lời gọi provideCoreBranding( nào (ngoài chú thích) trong $F38_CAU_HINH — không có tên sản phẩm để dò; F38 sẽ xanh rỗng"
  else
    F38_LOI=""
    F38_DA_DO=""
    for F38_KHOA in name shortName; do
      # Giá trị rỗng hoặc toàn khoảng trắng không phải một giá trị: grep -F với mẫu rỗng khớp mọi dòng.
      F38_GIA=$(printf '%s\n' "$F38_DOC" | awk -F'\t' -v k="$F38_KHOA" '$1 == k && $2 ~ /[^[:space:]]/ { print $2 }')
      if [ -z "$F38_GIA" ]; then
        F38_LOI="${F38_LOI}không đọc được giá trị literal của '$F38_KHOA' trong provideCoreBranding( ở $F38_CAU_HINH — dò một nửa là xanh rỗng một nửa"$'\n'
        continue
      fi
      while IFS= read -r F38_V; do
        [ -n "$F38_V" ] || continue
        F38_DA_DO="$F38_DA_DO $F38_KHOA='$F38_V'"
        F38_HIT=$(LC_ALL=C grep -nwF -- "$F38_V" "$F38_INDEX")
        if [ -n "$F38_HIT" ]; then
          F38_LOI="${F38_LOI}$F38_INDEX mang $F38_KHOA '$F38_V' của provideCoreBranding( — tệp của Core phải trung lập với mọi dự án:"$'\n'"$(printf '%s\n' "$F38_HIT" | sed 's/^/    dòng /')"$'\n'
        fi
      done <<< "$F38_GIA"
    done
    if [ -n "$F38_LOI" ]; then
      bad "lệch luật F38 (quy-uoc/fe-routing-guard.md §2.2):"; printf '%s' "$F38_LOI"
    else
      ok "$F38_INDEX không mang tên sản phẩm (đã dò:$F38_DA_DO; đọc từ $F38_SO_GOI lời gọi provideCoreBranding)"
    fi
  fi
fi

# ================================================================ F45
section "F45 - mã cho phản hồi không envelope chỉ chọn ở core/http/ (không tệp nào ngoài core/http/ tự nhắc ba mã CORE.CLIENT.*)"
# Luật F45 ở quy-uoc/fe-api-client.md §2.2: mã cho phản hồi HTTP không envelope chỉ được chọn ở
# `maLoiKhongEnvelope(status)`. Cổng này khoá VỊ TRÍ (hành vi do unit test của core/http/ khoá): đỏ khi
# mã trơn `CORE.CLIENT.(NO_CONNECTION|SERVER_UNAVAILABLE|INVALID_RESPONSE)` xuất hiện trong tệp *.ts
# không phải *.spec.ts NGOÀI core/http/ — chỗ cần câu cho lỗi không phải phản hồi HTTP gọi
# `cauLoiKhongPhaiApi` / `dichLoiBatKy` (core/http/dich-loi.ts).
# QUYẾT ĐỊNH TIỀN TỐ: mẫu BỎ tiền tố `loi.` để bắt cả khoá `loi.CORE.CLIENT.X` lẫn mã trơn đưa qua một
# hàm dịch khác. Kiểm 2026-10-04: ngoài core/http/ không tệp nào mang mã trơn của ba mã này, nên bỏ
# tiền tố không đỏ thêm tệp nào. Chú thích cũng bị bắt — nhắc mã ở chú thích thì trỏ tên hàm thay vì chép mã.
# Giữ đúng ba mã: `loi.CORE.CLIENT.VALIDATION_*` dùng hợp lệ dưới shared/forms/.
# Canary: scripts/tests/fe-gate-f45.test.sh.
F45_MAU='CORE\.CLIENT\.(NO_CONNECTION|SERVER_UNAVAILABLE|INVALID_RESPONSE)'
if [ ! -d "$FE/src/app" ]; then
  bad "không có $FE/src/app để quét"
else
  F45_SO_TEP=$(find "$FE/src/app" -name '*.ts' -not -name '*.spec.ts' -not -path '*/core/http/*' | grep -c .)
  if [ "$F45_SO_TEP" -eq 0 ]; then
    bad "không có tệp *.ts nào ngoài core/http/ để quét — cổng sẽ xanh rỗng"
  else
    F45_HITS=$(find "$FE/src/app" -name '*.ts' -not -name '*.spec.ts' -not -path '*/core/http/*' -print0 | xargs -0 -r grep -nE -- "$F45_MAU")
    if [ -n "$F45_HITS" ]; then
      bad "mã CORE.CLIENT.(NO_CONNECTION|SERVER_UNAVAILABLE|INVALID_RESPONSE) xuất hiện NGOÀI core/http/ — dùng cauLoiKhongPhaiApi / dichLoiBatKy / dichLoi (luật F45, fe-api-client.md §2.2):"
      printf '%s\n' "$F45_HITS"
    else
      ok "ba mã CORE.CLIENT.* không xuất hiện ngoài core/http/ ($F45_SO_TEP tệp đã quét)"
    fi
  fi
fi

# ================================================================ F58
section "F58 - điểm ngắt: truy vấn độ rộng chỉ qua hai mixin của _spacing.scss; TypeScript chỉ nhận chuỗi từ core/theme/diem-ngat.ts, khớp từng hằng với \$bp-*"
# Luật F58 ở docs/quy-uoc/fe-ui-conventions.md §7, §7.1; đặc tả ở 05-gate.md §8.16. Lý do cổng tồn tại:
# điểm ngắt có hai bản — SCSS và chuỗi cho `matchMedia` — và ba tệp TypeScript từng tự khai lại
# mỗi tệp một kiểu trừ biên (`479.98px`, `639px`, `480 - 1`). Đổi `$bp-*` mà không đổi hằng thì CSS và
# `matchMedia` bất đồng ở dải giữa hai giá trị: CSS đã ẩn nút theme của Topbar mà menu tài khoản chưa có mục.
#   (1) `_spacing.scss` có dòng `$bp-<x>: <N>px;`, mọi dòng mở đầu bằng `$bp-` đều đúng dạng đó;
#   (2) hai mixin `tu-man-hinh(`, `duoi-man-hinh(` có, dòng `@media` đầu thân mỗi mixin đúng nguyên văn;
#   (3) tệp phản chiếu: mọi dòng mã là một hằng đúng khuôn, chú thích liền trên nêu ĐÚNG MỘT `$bp-<x>` khớp
#       hậu tố tên, hướng khớp tiền tố, giá trị khớp `_spacing.scss` (so theo chuỗi);
#   (4)(5) TypeScript ngoài tệp đó: không `(min|max)-width:`, không hằng điểm ngắt dạng số;
#   (6) SCSS ngoài `_spacing.scss`: không `@media` có `width` trong điều kiện.
# Vế 3–6 dò trên DÒNG MÃ qua bộ bóc F22_DEM, dùng chung với F22. Điều kiện PASS của vế 3–6 thuần phủ định nên mỗi bộ
# dò có canary nội tại bên dưới. Canary tệp: scripts/tests/fe-gate-f58.test.sh.
F58_SP="$FE/src/styles/_spacing.scss"
F58_GUONG="$FE/src/app/core/theme/diem-ngat.ts"
F58_TRU="0.02"                              # phép trừ biên, khai MỘT lần — vế 2 và vế 3 cùng đọc
F58_PHAN_DUOI=$((100 - 10#${F58_TRU#0.}))   # phần lẻ của "dưới điểm ngắt": 98 cho 0.02
# f58_hang — stdin: tệp phản chiếu thô. Ra mỗi hằng đúng khuôn một dòng:
# `dòng<TAB>hậu tố HOA<TAB>DUOI|TU<TAB>max|min<TAB>số<TAB>các biến $bp-* của chú thích liền trên (phẩy)`
f58_hang() {
  LC_ALL=C perl -e '
    my @d = <STDIN>; chomp @d; s/\r$// for @d;
    for my $i (0 .. $#d) {
      next unless $d[$i] =~ /^export const TRUY_VAN_(DUOI|TU)_BP_([A-Z]+) = \x27\((max|min)-width: ([0-9.]+)px\)\x27;$/;
      my ($hd, $x, $dir, $val) = ($1, $2, $3, $4);
      my %bp; my $j = $i - 1;
      if ($j >= 0 && $d[$j] =~ /\*\/\s*$/) {
        my @blk;
        while ($j >= 0) { unshift @blk, $d[$j]; last if $d[$j] =~ /^\s*\/\*/; $j--; }
        if ($j >= 0) { my $t = join(" ", @blk); $bp{$1} = 1 while $t =~ /\$bp-([a-z]+)/g; }
      }
      print join("\t", $i + 1, $x, $hd, $dir, $val, join(",", sort keys %bp)), "\n";
    }'
}
# f58_v4 / f58_v5 / f58_v6 — stdin: dòng mã dạng `tệp:số dòng:nội dung`; ra các dòng vi phạm.
f58_v4() { LC_ALL=C awk '{ t = $0; sub(/^[^:]*:[0-9]+:/, "", t); if (t ~ /\((min|max)-width[[:space:]]*:/) print }'; }
f58_v5() {
  LC_ALL=C perl -ne '
    next unless /^([^:]*:[0-9]+):(.*)$/;
    my ($w, $t) = ($1, $2);
    next unless $t =~ /\b(?:const|let|var|readonly)\s+([A-Za-z_\$][A-Za-z0-9_\$]*)\s*(?::[^=;]*)?=\s*-?[0-9][0-9_.]*\s*(?:[;,]|$)/;
    my @s = map { lc } grep { length } map { split /(?<=[a-z0-9])(?=[A-Z])/ } split /_/, $1;
    my $hit = 0;
    for my $i (0 .. $#s) {
      $hit = 1 if $s[$i] =~ /^(?:bp|bps|breakpoint|breakpoints)$/;
      $hit = 1 if $s[$i] eq "diem" && ($s[$i + 1] // "") eq "ngat";
    }
    print "$w:$t\n" if $hit;'
}
f58_v6() {
  LC_ALL=C awk '{ t = $0; sub(/^[^:]*:[0-9]+:/, "", t); p = index(t, "@media"); if (!p) next
    c = substr(t, p + 6); q = index(c, "{"); if (q) c = substr(c, 1, q - 1)
    if (c ~ /width/) print }'
}
if [ ! -f "$F58_SP" ]; then
  bad "không có $F58_SP — không đọc được bảng điểm ngắt"
elif [ ! -d "$FE/src/app" ]; then
  bad "không có $FE/src/app để quét"
else
  F58_LOI=""
  # ---- canary nội tại (T6)
  F58_C3=$(printf '/** Phản chiếu `$bp-zz`. */\nexport const TRUY_VAN_DUOI_BP_ZZ = \x27(max-width: 99.98px)\x27;\n' | f58_hang)
  F58_C4_DUNG=$(printf 'z:1:matchMedia(\x27(max-width: 1px)\x27)\n' | f58_v4 | grep -c .)
  F58_C4_SAI=$(printf 'z:1:el.style.setProperty(\x27max-width\x27, v)\n' | f58_v4 | grep -c .)
  F58_C5_DUNG=$(printf 'z:1:const BP_XS = 1;\nz:2:readonly bpSm = 2;\nz:3:const DIEM_NGAT_MD = 3;\n' | f58_v5 | grep -c .)
  F58_C5_SAI=$(printf 'z:1:const subpathLen = 3;\n' | f58_v5 | grep -c .)
  F58_C6_DUNG=$(printf 'z:1:@media (max-width: 1px) {\n' | f58_v6 | grep -c .)
  F58_C6_SAI=$(printf 'z:1:@media (prefers-reduced-motion: reduce) {\n' | f58_v6 | grep -c .)
  F58_CBOC=""
  if cu_phap ts; then
    F58_CBOC=$(printf '// (zz)\nf(); // yy\n/* ww */\n' \
      | LC_ALL=C awk -v in_ma=1 -v BINMODE=3 -v cm="$CM_DONG" -v mo="$CM_MO" -v dg="$CM_DG" "$F22_DEM" | tr '\n' '|')
  fi
  if [ "$F58_C3" != "$(printf '2\tZZ\tDUOI\tmax\t99.98\tzz')" ]; then
    bad "F58 canary bộ đọc hằng (vế 3) hỏng — đoạn dựng sẵn đọc ra '$F58_C3'; F58 đang không dò gì"
  elif [ "$F58_C4_DUNG" -ne 1 ] || [ "$F58_C4_SAI" -ne 0 ]; then
    bad "F58 canary vế 4 hỏng — phải khớp matchMedia('(max-width: 1px)') (được $F58_C4_DUNG) và không khớp setProperty('max-width', …) (được $F58_C4_SAI)"
  elif [ "$F58_C5_DUNG" -ne 3 ] || [ "$F58_C5_SAI" -ne 0 ]; then
    bad "F58 canary vế 5 hỏng — phải khớp 3 khai báo hằng điểm ngắt (được $F58_C5_DUNG) và không khớp 'const subpathLen = 3;' (được $F58_C5_SAI)"
  elif [ "$F58_C6_DUNG" -ne 1 ] || [ "$F58_C6_SAI" -ne 0 ]; then
    bad "F58 canary vế 6 hỏng — phải khớp '@media (max-width: 1px) {' (được $F58_C6_DUNG) và không khớp '@media (prefers-reduced-motion: …)' (được $F58_C6_SAI)"
  elif [ "$F58_CBOC" != "-:2:f(); // yy|" ]; then
    bad "F58 canary bộ bóc dòng mã hỏng — đoạn dựng sẵn in ra '$F58_CBOC' (kỳ vọng '-:2:f(); // yy|'; rỗng nếu §5 không khai cú pháp '.ts')"
  else
    # ---- (1) bảng điểm ngắt
    F58_BP=$(LC_ALL=C perl -ne '
      next unless /^\$bp-/;
      if (/^\$bp-([a-z]+):\s*([0-9]+)px\s*;/) { print "$1\t$2\n" } else { s/\r?\n$//; print "!\t$_\n" }' "$F58_SP")
    F58_SO_BP=$(printf '%s\n' "$F58_BP" | grep -c '^[a-z]')
    F58_BP_HONG=$(printf '%s\n' "$F58_BP" | LC_ALL=C awk -F'\t' '$1 == "!" { print $2 }')
    if [ "$F58_SO_BP" -eq 0 ]; then
      F58_LOI="${F58_LOI}(1) $F58_SP không có dòng '\$bp-<x>: <N>px;' nào — không có bảng điểm ngắt để so, cổng không đoán"$'\n'
    fi
    [ -n "$F58_BP_HONG" ] && F58_LOI="${F58_LOI}(1) dòng mở đầu bằng '\$bp-' mà giá trị không phải số nguyên px — cổng không đoán:"$'\n'"$F58_BP_HONG"$'\n'
    # ---- (2) hai mixin
    F58_MX=$(LC_ALL=C perl -ne '
      s/\r?\n$//;
      if (/^\@mixin\s+([a-z-]+)\s*\(/) { $cur = $1; print "M\t$cur\t\n"; next }
      if ($cur ne "" && /^\}/) { $cur = ""; next }
      if ($cur ne "" && /\@media/ && !$got{$cur}++) { (my $t = $_) =~ s/^\s+//; print "@\t$cur\t$t\n" }' "$F58_SP")
    F58_KV_TU='@media (min-width: $nguong) {'
    F58_KV_DUOI="@media (max-width: \$nguong - ${F58_TRU}px) {"
    for F58_M in tu-man-hinh duoi-man-hinh; do
      if ! printf '%s\n' "$F58_MX" | LC_ALL=C awk -F'\t' -v m="$F58_M" '$1 == "M" && $2 == m { f = 1 } END { exit !f }'; then
        F58_LOI="${F58_LOI}(2) $F58_SP thiếu '@mixin $F58_M('"$'\n'
        continue
      fi
      if [ "$F58_M" = tu-man-hinh ]; then F58_KV="$F58_KV_TU"; else F58_KV="$F58_KV_DUOI"; fi
      F58_DOC=$(printf '%s\n' "$F58_MX" | LC_ALL=C awk -F'\t' -v m="$F58_M" '$1 == "@" && $2 == m { print $3 }')
      [ "$F58_DOC" = "$F58_KV" ] \
        || F58_LOI="${F58_LOI}(2) @mixin $F58_M: dòng @media đầu thân là '${F58_DOC:-<không có>}', phải đúng nguyên văn '$F58_KV'"$'\n'
    done
    # ---- (3) tệp phản chiếu
    F58_SO_HANG=0
    if [ ! -f "$F58_GUONG" ]; then
      F58_LOI="${F58_LOI}(3) không có $F58_GUONG — TypeScript không còn nơi lấy điểm ngắt (luật F58)"$'\n'
    else
      cu_phap ts
      F58_MA_G=$(LC_ALL=C awk -v in_ma=1 -v BINMODE=3 -v cm="$CM_DONG" -v mo="$CM_MO" -v dg="$CM_DG" "$F22_DEM" "$F58_GUONG")
      F58_LECH=$(printf '%s\n' "$F58_MA_G" | LC_ALL=C perl -ne '
        next unless /\S/; s/\r?\n$//;
        (my $t = $_) =~ s/^[^:]*:[0-9]+://;
        print "$_\n" unless $t =~ /^export const TRUY_VAN_(?:DUOI|TU)_BP_[A-Z]+ = \x27\((?:max|min)-width: [0-9.]+px\)\x27;$/;')
      [ -n "$F58_LECH" ] && F58_LOI="${F58_LOI}(3) dòng mã của tệp phản chiếu không đúng khuôn 'export const TRUY_VAN_(DUOI|TU)_BP_<X> = '(max|min)-width: <số>px)';':"$'\n'"$F58_LECH"$'\n'
      F58_HANG=$(f58_hang < "$F58_GUONG")
      F58_SO_HANG=$(printf '%s\n' "$F58_HANG" | grep -c .)
      if [ "$F58_SO_HANG" -eq 0 ]; then
        F58_LOI="${F58_LOI}(3) $F58_GUONG không có hằng nào đúng khuôn — F58 sẽ xanh rỗng"$'\n'
      fi
      while IFS=$'\t' read -r F58_DONG F58_X F58_HD F58_DIR F58_VAL F58_CT; do
        [ -n "$F58_X" ] || continue
        F58_TEN="TRUY_VAN_${F58_HD}_BP_${F58_X}"; F58_VT="$F58_GUONG:$F58_DONG: $F58_TEN"
        F58_XL=$(printf '%s' "$F58_X" | tr 'A-Z' 'a-z')
        case "$F58_CT" in
          '')  F58_LOI="${F58_LOI}(3) $F58_VT: không có khối '/** … */' liền trên nêu biến \$bp-*"$'\n' ;;
          *,*) F58_LOI="${F58_LOI}(3) $F58_VT: khối chú thích nêu hơn một biến (\$bp-${F58_CT//,/, \$bp-}) — chỉ được nêu một"$'\n' ;;
          *)   [ "$F58_CT" = "$F58_XL" ] || F58_LOI="${F58_LOI}(3) $F58_VT: khối chú thích nêu \$bp-$F58_CT nhưng hậu tố tên là \$bp-$F58_XL"$'\n' ;;
        esac
        F58_N=$(printf '%s\n' "$F58_BP" | LC_ALL=C awk -F'\t' -v x="$F58_XL" '$1 == x { print $2; exit }')
        if [ -z "$F58_N" ]; then
          F58_LOI="${F58_LOI}(3) $F58_VT: \$bp-$F58_XL không có trong bảng điểm ngắt của $F58_SP"$'\n'
          continue
        fi
        if [ "$F58_HD" = DUOI ]; then
          F58_DUNG="$((F58_N - 1)).$F58_PHAN_DUOI"; F58_HUONG=max
        else
          F58_DUNG="$F58_N"; F58_HUONG=min
        fi
        [ "$F58_DIR" = "$F58_HUONG" ] \
          || F58_LOI="${F58_LOI}(3) $F58_VT: $F58_HD phải đi với ${F58_HUONG}-width, đang là ${F58_DIR}-width"$'\n'
        [ "$F58_VAL" = "$F58_DUNG" ] \
          || F58_LOI="${F58_LOI}(3) $F58_VT: mang $F58_VAL, \$bp-$F58_XL = ${F58_N}px đòi $F58_DUNG — sửa hằng ở tệp phản chiếu, đừng sửa _spacing.scss cho khớp"$'\n'
      done <<< "$F58_HANG"
    fi
    # ---- (4)(5) TypeScript ngoài tệp phản chiếu; (6) SCSS ngoài _spacing.scss.
    # f58_tep <find…> — in danh sách tệp, mỗi dòng một tệp, trừ tệp phản chiếu
    f58_tep() { find "$@" | LC_ALL=C grep -vxF -e "$F58_GUONG"; }
    F58_DS_TS=$(f58_tep "$FE/src/app" -type f -name '*.ts' -not -name '*.spec.ts')
    F58_DS_SCSS=$(f58_tep "$FE/src" -type f -name '*.scss' -not -name '_spacing.scss')
    F58_SO_TS=$(printf '%s' "$F58_DS_TS" | grep -c .)
    F58_SO_SCSS=$(printf '%s' "$F58_DS_SCSS" | grep -c .)
    if ! cu_phap ts; then
      F58_LOI="${F58_LOI}docs/quy-uoc/fe-architecture.md §5 không khai cú pháp chú thích cho '.ts' — F58 không đoán"$'\n'
    elif [ "$F58_SO_TS" -eq 0 ]; then
      F58_LOI="${F58_LOI}không có tệp *.ts nào dưới $FE/src/app để quét (vế 4, 5) — cổng sẽ xanh rỗng"$'\n'
    else
      F58_TS_MA=$(printf '%s\n' "$F58_DS_TS" | LC_ALL=C tr '\n' '\0' \
        | LC_ALL=C xargs -0 -r awk -v in_ma=1 -v BINMODE=3 -v cm="$CM_DONG" -v mo="$CM_MO" -v dg="$CM_DG" "$F22_DEM")
      F58_H4=$(printf '%s\n' "$F58_TS_MA" | f58_v4)
      [ -n "$F58_H4" ] && F58_LOI="${F58_LOI}(4) TypeScript viết truy vấn độ rộng — import hằng từ core/theme/diem-ngat.ts, đừng tự viết:"$'\n'"$F58_H4"$'\n'
      F58_H5=$(printf '%s\n' "$F58_TS_MA" | f58_v5)
      [ -n "$F58_H5" ] && F58_LOI="${F58_LOI}(5) TypeScript khai hằng điểm ngắt dạng số — điểm ngắt chỉ có ở core/theme/diem-ngat.ts:"$'\n'"$F58_H5"$'\n'
    fi
    # ---- (6) SCSS ngoài _spacing.scss
    if ! cu_phap scss; then
      F58_LOI="${F58_LOI}docs/quy-uoc/fe-architecture.md §5 không khai cú pháp chú thích cho '.scss' — F58 không đoán"$'\n'
    elif [ "$F58_SO_SCSS" -eq 0 ]; then
      F58_LOI="${F58_LOI}không có tệp *.scss nào dưới $FE/src để quét (vế 6) — cổng sẽ xanh rỗng"$'\n'
    else
      F58_H6=$(printf '%s\n' "$F58_DS_SCSS" | LC_ALL=C tr '\n' '\0' \
        | LC_ALL=C xargs -0 -r awk -v in_ma=1 -v BINMODE=3 -v cm="$CM_DONG" -v mo="$CM_MO" -v dg="$CM_DG" "$F22_DEM" | f58_v6)
      [ -n "$F58_H6" ] && F58_LOI="${F58_LOI}(6) SCSS viết @media theo độ rộng ngoài _spacing.scss — dùng tu-man-hinh / duoi-man-hinh:"$'\n'"$F58_H6"$'\n'
    fi
    if [ -n "$F58_LOI" ]; then
      bad "lệch luật F58 (fe-ui-conventions.md §7, §7.1):"; printf '%s' "$F58_LOI"
    else
      ok "điểm ngắt: $F58_SO_HANG hằng của diem-ngat.ts khớp bảng \$bp-* ($F58_SO_BP biến đã đọc); $F58_SO_TS tệp .ts và $F58_SO_SCSS tệp .scss đã quét"
    fi
  fi
fi

# ================================================================ F78
section "F78 - CSS token sinh khớp bảng token ở DESIGN.md (so từng byte); tên icon sinh khớp bảng §5.2 của Icons.md (so tên)"
# ADR-0144 quyết định 3. Hai vế, một mã. Cả hai đầu vào nằm trong repo nên cổng chạy ở CI.
#   Vế 1: `scripts/sinh-token.mjs --kiem` sinh vào bộ nhớ từ bảng §12 của DESIGN.md, so từng byte với ba tệp sinh dưới
#         $FE/src/styles. Bảng 0 hàng, thiếu dấu mốc, tên trùng, bí danh lạ → bộ sinh thoát 2 (dừng, không đoán).
#   Vế 2: `scripts/sinh-icon.mjs --kiem` KHÔNG kèm --lucide (CI không có gói Lucide): chỉ so TÊN ổn định và tên Lucide
#         giữa bảng §5.2 và tệp sinh-du-lieu-icon.ts; không so đường vẽ — đường vẽ so bằng `--kiem --lucide <thư mục>` ở máy dev.
# Chốt T6: mã thoát 0 chưa đủ — dòng OK của bộ sinh phải nêu số tệp, số token, số tên đều > 0.
# F78_DESIGN, F78_ICONS đổi nguồn bảng — chỉ để canary scripts/tests/fe-gate-f78.test.sh; chạy thường để mặc định.
F78_DESIGN="${F78_DESIGN:-docs/Design/DESIGN.md}"
F78_ICONS="${F78_ICONS:-docs/Design/Icons.md}"
F78_TEP_ICON="$FE/src/app/shared/components/icon/sinh-du-lieu-icon.ts"
F78_LOI=""
F78_TOM=""
if ! command -v node >/dev/null 2>&1; then
  F78_LOI="không có node để chạy hai bộ sinh"$'\n'
else
  # ---- vế 1: CSS token
  if [ ! -f scripts/sinh-token.mjs ]; then
    F78_LOI="${F78_LOI}không thấy scripts/sinh-token.mjs"$'\n'
  elif [ ! -d "$FE/src/styles" ]; then
    F78_LOI="${F78_LOI}không có $FE/src/styles để so với bảng token"$'\n'
  else
    F78_OUT=$(node scripts/sinh-token.mjs --kiem --design "$F78_DESIGN" --ra "$FE/src/styles" 2>&1); F78_RC=$?
    if [ "$F78_RC" -eq 0 ]; then
      F78_SO=$(printf '%s\n' "$F78_OUT" | LC_ALL=C sed -nE 's/.*: ([0-9]+) [^ ]+ khớp bảng \(([0-9]+) [^,]*, ([0-9]+) .*/\1 \2 \3/p' | tail -1)
      read -r F78_TEP F78_NT F78_NN <<< "$F78_SO"
      if [ "${F78_TEP:-0}" -gt 0 ] && [ "${F78_NT:-0}" -gt 0 ] && [ "${F78_NN:-0}" -gt 0 ]; then
        F78_TOM="CSS token: $F78_TEP tệp khớp bảng ($F78_NT nguyên thuỷ, $F78_NN ngữ nghĩa)"
      else
        F78_LOI="${F78_LOI}vế token: bộ sinh thoát 0 nhưng không nêu số tệp/token > 0 — đọc ra rỗng, cổng sẽ xanh rỗng: $F78_OUT"$'\n'
      fi
    elif [ "$F78_RC" -eq 1 ]; then
      F78_LOI="${F78_LOI}vế token: CSS sinh LỆCH bảng token ở $F78_DESIGN — sửa bảng rồi chạy lại 'node scripts/sinh-token.mjs', không sửa tay CSS:"$'\n'"$F78_OUT"$'\n'
    else
      F78_LOI="${F78_LOI}vế token: scripts/sinh-token.mjs không chạy được (mã thoát $F78_RC):"$'\n'"$F78_OUT"$'\n'
    fi
  fi
  # ---- vế 2: tên icon
  if [ ! -f scripts/sinh-icon.mjs ]; then
    F78_LOI="${F78_LOI}không thấy scripts/sinh-icon.mjs"$'\n'
  else
    F78_OUT=$(node scripts/sinh-icon.mjs --kiem --icons-md "$F78_ICONS" --ra "$F78_TEP_ICON" 2>&1); F78_RC=$?
    if [ "$F78_RC" -eq 0 ]; then
      F78_SO=$(printf '%s\n' "$F78_OUT" | LC_ALL=C sed -nE 's/.*khớp ([0-9]+) tên.*/\1/p' | tail -1)
      if [ "${F78_SO:-0}" -gt 0 ]; then
        F78_TOM="${F78_TOM:+$F78_TOM; }tên icon: $F78_SO tên khớp bảng §5.2 (chỉ so tên, chưa so đường vẽ)"
      else
        F78_LOI="${F78_LOI}vế icon: bộ sinh thoát 0 nhưng không nêu số tên > 0 — đọc ra rỗng, cổng sẽ xanh rỗng: $F78_OUT"$'\n'
      fi
    elif [ "$F78_RC" -eq 1 ]; then
      F78_LOI="${F78_LOI}vế icon: tên icon sinh LỆCH bảng §5.2 ở $F78_ICONS — sửa bảng rồi chạy lại bộ sinh:"$'\n'"$F78_OUT"$'\n'
    else
      F78_LOI="${F78_LOI}vế icon: scripts/sinh-icon.mjs không chạy được (mã thoát $F78_RC):"$'\n'"$F78_OUT"$'\n'
    fi
  fi
fi
if [ -n "$F78_LOI" ]; then
  bad "đầu ra sinh không khớp bảng máy đọc (ADR-0144 quyết định 3):"; printf '%s' "$F78_LOI"
else
  ok "$F78_TOM"
fi

# ================================================================ F79
section "F79 - Core FE chỉ khai backdrop-filter ở thư mục thẻ, trong @supports, kèm @media giảm trong suốt (.css, .scss, chuỗi style trong .ts, .html; trừ *.spec.ts)"
# ADR-0146 quyết định 7, nới bởi ADR-0171. Khuôn F71: một section nhỏ gọi bộ dò tĩnh chung
# scripts/fe-do-gia-tri-viet-cung.mjs, chế độ `--chi backdrop-filter` — cùng phạm vi tệp, cùng phép bỏ chú thích.
# Danh sách thư mục được miễn khai MỘT LẦN ở đây (--kinh, tính từ $FE); chỉ *.scss, *.css dưới đó được miễn. Ngoài danh sách: mọi
# khai báo đều đỏ, kể cả `none`. Trong danh sách: giá trị khác none phải ở trong @supports (backdrop-filter: …), và tệp phải có
# `backdrop-filter: none` trong @media (prefers-reduced-transparency: reduce). Bộ dò thoát 2 khi không tệp nào để quét (T6).
F79_KINH=(src/app/shared/components/card/)
F79_BO_DO=scripts/fe-do-gia-tri-viet-cung.mjs
if [ ! -f "$F79_BO_DO" ]; then
  bad "không thấy bộ dò $F79_BO_DO"
elif ! command -v node >/dev/null 2>&1; then
  bad "không có node để chạy $F79_BO_DO"
elif [ ! -d "$FE/src" ]; then
  bad "không có $FE/src để quét"
else
  F79_ARGS=()
  for F79_K in "${F79_KINH[@]}"; do F79_ARGS+=(--kinh "$F79_K"); done
  F79_OUT=$(node "$F79_BO_DO" --goc "$FE" --chi backdrop-filter "${F79_ARGS[@]}" 2>&1); F79_RC=$?
  F79_TOM=$(printf '%s\n' "$F79_OUT" | tail -1)
  if [ "$F79_RC" -eq 0 ]; then
    ok "backdrop-filter chỉ ở thư mục thẻ, đúng khuôn ($F79_TOM)"
  elif [ "$F79_RC" -eq 1 ]; then
    bad "backdrop-filter sai chỗ hay sai khuôn (ADR-0146 quyết định 7, ADR-0171) — chỉ *.scss, *.css ở thư mục thẻ, trong @supports, kèm @media (prefers-reduced-transparency: reduce) có none:"; printf '%s\n' "$F79_OUT"
  else
    bad "bộ dò $F79_BO_DO không chạy được (mã thoát $F79_RC):"; printf '%s\n' "$F79_OUT"
  fi
fi

# ================================================================ Tổng kết
printf '\n'
if [ "$FAIL" -eq 0 ]; then
  printf '\033[32m✔ fe-gate.sh PASS\033[0m\n'
  exit 0
else
  printf '\033[31m✘ fe-gate.sh FAIL — xem chi tiết ở trên\033[0m\n'
  exit 1
fi
