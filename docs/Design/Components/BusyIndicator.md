---
kind: luat
scope: core
verified: chua-doi-chieu
---

# BusyIndicator

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Component dùng chung `core-busy-indicator` (phiên chính chốt theo uỷ quyền 11/11, [`Skeleton.md`](./Skeleton.md) *Cần chốt* 5), đối chiếu với mã lô 1 và lô 2 ngày 2026-11-12. Hình thức theo spec này là **vòng quay** ([`../DESIGN.md`](../DESIGN.md) §7); mã đã vẽ vòng quay (đọc mã 2026-11-16, các hàng đầu bảng). Chưa ai đối chiếu trọn tệp nên `verified:` giữ `chua-doi-chieu`; còn lại: lớp phủ của [`ObjectPage.md`](./ObjectPage.md), chữ cạnh vòng quay ở combobox.

| Có thật hôm nay (đọc mã 2026-11-12) | Sẽ thành |
| --- | --- |
| Lớp, selector, năm input, host: `src/FE/src/app/shared/components/busy-indicator/busy-indicator.component.ts`, chuỗi `selector: 'core-busy-indicator'`, chuỗi `export class CoreBusyIndicator`, chuỗi `readonly busy = input(false, { transform: booleanAttribute });`. Tên lớp theo khuôn `Core*`; spec đã đổi theo mã — *Lịch sử quyết định* | — |
| Trễ hiện: hẹn giờ riêng của component, chuỗi `this.hen = setTimeout(() => this.shown.set(true), delay);` — không dùng `deferredLoading()` vì hàm nhận `delay` lúc dựng, còn `delay` ở đây là input đổi được | — |
| `aria-busy` lên vùng chứa ngay khi `busy` bật: chuỗi `vung.setAttribute('aria-busy', 'true');`; chặn bàn phím bằng `inert` lên phần tử anh em, trả focus khi tắt: chuỗi `con.inert = true;`, chuỗi `truoc.focus();` | — |
| Hình vòng quay, hai cỡ | **Có** (đọc mã 2026-11-16): `src/FE/src/app/shared/components/busy-indicator/busy-indicator.component.scss`, chuỗi `.core-busy-indicator__spinner {`, chuỗi `@keyframes core-busy-spin`, chuỗi `:host([data-size='md']) .core-busy-indicator__spinner {`; `busy-indicator.component.html`, chuỗi `data-core-loop`. Không còn chuỗi `core-busy-small` | — |
| Đường kính đọc token qua partial: `src/FE/src/app/shared/components/busy-indicator/_token.scss`, chuỗi `$size-md: var(--core-busy-indicator-size-md, var(--core-size-icon-md));`, chuỗi `$size-lg: var(--core-busy-indicator-size-lg, var(--core-size-icon-lg));` (đọc mã 2026-11-16) | Chốt cỡ ở *Cần chốt* 1 |
| Trợ năng: `busy-indicator.component.html`, chuỗi `role="progressbar"`, chuỗi `[attr.aria-label]="label() ?? ('chung.dangBan' \| translate)"`, chuỗi `[attr.aria-valuetext]="'chung.vuiLongCho' \| translate"`, chuỗi `[attr.tabindex]="variant() === 'overlay' ? 0 : null"`; khoá có ở `src/FE/public/i18n/vi.json` — chuỗi `"dangBan": "Bận"`, chuỗi `"vuiLongCho": "Vui lòng chờ"` (đọc mã 2026-11-12) | — |
| Giảm chuyển động: phần tử vòng quay mang `data-core-loop` nên khỏi khối giảm chuyển động toàn cục — `src/FE/src/styles/styles.scss`, chuỗi `*:not([data-core-loop], [data-core-loop] *)`; thời lượng một vòng khi giảm chuyển động ở `src/FE/src/styles/sinh-chuyen-dong.css`, chuỗi `--core-motion-duration-loop: var(--core-duration-1200);` (đọc mã 2026-11-16) | — |
| Harness: `busy-indicator.harness.ts`, chuỗi `export class BusyIndicatorHarness`, chuỗi `async getValueText()`; ca kiểm: `busy-indicator.component.spec.ts` | — |
| Nơi dùng thật: combobox sinh, `src/FE/src/app/shared/components/combobox/src/combobox.ts`, chuỗi `<core-busy-indicator`; lớp phủ của ma trận phân quyền (đọc 2026-11-16), `src/FE/src/app/platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.html`, chuỗi `<core-busy-indicator [busy]="dangTai()" />`; biến thể `inline` chưa nơi dùng sau khi `data-table` gỡ (`grep -rn 'variant="inline"' src/FE/src/app --include=*.html` không in dòng nào của chỉ báo bận) | Lớp phủ của `ObjectPage` — chưa nơi dùng (`grep -rln '<core-busy-indicator' src/FE/src/app` không in tệp nào của `object-page`) |
| Không gắn chữ thấy được cạnh vòng quay (hàng 69 bảng dịch) | **Chưa ở combobox** (đọc mã 2026-11-16): `src/FE/src/app/shared/components/combobox/src/combobox.ts`, chuỗi `<core-busy-indicator class="core-combobox__busy"` rồi chuỗi `{{ t().loading }}` — dòng thông điệp của popup vẽ vòng quay kèm chữ tải | Chờ *Cần chốt* 5 — `frontend-expert` nếu bỏ chữ |

