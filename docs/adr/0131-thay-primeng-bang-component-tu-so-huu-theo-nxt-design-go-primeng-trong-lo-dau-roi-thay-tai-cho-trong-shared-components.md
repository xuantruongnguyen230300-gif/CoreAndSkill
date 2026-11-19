---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0131 — FE thay PrimeNG bằng component CoreAndSkill tự sở hữu, dựng theo NXT Design: NXT chỉ là nguồn thiết kế; mã chép một lần rồi tách; PrimeNG gỡ trọn trong một lô đầu, commit một lần khi mọi cổng xanh lại; component NXT còn lại thay tại chỗ trong `shared/components/`, mỗi lượt xanh một commit; mỗi lượt thay giữ ngang chức năng, API học từ thư viện trưởng thành; trang trưng bày chỉ có ở bản dev

> **Trạng thái:** Đã chấp nhận (2026-11-09) · Bổ sung bởi [ADR-0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) (2026-11-10) · Sửa một phần bởi [ADR-0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) (2026-11-11) · Sửa một phần bởi [ADR-0140](0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) (2026-11-11) · Sửa một phần bởi [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) (2026-11-13)

## Bối cảnh

### Người dùng đã chốt gì, ADR này ghi phần nào

Người dùng duyệt bản thiết kế *Adopting NXT Design in CoreAndSkill* ngày 2026-11-09 (tệp ngoài repo). Bản thiết kế đánh số mười hai quyết định D1–D12. ADR này viết chúng là `TK-D<n>` để khỏi lẫn với mã luật D1–D47 của [`RULES-DOCS.md`](../RULES-DOCS.md).

| Quyết định của người dùng | Ghi ở đâu |
| --- | --- |
| TK-D1 gỡ hẳn PrimeNG · TK-D2 NXT chỉ là nguồn thiết kế · TK-D3 được chép mã và test NXT rồi sở hữu riêng · TK-D4 `docs/Design/` viết lại tự đủ · TK-D8 sáu spec không có bản NXT · TK-D9 phủ đủ mọi entry point · TK-D12 màn không có mẫu NXT | ADR này — người dùng đã chốt, ADR không mở lại mà chỉ lo phần thi hành |
| TK-D11 ba mốc duyệt bằng mắt | ADR này, mục *Việc thi công* |
| TK-D5 sáng và tối, chỉ mật độ gọn · TK-D10 màu thương hiệu lấy hạt giống của NXT | ADR token, theme, font, icon (bước 0.3) — chưa viết; thi công trong lô gỡ PrimeNG |
| TK-D6 phạm vi BE cho 11 màn | Danh sách tính năng BE ở pha 5; mỗi tính năng một ADR hay một lần sửa hợp đồng |
| TK-D7 chuyển unit test FE sang Vitest trước | [ADR-0130](0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md) — quyết định 9 của nó: đợt Vitest đóng trước khi tệp NXT đầu tiên vào `src/FE` |

Người dùng trả lời các câu hỏi của bản đề xuất trước ngày 2026-11-09:

| Câu hỏi | Người dùng chốt |
| --- | --- |
| Chỗ đặt component mới | *"đặt chung thư mục với các component cũ, các component cũ nếu trùng với cái mới thì xoá đi thay hoàn toàn bằng cái mới"* — `shared/components/`, thay tại chỗ |
| `AuthCard`, `Footer` | Giữ làm component riêng của CoreAndSkill, vẽ lại theo khung mẫu đăng nhập và app-shell của NXT, ghi chỗ lệch trong spec |
| Mốc phủ đủ | Commit NXT chốt khi vào pha 2; entry point NXT ra đời sau mốc là việc chép riêng |
| Mốc duyệt 1 | Commit từng lượt khi xanh; duyệt sau lô đầu; chưa duyệt thì không sang lô sau |
| Gỡ PrimeNG lúc nào | *"Muốn xoá PrimeNG ngay từ đầu"* — chọn sau khi được giải thích: gỡ trước thì app không build được cho tới khi có component thay |
| Giai đoạn đỏ | *"Gỡ + viết lô thay ngay, commit khi xanh lại"* |
| Chấp nhận ADR, kèm hai nguyên tắc | *"Oke thực hiện xây dựng các component, nhưng vẫn đảm bảo các nghiệp vụ đã chốt. Component có thể tham khảo các chức năng của các nhà phát triển giàu kinh nghiệm hoặc các thư viện tốt để có thể tái sử dụng sau này hoặc mở rộng phát triển mà không gặp khó khăn."* — thành quyết định 17, 18 |

NXT Design là design system riêng của người dùng, nằm ở `D:\Manager\DesignSystem` trên máy dev, remote `xuantruongnguyen230300-gif/DesignSystem`.

### Vì sao rời PrimeNG — giá đã trả

Lần nâng lên Angular 21 và PrimeNG 21 sinh một loạt lỗi riêng của thư viện: ô chọn mất giá trị ban đầu, lớp phủ của Drawer còn lại sau khi huỷ, Menu và Autocomplete đóng ngay khi vừa mở, thuộc tính `data-pc-section` đổi tên. Cơ chế hỏng ghi ở [`16-nen-tang-va-nang-cap.md`](../wiki-core/fe/16-nen-tang-va-nang-cap.md) §4.1 (`docs/wiki-core/fe/16-nen-tang-va-nang-cap.md:92`). Chặn chúng tốn bốn luật F62–F65 và bốn ADR: [0123](0123-chuyen-dong-component-primeng-di-bang-token-qua-css-go-hang-ms-f37-het-ap-dung.md), [0124](0124-go-nua-provider-hoat-anh-giam-chuyen-dong-dua-vao-css-toan-cuc-va-safe-f39-het-ap-dung.md), [0127](0127-nhip-lop-noi-neo-mot-chu-o-design-spec-component-thoi-dat-so.md), [0128](0128-tai-nhap-bo-chay-hoat-anh-khong-bi-lock-chan-luat-f64-review-canh-chua-dung-cong.md). §3 của cùng tệp (`docs/wiki-core/fe/16-nen-tang-va-nang-cap.md:55`) đã ghi: thư viện UI quyết nhịp nâng, không phải framework.

### Đo ngày 2026-11-09 — `src/FE`, các cổng, khu Design (đọc, không sửa)

| Đo gì | Kết quả |
| --- | --- |
| Mã import PrimeNG | Bốn tệp cấu hình — `src/FE/src/app/app.config.ts` (chuỗi `providePrimeNG`), `core/theme/prime-preset.ts`, `core/theme/prime-z-index.ts`, `core/i18n/dong-bo-ngon-ngu.ts` — và các lớp bọc dưới `src/FE/src/app/shared/ui/`. Lệnh 1 |
| Ai dùng lớp bọc | Màn dưới `platform/` và component tự dựng dưới `shared/components/` — lệnh 3. Xoá lớp bọc là chạm cả hai |
| Icon PrimeIcons | Lớp `pi pi-*` rải ở `shared/components/`, `shared/ui/`, `platform/` — lệnh 4; stylesheet nạp ở `src/FE/src/styles/styles.scss`, chuỗi `primeicons/primeicons.css` |
| Hai tầng `shared/` | `shared/ui/` là tầng được import `primeng/*`, theo allowlist ở `docs/wiki-core/fe/05-component-library.md:66`; `shared/components/` là tầng tự dựng; cột *Nền* của `docs/Design/COMPONENTS.md:162` quyết thư mục ([ADR-0078](0078-cot-nen-giu-quyen-quyet-thu-muc-button-va-input-doi-sang-shared-components.md)). Component dựng trên CDK là `tự dựng`, nên mọi component mới rơi đúng vào `shared/components/` |
| Cổng đỏ khi PrimeNG biến mất | F5 — `scripts/fe-gate.sh`, chuỗi `allowlist F5 trỏ tới đường dẫn không tồn tại`; F29 — cùng tệp, chuỗi `tập bắt buộc rỗng`. Hai section phải gỡ cùng lô gỡ PrimeNG, không thì `fe-gate.sh` không xanh lại được |
| F11 phủ `shared/components/` | `scripts/fe-gate.sh`, chuỗi `section "F11 - shared/components/` — component mới đặt ở đó thì F11 phủ luôn |
| F27 đòi đúng hai thẻ của khung cũ | `scripts/fe-gate.sh`, chuỗi `section "F27 - platform/shell` |
| Cổng §27 (D42) ghép spec với mã theo tên | `.claude/check-docs.sh`, chuỗi `Đổi PascalCase -> kebab`: `docs/Design/Components/<Tên>.md` ghép với `<tên>/<tên>.component.ts` bất kỳ đâu dưới `src/FE/src`; khớp 0 cặp là đỏ — chuỗi `khớp được 0 cặp tên component` |
| Lưới giao diện neo vào dòng spec Design | `src/FE/e2e/ha-tang/lop-a/a1-h1.ts`, chuỗi `docs/Design/Components/PageHeader.md:111`. `check-docs.sh` §10 chỉ kiểm đường dẫn còn tồn tại, không kiểm dòng còn nói điều đó: viết đè spec mà không sửa neo thì neo nói sai, không cổng nào bắt |
| Tệp e2e chọn DOM của PrimeNG | Lệnh 2 |
| Style toàn cục | `src/FE/src/styles/styles.scss`, chuỗi `Reset tối thiểu` — reset và quy tắc `button`, `input`, `body` không nằm trong `@layer` nào; PrimeNG nằm trong lớp riêng — `src/FE/src/app/app.config.ts`, chuỗi `cssLayer: true` |
| Selector | `src/FE/eslint.config.js`, chuỗi `'@angular-eslint/component-selector'` kèm `type: 'element'`, tiền tố `app`; có tiền lệ dạng thuộc tính — `src/FE/src/app/shared/components/button/button.component.ts`, chuỗi `selector: 'app-button, a[app-button]'` |
| Bản build production | `src/FE/angular.json`, cấu hình `production` chỉ thay tệp môi trường — chuỗi `"with": "src/environments/environment.ban-cai.ts"` |
| Tuyến | `src/FE/src/app/app.routes.ts`: nhánh khung ứng dụng có `authGuard` và kết thúc bằng chuỗi `path: '**'` |
| Chạy một phần unit test | ADR-0130 bước 1d, 2 chạy theo thư mục bằng `npx ng test --watch=false --include=<đường dẫn>`. Builder có kiểm kiểu cả chương trình của `src/FE/tsconfig.spec.json` khi chỉ chạy một phần hay không — **chưa đo** |
| Thủ tục rút spec | [`../Design/COMPONENTS.md`](../Design/COMPONENTS.md) §8 (`docs/Design/COMPONENTS.md:337`) — bốn bước; cổng §13 (D10) cấm trích tệp `kind: lich-su` |

