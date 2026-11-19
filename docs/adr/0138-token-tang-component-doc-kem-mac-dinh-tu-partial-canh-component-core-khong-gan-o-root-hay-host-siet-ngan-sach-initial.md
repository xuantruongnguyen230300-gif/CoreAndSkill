---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0138 — Token tầng component rời CSS toàn cục: mặc định của mỗi token nằm ở partial `_token.scss` cạnh component, CSS đọc `var(--core-<tên>-…, <bí danh>)`; Core không gán token tầng component của chính component ở `:root` hay `:host`; trần lỗi ngân sách `initial` hạ xuống 700 kB

> **Trạng thái:** Đã chấp nhận (2026-11-11) · Sửa một phần bởi [ADR-0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) (2026-11-11)

## Bối cảnh

### Người dùng chốt ngày 2026-11-11

Nguyên ý: *"mỗi token nên có 1 file css riêng, đảm bảo đúng tiêu chuẩn clean code FE"*. Người dùng chọn phương án:

- token tầng component đi cùng component — nạp cùng component, lazy theo chunk;
- CSS toàn cục chỉ giữ nền: token nguyên thuỷ, token ngữ nghĩa, reset, font, câu khai `@layer`;
- siết ngân sách bundle.

Người dùng chốt **chỗ** của token và việc siết ngân sách. **Cơ chế** — khai ở đâu trong stylesheet, ghi đè thế nào, ai gán được — kiến trúc sư chốt ở *Quyết định*, vì cách hiển nhiên nhất phá ba thứ đang chạy (mục *Vì sao không chỉ dời khối `:root` sang `:host`* dưới đây).