**Nền:** tự dựng, HTML và CSS thuần — một vòng quay chạy hoạt ảnh CSS, một lớp phủ tuyệt đối; không CDK. Trễ hiện là hẹn giờ riêng của component, cùng giá trị mặc định với `deferredLoading()` của [`Skeleton.md`](./Skeleton.md) — không dùng lại hàm đó vì `delay` ở đây là input đổi được, hàm nhận giá trị lúc dựng.

**Mốc nguồn:** HIG `progress-indicators` — macOS: vòng quay; `loading` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "vòng quay của nút đang tải" và "mờ thân lưới khi tải trang kế"; token: nhóm `--core-busy-indicator-*`.

---

## Mục đích

Báo một vùng **đang chờ dữ liệu** bằng một vòng quay, chặn thao tác trong vùng đó, và chỉ hiện khi chờ lâu quá một giây.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Bảng, danh sách tải lại hay tải trang kế — thân mờ kèm vòng quay trên thân bảng ([`Table.md`](./Table.md) mục *Trạng thái*) | 🛑 Lần tải đầu của thẻ, bảng, lưới → khung giữ chỗ [`Skeleton.md`](./Skeleton.md) (người dùng chốt 2026-11-13) |
| Trang chi tiết đang tải ([`ObjectPage.md`](./ObjectPage.md)) — skeleton hay vòng quay: [`Skeleton.md`](./Skeleton.md) *Cần chốt* 7 | 🛑 Nút đang gửi → trạng thái `loading` của [`Button.md`](./Button.md) |
| Nút đang chờ — vòng quay trong nút ([`Table.md`](./Table.md) mục *Khung*) | 🛑 Đo được tiến độ → [`Progress.md`](./Progress.md) |
| | 🛑 Tải xong mà rỗng hay lỗi → [`EmptyState.md`](./EmptyState.md), [`Alert.md`](./Alert.md); chỉ báo bận **không bao giờ** là trạng thái cuối |

## Biến thể

| Biến thể | Là gì | Dùng khi |
| --- | --- | --- |
| `overlay` — **mặc định** | Lớp phủ tuyệt đối trên vùng chứa, vòng quay ở giữa, chặn chuột và bàn phím vào vùng; thân vùng mờ `--core-opacity-busy` | Bảng, trang chi tiết |
| `inline` | Chỉ vòng quay, nằm trong dòng chữ, không lớp phủ | Trong nút, trong một ô nhỏ |

## Kích thước