```bash
# Chạy trong src/FE
grep -rlE "from '(primeng|@primeuix)" src/app --include='*.ts' | grep -v '\.spec\.ts$'        # 1. mã không phải spec còn import PrimeNG
grep -rlE "data-pc-|p-(dialog|drawer|menu|toast|paginator|autocomplete|checkbox|table)" e2e  # 2. e2e chọn DOM PrimeNG
grep -rlE "shared/ui/|\.\./ui/|\.\./\.\./ui/" src/app --include='*.ts' | grep -v '^src/app/shared/ui/'   # 3. nơi dùng lớp bọc
grep -rlE "pi pi-" src/app                                                                     # 4. nơi dùng icon PrimeIcons
```

### Đo ngày 2026-11-09 — NXT Design (đọc, không sửa)

Commit `d7471a7e30171eb0c74ee953318c0479a0e9a45b` trên nhánh đang mở, cộng cây làm việc chưa commit; đường dẫn tính từ gốc repo NXT.

| Đo gì | Kết quả |
| --- | --- |
| Phụ thuộc lúc chạy của mã component | Chỉ `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/router`, `@angular/cdk/*`, `rxjs` — lệnh 5. Mọi gói đó đã có trong `src/FE/package.json`. Chép mã component **không** thêm gói nào |
| Bao đóng phụ thuộc của phần thay PrimeNG | Lệnh 6, đo trên cây làm việc: `dialog`, `drawer`, `toast` import `button`, `icon`; `table` import `button`, `checkbox`, `dialog`, `icon`, `search`; `combobox` import `form-field`, `icon`, `search`, `tooltip`. Lô gỡ PrimeNG vì thế phải chép thêm `button`, `form-field`, `search` — đo lại ở commit mốc |
| Alias | `packages/ui/tsconfig.spec.json`, chuỗi `"@nxt/ui/*": ["./*/public-api.ts"]`. [ADR-0028](0028-toolchain-fe-va-ke-hoach-nang-cap.md) quyết định 7 không dùng alias |
| Đặt tên và selector | `packages/ui/button/src/button.ts`: tệp không mang đuôi `.component.ts`, lớp `NxtButton`, chuỗi `selector: 'button[nxtButton], a[nxtButton], button[nxtIconButton], a[nxtIconButton]'` — selector thuộc tính trên phần tử gốc |
| Đóng gói style | Phần lớn component khai `ViewEncapsulation.None` — lệnh 7 — với lớp `.nxt-*` đặt trong `@layer nxt.components`: `packages/ui/button/src/button.css`, chuỗi `@layer nxt.components` |
| CSS toàn cục | `packages/ui/styles/nxt.css`, chuỗi `@layer nxt.reset, nxt.base, nxt.components, nxt.patterns, nxt.utilities;` |
| Khe chân của khung | `packages/ui/app-shell/SPEC.md`, chuỗi `[nxtSidenavFooter]` |
| Mẫu đăng nhập | `apps/docs/src/examples/templates/template-login.example.ts`: khung màn ghép thẳng trong template của màn |
| Trạng thái | Mọi `SPEC.md` mang `status: beta` |
| Cây làm việc của NXT | **Có thay đổi chưa commit**, cả dưới `packages/ui` lẫn `packages/tokens`; một phần entry point — trong đó có `combobox`, `radio-group`, `toast` mà lô gỡ PrimeNG cần — **chưa từng được commit**: lệnh 8. Dấu *deprecated* ở `packages/ui/table/SPEC.md` và `packages/ui/form-field/src/form-field.ts` chỉ có trong cây làm việc |

```bash
# Chạy ở gốc repo NXT
grep -rhoE "from '[^'.][^']*'" packages/ui --include='*.ts' | grep -v "'@nxt" | sort -u   # 5. gói ngoài mà mã NXT import
for e in packages/ui/*/; do e=${e%/}; [ -f "$e/public-api.ts" ] || continue
  echo "${e##*/}: $(grep -rhoE "from '@nxt/ui/[a-z-]+'" "$e" --include='*.ts' --exclude='*.spec.ts' | sed -E "s#.*/##; s#'##" | sort -u | tr '\n' ' ')"
done                                                                                       # 6. entry point import entry point nào
grep -rl 'ViewEncapsulation.None' packages/ui --include='*.ts'                             # 7. component tắt đóng gói
git status --short -- packages/ui packages/tokens; git status --short -- packages/ui | grep '^??'   # 8. chưa commit; dòng ?? là entry point chưa từng commit
```

## Quyết định

Người dùng chốt hướng (TK-D1…TK-D12) và các câu trả lời ở *Bối cảnh*. `architect` đề xuất cách thi hành dưới đây.

### Phạm vi

1. **Đích (TK-D1).** FE dùng một bộ component do CoreAndSkill sở hữu. PrimeNG gỡ trọn trong **lô gỡ PrimeNG** — lô đầu của pha component (quyết định 9). Sau lô đó, `src/FE` không còn dòng nào nhắc PrimeNG.
2. **NXT là nguồn thiết kế, không là phụ thuộc (TK-D2).** Không gói `@nxt/*`, không đường dẫn tới thư mục NXT, không alias `@nxt/ui/*`, không tiền tố `nxt` trong token, lớp CSS, selector. NXT cấp: token và giá trị, cấu tạo component, trạng thái, bản đồ phím, pattern và mẫu màn, văn phong. CoreAndSkill quyết: API component, nối với store, form, HTTP, i18n, lỗi BE, tương tác FE↔BE. Chỗ CoreAndSkill lệch khỏi NXT ghi ở spec của chính component hay màn đó dưới `docs/Design/`.
3. **Phủ đủ (TK-D9).** Mỗi entry point NXT ở **commit mốc** — commit NXT chốt khi vào pha 2 — có một component tương ứng, dựng để tái dùng kể cả khi chưa màn nào dùng. Commit mốc ghi ở `docs/Design/COMPONENTS.md`, cùng bảng *entry point NXT ↔ component* kèm cột *thay cho*: component cũ mà bản mới thay. Entry point NXT ra đời sau mốc là việc chép riêng.
4. **Màn không có mẫu NXT (TK-D12).** Đổi mật khẩu bắt buộc, hồ sơ, ma trận phân quyền, 403, 404 — và trang chủ nếu mẫu không vừa — do `design-expert` ghép từ pattern và component NXT trong `docs/Design/Screens/`, ghi độ lệch; người dùng duyệt ở mốc 3. Ma trận phân quyền là bảng ô đánh dấu, không lưới điều hướng bằng phím mũi tên, không phụ thuộc ADR-002 của NXT.
5. **Sáu spec không có bản NXT (TK-D8)** — `Chart`, `TreeSelect`, `FileUpload`, `EditableGrid`, `Stepper`, `LanguageSwitcher` — rút theo [`../Design/COMPONENTS.md`](../Design/COMPONENTS.md) §8 trong lô gỡ PrimeNG, banner nói lý do: chờ thiết kế bên NXT. Bốn spec trong số đó mang Nền `bọc PrimeNG`, giá trị hết nghĩa ở lô đó. Khi cần, chúng thiết kế ở NXT trước rồi chép như mọi component; bọc thư viện ngoài thì theo quyết định 6. [ADR-0019](0019-ba-component-nang-thuoc-core.md) giữ nguyên; D25, D26 vẫn áp — D26 áp cho date-picker mới.
6. **Ngoại lệ thư viện chuyên dụng (TK-D1).** Component khó mà NXT chưa có thì thành component của CoreAndSkill, hiện thực được bọc một thư viện chuyên dụng. Mỗi ca một ADR — đó là thêm phụ thuộc ngoài theo [`README.md`](README.md) §2. Màn chỉ thấy API của CoreAndSkill; kiểu, sự kiện, tên slot của thư viện không lọt ra ngoài. ADR của ca đó chốt thư mục của component và luật giới hạn chỗ import thư viện, bằng mã luật mới — F5 khi ấy đã hết áp dụng.

### Chép từ NXT