Quyết định này sửa một phần [ADR-0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 2. Cái đã đổi so với lúc đó: ADR-0132 đặt tầng component ở `:root` vì ba lẽ — lớp nổi của CDK vẽ ngoài phần tử chủ; dự án ghi đè ở `:root`; các lượt thay song song không sửa chung tệp. Ba lẽ đó loại việc **khai trên phần tử chủ** (phương án I của ADR-0132), không loại việc token đi cùng component. Phương án chọn ở đây không khai token ở đâu cả, nên không mắc lẽ nào trong ba.

### Đo ngày 2026-11-11 (đọc, không sửa)

| Đo gì | Kết quả |
| --- | --- |
| Tầng component hôm nay | Mỗi component một tệp `src/FE/src/styles/_tp-*.scss`, một khối `:root`, nạp toàn cục từ `src/FE/src/styles/styles.scss`, chuỗi `@use 'tp-button';` — lệnh 1. Mọi dòng là bí danh `var()`, không literal — lệnh 2 không in gì. Các tệp này chưa từng commit: `git ls-files src/FE/src/styles` không liệt kê chúng; cả lô NXT đang ở cây làm việc |
| Kích thước | Đo trên bản build có sẵn trên máy, dựng 2026-11-11 03:05, **cấu hình build chưa xác định**; lượt này không chạy bước 4b của [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §5 vì bước đó chép tệp vào `src/`. Stylesheet toàn cục 67 545 byte thô, 9 685 byte gzip mức 9; bỏ mọi khai báo tầng component thì còn 36 805 byte thô, 6 050 byte gzip — lệnh 3. Số `initial` 613,81 kB thô / 156,7 kB nén, và việc có stylesheet component vượt cảnh báo `anyComponentStyle`, do phiên chính đưa; lượt này không đo lại. Ngân sách: `src/FE/angular.json`, chuỗi `"maximumError": "900kB"` |
| Ai gán token tầng component của component khác | `action-bar.component.scss`, chuỗi `.action-bar__messages[data-type='error']` — gán `--core-button-secondary-*` lên chính phần tử chủ của nút (`button[appButton]`); `filter.component.scss`, chuỗi `.filter__trigger[data-active]` — cùng cách. `--core-icon-size` gán trên phần tử **tổ tiên** của icon ở nhiều tệp — lệnh 4 — trong đó `button.component.scss`, chuỗi `--core-icon-size: var(--core-button-icon-size);`, cho icon chiếu vào nút. Luật cho phép: `docs/Design/DESIGN.md:73`, ADR-0133 quyết định 1 |
| Đọc kèm mặc định đã có | `src/FE/src/app/shared/components/icon/icon.component.scss`, chuỗi `var(--core-icon-size, var(--core-size-icon-md, 1.25rem))` — mã chép từ NXT |
| Đọc token tầng component ngoài thư mục chủ | Lệnh 5: `src/FE/src/styles/_lop-noi.scss` đọc `--core-dialog-*`, `--core-drawer-*` — CSS của nền, pane mà CDK dựng ngoài mọi view; `pagination` đọc ba token của `form-field` — độ lệch đã ghi ở `docs/Design/Components/Pagination.md:89`, *Cần chốt* 3; `src/FE/src/app/platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.scss` đọc ba token của `table` |
| Một token đọc nhiều chỗ | Lệnh 6: có token đọc ở hơn một dòng, và có thư mục component mang nhiều stylesheet |
| Lớp nổi vẽ nội dung template ngoài phần tử chủ | `combobox/combobox-overlay.ts`, `popover/popover-trigger.directive.ts`, `date-picker/date-picker-overlay.ts` dưới `src/FE/src/app/shared/components/`, chuỗi `new TemplatePortal(` |
| Test đọc token tầng component theo tên | Phần tử dò gắn vào `body` rồi giải `var(<token>)` — lệnh 7. Ví dụ `src/FE/src/app/shared/components/button/button.component.spec.ts`, chuỗi `function giaTriToken(`; lưới giao diện `src/FE/e2e/ha-tang/lop-a/a5-o-nhap.ts`, chuỗi `--core-form-field-control-border-width-focus` |
| `token-core.spec.ts` | Không đọc token tầng component nào — lệnh 8 in `0`. Spec đó đo tầng ngữ nghĩa, theme, font, thứ tự lớp; không đổi vì ADR này |
| Bảng miễn `px` của F71 | Có hàng `src/styles/_tp-*.scss`. Chạy bộ dò không có hàng đó: `màu: 0 · px: 0` — hàng không miễn gì. Lượt viết ADR này gỡ hàng |

```bash
# Chạy ở gốc repo. C: tên thư mục component, `layout` đổi thành hai nhóm token tầng component của nó.
C=$(ls src/FE/src/app/shared/components | sed 's/^layout$/layout-flow|layout-grid/' | paste -sd'|')
ls src/FE/src/styles/_tp-*.scss | wc -l; grep -c "^@use 'tp-" src/FE/src/styles/styles.scss          # 1. hai số bằng nhau
grep -nE '[0-9]px|#[0-9a-fA-F]{3}|rgb|calc\(' src/FE/src/styles/_tp-*.scss                         # 2. PASS: không in gì
f=$(ls src/FE/dist/fe/browser/styles-*.css); wc -c < "$f"; gzip -9 -c "$f" | wc -c                 # 3a. styles.css thô, gzip
sed -E "s/--core-($C)-[a-z0-9-]+:[^;}]+;?//g" "$f" | wc -c; sed -E "s/--core-($C)-[a-z0-9-]+:[^;}]+;?//g" "$f" | gzip -9 | wc -c   # 3b. bỏ tầng component
grep -rnE --include='*.scss' -e '^[[:space:]]*--core-icon-size[[:space:]]*:' src/FE/src/app           # 4.
for d in src/FE/src/app/shared/components/*/; do c=$(basename "$d"); p=$c; [ "$c" = layout ] && p='layout-(flow|grid)'; grep -rnoE --include='*.scss' -e "var\(--core-$p-[a-z0-9-]+" src/FE/src | grep -v "^src/FE/src/app/shared/components/$(basename "$d")/"; done   # 5.
for d in src/FE/src/app/shared/components/*/; do c=$(basename "$d"); p=$c; [ "$c" = layout ] && p='layout-(flow|grid)'; grep -rhoE --include='*.scss' -e "var\(--core-$p-[a-z0-9-]+\)" "$d" | sort | uniq -d; done | wc -l; ls src/FE/src/app/shared/components/*/*.scss | xargs -n1 dirname | uniq -d   # 6.
grep -rlE --include='*.spec.ts' -e "--core-($C)-" src/FE/src; grep -rlE -e "--core-($C)-" src/FE/e2e # 7.
grep -cE -e "--core-($C)-" src/FE/src/app/core/theme/token-core.spec.ts                              # 8. Kết quả 2026-11-11: 0
```

### Vì sao không chỉ dời khối `:root` sang `:host`

Cách hiển nhiên — `:host { --core-button-primary-bg: var(--core-color-bg-primary); }` trong stylesheet của component — đặt một giá trị **khai** cho token trên mỗi phần tử chủ. CSS chỉ dùng giá trị kế thừa khi phần tử **không có khai báo nào** cho thuộc tính đó; một khai báo ở bất kỳ lớp nào, với bất kỳ độ ưu tiên chọn lọc nào, đều chặn kế thừa. Ba thứ đang chạy hỏng theo:

1. **`--core-icon-size` gán trên tổ tiên mất tác dụng** — khai báo ở `:host` của `icon` thắng giá trị kế thừa từ cha. Nút không còn đổi được cỡ icon chiếu vào nó: icon chiếu mang thuộc tính đóng gói của trang, nên stylesheet của nút không chọn được nó nếu không có `::ng-deep` — cấm ([`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §4.2 luật 1). Luật `docs/Design/DESIGN.md:73` và ADR-0133 quyết định 1 thành không thi hành được.
2. **Dự án hạ nguồn mất đường ghi đè ở `:root`** — `docs/Design/DESIGN.md:43` hứa đường đó; giá trị ở `:root` chỉ tới component bằng kế thừa.
3. **Lớp nổi vẽ template ngoài phần tử chủ** không nhận token khai ở `:host` — phải khai lặp trên selector gốc của panel.

Đưa khai báo vào `:where(:host)` hay một lớp thấp hơn `core.components` chỉ đổi việc **khai báo nào thắng trên cùng một phần tử**; không cứu được hỏng 1, 2, vì chúng là kế thừa chứ không là tranh chấp khai báo.

## Quyết định

Người dùng chốt chỗ đặt và việc siết ngân sách (*Bối cảnh*); kiến trúc sư chốt cơ chế, quyết định 1–7, 9, 10.

1. **Core không gán token tầng component của chính component ở đâu cả** — không ở `:root`, không ở `:host`, không trong tệp nào dưới `src/FE/src/styles/`. Token `--core-<tên thư mục>-*` là điểm tuỳ biến công khai không có giá trị khai; giá trị mặc định nằm ở **chỗ đọc**: `var(--core-<tên>-<thuộc tính>, <bí danh>)`, bí danh đúng cột *Bí danh* của [`../Design/DESIGN.md`](../Design/DESIGN.md) §12.5 như dòng `_tp-` hôm nay. Không đổi giá trị nhìn thấy nào.
2. **Mặc định của mỗi token viết đúng một lần, ở partial `_token.scss` trong thư mục component** — `src/FE/src/app/shared/components/<tên>/_token.scss`, chỉ biến Sass, mỗi token một dòng. Mọi stylesheet trong thư mục `@use './token' as tp;` và đọc biến của partial. Chọn partial thay vì viết vào `*.component.scss` vì bốn lẽ:
   - thư mục có nhiều stylesheet và token đọc ở nhiều dòng (lệnh 6) cần một định nghĩa mỗi token; `@use` một tệp `*.component.scss` từ stylesheet khác thì nhân CSS của nó;
   - partial không phát CSS — nạp bao nhiêu lần cũng không nhân byte;
   - một dòng mỗi token khớp một hàng ở `DESIGN.md` §12.5, nên lệnh đối chiếu tên chạy trên partial như đang chạy trên `_tp-*.scss`;
   - `*.component.scss` lớn nhất đã gần ngưỡng F22 (`docs/quy-uoc/fe-architecture.md:728`); thêm một khối token đẩy nó qua.
   Cách viết, kể cả nội suy `#{…}` trong giá trị custom property: [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.7.
3. **Đọc ngoài thư mục chủ chỉ ở chỗ có tên.**
   - `src/FE/src/styles/_lop-noi.scss` — CSS của phần tử CDK dựng quanh `Dialog`, `Drawer` — `@use` partial của hai component đó. Đây là tệp toàn cục duy nhất được `@use` một partial component.
   - Hai chỗ đọc chéo của lệnh 5 — `pagination` đọc `form-field`, trang ma trận phân quyền đọc `table` — `@use` partial của chủ token, để giữ hành vi. ADR này không phán chúng đúng hay sai: ADR-0133 và *Cần chốt* 3 của `Pagination.md` vẫn giữ câu hỏi đó. Chỗ đọc chéo mới vẫn trái ADR-0133.
4. **Gán token tầng component của component khác giữ nguyên** — thanh hành động, bộ lọc gán `--core-button-secondary-*` lên nút; cha gán `--core-icon-size`. Đó là con đường tuỳ biến trong Core, viết trong `@layer core.components`.
5. **Ghi đè của dự án hạ nguồn** chạy ở mọi mức, vì Core không khai token nên không khai báo nào của Core chặn kế thừa:
   - `:root { --core-button-primary-bg: … }` — mọi nút, kể cả trong lớp nổi; giá trị tới bằng kế thừa.
   - Trên một phần tử hay một vùng — `.vung-cua-du-an button[appButton] { … }` — chỉ phần tử đó và con cháu.
   - Trên phần tử mà Core đã gán theo quyết định 4 — nút thông báo của thanh hành động: CSS của dự án không nằm trong lớp nào (ADR-0132 quyết định 10), còn phép gán của Core nằm trong `core.components`. Với khai báo thường, CSS không lớp thắng mọi lớp **trước khi** xét độ ưu tiên chọn lọc, nên `:where(button[appButton]) { … }` — độ ưu tiên 0 — vẫn thắng.
   - `test-engineer` viết một spec Vitest chứng minh, mỗi ca có một giá trị ghi đè khác hẳn mặc định: (a) không ghi đè — thuộc tính đã giải bằng bí danh ngữ nghĩa; (b) ghi đè ở `:root` bằng CSS không lớp — mọi nút đổi; (c) `:where(button[appButton])` không lớp thắng phép gán của thanh hành động trên nút thông báo; (d) `--core-icon-size` gán trên tổ tiên tới icon, kể cả icon chiếu vào nút; (e) đổi `data-theme` trên `<html>` đổi màu đã giải của một token tầng component không bị ghi đè; (f) nội dung lớp nổi vẽ qua `TemplatePortal` — `popover` — nhận mặc định, và nhận ghi đè ở `:root`. Spec đặt dưới `shared/components/`, không ở `core/theme/token-core.spec.ts`: `core/` không import `shared/` (F1).
6. **Theme.** Bí danh `var(--core-color-…)` giải ở **chính phần tử đọc**, lúc tính giá trị, bằng token ngữ nghĩa phần tử đó kế thừa từ `:root`. Lật `data-theme` trên `<html>` đổi token ngữ nghĩa ở gốc, trình duyệt tính lại cho con cháu, mặc định của token tầng component đổi theo. Không cần khối tối nào cho tầng component, như hôm nay. Khai ở `:host` cũng đúng theme vì cùng lẽ — `var()` giải tại phần tử khai — nên theme không phải lý do chọn giữa các phương án; kế thừa mới là lý do.
7. **CSS toàn cục** còn: câu khai `@layer`, nguyên thuỷ, ngữ nghĩa, font, `_lop-noi.scss`, reset, base, lớp tiện ích, và token cũ tới khi người đọc cuối của chúng được thay (ADR-0132 quyết định 7). Mọi tệp `src/FE/src/styles/_tp-*.scss` và mọi dòng `@use 'tp-` xoá. Bảng miễn `px` của F71 không có hàng cho partial: partial chỉ mang bí danh.
8. **Ngân sách** — người dùng chốt siết:
   - `initial`: cảnh báo 600 kB, **lỗi 700 kB** (từ 900 kB). Đổi ở lượt đầu: số đo 613,81 kB đã dưới 700 kB.
   - `anyComponentStyle`: giữ cảnh báo 4 kB, lỗi 8 kB. Mỗi chỗ đọc dài thêm phần mặc định nên stylesheet component lớn lên. Stylesheet nào vượt 8 kB sau khi chuyển thì lượt đó **dừng**: người dùng chọn tách stylesheet hay nâng trần.
   - `any`: giữ cảnh báo 450 kB, lỗi 700 kB.
   - Đo lại bằng bước 4b ở lượt đo cuối; số trước và sau ghi ở [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.11. `initial` vẫn trên 600 kB sau lượt cuối thì cảnh báo giữ nguyên, không nâng.
9. **Luật F73** ở [`../RULES-FE.md`](../RULES-FE.md): review canh bằng bốn lệnh tự rà ở `fe-ui-conventions.md` §3.7, chưa có cổng, `kích hoạt: vi phạm thật thứ hai lọt qua review` (ADR-0114). Hàm dò token dùng chung của spec và lưới giao diện từ chối tên token tầng component, để một phép dò cũ không lặng lẽ trả rỗng.
10. **Tiêu chí PASS của cả đợt chuyển:**
    - `ls src/FE/src/styles/_tp-*.scss` không có tệp; `grep -c "@use 'tp-" src/FE/src/styles/styles.scss` in `0`;
    - bốn lệnh tự rà F73 ở `fe-ui-conventions.md` §3.7 đạt điều kiện ghi ở đó;
    - `initial` thô của lượt đo cuối nhỏ hơn số đo của lượt 0;
    - bước 4b xanh với ngân sách mới; `ng test` xanh; section F22, F71 của `scripts/fe-gate.sh` in `OK`;
    - lưới giao diện `npm run e2e` xanh, gồm quét axe trang trưng bày;
    - ảnh trước và sau của trang trưng bày ở bốn project lưới không khác nhau. Ảnh chụp một lần, lưu ngoài repo, không commit, không thành cổng ([ADR-0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) QC4); chỗ khác nhau thì người đọc ảnh xét.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — giữ `_tp-*.scss` toàn cục, chỉ siết số ngân sách

Phương án đơn giản nhất.

**Được:** không đổi mã nào; không cái giá nào ở *Hệ quả tiêu cực*.

**Mất:** không đạt điều người dùng chọn — token đi cùng component. Trang đăng nhập vẫn tải token của mọi component. `initial` đang trên mức cảnh báo 600 kB.

**Vì sao loại:** người dùng đã chọn chỗ đặt.

### Phương án B — khai token ở `:host`, trong `core.components`

Cách viết gợi ý ban đầu của lượt giao, và cách của nhiều thư viện web component.

**Được:**
- DevTools và `getComputedStyle` thấy giá trị token trên phần tử chủ.
- Test đọc token theo tên chỉ cần dời phần tử dò vào trong component.
- Phép gán từ cha lên chính phần tử chủ của con — thanh hành động lên nút — vẫn thắng, nhờ độ ưu tiên chọn lọc của selector đóng gói cao hơn `[_nghost-…]`.

**Mất:**
- Ba hỏng ở *Vì sao không chỉ dời khối `:root` sang `:host`*: cỡ icon từ tổ tiên, ghi đè ở `:root`, lớp nổi vẽ template.
- Mỗi phần tử chủ mang một bản khai mọi token của component — chi phí style theo số phần tử, lớn nhất ở nút và icon.
- Phép gán từ cha thắng nhờ độ ưu tiên chọn lọc: bằng nhau thì thứ tự chèn stylesheet quyết, mà thứ tự đó theo lần dựng đầu của component.

**Vì sao loại:** phá một luật đã chốt — `DESIGN.md` §1 luật 4, ADR-0133 quyết định 1 — và mắc đúng ba lẽ ADR-0132 đã dùng để loại phương án I.

### Phương án C — B, cộng `:where(:host)` hay một lớp thấp hơn `core.components`

**Được:** phép gán từ cha lên phần tử chủ của con thắng bất kể độ ưu tiên chọn lọc.

**Mất:** không cứu kế thừa — khai báo nào trên phần tử cũng chặn giá trị kế thừa. Thêm một tên lớp vào câu khai thứ tự.

**Vì sao loại:** sửa đúng chỗ B không hỏng, bỏ nguyên chỗ B hỏng.

### Phương án D — mặc định viết thẳng ở từng chỗ đọc, không partial

Cách mã `icon` làm hôm nay.

**Được:** không thêm tệp; không cú pháp Sass mới; giữ mọi hành vi như phương án chọn.

**Mất:**
- Token đọc ở nhiều dòng, và thư mục nhiều stylesheet (lệnh 6), mang mặc định chép nhiều lần. Sửa một chỗ quên chỗ kia thì hai trạng thái của cùng component khác bí danh, và không gì báo.
- Không còn chỗ một dòng mỗi token để đối chiếu với `DESIGN.md` §12.5.

**Vì sao loại:** đổi một tệp lấy nhiều bản sao của cùng một giá trị — đúng khuôn [`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §5 cấm.

### Phương án E — mỗi token một biến nội bộ trên `:host` (`--button-x: var(--core-button-x, <bí danh>)`)

**Được:** một chỗ định nghĩa mỗi token; DevTools thấy biến nội bộ; giữ kế thừa của token công khai.

**Mất:**
- Nội dung lớp nổi vẽ template ngoài phần tử chủ, và stylesheet con trong cùng thư mục, không nhận biến nội bộ của phần tử chủ. Biến nội bộ lại không được component khác đọc (`docs/Design/COMPONENTS.md:361`).
- Khai trên mỗi phần tử chủ, như B.

**Vì sao loại:** biến nội bộ giữ việc nó đang làm — đổi theo biến thể, như `--button-bg` của nút. Không dùng nó làm chỗ giữ mặc định cho mọi token.

### Phương án F — biến Sass đặt đầu `*.component.scss` thay cho partial

**Được:** không thêm tệp.

**Mất:** stylesheet khác trong cùng thư mục không `@use` được tệp đó mà không nhân CSS của nó; tệp gần ngưỡng F22 lớn thêm.

**Vì sao loại:** quyết định 2.

## Hệ quả

### Tích cực

- CSS toàn cục bỏ phần khai token tầng component — ở bản build đo được, phần đó gần một nửa số byte thô của `styles.css`. Component tải lazy mang mặc định của mình theo chunk.
- Mọi thứ của một component nằm trong thư mục của nó. Thêm hay gỡ component chạm một thư mục; các lượt song song không còn chung dòng `@use` ở `styles.scss`.
- Ghi đè ở `:root`, gán trên tổ tiên, gán lên phần tử con, lớp nổi đều chạy như hôm nay.
- Bí danh giải tại phần tử đọc: mode đặt trên một cây con, nếu có ngày cần, đúng mà không phải khai lại bao đóng phụ thuộc — thứ ADR-0132 quyết định 3 bỏ.
- Gõ sai tên biến của partial là lỗi `Undefined variable` lúc build; gõ sai tên token trong `var()` hôm nay là giá trị rỗng im lặng.
- Chỗ đọc chéo hiện ra thành một dòng `@use` tìm được bằng lệnh.

### Tiêu cực

- **Token không còn giá trị khai.** `getPropertyValue('--core-button-…')` trả rỗng khi không ai ghi đè; DevTools không liệt kê token tầng component trên phần tử — người gỡ lỗi đọc mặc định trong văn bản quy tắc. Spec và lưới giao diện đọc token theo tên (lệnh 7) phải đổi sang so với bí danh ngữ nghĩa: ánh xạ token → bí danh có bản thứ ba, trong test, ngoài `DESIGN.md` và partial.
- **Hai bẫy im lặng:** đọc `var(--core-<tên>-…)` không kèm mặc định thì thuộc tính mất giá trị khi không ai ghi đè; quên `#{}` trong giá trị custom property thì CSS ra nguyên chữ biến Sass. Build không báo cả hai. Chỉ lệnh tự rà ở review, lưới giao diện và spec bắt.
- **Stylesheet component lớn lên** ở mọi chỗ đọc. Thêm tệp vượt cảnh báo `anyComponentStyle`; tệp đang sát 8 kB có thể đỏ và dừng lượt (quyết định 8).
- **Chép lại từ NXT ồn hơn.** Mọi `var(--nxt-<tên>-…)` thành biến của partial thay vì chỉ đổi tiền tố; so khác biệt khi chép lại có chủ đích mang thêm dòng đổi — thứ ADR-0133 coi trọng.
- **Một tệp toàn cục phụ thuộc thư mục component:** `_lop-noi.scss` `@use` partial của `dialog`, `drawer`.
- **Lợi ích byte nhỏ hơn con số ở *Bối cảnh*.** Phần khai token nén tốt — chênh gzip vài kB; component trong chunk khởi động mang mặc định trở lại `initial`. `initial` có thể vẫn trên 600 kB sau lượt cuối.
- **Cách viết mới phải học:** partial, không gian tên `tp`, nội suy.

### Dấu hiệu quyết định này bắt đầu sai

- Lần thứ hai một chỗ đọc thiếu mặc định hay thiếu `#{}` lọt qua review — dựng section cho lệnh tự rà F73.
- Dự án hạ nguồn đầu tiên cần đọc giá trị mặc định của token lúc chạy, bằng JavaScript hay công cụ ngoài.
- Phải nâng trần `anyComponentStyle` hơn một lần vì phần mặc định.
- Lượt đo cuối cho `initial` thô giảm ít hơn 10 kB.

### Rút lui nếu sai

1. **Trước commit của lô NXT** — hôm nay `_tp-*.scss` chưa từng commit: người dùng bỏ thay đổi trong cây làm việc của đợt chuyển; ADR này đổi trạng thái thành `Đã loại bỏ`, ADR-0132 bỏ đoạn *Sửa một phần* khỏi dòng trạng thái.
2. **Sau commit, từng component một** — mỗi thư mục độc lập: mỗi dòng `$x: var(--core-<tên>-x, <bí danh>);` của partial thành một dòng `--core-<tên>-x: <bí danh>;` trong `src/FE/src/styles/_tp-<tên>.scss` ở `:root`; chỗ đọc biến của partial thành `var(--core-<tên>-x)`; thêm một dòng `@use` vào `styles.scss`; xoá partial. Phép đổi cơ học, chạy được bằng script trên từng thư mục; giá trị nhìn thấy không đổi. Ngân sách `initial` trả về số cũ ở `angular.json` nếu cần. Viết ADR mới, như mọi lần lật.
3. **Chỉ sửa một phần** — chẳng hạn cần thấy giá trị trong DevTools cho một component: thêm biến nội bộ trên phần tử chủ của component đó (phương án E) mà không đổi cơ chế chung.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đo:** tầng component nạp toàn cục ở mọi màn; phần khai của nó chiếm gần một nửa byte thô của `styles.css` trên bản build có sẵn; ba hành vi phụ thuộc kế thừa; chỗ đọc ngoài thư mục chủ; test đọc theo tên. **Chưa đo:** `initial` của bản production hiện tại — số 613,81 kB do phiên chính đưa; số byte phần mặc định thêm vào stylesheet component; cấu hình của bản build đã đo. Vấn đề người dùng nêu còn có vế không đo bằng byte — token xa component nó thuộc về |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A không đạt chỗ đặt người dùng chọn. B đơn giản hơn về cách viết nhưng phá cỡ icon từ tổ tiên, ghi đè ở `:root` và lớp nổi. D đơn giản hơn về tệp nhưng nhân bản mặc định |
| 3 | Chi phí vận hành thêm | Một partial mỗi thư mục component thay một tệp `_tp-` toàn cục — số tệp như cũ, đổi chỗ. Một cách viết mới cùng bốn lệnh tự rà ở review. Test so với bí danh ngữ nghĩa. Mỗi lần chép lại từ NXT đổi thêm chỗ đọc. Bớt: dòng `@use` chung ở `styles.scss` |
| 4 | Ai bảo trì | `frontend-expert`: partial, chỗ đọc, `_lop-noi.scss`, ngân sách ở `angular.json`. `design-expert`: giá trị ở `DESIGN.md` §12.5 và lệnh đối chiếu tên. `test-engineer`: spec ghi đè, hàm dò dùng chung, lưới giao diện, ảnh trước–sau. `architect`: `fe-ui-conventions.md` §3.7, F73, F14, bảng §8.4, §8.11 của `05-gate.md`. `core-reviewer`: chạy lệnh tự rà F73 |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai*: rẻ nhất trước commit của lô NXT; sau commit, đổi cơ học từng thư mục, không mất giá trị nào vì bí danh không đổi |
| 6 | Có buộc Core biết nghiệp vụ không | Không: token, bí danh, partial là hình thức của component Core. Chỗ đọc chéo của trang ma trận phân quyền nằm dưới `platform/` — tầng Core — và chỉ đọc token hình thức của `table` |

## ADR cũ — phần nào còn hiệu lực

Ngày trong ngoặc là ngày chấp nhận ADR này ([`README.md`](README.md) §5.1).

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) | Sửa một phần (2026-11-11) | Hết hiệu lực trong quyết định 2: hàng `_tp-<tên>.scss` của bảng tệp, và gạch *Tầng component khai ở `:root` chứ không trên phần tử chủ của component vì ba lẽ* — `docs/adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md:106`, `:111`. Còn nguyên: khuôn tên tầng component ở quyết định 1, mọi hàng khác của bảng tệp, *token không nằm trong `@layer` nào*, quyết định 10 về thứ tự lớp, và phần còn lại của ADR |
| [0133](0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md) | — | Nguyên vẹn. Quyết định 1 của nó — cha gán `--core-icon-size` — là một trong ba lý do của cơ chế chọn |
| [0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) | — | Nguyên vẹn: partial nằm dưới `src/FE/src/app/shared/`, đã thuộc khối `core-paths` |
| [0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) | — | Nguyên vẹn: ảnh trước–sau của quyết định 10 là phép xem một lần, không so trong cổng |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo vào `docs/` bằng `file:dòng`, vào `src/` bằng đường dẫn kèm chuỗi tìm được.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Tầng component ở `src/FE/src/styles/_tp-*.scss`; `src/FE/src/styles/styles.scss`, chuỗi `@use 'tp-button';` | Partial `_token.scss` mỗi thư mục component; không còn `@use 'tp-` | Lượt 1, 3–6 ở *Việc thi công* | `frontend-expert` |
| `src/FE/src/styles/_lop-noi.scss`, chuỗi `var(--core-dialog-backdrop)` | `@use` partial `dialog`, `drawer`; đọc biến của partial | Lượt 5 | `frontend-expert` |
| Đọc chéo — `pagination` (chuỗi `var(--core-form-field-control-border)`), `ma-tran-phan-quyen.page.scss` (chuỗi `var(--core-table-header-bg)`) | `@use` partial của chủ token | Lượt 6a, 6b | `frontend-expert` |
| Spec đọc token tầng component theo tên — lệnh 7 | So với bí danh ngữ nghĩa ở `DESIGN.md` §12.5 | Cùng lượt chuyển component đó | `frontend-expert` |
| Lưới giao diện đọc token theo tên — `src/FE/e2e/ha-tang/lop-a/a5-o-nhap.ts`, chuỗi `--core-form-field-control-border-width-focus` | So với bí danh ngữ nghĩa; hàm dò dùng chung từ chối tên token tầng component | Lượt 7 | `test-engineer` |
| Ngân sách — `src/FE/angular.json`, chuỗi `"maximumError": "900kB"` | Lỗi `initial` 700 kB; `anyComponentStyle` theo quyết định 8 | Lượt 1; đo ở lượt 8 | `frontend-expert`; số đo vào `05-gate.md` §8.11 — `architect` |
| Ba tầng, hàng *Riêng component* — `docs/Design/DESIGN.md:43`; luật 5 — `:74`; đoạn ✅ — `:56`; §12.5 câu đầu — `:1233`; lệnh đối chiếu tên — `:1258` | Tầng component không có giá trị khai, mặc định ở partial; lệnh đối chiếu đọc `_token.scss`; nhãn 🚧 tới khi mã về | Trước lượt 1, chỉ tài liệu | `design-expert` |
| Hàng *Token riêng component* — `docs/Design/COMPONENTS.md:360`; câu ở `docs/Design/Components/Icon.md:86` | Theo quyết định 1, 2 | Trước lượt 1 | `design-expert` |
| Neo `src/FE/src/styles/_tp-<tên>.scss` trong spec dưới `docs/Design/Components/` | Neo vào `src/FE/src/app/shared/components/<tên>/_token.scss`, cùng chuỗi tên token | Cùng lượt chuyển component đó | phiên chính — sửa cơ học |
| Bảng miễn trừ F71 — [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.4 | Hàng `_tp-*.scss` đã gỡ trong lượt viết ADR này | Xong | `architect` |
| [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.7, §4.1; F73, F14 ở [`../RULES-FE.md`](../RULES-FE.md); `docs/wiki-core/fe/04-design-token-system.md:180` | Đã viết trong lượt viết ADR này, mang 🚧 tới khi mã về | Xong | `architect` |

## Việc thi công

Mỗi lượt khoảng 40 phút ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §11). Mỗi lượt chuyển kết thúc xanh: bước 4b, `ng test`, section F22, F71; lượt chạm `core-paths` kết thúc bằng `CẦN CORE-REVIEW: FE`. Mỗi lượt chuyển xoá tệp `_tp-` và dòng `@use` của đúng các component trong lượt, sửa spec của chúng, và phiên chính sửa neo spec Design cùng lượt.

| Lượt | Ai | Việc |
| --- | --- | --- |
| 0 | `test-engineer` | Số đo nền bằng bước 4b: `initial` thô và truyền, `styles.css`, stylesheet component vượt 4 kB. Ảnh nền trang trưng bày ở bốn project lưới, lưu ngoài repo |
| 1 | `frontend-expert` | Hạ tầng và ba mẫu: `button` (nhiều biến thể, bị gán từ ngoài), `icon` (gán trên tổ tiên), `popover` (lớp nổi vẽ template). Lỗi `initial` 700 kB ở `angular.json` |
| 2 | `test-engineer` | Spec ghi đè, sáu ca của quyết định 5 |
| 3 | `frontend-expert` | Một stylesheet, không lớp nổi: `alert`, `avatar`, `descriptions`, `empty-state`, `progress`, `segmented`, `skeleton`, `switch`, `tabs`, `tooltip` |
| 4 | `frontend-expert` | Nhiều stylesheet hay tắt đóng gói: `app-shell`, `auth-card`, `auth-page`, `card`, `layout`, `footer`, `page-header` |
| 5 | `frontend-expert` | Lớp nổi: `dialog`, `drawer` cùng `_lop-noi.scss`, `menu`, `combobox`, `date-picker`, `calendar`, `toast` |
| 6a | `frontend-expert` | `form-field`, `pagination` (đọc chéo), `search`, `checkbox`, `radio-group`, `filter`, `action-bar` |
| 6b | `frontend-expert` | `table` cùng trang ma trận phân quyền, `tag`, `timeline`, `object-page`, `value-help`, `view-manager` |
| 7 | `test-engineer` | Lưới giao diện so với bí danh ngữ nghĩa; hàm dò dùng chung từ chối tên token tầng component; `npm run e2e` xanh; ảnh sau so với ảnh nền |
| 8 | `frontend-expert` | Đo bằng bước 4b; chạy tiêu chí PASS ở quyết định 10; báo số đo. Stylesheet vượt 8 kB thì dừng (quyết định 8) |

Thứ tự 3–6b đổi được theo lời phiên chính. Lượt 1 phải xong và được review trước lượt 3: nó là nơi cơ chế gặp ba ca khó nhất.

## Liên quan

- [ADR-0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 1, 2, 10; phương án I — phần bị sửa và các lẽ đã loại việc khai trên phần tử chủ.
- [ADR-0133](0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md) — component đọc gì; cha gán `--core-icon-size`.
- [ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md) — không dựng cổng khi chưa có vi phạm thật lặp lại.
- [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.7 — cách viết; §4.1 — CSS toàn cục giữ gì.
- [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.4 — bảng miễn trừ F71; §8.11 — ngân sách.
- [`../RULES-FE.md`](../RULES-FE.md) — F14, F22, F71, F73.