| Cỡ | Đường kính vòng quay — token | Dùng khi |
| --- | --- | --- |
| `md` | `--core-busy-indicator-size-md` (mặc định `--core-size-icon-md`) | `inline`, vùng nhỏ |
| `lg` — **mặc định** của `overlay` | `--core-busy-indicator-size-lg` (mặc định `--core-size-icon-lg`) | Bảng, trang |

Hai cỡ khác nhau ở đường kính; nét vòng `--core-size-icon-stroke`. Bản xem trước chỉ có một vòng nhỏ trong nút — hai bậc này là suy ra từ bậc icon, *Cần chốt* 1.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Ẩn khi `busy` là `false`. `busy` bật: chờ `delay` (mặc định **1000 ms**) rồi mới hiện; thân vùng mờ về `--core-opacity-busy` trong `--core-motion-duration-normal`; vòng quay tuyến tính một vòng `--core-motion-duration-loop`, chỉ `transform` | Có |
| `hover` | **Không áp dụng.** Chỉ báo không tương tác | — |
| `focus-visible` | Lớp phủ `overlay` nhận focus khi vùng bên dưới đang giữ focus để bàn phím không lọt vào vùng bị chặn: vòng focus `--core-focus-ring-width`, `--core-focus-ring-color`. `inline` không nhận focus | Có, chỉ `overlay` |
| `active` | **Không áp dụng.** | — |
| `disabled` | **Không áp dụng.** | — |
| `loading` | Chính là trạng thái hiện của component | Có |
| `error` | **Không áp dụng.** Lỗi do vùng chứa vẽ sau khi `busy` tắt | — |
| `empty` | **Không áp dụng.** | — |

## Token dùng

Token riêng của chỉ báo bận, mặc định đọc ở `_token.scss` ([`../DESIGN.md`](../DESIGN.md) §6.5):

| Nhóm | Token |
| --- | --- |
| Màu vòng | `--core-busy-indicator-color` — mặc định `currentColor` (vòng lấy màu chữ của nơi đặt, như vòng trong nút của bản xem trước) |
| Đường kính | `--core-busy-indicator-size-md`, `--core-busy-indicator-size-lg` |

Ngữ nghĩa dùng thẳng: `--core-opacity-busy` (mờ thân vùng), `--core-motion-duration-loop`, `--core-motion-duration-normal`, `--core-size-icon-md`, `--core-size-icon-lg`, `--core-size-icon-stroke`, `--core-focus-ring-width`, `--core-focus-ring-color`. Token nhịp cũ của ba chấm (`--core-busy-indicator-duration-*`, `-ease`, `-fade-*`) và `--core-color-bg-busy` gỡ ở lượt W4 ([`../DESIGN.md`](../DESIGN.md) §12.5).

## Responsive

Không có ngưỡng riêng: lớp phủ phủ đúng vùng chứa ở mọi bề rộng; vòng quay luôn ở giữa vùng.

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Vùng bị chặn | Vùng chứa mang `aria-busy="true"` **ngay khi** `busy` bật — không đợi chỉ báo hiện sau `delay` |
| Tên | Lớp phủ `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax="100"`; `aria-label` = câu của khoá `chung.dangBan` ("Bận") hay chuỗi nơi dùng truyền ở `label`; `aria-valuetext` = câu của khoá `chung.vuiLongCho` ("Vui lòng chờ") |
| Vòng quay | `aria-hidden="true"` |
| Bàn phím | `overlay` chặn `Tab` vào phần tử bên dưới trong lúc hiện (`inert`); vùng đang giữ focus thì focus chuyển lên lớp phủ; tắt thì trả focus về phần tử đã giữ trước đó nếu nó còn. Lớp phủ `overlay` mang `tabindex="0"`; `inline` không `tabindex` |
| Giảm chuyển động | Theo cài đặt hệ điều hành: vòng quay **chậm lại** theo `--core-motion-loop-duration-reduced`, không dừng — chỉ báo bận là chuyển động mang thông tin, đứng yên thì trông như treo (hàng 24 bảng dịch, luật web LW4; [`../DESIGN.md`](../DESIGN.md) §7, *Giảm chuyển động*) |