7. **Chép một lần rồi tách (TK-D3).** Mã và test NXT là điểm xuất phát; sau khi chép, bản CoreAndSkill độc lập, không đồng bộ ngược. Chép theo thứ tự phụ thuộc của lệnh 6. Lúc chép, bắt buộc đổi:
   - **Tên tệp, lớp, selector** theo [`fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §1.5 (`docs/quy-uoc/fe-ui-conventions.md:150`): `<tên>/<tên>.component.ts`, lớp `<Tên>Component`, tiền tố `app`. Cổng §27 ghép spec với mã theo đúng khuôn tên tệp này.
   - **Giữ dạng selector thuộc tính trên phần tử gốc** của NXT (`button[appButton]`) ở chỗ SPEC NXT cần ngữ nghĩa của phần tử gốc. Rule `@angular-eslint/component-selector` của `src/FE/eslint.config.js` nhận thêm `type: 'attribute'`, tiền tố vẫn là `app` — sửa trong lô gỡ PrimeNG, ghi vào §1.5 cùng lượt.
   - **Import giữa component bằng đường dẫn tương đối** (ADR-0028 quyết định 7). Không thêm `paths` vào `tsconfig*.json` đã commit.
   - **Style theo F55** (`docs/RULES-FE.md:67`) và quyết định 11.
   - **Chuỗi qua `ngx-translate`** (F8 — `docs/RULES-FE.md:24`).
   - **Cỡ tệp theo F22** (`docs/RULES-FE.md:40`) — tệp NXT vượt ngưỡng thì tách lúc chép.
   - **Spec theo ADR-0130** quyết định 6–8: không `fakeAsync`; đồng hồ giả khai `toFake` tường minh, không `vi.useFakeTimers()` trơn; không import `vitest/browser`. Spec chạy trong Chromium, không DOM giả, nên chỗ NXT giả bố cục có thể phải đổi.
   - **Nối form với lỗi BE ở lại `shared/forms/`** — component chỉ nhận chuỗi lỗi.
8. **Nguồn gốc và chép lại có chủ đích.**
   - Chỉ chép từ một commit NXT đã đẩy lên remote, mà thư mục của entry point đó không có thay đổi chưa commit. Entry point chưa commit thì dừng, xin người dùng commit bên NXT — đo hôm nay: lệnh 8.
   - Spec component ghi một dòng nguồn gốc dạng chữ, không phải link: remote NXT, đường dẫn entry point, hash commit đầy đủ, ngày chép, và danh sách API deprecated đã bỏ. Component riêng của CoreAndSkill ghi *không có bản NXT*. Chỗ đặt và khuôn dòng này do [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §6 giữ.
   - Không chép API mà NXT đánh dấu deprecated ở commit đó — dấu `@deprecated` trong mã, chữ *Deprecated* trong `SPEC.md`.
   - NXT đổi về sau không buộc gì. Chép lại là một việc có chủ đích: diff giữa hash cũ và hash mới, đổi dòng nguồn gốc.

### Lô gỡ PrimeNG (người dùng chốt 2026-11-09)

9. **Lô đầu của pha component gỡ PrimeNG và dựng phần thay cho mọi thứ PrimeNG đang làm, trong một commit.**
   - **Gỡ:**
     - ba gói `primeng`, `@primeuix/themes`, `primeicons`;
     - mọi tệp dưới `src/FE/src/app/shared/ui/`;
     - `core/theme/prime-preset.ts`, `core/theme/prime-z-index.ts`;
     - `providePrimeNG` ở `app.config.ts`, phần PrimeNG của `core/i18n/dong-bo-ngon-ngu.ts`;
     - các khối đè ở `src/FE/src/styles/_thu-vien.scss`, dòng nạp PrimeIcons, nhánh `thuVienUi` của bảng dịch.
   - **Dựng, theo ADR bước 0.3:** nền token, theme sáng/tối, font, component icon — thay preset và PrimeIcons. Không dựng lớp bí danh nào nối token cũ vào thư viện, vì thư viện gỡ cùng lô. Token cũ chỉ còn cho component tự dựng chưa tới lượt thay; trỏ lại giá trị của chúng hay không do ADR bước 0.3 quyết.
   - **Dựng, chép từ NXT:** `dialog` (gồm hộp xác nhận), `drawer`, `menu`, `toast`, `tooltip`, `pagination`, `table`, `checkbox`, `radio-group`, `combobox` (thay `Autocomplete`), `icon`. Cộng bao đóng phụ thuộc của chúng theo lệnh 6 ở commit mốc — đo hôm nay: `button`, `form-field`, `search`.
   - **Thay tại chỗ theo quyết định 10:** mọi component cũ cùng vai với một entry point trong lô bị xoá cùng lô — các lớp bọc, `ConfirmDialog`, `Table`, `Button`, `IconButton`, `Input`, `FormRow`, `AuthField`. Mọi nơi dùng dưới `src/FE/src/app/` và `src/FE/e2e/` chuyển sang bản mới; component tự dựng còn lại (`Toolbar`, `FilterPanel`, `Topbar` …) đổi import sang bản mới.
   - **Cùng lô:**
     - spec Design của mọi component trên viết đè hay tạo mới, spec cũ khác tên rút;
     - neo và phép đo của lưới sửa;
     - luật, quy ước, sổ chủ quyền, cổng và canary nhắc PrimeNG sửa — các hàng *Lô gỡ PrimeNG* của *Bảng chuyển tiếp*;
     - trang trưng bày (quyết định 15).
   - **Cách làm:**
     - Nhiều agent song song trên các tệp không chồng nhau. Tệp chung — `src/FE/package.json`, lock, `app.config.ts`, `styles.scss`, `public/i18n/vi.json`, `angular.json`, `eslint.config.js` — mỗi tệp giao đúng một agent, ghi ở bước 2.0.
     - **Không commit khi build hay test đỏ.** Người dùng commit **một lần**, khi mọi lệnh của *Tiêu chí của lô gỡ PrimeNG* (quyết định 13) PASS. `main` không bao giờ mang trạng thái đỏ.
     - Mỗi lượt agent chạm `core-paths` vẫn qua `core-reviewer` theo [`CLAUDE.md`](../../.claude/CLAUDE.md) §8, trên phần đổi của lượt đó, để 🔴 lộ sớm. Lượt `toàn bộ` FE chạy trên cả lô trước khi commit.
   - **Giảm rủi ro của cây làm việc chưa commit lâu:**
     - **Thứ tự dựng để từng phần chạy được sớm:**
       1. Token, theme, font, `icon`.
       2. `button`, `tooltip`, `checkbox`, `radio-group`, `form-field`, `search`, `pagination`.
       3. `dialog`, `drawer`, `toast`, `menu`.
       4. `combobox`, `table`.
       5. Chuyển nơi dùng theo khu: `platform/xac-thuc`, `platform/quan-tri`, `platform/he-thong`, `platform/shell`, phần còn lại của `shared/components`.
       6. Lưới và spec màn.
     - **Mỗi component mới chạy unit test của riêng nó** ngay khi dựng xong, bằng `npx ng test --watch=false --include=<thư mục component>` như ADR-0130 bước 1d, 2. Bước đầu của lô đo xem builder có kiểm kiểu cả chương trình không. Nếu có, và đỏ vì phần chưa chuyển, thì dùng một tsconfig spec tạm chỉ gồm thư mục đã dựng, trỏ bằng `--ts-config`. Tệp tạm xoá trước khi commit; *Tiêu chí của lô* kiểm điều đó.
     - **Trước khi gỡ, ghim hành vi trên bản cũ:** danh sách hành vi và các ca test còn thiếu của quyết định 17 viết và chạy xanh khi PrimeNG còn cài. Phần này xanh nên người dùng commit riêng được, trước lô — lô bắt đầu với hành vi đã có ca ghim.
     - **Lưu tạm cây làm việc dở là việc của người dùng.** Mặc định theo nguyên văn câu trả lời: cây làm việc trên `main` là bản duy nhất tới khi xanh. Người dùng có thể chọn, lúc vào lô, lưu tạm trên một nhánh cục bộ rồi gộp vào `main` thành một commit; agent không chạy lệnh git ghi nào.

### Thay tại chỗ — các lô sau

10. **Component mới nằm ở `src/FE/src/app/shared/components/<tên>/` (người dùng chốt), và thay component cũ cùng vai trong một *lượt thay*.**
    - Lượt thay gồm: danh sách hành vi và ca ghim còn thiếu (quyết định 17); spec mới (quyết định 12); mã và unit test của component mới; xoá mã, unit test của **mọi** component cũ cùng vai theo cột *thay cho*; chuyển **mọi** nơi dùng dưới `src/FE/src/app/` và `src/FE/e2e/`. Người dùng commit mỗi lượt khi lượt xanh và giữ được ngang chức năng.
    - Một entry point NXT thay mọi component cũ cùng vai trong cùng lượt. Một component cũ ứng với nhiều entry point (`Toolbar` → `search`, `layout`, `filter`) thì xoá ở lượt mang entry point cuối cùng của nó.
    - Lô gỡ PrimeNG là lượt thay đầu tiên, lớn nhất; các lô sau mang các entry point còn lại theo nhóm NXT, mỗi lượt xanh một commit.
    - `shared/forms/`, `shared/directives/` giữ nguyên.
    - **Khối `core-paths` không sửa:** `src/FE/src/app/shared/`, `src/FE/src/app/core/`, `src/FE/src/app/platform/`, `src/FE/src/styles/` đã phủ mọi chỗ ADR này chạm.
11. **"Màn không vỡ" thành: sau mỗi lượt thay — kể cả lô gỡ PrimeNG — lưới giao diện ([ADR-0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md)), quét axe và `ng test` xanh, với mọi nơi dùng đã chuyển.** Phép đo của component bị thay sửa theo spec mới trong cùng lượt; phép đo của component chưa tới lượt không được nới để lượt xanh.
    - **Giữ style trong biên:**
      - Component mới không đổi giá trị token cũ trừ khi ADR bước 0.3 quyết thế.
      - Quy tắc mới cho `html`, `body`, `:root` hay selector phần tử trần chỉ vào theo ADR bước 0.3, với điều kiện lưới xanh trên component tự dựng chưa tới lượt.
      - `ViewEncapsulation.None` chỉ theo F55.
    - **Chiều ngược:** CSS toàn cục cũ không nằm trong lớp nào thắng CSS đặt trong lớp của component mới. Thứ tự lớp do ADR bước 0.3 quyết; trang trưng bày ở mốc 1 là nơi chỗ hở này lộ ra.

### `AuthCard`, `Footer` và `docs/Design/`

12. **`AuthCard` và `Footer` là component riêng của CoreAndSkill (người dùng chốt)**, viết lại tại chỗ ở pha 4, spec ghi *không có bản NXT* và chỗ lệch.
    - `AuthCard` là khung xác thực dùng chung của đăng nhập và đổi mật khẩu bắt buộc, vẽ lại theo khung của mẫu đăng nhập NXT.
    - `Footer` dùng ở chân khung xác thực và trong khe chân sidenav của app-shell. Hôm nay nó dùng ở khung và ở hai màn xác thực — chuỗi `<app-footer` trong `src/FE/src/app/platform/shell/shell.component.html`, `src/FE/src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.page.html`, `src/FE/src/app/platform/xac-thuc/pages/doi-mat-khau-bat-buoc/doi-mat-khau-bat-buoc.page.html`.

    **`docs/Design/` viết lại tự đủ, theo lượt (TK-D4):**
    - Spec trước mã: trong một lượt thay, spec mới viết trước tệp mã đầu tiên.
    - **Trùng tên** với spec cũ (`Button`, `Dialog` …): spec mới viết đè, cùng lượt thay mã. Bản cũ còn trong git.
    - **Khác tên** (`Check` → `Checkbox`, `Autocomplete` → `Combobox`, `NoticeBanner` → `Alert` …): spec mới tạo mới, spec cũ rút theo §8 cùng lượt.
    - **Cùng lượt**, `test-engineer` sửa mọi neo `file:dòng` của `src/FE/e2e/` trỏ vào spec bị viết đè hay rút, và `design-expert` sửa spec màn nào gọi tên component bị thay. Neo trỏ vào một dòng giờ nói chuyện khác là neo nói sai, và không cổng nào bắt.
    - Component chưa có mã cũ: spec mang `📐` tới khi mã về; §27 buộc lật nhãn cùng lượt mã về.
    - `docs/Design/` không trỏ ra ngoài repo cho một định nghĩa; dòng nguồn gốc là chữ, không là link.

### Tiêu chí

13. **Tiêu chí của lô gỡ PrimeNG — người dùng commit khi mọi điều dưới đây PASS:**

    ```bash
    # Ở gốc repo — PASS: không in gì. Quét cả package.json và lock.
    grep -rnE "primeng|primeicons|@primeuix|pi pi-" src/FE --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.angular
    # Trong src/FE — PASS: (empty). Lock có thể giữ gói đã gỡ dưới dạng phụ thuộc ngang hàng (ADR-0128)
    npm ls primeng primeicons @primeuix/themes @primeuix/styled @primeuix/styles @primeuix/utils @primeuix/motion
    # Ở gốc repo — PASS: in PASS. Không còn lớp bọc, không còn tsconfig tạm
    test ! -e src/FE/src/app/shared/ui && [ "$(ls src/FE/tsconfig*.json | wc -l)" -eq "$(git ls-files 'src/FE/tsconfig*.json' | wc -l)" ] && echo PASS
    # Ở gốc repo — mỗi tệp in ra chỉ còn nhắc PrimeNG như một sự kiện đã qua, kèm ngày
    grep -rliE 'primeng|primeicons|@primeuix|PrimeIcons' docs .claude --include='*.md' | grep -vE '^docs/(adr|audit)/'
    ```

    Cộng:
    - Ngang chức năng theo quyết định 17: mọi mục *giữ*, *nơi dùng tự lo* có ca xanh; mọi mục *bỏ có chủ đích* đã được người dùng duyệt; lệnh đếm ca, đếm khẳng định PASS.
    - `ng build` production bằng tệp bản cài giả như bước 4b của cổng FE, kèm ngân sách F14.
    - `npx ng test --watch=false` và `--coverage` với sàn F15.
    - `npx ng lint`, `bash scripts/fe-gate.sh`.
    - Lưới giao diện và quét axe, cả trang trưng bày.
    - `bash .claude/check-docs.sh`.
    - Lệnh dò của các luật mới; hai lệnh của quyết định 15.
    - `core-reviewer` lượt `toàn bộ` FE không còn 🔴.

    **Tiêu chí xong của cả đợt — cuối pha 6:**
    - Mỗi entry point NXT ở commit mốc có đúng một dòng ở bảng đối chiếu của `docs/Design/COMPONENTS.md`, kèm spec, unit test, và ca quét axe sạch ở sáng lẫn tối trên trang trưng bày; cột *thay cho* không còn component cũ nào tồn tại.
    - 11 màn khớp spec màn của chúng, spec màn theo pattern NXT, lưới giao diện xanh.
    - Mọi cổng xanh, gồm build và test BE.
    - `core-reviewer` lượt `toàn bộ` FE không còn 🔴.

### Luật bị chạm

14. - **Trong lô gỡ PrimeNG:**
      - F5, F24, F29, F62, F65 thành *Hết áp dụng*, mỗi luật gỡ section, canary, bảng và dòng sổ chủ quyền đi kèm.
      - Ca đối chứng `core/` → `shared/ui/` của F1 chuyển sang `shared/components/`.
      - F63 viết lại: giữ khối `@media` toàn cục, bỏ vế `safe` của thư viện.
      - F11 giữ — component mới nằm trong phạm vi của nó; ca canary dưới `shared/ui/` xét lại.
      - F56 thêm ngoại lệ có tên cho trang trưng bày.
    - **Ở pha 4:** F27 viết lại ở lượt thay `Sidebar`, `Topbar` bằng app-shell, cùng section và canary.
    - **Giữ nguyên:** F64, D26, F55.

### Trang trưng bày (mốc duyệt 1)

15. **Trang trưng bày nằm ở `src/FE/src/app/platform/trung-bay/`, tuyến `/trung-bay`**, ngoài khung ứng dụng và ngoài `authGuard`; dựng trong lô gỡ PrimeNG.
    - **Dùng để:**
      - Hiện mỗi component mới ở mọi trạng thái spec khai, sáng và tối, để người dùng so cạnh trang docs của NXT.
      - Làm đích quét axe cho component chưa màn nào dùng, bằng ca lưới riêng dưới `src/FE/e2e/`.
    - **Không phải nguồn UI** — luật 1 của [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §1 vẫn đứng: trang hiện component thật, không định nghĩa giá trị nào. Nó không phải *màn* theo F56: không có spec màn.
    - **Chặn khỏi bản production bằng thay tệp lúc build:**
      - Tuyến của trang khai ở một tệp tuyến riêng cạnh `app.routes.ts`, và là tệp duy nhất trỏ vào `platform/trung-bay/`.
      - `app.routes.ts` trải mảng của tệp đó vào trước nhánh khung ứng dụng — import tĩnh một tệp không nằm dưới `./platform/`, nên không chạm F20.
      - Cấu hình `production` của `src/FE/angular.json` thêm một dòng `fileReplacements` thay tệp đó bằng bản xuất mảng rỗng. `development`, `e2e`, `test` giữ trang.
      - Không gì trong bản production tham chiếu trang, nên trang không vào bundle — kể cả dưới dạng chunk tải chậm.
    - **Kiểm**, chạy trong `src/FE` sau khi build production bằng tệp bản cài giả như bước 4b của cổng FE:

      ```bash
      grep -rl 'trung-bay' dist --include='*.js'                                                  # PASS: không in gì
      grep -rl 'platform/trung-bay/' src --include='*.ts' | grep -v '^src/app/platform/trung-bay/'  # PASS: in đúng một dòng — tệp tuyến của trang
      ```

### Chỗ nối với ADR token, theme, font, icon (bước 0.3)

16. ADR này không quyết token, theme, font, icon, nhưng phần đó **thi công trong lô gỡ PrimeNG**. **ADR bước 0.3 phải được chấp nhận trước khi lô bắt đầu.** Nó đặt cho ADR bước 0.3 các ràng buộc sau:
    - **Tiền tố token mới** không trùng tên custom property nào đang khai dưới `src/FE/src/styles/`. Component mới chỉ đọc token mang tiền tố mới.
    - **Không lớp bí danh** từ token cũ sang thư viện. Token cũ sống tới khi component tự dựng cuối cùng đọc chúng được thay; trỏ lại giá trị của chúng về giá trị mới để giảm hình lai, hay để nguyên, do ADR đó quyết, với điều kiện lưới xanh. TK-D10 khai tử bảng màu cũ; ADR đó nói lúc nào.
    - **Thứ tự `@layer`** giữa CSS cũ không lớp và CSS của component mới phải xử lý chiều ngược ở quyết định 11. Reset, nền của NXT vào lúc nào cũng do ADR đó quyết.
    - **Icon:** component icon thay mọi lớp `pi pi-*` trong lô; bộ icon do ADR đó chọn.
    - **Thang lớp chồng:** `--z-*` (`docs/Design/DESIGN.md:578`) và chỗ đặt `cdk-overlay-container` trong thang đó — thay hằng của `prime-z-index.ts`.
    - **Chuyển động:** khối giảm chuyển động toàn cục (F63 viết lại) phủ component mới.

### Giữ nghiệp vụ và thiết kế API (người dùng chốt 2026-11-09)

17. **Ngang chức năng là tiêu chí xong của mọi lượt thay, kể cả lô gỡ PrimeNG.** Xoá một component cũ hay một lớp bọc không được làm mất hành vi mà nơi dùng hay nghiệp vụ đã chốt đang dựa vào.
    - **Lập danh sách — `test-engineer`, trước khi xoá bản cũ.** Nguồn: spec Design của bản cũ, unit test của bản cũ, unit test của màn dùng nó, lưới giao diện, và `spec/<feature>/` nếu có. Mỗi mục là một hành vi, kèm ca test đang ghim nó, hoặc *chưa có ca*.
    - **Ghim trên bản cũ — `test-engineer`.** Mục *chưa có ca* thì viết ca ở mức nơi dùng — màn hay luồng, không ở bản cũ sắp xoá — và chạy xanh trên bản cũ trước khi xoá. Ca đó phải xanh lại trên bản mới.
    - **Phân loại — `design-expert`, trong spec mới.** Mỗi mục là một trong ba:
      - *giữ* — bản mới làm;
      - *nơi dùng tự lo* — nêu nơi dùng;
      - *bỏ có chủ đích* — ghi lý do, mang nhãn *Chờ duyệt:* theo [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §8 tới khi người dùng duyệt.
    - **Không nới khẳng định.** Unit test dưới `src/FE/src/app/platform/` và lưới dưới `src/FE/e2e/` được đổi cách tìm phần tử theo DOM mới; phép đo hình thức của component bị thay đổi theo spec mới. Không xoá ca, không đổi giá trị mong đợi của khẳng định nghiệp vụ, không giảm số khẳng định — lệnh dưới đây.
    - **Kiểm — `core-reviewer`, trong vòng review của lượt.** Đối chiếu từng mục *giữ*, *nơi dùng tự lo* với ca đang xanh; chạy lệnh đếm. Còn mục *bỏ có chủ đích* chưa được duyệt thì lượt không commit.
    - **Tệp chủ của checklist:** [`05-component-library.md`](../wiki-core/fe/05-component-library.md), mục thủ tục lượt thay — viết ở bước 2.0.

    ```bash
    # Ở gốc repo; GOC là commit ngay trước lượt. PASS: không in dòng nào.
    dem_ca() { grep -oE '(^|[^A-Za-z0-9_.$])(it|test)\(' | wc -l; }
    dem_kd() { grep -oE '(^|[^A-Za-z0-9_.$])expect(\.soft)?\(' | wc -l; }
    git ls-tree -r --name-only "$GOC" -- src/FE/src/app/platform src/FE/e2e | grep '\.spec\.ts$' | while read -r f; do
      if [ ! -f "$f" ]; then echo "$f: mất tệp"; continue; fi
      a=$(git show "$GOC:$f" | dem_ca); b=$(dem_ca < "$f"); [ "$b" -ge "$a" ] || echo "$f: ca trước $a, sau $b"
      a=$(git show "$GOC:$f" | dem_kd); b=$(dem_kd < "$f"); [ "$b" -ge "$a" ] || echo "$f: khẳng định trước $a, sau $b"
    done
    ```

    Lệnh chỉ đếm, giống *Tiêu chí xong* 2 của ADR-0130: một khẳng định bị nới mà vẫn giữ số lời gọi thì lọt; khẳng định nằm trong tệp hàm dùng chung của lưới cũng lọt. Hai chỗ đó do `core-reviewer` đọc.
18. **Giao diện và hành vi theo NXT; thiết kế API học từ thư viện trưởng thành, để dùng lại và mở rộng không vướng.**
    - **Nguồn tham khảo cho API:**
      - Angular Material và CDK;
      - thư viện headless như Radix, ng-primitives;
      - bộ tính năng PrimeNG app đang dùng — để không mất tính năng, nối với quyết định 17;
      - mẫu WAI-ARIA APG cho vai, trạng thái, bản đồ phím.

      Tham khảo là học thiết kế, không import: không thêm gói ngoài nào. `@angular/cdk/testing` thuộc gói `@angular/cdk` đã có.
    - **Checklist API:**
      - điểm mở rộng bằng content projection và `ng-template` cho thân, ô, mục;
      - control form cài `ControlValueAccessor` ([`fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §6.1);
      - `input()`, `model()`, `output()`;
      - chuỗi giao diện ghi đè được qua khoá dịch;
      - tuỳ biến bằng token tầng component;
      - harness để test, dựng trên `@angular/cdk/testing`;
      - API công khai ổn định — thay đổi phá vỡ ghi mục *dự án phải làm gì* trong `CHANGELOG.md` theo [`repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.2.
    - **Tham khảo bộ tính năng không có nghĩa là chép hết.** Thêm một input khi một nơi dùng hay một spec cần; phần còn lại mở qua điểm mở rộng — giữ nguyên tắc *phơi thứ sản phẩm cần* của [`05-component-library.md`](../wiki-core/fe/05-component-library.md) §2.3.
    - **API chép từ NXT là điểm xuất phát.** Chỗ NXT thiếu điểm mở rộng của checklist thì CoreAndSkill thêm và ghi độ lệch (TK-D2).
    - **Áp cho** mục API trong spec của `design-expert` và mã của `frontend-expert`; `core-reviewer` canh.
    - **Tệp chủ của checklist:** [`05-component-library.md`](../wiki-core/fe/05-component-library.md) §6 — mở rộng *Bốn quy ước API* thành checklist ở bước 2.0. [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §6 trỏ tới, không chép.

### Luật sinh ra — vào `RULES-FE.md` ở bước 2.0, mã cấp lúc đó

| Luật | Mức | Ép bằng gì | Trạng thái |
| --- | --- | --- | --- |
| **Lượt thay trọn vẹn và ngang chức năng:** lượt đưa một component mới vào `shared/components/` xoá trong cùng lượt mọi component cũ cùng vai ghi ở cột *thay cho* — mã, unit test, spec viết đè hay rút — chuyển mọi nơi dùng dưới `src/FE/src/app/`, `src/FE/e2e/`, và giữ mọi hành vi trong danh sách của quyết định 17 trừ mục bỏ có chủ đích đã được người dùng duyệt | MUST | Review (`core-reviewer`) chạy lệnh c dưới bảng và lệnh đếm của quyết định 17; nơi dùng còn sót mà không đổi tên thì build đỏ; neo lưới và khẳng định bị nới đọc tay — chưa có cổng | `🕳️`; *Hết áp dụng* khi cột *thay cho* không còn component cũ nào tồn tại |
| **API component theo checklist** ở [`05-component-library.md`](../wiki-core/fe/05-component-library.md) §6 | MUST | Review (`core-reviewer`), `design-expert` khi viết mục API — không ép được bằng máy | `🕳️` |
| **Trang trưng bày không vào bản production:** chỉ tệp tuyến riêng trỏ vào `platform/trung-bay/`; cấu hình `production` thay tệp đó bằng bản rỗng | MUST | Review; hai lệnh ở quyết định 15, chạy tay mỗi lượt có sửa trang hay `angular.json` — chưa có cổng | `🕳️` |
| **Không phụ thuộc NXT:** mã dưới `src/FE` không import `@nxt/*`, không trỏ thư mục NXT, không mang tiền tố `nxt` ở token, lớp CSS, selector; `tsconfig*.json` không khai `paths` | MUST NOT | Review; lệnh d, e dưới bảng — chưa có cổng | `🕳️` |

```bash
# Chạy trong src/FE; <cũ> là thư mục hay selector của component cũ bị thay. PASS: không in gì.
grep -rnE "shared/components/<cũ>/|<app-<cũ>[ >]" src e2e                          # c. nơi dùng component cũ còn sót — khi tên thư mục hay selector khác bản mới
grep -rnE "@nxt/|--nxt-|\.nxt-|nxt[A-Z]|DesignSystem" src e2e                    # d. dấu vết NXT trong mã
grep -n '"paths"' tsconfig*.json                                                  # e. alias
```

Không dựng cổng mới cho các luật này khi chưa có vi phạm thật lặp lại ([ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md)). Sửa đổi luật có sẵn ở bước 2.0: §1.5 của `fe-ui-conventions.md` (quyết định 7). Mọi sửa đổi luật khác nằm trong lô gỡ PrimeNG (quyết định 14).

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ PrimeNG, chỉ đổi theme sang token NXT

Đây là phương án đơn giản nhất.

**Được:** không viết lại component; màn giữ cấu trúc; một lượt sửa preset.

**Mất:** cái giá mỗi bản lớn PrimeNG vẫn còn nguyên — F62–F65 và bốn ADR ở *Bối cảnh*. Theme chỉ đổi màu và cỡ; cấu tạo, bản đồ phím, hành vi của component vẫn là của PrimeNG.

**Vì sao loại:** trái TK-D1, và không chạm vào nguyên nhân của chi phí đã đo.

### Phương án B — Phụ thuộc gói `@nxt/ui` (npm, `npm link`, hay đường dẫn tệp)

**Được:** không chép mã; NXT sửa lỗi thì CoreAndSkill nhận ngay.

**Mất:**

- NXT chưa quyết phát hành gói — NXT ADR-006 còn *Đề xuất*.
- Bản clone theo [ADR-0016](0016-phan-phoi-core-bang-clone.md) không tự build được nếu không có NXT.
- API thuộc NXT, nên chỗ nối form, lỗi BE, i18n phải uốn theo một repo khác.
- Mọi entry point còn `beta`.

**Vì sao loại:** trái TK-D2.

### Phương án C — Làm một lần: dựng mọi entry point và dựng lại mọi màn trong một thay đổi

**Được:** không có giai đoạn chuyển tiếp nào.

**Mất:** phần đổi vượt sức hai vòng `core-reviewer`; ba mốc duyệt của TK-D11 không đặt được; BE của TK-D6 phải xong trước mọi thứ.

**Vì sao loại:** bản thiết kế liệt nó vào *anti-goal*. Lô gỡ PrimeNG là bản có biên của phương án này: chỉ bao đóng thay PrimeNG, không màn nào dựng lại theo pattern, các lô sau vẫn từng lượt.

### Phương án D — Bộ mới ở thư mục riêng, hai bộ sống song song tới pha gỡ, bộ cũ đóng băng

Đây là bản đề xuất đầu của ADR này.

**Được:** màn chỉ đổi hình một lần; mốc 1 xem trước khi màn thật đổi.

**Mất:** hai component cùng tên ở hai thư mục; spec cũ trùng tên phải dời ra ngoài tầm §18, §27; thêm luật chuyển tiếp; PrimeNG ở lại tới khi màn cuối chuyển.

**Vì sao loại:** người dùng chọn thay tại chỗ trong `shared/components/` ngày 2026-11-09.

### Phương án E — Thay tại chỗ từng lượt, PrimeNG rời dần, gói gỡ ở lượt cuối sau pha 3

Đây là bản đề xuất thứ hai của ADR này.

**Được:**
- Mỗi lượt nhỏ, mỗi lượt một commit xanh.
- Không có cây làm việc dở kéo dài.
- App build được suốt quá trình.

**Mất:**
- PrimeNG và component mới cùng sống suốt pha 2–3.
- F24 ràng thứ tự lượt: lớp bọc phụ thuộc component sắp xoá phải thay cùng lượt, và ba lớp bọc giữ PrimeIcons tới lượt của chúng.
- F62, F65 sửa danh sách lớp bọc mỗi lượt.
- Nâng bản lớn Angular giữa chừng vẫn kéo PrimeNG theo.

**Vì sao loại:** người dùng chọn gỡ PrimeNG ngay từ đầu, sau khi được nêu rằng app sẽ không build được cho tới khi có component thay.

### Phương án F — Gỡ PrimeNG và commit ngay, `main` đỏ tới khi lô thay xong

**Được:** commit nhỏ, phần đã làm được lưu ngay.

**Mất:**
- CI đỏ trên `main` suốt lô.
- Mọi phép đo của lưới và unit test mất nghĩa: không phân biệt được lỗi mới với phần chưa làm.
- `core-reviewer` soát trên một nền không build được.
- Một commit đỏ trên `main` có thể bị người khác lấy về làm nền.

**Vì sao loại:** người dùng chốt *"commit khi xanh lại"*.

### Phương án G — Giữ hai tầng ở trạng thái cuối: phần tử nền và khối ghép

**Được:** chiều import trong `shared/` rõ hơn.

**Mất:** một zone ESLint mới cho một ranh giới chưa có vi phạm nào — trái ADR-0114. Chính NXT để phẳng và cho entry point import lẫn nhau.

**Vì sao loại:** không có bằng chứng cần.

### Phương án H — Chặn trang trưng bày bằng cờ trong tệp môi trường, hay `canMatch`

**Được:** không thêm tệp tuyến thứ hai.

**Mất:**

- Tệp môi trường của bản cài nằm ngoài git, do người triển khai viết (F54), nên một bản cài viết sai cờ là trang ra production.
- Cờ đi qua `khaiBaoMoiTruong` nên không chắc trình đóng gói gỡ được nhánh chết.
- `canMatch` vẫn để chunk của trang trong bản build.

**Vì sao loại:** không đạt yêu cầu *không vào bản production*.

### Phương án I — Trang trưng bày là một app Angular thứ hai trong `angular.json`

Đây là cách của NXT, dùng app docs riêng.

**Được:** không có đường nào để trang lọt vào app.

**Mất:** thêm một target build với tsconfig, style, tài sản tĩnh riêng; lưới giao diện cần cấu hình thứ hai; CI build thêm một app.

**Vì sao loại:** chi phí vận hành mãi mãi, cho một rủi ro mà một dòng `fileReplacements` cộng một lệnh dò đã chặn. Xem *Điều kiện xét lại* 2.

### Phương án J — Viết đè spec, sửa neo lưới ở lượt sau

**Được:** lượt thay nhỏ hơn.

**Mất:** giữa hai lượt, phép đo trích một dòng spec giờ nói chuyện khác — neo nói dối. `check-docs.sh` §10 chỉ kiểm đường dẫn nên không cổng nào bắt.

**Vì sao loại:** đúng loại lỗi *cổng xanh, tài liệu sai*.

### Phương án K — Chép nguyên văn: giữ tên tệp, alias, tiền tố `nxt` của NXT

**Được:** chép nhanh nhất; test NXT chạy gần như không sửa.

**Mất:**

- Alias trái ADR-0028 quyết định 7; tiền tố trái TK-D2; selector trái rule ESLint.
- Tên `button.ts` làm §27 dần mất cặp tên khớp. Khi component cũ xoá hết, nửa Design của §27 khớp 0 cặp và đỏ.

**Vì sao loại:** trái hai quyết định đã chốt và làm câm một cổng.

## Hệ quả

### Tích cực

- PrimeNG rời trong một commit: không giai đoạn nào hai thư viện cùng sống, không ràng buộc thứ tự do F24, không lớp bí danh token, không lớp bọc nào còn giữ PrimeIcons.
- Lần nâng bản lớn Angular kế tiếp không còn phải chờ một thư viện UI. CDK đi cùng nhịp Angular.
- FE bớt ba phụ thuộc ngoài, không thêm phụ thuộc nào cho phần component.
- Lô gỡ là **một** commit, nên hoàn được bằng một lần `git revert` cho tới khi lô sau dựng lên nó.
- Không bao giờ có hai component cùng tên, hai spec cùng tên.
- Các luật chỉ tồn tại để chặn PrimeNG — F5, F24, F29, F62, F65 và vế `safe` của F63 — gỡ ngay ở lô đầu.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **App không build được suốt lô gỡ** | Từ lúc gỡ gói tới lúc nơi dùng cuối chuyển xong: không chạy được dev server, lưới, unit test đủ bộ. Lỗi giữa các phần chỉ lộ khi gần cuối |
| **Một lượng thay đổi lớn nằm lâu trong cây làm việc chưa commit** | Mất cây làm việc là mất cả lô. Nhiều agent song song trên một cây: một lượt sửa nhầm tệp của lượt khác không có commit nào để quay về. Giảm bằng ghim hành vi trước lô, thứ tự dựng, chạy test từng phần ở quyết định 9, và nhánh tạm nếu người dùng chọn |
| **Lô rất lớn** | Bao đóng phụ thuộc kéo `Button`, `IconButton`, `Input`, `FormRow`, `AuthField` vào lô. Lô chạm gần như mọi màn, mọi spec màn, phần lớn lưới, và mọi tài liệu nhắc PrimeNG. Hai vòng `core-reviewer` trên phạm vi đó có thể không đủ; 🔴 ở vòng 2 chặn commit của cả lô |
| **Một commit khổng lồ** | Lịch sử và `git blame` mất độ mịn. Hoàn được trọn, nhưng không hoàn được một phần |
| **Mốc 1 xem sau khi màn thật đã đổi** | Người dùng thấy giao diện mới trên mọi màn cùng lúc, sau khi lô đã commit |
| **Màn đổi hình hai lần** | Lần một ở lô gỡ và các lượt thay, lần hai khi dựng lại theo pattern NXT ở pha 6. Lưới của mỗi màn viết lại hai lần |
| **Hình lai trên một màn** | Từ lô gỡ tới hết pha 3, component mới đứng cạnh component tự dựng cũ (`Card`, `PageHeader`, `Toolbar` …), token mới cạnh token cũ |
| **Rút lui đắt dần** | Sau khi lô sau dựng lên lô gỡ, hoàn lô gỡ là hoàn cả chuỗi |
| **Mỗi component chép là một lượt điều chỉnh** | Đổi tên, F55, F8, F22, luật spec của ADR-0130. Chưa đo một component tốn bao lâu |
| **Mã NXT đang `beta`** | Lỗi chưa ai thấy bên NXT sang theo. Sửa bên này không chảy ngược |
| **Hai bản trôi xa dần** | Không cơ chế nào báo NXT vừa sửa một lỗi có trong bản chép; dòng nguồn gốc chỉ giúp so tay |
| **Chép bị chặn bởi trạng thái bên NXT** | Ba entry point lô gỡ cần chưa từng được commit bên NXT |
| **Phủ đủ kéo theo mã chưa ai dùng** | Component không màn nào dùng vẫn phải giữ test, quét axe, nâng cấp mãi mãi |
| **Bốn luật mới chỉ review canh** | Sai một lần là lọt tới lượt review kế. Neo lưới đúng dòng, khẳng định bị nới mà giữ số lời gọi, API lệch checklist — chỉ có người đọc canh |
| **Ngang chức năng làm mỗi lượt dài thêm** | Mỗi lượt thêm một bước lập danh sách và có thể thêm ca ghim trên bản cũ trước khi được xoá. Mục *bỏ có chủ đích* chặn commit tới khi người dùng duyệt |
| **API rộng hơn là nhiều thứ phải giữ hơn** | Điểm mở rộng, harness, khoá dịch ghi đè được, token tầng component — mỗi thứ là một phần API công khai phải giữ ổn định. Đổi phá vỡ về sau tốn một mục `CHANGELOG.md` và việc của mọi dự án hạ nguồn. Học theo bộ tính năng của thư viện lớn có cám dỗ phơi quá thứ sản phẩm cần |
| **Chặn trang trưng bày dựa vào một dòng của `angular.json`** | Tệp đó nằm ngoài `core-paths`. Dự án hạ nguồn bỏ dòng thay tệp thì trang ra production, không cổng nào đỏ |
| **Selector thuộc tính nới rule ESLint** | Tiền tố vẫn bị canh, nhưng một component khai selector thuộc tính ở chỗ không cần ngữ nghĩa phần tử gốc thì lint không phân biệt được |

### Rút lui nếu sai

**Dấu hiệu sai:**

- Lô gỡ không xanh lại sau nhiều lượt agent, hay một phần đã xong bị hỏng lại bởi phần sau.
- Hai vòng `core-reviewer` của lô vẫn còn 🔴.
- Một component chép tốn công hơn dựng lại từ `SPEC.md`.
- F14 vượt sau lô.
- Chép lại từ NXT thành việc thường xuyên — NXT chưa đủ ổn định để làm nguồn.

**Quy trình:**

1. **Trước lô gỡ:** đổi trạng thái ADR này thành `Đã loại bỏ`. Không gì phải hoàn.
2. **Lô gỡ đang dở, chưa commit:** người dùng bỏ thay đổi trong cây làm việc (hay bỏ nhánh tạm). Không dữ liệu nào sinh ra từ phần FE. Lô có thể làm lại theo phương án E bằng một ADR mới.
3. **Sau commit lô gỡ, trước lượt đầu của lô sau:** người dùng `git revert` commit đó — một lệnh, vì chưa gì dựng lên nó. Mốc 1 chặn lô sau cho tới khi duyệt, nên cửa sổ này luôn có.
4. **Sau khi lô sau dựng lên:** quay về PrimeNG là cài lại gói và viết lại lớp bọc; commit trước lô gỡ còn giữ lớp bọc cũ để đọc lại.
5. **Bộ mới đúng, chép từ NXT sai:** đổi quyết định 7 thành *dựng theo `SPEC.md`, không chép mã*, bằng ADR mới.
6. **NXT ngừng phát triển:** không ảnh hưởng gì — bản chép là của CoreAndSkill (TK-D3); chỉ việc chép lại dừng.

### Điều kiện xét lại

1. **NXT phát hành gói** (NXT ADR-006 được chấp nhận) và người dùng muốn dùng gói thay vì chép → ADR mới lật TK-D2, TK-D3.
2. **Lệnh dò của trang trưng bày đỏ hai lần** → xét phương án I.
3. **Ba ca thư viện chuyên dụng trở lên** cần cùng một kiểu giới hạn import → gộp thành một luật chung thay vì luật theo từng ADR.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đo:** bốn lỗi PrimeNG ở lần nâng 21, bốn luật và bốn ADR chỉ để chặn chúng; bao đóng phụ thuộc của lô gỡ trên cây làm việc NXT. Người dùng thấy giao diện hiện tại xấu — lời người dùng. **Chưa đo:** công chép một component, thời gian lô gỡ đỏ, builder có cần tsconfig tạm không, cỡ bundle sau lô |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A (đổi theme PrimeNG) không gỡ được chi phí nâng bản lớn và không cho cấu tạo, hành vi của NXT. B (dùng gói NXT) trái TK-D2 và cách phân phối Core bằng clone. E (thay dần) đơn giản hơn về vận hành nhưng người dùng chọn gỡ trước |
| 3 | Chi phí vận hành thêm | Bớt ba gói. Thêm: mã của mọi component do CoreAndSkill giữ mãi — test, a11y, theo Angular và CDK. Thêm việc chép lại có chủ đích, kỷ luật dòng nguồn gốc, trang trưng bày và ca lưới của nó, bốn luật chỉ review canh, danh sách hành vi mỗi lượt, harness và API ổn định cho mỗi component. Một lần: điều phối nhiều agent trên một cây chưa commit |
| 4 | Ai bảo trì | `frontend-expert`: mã component, nơi dùng, trang trưng bày, `angular.json`, rule ESLint. `design-expert`: spec, dòng nguồn gốc, độ lệch, phân loại hành vi, spec màn. `test-engineer`: danh sách hành vi và ca ghim; section và canary của F5, F24, F29, F27, F1, F11; ca lưới của trang trưng bày; phép đo và neo trong `src/FE/e2e/`. `core-reviewer`: kiểm ngang chức năng và checklist API mỗi lượt. `architect`: luật, quy ước, ADR thư viện chuyên dụng. Người dùng: ba mốc duyệt, commit bên NXT, commit lô gỡ |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai*, sáu trường hợp. Rẻ tới trước lượt đầu của lô sau — một lần `git revert` |
| 6 | Có buộc Core biết nghiệp vụ không | Không với component: D27, D28 áp cho spec. **Phải canh:** mẫu màn của NXT mang từ vựng HRM. Chép pattern vào `docs/Design/` thì bỏ từ vựng đó khỏi `Components/` và `Templates/` theo phép thử ở [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §1 — chỉ `Screens/` được mang nghiệp vụ |

## ADR cũ — phần nào còn hiệu lực

Cột *Khi chấp nhận* đã ghi vào dòng trạng thái ngày 2026-11-09, cùng lượt chấp nhận ADR này. Cột *Ở lô gỡ PrimeNG* ghi trong lô đó — tới lúc ấy các ADR kia còn điều khiển mã đang chạy. Ngày trong ngoặc là ngày chấp nhận ADR này ([`README.md`](README.md) §5.1). Cột *Ở lô gỡ PrimeNG* là dự kiến; `architect` xét lại từng ADR lúc đó.

| ADR | Khi chấp nhận | Ở lô gỡ PrimeNG | Còn hiệu lực |
| --- | --- | --- | --- |
| [0028](0028-toolchain-fe-va-ke-hoach-nang-cap.md) | Sửa một phần | — | Mọi quyết định trừ vế *PrimeNG* của quyết định 1. Quyết định 7 — không alias — áp cho mã chép từ NXT |
| [0038](0038-preset-primeng-tung-sub-theo-phan-dung.md), [0039](0039-sua-mot-phan-0038-hai-sub-preset-khong-phai-bon.md), [0056](0056-f29-tinh-component-con-duoc-dung-ben-trong.md) | — | Đã thay thế | Nguyên vẹn cho tới lô gỡ |
| [0061](0061-primeicons-la-phu-thuoc-tuong-minh-ghim-chinh-xac-nap-mot-lan.md) | — | Đã thay thế | Nguyên vẹn cho tới lô gỡ; bộ icon mới theo ADR bước 0.3 |
| [0073](0073-token-thoi-luong-noi-o-mot-khoa-semantic-nhom-b-di-bang-hang-so-co-ten.md), [0123](0123-chuyen-dong-component-primeng-di-bang-token-qua-css-go-hang-ms-f37-het-ap-dung.md) | — | Đã thay thế | Nguyên vẹn cho tới lô gỡ |
| [0075](0075-ba-component-lop-noi-vao-nhom-b-va-bac-thang-chon-theo-vai.md), [0127](0127-nhip-lop-noi-neo-mot-chu-o-design-spec-component-thoi-dat-so.md) | — | Sửa một phần | Nguyên tắc *bậc chọn theo vai ở `DESIGN.md` §7* và *nhịp lớp nổi neo một chủ ở `DESIGN.md` §7* còn, nếu `DESIGN.md` viết lại giữ hai vai đó; phần gắn với component PrimeNG hết |
| [0078](0078-cot-nen-giu-quyen-quyet-thu-muc-button-va-input-doi-sang-shared-components.md) | — | Sửa một phần | Cột *Nền* vẫn quyết thư mục: component mới là `tự dựng`, nằm ở `shared/components/`. Định nghĩa `shared/ui/` hết khi thư mục đó xoá |
| [0124](0124-go-nua-provider-hoat-anh-giam-chuyen-dong-dua-vao-css-toan-cuc-va-safe-f39-het-ap-dung.md) | — | Sửa một phần | Không provider hoạt ảnh; khối giảm chuyển động toàn cục. Vế `safe` của thư viện hết |
| [0128](0128-tai-nhap-bo-chay-hoat-anh-khong-bi-lock-chan-luat-f64-review-canh-chua-dung-cong.md) | — | — | Nguyên vẹn; F64 giữ |
| [0019](0019-ba-component-nang-thuoc-core.md) | — | — | Nguyên vẹn: ba component nặng thuộc Core khi trở lại; D25, D26 giữ |
| [0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) | — | — | Nguyên vẹn; lưới là thước đo "không vỡ" của mỗi lượt thay; ca của trang trưng bày thêm theo cùng ADR |
| [0130](0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md) | — | — | Nguyên vẹn; quyết định 9 là điều kiện trước pha 2; quyết định 6–8 áp cho spec chép từ NXT |
| [0007](0007-fe-giu-cau-truc-thu-muc.md), [0016](0016-phan-phoi-core-bang-clone.md) | — | — | Nguyên vẹn; ADR-0016 là một lý do của TK-D2 |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo vào `docs/` bằng `file:dòng`, vào `src/` và `scripts/` bằng đường dẫn kèm chuỗi tìm được. Nguyên tắc: tài liệu đổi **trong lượt** mà mã nó mô tả đổi — lô gỡ PrimeNG xoá mã PrimeNG, nên mọi tài liệu mô tả PrimeNG như hiện trạng đổi trong lô đó. **Lượt viết ADR này không sửa tệp nào trong bảng.**

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Bốn luật mới ở mục *Luật sinh ra* | Dòng ở `RULES-FE.md`, mã cấp bằng lệnh tra ở [`../RULES.md`](../RULES.md) | Bước 2.0 | `architect` |
| *Bốn quy ước API* — `docs/wiki-core/fe/05-component-library.md:162`; chưa có thủ tục ngang chức năng | Checklist API của quyết định 18 ở §6; checklist ngang chức năng của quyết định 17 ở mục thủ tục lượt thay; [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §6 trỏ tới. Đo lại ngưỡng cỡ bộ luật của agent (D36, `check-docs.sh` §23) sau khi thêm | Bước 2.0 | `architect`; `design-expert` dòng trỏ |
| Hành vi chưa có ca ghim của các component trong lô gỡ | Danh sách hành vi; ca ghim viết ở mức nơi dùng, xanh trên bản cũ — commit riêng trước lô | Bước 2.0b | `test-engineer` |
| Selector — `docs/quy-uoc/fe-ui-conventions.md:150`; `src/FE/eslint.config.js`, chuỗi `'@angular-eslint/component-selector'` | Nhận selector thuộc tính tiền tố `app` cho component | Bước 2.0 · lô gỡ | `architect` quy ước; `frontend-expert` cấu hình |
| Thủ tục chép từ NXT và lượt thay — chưa có | Mục mới ở [`05-component-library.md`](../wiki-core/fe/05-component-library.md): các bước, điều chỉnh của quyết định 7, dòng nguồn gốc, nội dung một lượt thay; một dòng trỏ trong `.claude/agents/frontend-expert.md` | Bước 2.0 | `architect`; phiên chính sửa `.claude/` |
| Mục lục component — `docs/Design/COMPONENTS.md:105`; spec phải có gì — `docs/Design/CLAUDE.md:185` | Bảng đối chiếu entry point NXT ↔ component, cột *thay cho*, commit mốc; dòng nguồn gốc, mục độ lệch | Bước 2.0 | `design-expert` |
| `platform/` — `docs/quy-uoc/fe-architecture.md:167`; F56 — `docs/RULES-FE.md:68` | Dòng `platform/trung-bay/`, chỉ bản dev; ngoại lệ có tên cho trang | Lô gỡ | `architect` |
| Mã PrimeNG — lệnh 1; lớp bọc dưới `src/FE/src/app/shared/ui/`; `src/FE/src/styles/_thu-vien.scss`; `src/FE/src/styles/styles.scss`, chuỗi `primeicons/primeicons.css`; icon — lệnh 4 | Gỡ theo quyết định 9; ba gói gỡ khỏi `package.json` và lock; nơi dùng chuyển | Lô gỡ | `frontend-expert` |
| Spec component của các entry point trong lô — `docs/Design/Components/` | Viết đè hay tạo mới; spec cũ khác tên rút theo `docs/Design/COMPONENTS.md:337`; spec màn gọi tên component cũ sửa theo | Lô gỡ · lượt thay | `design-expert`; phiên chính sửa link |
| Neo `file:dòng` và phép đo trong `src/FE/e2e/`; tệp chọn DOM PrimeNG — lệnh 2 | Sửa theo spec mới; thêm ca của trang trưng bày | Lô gỡ · lượt thay | `test-engineer` |
| F5 — `docs/RULES-FE.md:21`; allowlist — `docs/wiki-core/fe/05-component-library.md:66`; dòng sổ — `docs/OWNERSHIP.md:93`; lệnh — `docs/wiki-core/fe/trien-khai/05-gate.md:358` | *Hết áp dụng*; section, canary `scripts/tests/fe-gate-f5.test.sh`, bảng, dòng sổ gỡ | Lô gỡ | `architect`; `test-engineer` |
| F24 — `docs/RULES-FE.md:42`; zone — `docs/quy-uoc/fe-architecture.md:661`; ca F1 `core/` → `shared/ui/` — `docs/RULES-FE.md:17` | F24 *Hết áp dụng*, gỡ zone và ca F24 của `scripts/tests/fe-lint-f35.test.sh`; ca F1 chuyển sang `shared/components/` | Lô gỡ | `architect`; `test-engineer` |
| F29 — `docs/RULES-FE.md:47`; `docs/wiki-core/fe/trien-khai/05-gate.md:515`; `docs/OWNERSHIP.md:134`, `:135` | *Hết áp dụng*; gỡ section, `scripts/tests/fe-gate-f29.test.sh`, §8.12, hai dòng sổ | Lô gỡ | `architect`; `test-engineer` |
| F62 — `docs/RULES-FE.md:74`; F65 — `docs/RULES-FE.md:77` | *Hết áp dụng*; ca spec đi cùng lớp bọc | Lô gỡ | `architect` |
| F63 — `docs/RULES-FE.md:75` | Giữ khối `@media` toàn cục, bỏ vế `safe` | Lô gỡ | `architect` |
| F11 — `docs/RULES-FE.md:27`; ca canary `scripts/tests/fe-gate-f11.test.sh`, chuỗi `shared/ui/ nằm ngoài phạm vi câu luật F11` | Giữ luật; xét lại ca đó | Lô gỡ | `test-engineer` |
| Sơ đồ `shared/` — `docs/quy-uoc/fe-architecture.md:140`, `:141`, `:151`; `core/` — `docs/quy-uoc/fe-architecture.md:120`, `:121` | Gỡ `ui/` và chiều import giữa hai tầng; bỏ preset PrimeNG; toast theo bản mới | Lô gỡ | `architect` |
| Bọc PrimeNG — `docs/quy-uoc/fe-ui-conventions.md:35`, `:164`, `:188`, `:353`; kiểu và icon — `docs/quy-uoc/fe-ui-conventions.md:716`, `:736`; `docs/quy-uoc/fe-ui-conventions-chua-thi-cong.md:117`; `docs/wiki-core/fe/ly-do/fe-ui-conventions.md:43`, `:127` | §2 thành luật bọc thư viện chuyên dụng chung; §4.4 gỡ; §9 kiểu của component mới | Lô gỡ | `architect` |
| `docs/wiki-core/fe/01-core-components.md:46`, `:47`, `:49`; `docs/wiki-core/fe/05-component-library.md:38`, `:90`; `docs/wiki-core/fe/06-testing-strategy.md:299` | Viết theo một tầng | Lô gỡ | `architect` |
| Ánh xạ token sang thư viện — `docs/wiki-core/fe/04-design-token-system.md:173`, `:188`, `:218` | §7.1 gỡ; §7, §7.2 viết lại theo ADR bước 0.3 | Lô gỡ | `architect` |
| `docs/wiki-core/fe/08-i18n.md:46`, `:244`; `docs/wiki-core/fe/12-charting.md:70`; `docs/wiki-core/fe/15-accessibility.md:237`; `docs/wiki-core/fe/trien-khai/05-gate.md:502` | Bỏ câu nhắc PrimeNG; biểu đồ chờ TK-D8 và ADR thư viện | Lô gỡ | `architect` |
| Nhịp nâng — `docs/wiki-core/fe/16-nen-tang-va-nang-cap.md:55`, `:92` | §3 viết lại; hàng riêng PrimeNG ở §4.1 thành bài học ở `docs/audit/` nếu còn giá trị, rồi gỡ (D24) | Lô gỡ | `architect` |
| Mục lục — `docs/README.md:48`; `docs/quy-uoc/README.md:79`, `:101` | Bỏ *bọc PrimeNG* | Lô gỡ | `architect` |
| `.claude/agents/frontend-expert.md:4`, `:42`, `:71` | Chỉ sửa trỏ đường — `.claude/CLAUDE.md` §3 | Lô gỡ | phiên chính |
| Khu Design — `docs/Design/COMPONENTS.md:189`, `:228`, `:252`, `:317`; `docs/Design/CLAUDE.md:28`, `:199`, `:210`; `docs/Design/DESIGN.md:56`, `:578`, `:719`; `docs/Design/Icons.md:24`; `docs/Design/Templates/Icons.md:107` | Gỡ phần PrimeNG, giá trị Nền `bọc PrimeNG`, bảng `thuVienUi`; token, thang lớp chồng, icon theo ADR bước 0.3 | Lô gỡ | `design-expert` |
| Sáu spec TK-D8 | Rút theo `docs/Design/COMPONENTS.md:337` | Lô gỡ | `design-expert`; phiên chính sửa link |
| Dòng trạng thái ADR — mục *ADR cũ* | Đổi theo cột *Ở lô gỡ PrimeNG* | Lô gỡ | `architect` |
| Spec component còn lại — `docs/Design/Components/` | Viết đè hay tạo mới, spec cũ rút | Lượt thay (pha 3) | `design-expert` |
| `AuthCard`, `Footer` — `docs/Design/Components/AuthCard.md`, `docs/Design/Components/Footer.md`; khung — `docs/Design/Screens/00-khung-ung-dung.md`; đăng nhập — `docs/Design/Screens/01-dang-nhap.md` | Viết lại tại chỗ — quyết định 12 | Pha 4 | `design-expert` |
| F27 — `docs/RULES-FE.md:45`; `scripts/fe-gate.sh`, chuỗi `section "F27 - platform/shell` | Viết lại theo app-shell | Pha 4 | `architect`; `test-engineer` |
| Spec màn còn lại dưới `docs/Design/Screens/` | Viết lại hay ghép theo TK-D12, mỗi đợt màn một lượt | Pha 6 | `design-expert` |
| F64 — `docs/RULES-FE.md:76`; D26 — `docs/RULES-FE.md:32` | Giữ; D26 áp cho date-picker mới | — | — |

## Việc thi công

**Điều kiện trước pha 2:**

1. Người dùng chấp nhận **ADR bước 0.3** — lô gỡ thi công phần token, theme, font, icon của ADR đó.
2. Đợt Vitest đóng — mọi lệnh *Tiêu chí xong* của ADR-0130 PASS, theo quyết định 9 của nó.
3. **Người dùng commit và đẩy repo NXT lên remote.** Hôm nay nhiều entry point chưa từng được commit (lệnh 8), trong đó có ba entry point lô gỡ cần. Commit mốc chốt sau bước này, và lệnh 6 chạy lại ở commit đó để chốt bao đóng của lô.

Mỗi lượt agent chạm `core-paths` kết thúc báo cáo bằng `CẦN CORE-REVIEW: FE`. Không việc nào của pha sau bắt đầu trước khi người dùng duyệt mốc của pha trước (TK-D11).

**Pha 1 — Vitest.** [ADR-0130](0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md), đang thi công.

**Pha 2 — lô gỡ PrimeNG, mốc duyệt 1.**

- **2.0 — `architect`, trước tệp mã đầu tiên.** Các hàng *Bước 2.0* của *Bảng chuyển tiếp*, gồm hai checklist của quyết định 17, 18. Một dòng nhật ký ghi: bao đóng của lô ở commit mốc, thứ tự dựng của quyết định 9, chia tệp cho các agent song song — tệp chung mỗi tệp một chủ.
- **2.0b — `test-engineer`, khi PrimeNG còn cài.** Danh sách hành vi của mọi component lô gỡ xoá (quyết định 17); ca ghim còn thiếu, xanh trên bản cũ. `core-reviewer` FE; người dùng commit riêng.
- **2.1 — lô, nhiều agent song song theo thứ tự của quyết định 9:**
  - `frontend-expert`: gỡ, dựng nền theo ADR bước 0.3, chép component theo checklist API, chuyển nơi dùng theo khu, trang trưng bày.
  - `design-expert`: spec theo checklist API, phân loại từng mục của danh sách hành vi, rút spec.
  - `test-engineer`: cổng, canary, lưới, ca axe của trang trưng bày.
  - `architect`: luật, quy ước, wiki.
  - Phiên chính: link và trỏ đường trong `.claude/`.
  - Không commit khi chưa xanh.
- **2.2 — xong lô:** *Tiêu chí của lô gỡ PrimeNG* (quyết định 13) PASS; người dùng commit **một** lần.
- **Mốc 1:** người dùng duyệt trên trang trưng bày, so cạnh trang docs của NXT, và trên các màn thật, ở sáng và tối. Chưa duyệt thì không sang pha 3.

**Pha 3 — các entry point còn lại, theo nhóm NXT.** Mỗi lượt thay: danh sách hành vi và ca ghim, spec, mã, xoá component cũ, chuyển nơi dùng, test, trang trưng bày, lưới, cổng, `core-reviewer`, người dùng duyệt mục bỏ có chủ đích nếu có, người dùng commit.

**Pha 4 — khung ứng dụng và đăng nhập, mốc duyệt 2.** Lượt thay `Sidebar`, `Topbar` bằng app-shell; `AuthCard`, `Footer` viết lại tại chỗ; màn khung và màn đăng nhập dựng lại; F27 viết lại cùng lượt.

**Pha 5 — danh sách tính năng BE.** `architect` lập trong giới hạn TK-D6; người dùng duyệt trọn danh sách một lần. Mỗi tính năng một ADR hay một lần sửa hợp đồng.

**Pha 6 — màn theo đợt, mốc duyệt 3 mỗi đợt.** BE của đợt xanh trước FE; `design-expert` viết hay ghép spec màn; `frontend-expert` dựng lại màn theo pattern NXT; `test-engineer` viết lại spec lưới của màn. Cuối pha: *Tiêu chí xong của cả đợt* ở quyết định 13.

**Pha 7 — quét tài liệu cuối, chỉ khi cần.** Chạy lại lệnh cuối của *Tiêu chí của lô gỡ PrimeNG*. Tệp nào còn nhắc PrimeNG như hiện trạng thì sửa; không còn thì pha này rỗng.

## Liên quan

- [`0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md`](0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md) — đợt Vitest, điều kiện trước pha 2, chạy test từng phần, luật spec áp cho test chép từ NXT.
- [`0028-toolchain-fe-va-ke-hoach-nang-cap.md`](0028-toolchain-fe-va-ke-hoach-nang-cap.md) quyết định 1, 7 — thư viện UI, không alias.
- [`0078-cot-nen-giu-quyen-quyet-thu-muc-button-va-input-doi-sang-shared-components.md`](0078-cot-nen-giu-quyen-quyet-thu-muc-button-va-input-doi-sang-shared-components.md) — cột *Nền* quyết thư mục; component mới là `tự dựng`.
- [`0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md`](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) — lưới đo mỗi lượt thay và quét axe trang trưng bày.
- [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §10 — khối `core-paths`, không sửa.
- [`../Design/COMPONENTS.md`](../Design/COMPONENTS.md) §8 — thủ tục rút spec.
- [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) — hai tầng `shared/` hôm nay; tệp chủ của thủ tục chép, lượt thay, checklist ngang chức năng và checklist API.
- [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.2 — mục `CHANGELOG.md` cho thay đổi phá vỡ API.