## API

Lớp `CoreBusyIndicator`, selector `core-busy-indicator`, thư mục `src/FE/src/app/shared/components/busy-indicator/` — tên tệp theo [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5. Kiểu xuất cùng tệp: `CoreBusyIndicatorVariant`, `CoreBusyIndicatorSize`. Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; không `input.required`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Không áp dụng | Vòng quay là hình, không có thân hay ô do nơi dùng quyết |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control form |
| 4 | `input()`, `model()`, `output()` | Có | Toàn `input()` (`busy`, `variant`, `size`, `delay`, `label`); không `model()`, không `output()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | `chung.dangBan`, `chung.vuiLongCho` — bảng khoá dưới |
| 6 | Token tầng component | Có | `--core-busy-indicator-color`, `-size-md`, `-size-lg` |
| 7 | Harness | Có | `BusyIndicatorHarness` — dưới bảng khoá |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input, khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2) |

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `busy` | `input` | `boolean` | `false` | Bật thì bắt đầu đếm `delay` |
| `variant` | `input` | `'overlay' \| 'inline'` | `'overlay'` | Bảng *Biến thể* |
| `size` | `input` | `'md' \| 'lg'` | `'lg'` | Bảng *Kích thước* |
| `delay` | `input` | `number` | `1000` | Mili giây chờ trước khi hiện |
| `label` | `input` | `string \| null` | `null` | Tên truy cập (`aria-label`), chuỗi đã dịch; `null` thì khoá `chung.dangBan`. `aria-valuetext` luôn là khoá `chung.vuiLongCho` |

| Khoá | Câu | Ghi chú |
| --- | --- | --- |
| `chung.dangBan` | Bận | Tên truy cập mặc định. **Đã có** ở `vi.json` |
| `chung.vuiLongCho` | Vui lòng chờ | `aria-valuetext`. **Đã có** ở `vi.json`. Khoá riêng, không dùng `chung.dangTai` ("Đang tải…" — chữ chung của khung giữ chỗ, dòng đang tải), vì hai câu nói hai điều khác nhau |

Harness: `BusyIndicatorHarness` — `isShown()`, `getLabel()`, `getValueText()`; đồng hồ giả tiến quá `delay` mới đo (ADR-0130).

## Ngoại lệ so với nguồn hình thức

Không có. Chuẩn đo là `progress-indicators` — macOS đã dịch theo [`../DESIGN.md`](../DESIGN.md) §1.2: hàng 69 (vòng quay cho việc chưa biết tổng, không chữ thấy được, tên qua `aria-label`), hàng 24 (chậm lại khi giảm chuyển động, không đứng yên), hàng 70 (lần tải đầu hiện khung giữ chỗ, tải lại giữ nội dung cũ mờ `--core-opacity-busy`). Trễ hiện một giây là điểm HIG `loading` khác hiện trạng — đã thành luật web LW14 (hàng 75 của bảng dịch, [`Skeleton.md`](./Skeleton.md) *Cần chốt* 8, người dùng giữ 2026-11-16), chung cho cả hai component; không lặp thành hàng ngoại lệ ở đây.

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước hay vị trí của component liền kề: lớp phủ tuyệt đối phủ đúng vùng chứa, vòng quay ở giữa vùng, `inline` giữ chỗ bằng đường kính cố định; thân vùng chỉ đổi `opacity`. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, chuyển động chỉ trên `transform` và `opacity`. Ngân sách DOM: không áp dụng — một vòng quay và một lớp phủ.

## Do / Don't

- ✅ Bật `aria-busy` ngay; để chỉ báo tự trễ một giây.
- ✅ Một chỉ báo cho mỗi vùng đang chờ; vùng con không chồng thêm chỉ báo.
- ❌ Không chồng vòng quay lên khung giữ chỗ cùng vùng: lần tải đầu dùng skeleton, tải lại dùng vòng quay.
- ❌ Không để chỉ báo bận là trạng thái cuối khi tải lỗi hay rỗng.
- ❌ Không gắn chữ thấy được cạnh vòng quay ("Đang tải…"): tên cho trình đọc màn hình là `aria-label`, không là chữ vẽ ra (hàng 69 bảng dịch).

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đường kính và màu vòng ở ngôn ngữ mới.** Bản xem trước chỉ có vòng nhỏ trong nút (màu chữ hiện hành); không có vòng cho lớp phủ. Spec lấy `md`, `lg` từ bậc icon `--core-size-icon-md`, `--core-size-icon-lg` và màu `currentColor`. Khuyến nghị: giữ; đổi khi người dùng xem lớp phủ thật ở mốc duyệt mắt sau W4 | Người dùng |
| 2 | Đã đóng 2026-11-12 — mã đã khớp: `aria-label` "Bận" (khoá `chung.dangBan`), `aria-valuetext` "Vui lòng chờ" (khoá `chung.vuiLongCho`), lớp phủ `tabindex="0"` | — |
| 3 | Đã đóng 2026-11-12 (phiên chính chốt theo uỷ quyền 2026-11-12): không vẽ khối thẻ quanh vòng; không thêm cỡ thứ ba cho vùng lớn | — |
| 4 | Câu "Vui lòng chờ" nằm ở khoá mới `chung.vuiLongCho`, tách khỏi `chung.dangTai` ("Đang tải…"), thay vì đổi câu của `chung.dangTai`: khoá sau còn dùng ở khung giữ chỗ, dòng đang tải của combobox, thẻ, màn trang chủ, người dùng — nhiều spec ghi "Đang tải…". Nếu muốn một khoá một câu cho mọi nơi thì phải đổi cả các spec đó | Phiên chính |
| 5 | **Chữ cạnh vòng quay ở combobox và chặn thao tác trong vùng.** (a) Popup của combobox vẽ vòng quay kèm chữ tải — `progress-indicators` — macOS: không gắn nhãn cho vòng quay; hàng 69. Đề xuất: bỏ chữ thấy được, giữ tên `aria-label` cho trình đọc màn hình. (b) `overlay` chặn chuột và bàn phím trong vùng; `loading` khuyên để người dùng làm việc khác trong lúc chờ — vùng bị chặn chỉ là vùng chứa, phần còn lại của ứng dụng dùng được. Đề xuất: giữ (b) **Trạng thái 2026-11-16: mặc định theo đề xuất (bỏ chữ thấy được cạnh vòng quay, giữ tên `aria-label`; giữ chặn thao tác trong vùng chứa), người dùng chưa duyệt riêng** — chưa là quyết định cuối. | Người dùng |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Không có component chỉ báo bận; bảng dùng hàng giữ chỗ và độ mờ → component dùng chung `core-busy-indicator` | Fiori `BusyIndicator`; phiên chính chốt theo uỷ quyền 11/11 ([`Skeleton.md`](./Skeleton.md) *Cần chốt* 5) |
| 2026-11-11 | Lớp `core.fiori` đọc thẳng tham số Horizon → đọc token `--core-busy-indicator-*`, `--core-color-bg-busy`, `--core-focus-ring-*` | Phiên chính chốt theo uỷ quyền: lớp `core.fiori` chỉ đọc `--core-*` ([`../DESIGN.md`](../DESIGN.md) §10 câu 23) |
| 2026-11-11 | *Cần chốt* 2 — chưa có dòng ở mục lục → dòng ở `COMPONENTS.md` §3.1 bảng component riêng và §3.2, tầng 0 | Mục lục là cổng của screen spec; dòng đã thêm cùng lượt lô 0b |
| 2026-11-12 | Spec ghi lớp `BusyIndicatorComponent` → `CoreBusyIndicator` | Mã lô 1 đã về với khuôn `Core*` vì combobox sinh gọi tới; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Cỡ `md` ghi chung hoạt ảnh với `lg` → hoạt ảnh nhỏ của Fiori, chỉ chấm giữa; ghi rõ mã đã dựng đúng | `BusyIndicator.less` base, `.sapUiLocalBusyIndicatorAnimSmall`; `BusyIndicatorUtils.js` dùng nó cho cỡ `Small` |
| 2026-11-12 | Cỡ chấm `lg` neo `SizeBig: 2rem` → cỡ Horizon: `.sapUiLocalBusyIndicatorSizeBig` về `@_sap_ui_core_LocalBusyIndicator_SizeMedium` (`1rem`); hàng `--core-busy-indicator-size-lg` của bảng ánh xạ đổi theo, ghim đổi cùng lượt | Fiori Horizon quyết (thứ bậc [`../CLAUDE.md`](../CLAUDE.md) §5); tệp `sap_horizon/BusyIndicator.less` của bản ghim; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Nền: dùng lại `deferredLoading()` → hẹn giờ riêng của component | `delay` là input đổi được, hàm nhận giá trị lúc dựng; hẹn giờ riêng đúng luật của Fiori `busyIndicatorDelay`. Ghi lại hiện trạng của mã vì luật không đổi |
| 2026-11-12 | Khoá của tên truy cập mặc định: `chung.dangTai` ("Vui lòng chờ", ghi sai chỗ) → khoá riêng `chung.vuiLongCho`; câu lấy `BUSY_TEXT` bản vi OpenUI5 1.154 | `chung.dangTai` đã có giá trị "Đang tải…" ở `vi.json` và ở nhiều spec ([`AppShell.md`](./AppShell.md), [`Card.md`](./Card.md), [`Combobox.md`](./Combobox.md)); một khoá không mang hai câu. Phiên chính chốt theo uỷ quyền 2026-11-12 — *Cần chốt* 4 |
| 2026-11-12 | Lớp phủ: một `aria-label` "Vui lòng chờ", `tabindex="-1"` → như Fiori: `aria-label` "Bận" (khoá mới `chung.dangBan`), `aria-valuetext` "Vui lòng chờ", `aria-valuemin`/`aria-valuemax`, `tabindex="0"`; cỡ `lg` mặc định token `1rem` đã ở mã. Đóng *Cần chốt* 2 | Theo Fiori (`BusyIndicatorUtils.js` § `addAriaAttributes`) — không còn lý do giữ chỗ lệch thành ngoại lệ `tro-nang`. Mã lô 2 đã dựng; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | *Cần chốt* 3 — cỡ thứ ba vẽ khối thẻ cho vùng lớn → **không vẽ**; `lg` ứng với `Medium` | `sap.m.Table` dùng cỡ `Medium`, không khối. Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | Ba chấm hoạt ảnh Fiori, nhịp `--core-busy-indicator-duration-*`, nền lớp phủ `--core-color-bg-busy` → vòng quay `--core-motion-duration-loop`, thân vùng mờ `--core-opacity-busy`; dòng *Nguồn gốc*, *Mốc Fiori*, bảng *Ngoại lệ so với Fiori* → *Mốc nguồn*, *Ngoại lệ so với nguồn hình thức* | ADR-0143: Fiori thôi là nguồn; [`../DESIGN.md`](../DESIGN.md) §7 |
| 2026-11-16 | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG `progress-indicators`, `loading`; chậm lại khi giảm chuyển động nêu token `--core-motion-loop-duration-reduced`; thêm quy tắc không chữ cạnh vòng quay (hàng 69) | ADR-0153 quyết định 11, 12; hàng 24, 69 bảng dịch |
| 2026-11-16 (lượt sau) | Trễ hiện một giây: điểm HIG khác hiện trạng chờ chốt → giữ, luật web LW14 (bảng dịch hàng 75); `Cần chốt` 5 ghi trạng thái mặc định theo đề xuất | Người dùng chốt trễ hiện ngày 2026-11-16 |
