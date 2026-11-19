---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Tag

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã `Tag` đã về ngày 2026-11-12 (lô 2, đọc mã): hai component `core-tag`, `core-badge`, thay `Badge` cũ ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10); mã chịu mọi luật như mã viết tay ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 8). Spec `Badge` đã rút ngày 2026-11-10 theo [`../COMPONENTS.md`](../COMPONENTS.md) §8. Chưa có người mở tệp này ra đối chiếu trọn với mã nên `verified:` giữ `chua-doi-chieu`. Nhãn còn `🚧` vì nợ ở cột *Còn nợ → sẽ thành*: hình viên thuốc nền nhạt chưa về mã, chưa harness, `CHANGELOG.md` chưa ghi.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-12) | Còn nợ → sẽ thành |
| --- | --- | --- |
| Hai lớp và selector | `src/FE/src/app/shared/components/tag/src/tag.ts`, chuỗi `selector: 'core-tag'`, chuỗi `export class CoreTag`, chuỗi `selector: 'core-badge'`, chuỗi `export class CoreBadge`; xuất từ `src/FE/src/app/shared/components/tag/public-api.ts` | Không còn nợ |
| `core-tag` — năm tông, icon mặc định theo tông, xuống dòng | `src/FE/src/app/shared/components/tag/src/tag.ts`, chuỗi `export type CoreTone = 'none' \| 'info' \| 'success' \| 'warning' \| 'danger';`, chuỗi `const TONE_ICON`, chuỗi `readonly tone = input<CoreTone>('none');`, chuỗi `readonly icon = input<CoreIconName \| null \| undefined>(undefined);`; `src/FE/src/app/shared/components/tag/src/tag.css`, chuỗi `overflow-wrap: break-word;` | Không còn nợ |
| Hình viên thuốc nền nhạt theo spec này (ADR-0143) | Chưa về: `src/FE/src/app/shared/components/tag/src/tag.css`, chuỗi `no fill, no pill, no padding` — hình chữ màu không nền | **Nợ FE W4** — viết lại hình thức theo spec này |
| `inverted` | **Có ở mã.** `src/FE/src/app/shared/components/tag/src/tag.ts`, chuỗi `readonly inverted = input(false, { transform: booleanAttribute });`, chuỗi `'[attr.data-inverted]': 'inverted() \| null',`; hình: `src/FE/src/app/shared/components/tag/src/tag.css`, chuỗi `.core-tag[data-inverted] {`. Màn chi tiết người dùng dùng (đọc spec màn `10`) | **Nợ FE W4:** vẽ như tag thường (người dùng chốt 2026-11-13) |
| Không tương tác | `src/FE/src/app/shared/components/tag/src/tag.spec.ts`, ca `coloured text only: no fill, no pill, no padding; wraps like text and is never a tab stop` | **Nợ FE W4:** phép đo hình chữ màu không nền đổi theo spec này |
| Style | `src/FE/src/app/shared/components/tag/src/tag.css`, chuỗi `@layer core.components`; tag đọc `--core-tag-<tông>-text` và `--core-tag-<tông>-dot` (màu icon), tông `none` đọc `--core-tag-neutral-*`; badge đọc `--core-badge-*` | Tên token khác bảng *Token dùng* — *Cần chốt* 6 |
| Harness | **Không có** — entry point sinh không mang harness (`grep -rln TagHarness src/FE/src/app` không in tệp nào) | **Nợ FE:** harness mã riêng theo mục *Harness*, hay gỡ mục đó — *Cần chốt* 6 |
| Mặc định tông của `core-badge` | `src/FE/src/app/shared/components/tag/src/tag.ts`, chuỗi `readonly tone = input<'danger' \| 'neutral' \| 'brand'>('neutral');` | Không còn nợ |
| Nơi dùng `core-tag` — tông theo Q4 | "Đã khoá" `warning`: `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`, chuỗi `<core-tag tone="warning">`; cùng cách ở `chi-tiet-nguoi-dung.page.html`, `the-thong-tin-nguoi-dung.component.html`. "Ngưng hoạt động" `none`: `src/FE/src/app/platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.page.html`, chuỗi `<core-tag tone="none">`. Tên vai trò, nhãn loại không khai tông (mặc định `none`) | Không còn nợ |
| Nơi dùng `core-badge` | Chỉ trang trưng bày — `src/FE/src/app/platform/trung-bay/components/mau-tag/mau-tag.component.html`, chuỗi `<core-badge`. `Toolbar` đã rút | — |
| Bản cũ | Không còn thư mục `shared/components/badge/`; không còn `<core-badge variant=` dưới `src/FE` | Không còn nợ |
| `CHANGELOG.md` | Chưa ghi (`grep -n core-badge CHANGELOG.md` không in dòng nào) | Mục *Dự án phải làm gì*: selector `core-badge` đổi nghĩa, `variant` thành `tone`, tông `neutral` → `none`, bỏ `size`, `dot`, `wrap` của tag — checklist API mục 8 |

**Nền:** tự dựng — `core-tag` là viên thuốc nền nhạt chứa chữ (và icon), `core-badge` là một `<span>` có nền; không hành vi. Không bọc thư viện, không cần CDK. Thư mục `src/FE/src/app/shared/components/tag/`, chứa **hai** component: `core-tag` (nhãn trạng thái hay phân loại) và `core-badge` (số đếm hay chấm báo) — cùng một thư mục `tag`.

**Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `labels` và `color` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "huy hiệu trạng thái" (`core-tag`) và khối "số đếm trên nút lọc" (`core-badge`); token: nhóm `--core-tag-*`, `--core-badge-*`.

---

## Mục đích

Gắn một nhãn chữ ngắn vào một đối tượng để nói **trạng thái** của nó hoặc **nó thuộc loại gì** (`core-tag`), và nói **đang có bao nhiêu mục chờ** mà không phải mở ra (`core-badge`).

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| `core-tag`: trạng thái một bản ghi trong ô bảng, thẻ, đầu trang — "Hoạt động", "Đã khoá", "Ngưng hoạt động" | 🛑 Bấm vào được để lọc hay bỏ → chip lọc của [`Filter.md`](./Filter.md). Tag **không** tương tác |
| `core-tag`: định danh không mang màu ngữ nghĩa — tên vai trò, loại, phiên bản | 🛑 Thông báo cần người dùng xử lý → [`Alert.md`](./Alert.md) |
| `core-badge`: số đếm việc chờ — đơn chờ duyệt, thông báo mới, số điều kiện lọc đang bật | 🛑 Tiến độ có giá trị → `progress` của pha 3 ([`Progress.md`](./Progress.md)) |
| `core-badge` `dot`: chấm báo "có cái mới" kèm tên cho trình đọc màn hình | 🛑 Số liệu chính của một vùng → `core-stat` của [`Card.md`](./Card.md), không dùng badge |
| | 🛑 Hành động → [`Button.md`](./Button.md). Một nhãn đổi màu khi rê chuột là lời hứa bấm được mà nó không giữ |
| | 🛑 Thay cho một cột dữ liệu thật: bốn tag trong một ô bảng là một danh sách bị nén |

## Biến thể

### `core-tag` — năm tông

| Tông | Nền · chữ | Icon mặc định (tên ổn định, hình ở [`../Icons.md`](../Icons.md)) | Dùng khi |
| --- | --- | --- | --- |
| `none` | `--core-color-bg-subtle` · `--core-color-text-subtle` — **mặc định** | không icon | Trạng thái không cần chú ý: "Ngưng hoạt động", "Nháp"; tên loại, tên vai trò |
| `info` | `--core-color-bg-info-subtle` · `--core-color-text-info` | `information` | Đang xử lý, thông tin |
| `success` | `--core-color-bg-success-subtle` · `--core-color-text-success` | `sys-enter-2` | Hoàn tất tốt, đang dùng được: "Hoạt động", "Đã duyệt" |
| `warning` | `--core-color-bg-warning-subtle` · `--core-color-text-warning` | `alert` | Hợp lệ nhưng cần chú ý, khắc phục được: "Đã khoá", "Sắp hết hạn" |
| `danger` | `--core-color-bg-danger-subtle` · `--core-color-text-danger` | `error` | Lỗi, bị từ chối, quá hạn |

Icon mặc định khớp bộ icon trạng thái của [`Alert.md`](./Alert.md) và [`Dialog.md`](./Dialog.md) — cùng nghĩa cùng icon; hình vẽ bằng Lucide. Bản xem trước chỉ có hai tông `success`, `warning` và không icon: ba tông còn lại và icon mặc định theo tông là suy ra từ token trạng thái của [`../DESIGN.md`](../DESIGN.md) §2; người dùng chốt giữ (2026-11-13).

| Công tắc | Dùng khi |
| --- | --- |
| `icon` | Thay icon mặc định, hay `null` để bỏ icon |
| `inverted` | API giữ ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 12): nhãn nổi hẳn ở đầu trang chi tiết. Vẽ **như tag thường** tới khi người dùng duyệt mẫu hình đặc |

🛑 **Màu không bao giờ là kênh duy nhất** — [`../DESIGN.md`](../DESIGN.md) §2. Nhãn luôn có **chữ**; icon là kênh thứ hai. Không có chấm, không có tông `brand` cho tag.

### `core-badge` — số đếm

| Tông | Dùng khi |
| --- | --- |
| `danger` | Việc cần xử lý, thông báo chưa đọc |
| `neutral` | **Mặc định.** Số đếm thông tin: số mục trong tab, số điều kiện lọc đang bật |
| `brand` | Số đếm nhấn mạnh theo thương hiệu |

Mặc định `neutral` — sai theo hướng an toàn: quên khai thì ra số đếm thông tin, không ra số đếm đỏ. Số lớn hơn `max` hiện `max+` ("99+").

## Kích thước

**Một cỡ.** Tag cao `--core-tag-height`, bo `--core-radius-pill`, chữ `--core-typography-label-xs-*`, đệm ngang `--core-space-inset-sm`; icon cỡ `--core-size-icon-xs` qua `--core-icon-size`, khe icon – chữ `--core-space-gap-xs`. Nhãn dài **không cắt**: xuống dòng trong viên, viên cao lên theo.

| Khoản (`core-badge`) | Token |
| --- | --- |
| Chiều cao, bề rộng tối thiểu | `--core-badge-height` |
| Chấm khi `dot` | `--core-badge-dot-size` |
| Đệm ngang | `--core-space-inset-xs` |
| Chữ | `--core-typography-caption-sm-*`, `tabular-nums` |

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | `core-tag`: viên thuốc nền nhạt `--core-tag-<tông>-bg`, chữ và icon `--core-tag-<tông>-text`; `inverted` vẽ như tag thường. Badge: `--core-badge-bg`, chữ `--core-badge-text` theo tông | Có |
| `hover` | **Không áp dụng.** Tag và badge không tương tác. Nhãn không còn bị cắt nên không còn lời chú khi rê | — |
| `focus-visible` | **Không áp dụng.** Tag và badge không nhận focus và không được đặt `tabindex`: bảng 50 hàng có cột trạng thái sẽ thêm 50 điểm dừng `Tab` chỉ để đọc chữ (WCAG 2.4.3). Lời chú theo focus chỉ dành cho phần tử tương tác | — |
| `active` | **Không áp dụng.** Cùng lý do với `hover` | — |
| `disabled` | **Không áp dụng.** Tag mô tả một sự thật về đối tượng; sự thật đó không "bị khoá". Đối tượng bị khoá thì chính nhãn nói điều đó ("Đã khoá") | — |
| `loading` | **Không áp dụng.** Chưa biết trạng thái thì chưa vẽ tag; danh sách đang tải do lớp phủ bận của [`Table.md`](./Table.md) lo | — |
| `error` | **Không áp dụng như một trạng thái hình thức.** Lỗi là **nội dung**: tông `danger` chính là cách nói "đối tượng này đang hỏng" | — |
| `empty` | **Tag không có nhãn → không vẽ.** Nơi dùng đặt `@if (nhan())` quanh `core-tag`. Badge: ẩn khi đếm bằng 0 — do nơi dùng quyết | Có, dạng suy biến |

Sáu dòng "không áp dụng" là **điểm mạnh có chủ đích**: một tag không có trạng thái tương tác nghĩa là nó không bao giờ vào thứ tự Tab và không bao giờ là chỗ để một hành vi len vào. Nếu một dòng nào cần đổi thành "Có" thì component đang bị đẩy sang gánh vai chip lọc — tách ra, đừng sửa dòng đó.

## Token dùng

Token riêng của tag và badge, mặc định đọc ở `_token.scss` ([`../DESIGN.md`](../DESIGN.md) §6.5); số đo `--core-tag-height` ở §12.4:

| Nhóm | Token |
| --- | --- |
| Tag — màu theo tông | Nền `--core-tag-<tông>-bg`, chữ và icon `--core-tag-<tông>-text`, tông `none`, `info`, `success`, `warning`, `danger`; mặc định là token ngữ nghĩa ở bảng *Biến thể*. Tên token của mã hôm nay khác (`--core-tag-neutral-*`, `-dot`) — *Cần chốt* 6 |
| Tag — hình | `--core-tag-height`, `--core-tag-radius` |
| Badge — màu | `--core-badge-bg`, `--core-badge-text`, `--core-badge-neutral-bg`, `--core-badge-neutral-text`, `--core-badge-brand-bg`, `--core-badge-brand-text` |
| Badge — hình | `--core-badge-radius`, `--core-badge-height`, `--core-badge-dot-size` |

Tầng ngữ nghĩa đọc thẳng ([ADR-0133](../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)):

| Nhóm | Token |
| --- | --- |
| Màu | `--core-color-bg-{subtle,info-subtle,success-subtle,warning-subtle,danger-subtle}`, `--core-color-text-{subtle,info,success,warning,danger}`; badge: `--core-color-bg-primary`, `--core-color-text-on-primary`, `--core-color-bg-danger`, `--core-color-text-on-danger` |
| Khoảng cách | `--core-space-gap-xs`, `--core-space-inset-xs`, `--core-space-inset-sm` |
| Kích thước | `--core-size-icon-xs` (icon trong tag, qua `--core-icon-size`) |
| Chữ | `--core-typography-label-xs-*` (tag); `--core-typography-caption-sm-*` (badge) |
| Hình | `--core-radius-pill` |

Chế độ màu cưỡng bức: tag và badge có viền `CanvasText`.

## Responsive

Component không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Nhãn dài | Xuống dòng trong viên, không cắt |
| Ô bảng hẹp | Xuống dòng trong ô; cột trạng thái dồn xuống dòng con của [`Table.md`](./Table.md) khi bảng hẹp, nếu màn khai `popinBelow` |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<span>`, không `role`. 🛑 Không `<button>`, không `<a>`, không `tabindex` |
| Nhãn | Chữ nhìn thấy **là** nhãn, luôn đủ — nhãn xuống dòng, không cắt. Không dùng `aria-label` nói điều khác chữ đang hiện |
| Lời chú | **Không áp dụng** — nhãn không bị cắt nên không có lời chú |
| Icon | Icon của tag là trang trí — `core-icon` không có `label` ([`Icon.md`](./Icon.md)); chữ đã nói trạng thái |
| Badge có `label` | Số hiển thị `aria-hidden="true"`; `label` nằm trong `.sr-only`. Không có `label`: trình đọc đọc số trần |
| Badge `dot` | Bắt buộc có `label`, hoặc nằm trong phần tử cha đã có `aria-label`/`aria-labelledby` — bản dev ghi cảnh báo khi thiếu cả hai (WCAG 1.1.1) |
| Cập nhật động | Badge không tự thông báo khi số đổi (không có vùng đọc-lên). Cần báo thì vùng chứa mang `coreLiveRegion` ([`Alert.md`](./Alert.md)); 🛑 không đặt `aria-live` lên từng tag — hai chục vùng live trong một bảng đọc chồng lên nhau |
| Ngữ cảnh trong bảng | Tag đứng một mình không nói nó mô tả cái gì; ô `th` của cột ("Trạng thái") cung cấp ngữ cảnh — một lý do nữa để [`Table.md`](./Table.md) bắt buộc `scope="col"` |
| Màu | Nhãn chữ là kênh bắt buộc; màu là kênh thứ hai — [`../DESIGN.md`](../DESIGN.md) §2.7 |
| Chữ | Nhãn và `label` đi qua i18n — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md); nơi gọi truyền chuỗi đã dịch |

## API

Hai lớp cùng tệp `shared/components/tag/src/tag.ts`: `CoreTag` (`core-tag`) và `CoreBadge` (`core-badge`); kiểu `CoreTone` xuất cùng — `shared/components/tag/public-api.ts`. Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70:

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; không `input.required`; tên trung tính nghiệp vụ (`tone`, không `status`); không `ViewChild` |
| 2 | Điểm mở rộng | Có | Nhãn `core-tag` qua `<ng-content>`; `ng-template`: không áp dụng — không danh sách |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control form |
| 4 | `input()`, `model()`, `output()` | Có | Toàn `input()`; không `model()`, không `output()` — không trạng thái hai chiều, không tương tác |
| 5 | Chuỗi ghi đè qua khoá dịch | Không áp dụng | Không có chuỗi mặc định; nhãn và `label` do nơi gọi truyền |
| 6 | Token tầng component | Có | `--core-tag-*` (tag), `--core-badge-*` (badge) |
| 7 | Harness | Có | `TagHarness`, `BadgeHarness` — mục *Harness* |
| 8 | API công khai ổn định | Có | Đổi tên hay kiểu một input là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Đổi nghĩa của selector `core-badge` (nhãn → số đếm) là thay đổi phá vỡ đã nằm trong lượt lô 2 |

### `core-tag`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `tone` | `input` | `'none' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `'none'` | Sai theo hướng an toàn — quên khai ra nhãn trung tính |
| `inverted` | `input` | `boolean` | `false` | Nhãn nổi hẳn; có ở mã; vẽ như tag thường tới khi duyệt mẫu hình đặc |
| `icon` | `input` | `CoreIconName \| null \| undefined` | `undefined` | `undefined`: icon mặc định theo tông (bảng *Biến thể*); `null`: không icon; tên icon ổn định: icon đó |
| `size`, `dot`, `wrap` | — | — | — | **Đã gỡ** — một cỡ, không chấm, luôn xuống dòng |
| (nội dung mặc định) | `<ng-content>` | chữ | — | Nhãn |

### `core-badge`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `value` | `input` | `number \| string \| undefined` | `undefined` | Số đếm. Không có thì vẽ viên rỗng — nơi dùng ẩn badge khi bằng 0 |
| `max` | `input` | `number` | `99` | Số lớn hơn `max` hiện `max+`; chỉ áp khi `value` là `number` |
| `tone` | `input` | `'danger' \| 'neutral' \| 'brand'` | `'neutral'` | Sai theo hướng an toàn |
| `dot` | `input` | `boolean` | `false` | Chỉ chấm, không số |
| `label` | `input` | `string \| undefined` | `undefined` | Câu đọc cho trình đọc màn hình, có đơn vị: "12 đơn chờ duyệt" |

Không có `output` nào ở cả hai: không tương tác. Cả hai là component **dumb** — nơi gọi ánh xạ mã trạng thái sang `tone`; component không tự biết "1" là "Hoạt động" ([`../COMPONENTS.md`](../COMPONENTS.md) §5). Mỗi ánh xạ trạng thái → tông là việc của màn, và **cùng một trạng thái dùng cùng một tông, cùng một chữ ở mọi màn**.

### Điểm mở rộng

Nhãn của `core-tag` là nội dung chiếu `<ng-content>` — chứa được chữ đã dịch hay một chuỗi ghép. Tag không nhận `ng-template`: không có danh sách dữ liệu nào do nơi dùng quyết.

### Harness

Dựng trên `@angular/cdk/testing`. **Chưa có ở mã** — *Cần chốt* 6.

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `TagHarness` | `core-tag` | `with({ text?, tone? })`; `getText()`, `getTone()`, `getSize()`, `hasDot()`, `hasIcon()`, `isWrapped()` |
| `BadgeHarness` | `core-badge` | `with({ tone? })`; `getText()` (số hiển thị), `getLabel()` (câu cho trình đọc), `getTone()`, `isDot()` |

## Ngoại lệ so với nguồn hình thức

Không có. HIG không có trang cho nhãn trạng thái hay số đếm; chuẩn đo là hàng 11, 12, 13 của bảng dịch ở [`../DESIGN.md`](../DESIGN.md) §1.2. Năm tông, icon mặc định theo tông, chữ luôn có: hàng 11 — trạng thái luôn có kênh thứ hai ngoài màu (từng là ngoại lệ #2, `tro-nang`, người dùng chốt giữ 2026-11-13). Mặc định tông `neutral` của `core-badge` là chọn mặc định của component, không là chỗ khác trang nguồn (từng là ngoại lệ #1, `nghiep-vu`). Tông `info` suy ra từ màu chủ đạo là điểm va chờ người dùng ở hàng 12 — [`../DESIGN.md`](../DESIGN.md) §10 câu 5; hiện trạng giữ.

## Ổn định bố cục, hiệu năng

Không trạng thái nào đổi kích thước hay vị trí của component liền kề: tag và badge không có trạng thái tải, lỗi, chọn hay mở lớp nổi; nơi dùng ẩn badge khi bằng 0 thì chỗ trống do nơi dùng giữ. Nhãn dài làm viên cao lên chỉ trong ô chứa nó. Luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md): không `backdrop-filter`, không bóng, không chuyển động. Ngân sách DOM: không áp dụng — không phải component danh sách.

## Do / Don't

- ✅ Nhãn 1–3 từ, viết hoa kiểu câu: "Hoạt động", "Đã khoá", "Ngưng hoạt động". Không viết hoa toàn bộ.
- ✅ Cùng một trạng thái dùng cùng một tông và cùng một chữ ở mọi màn.
- ✅ Để icon mặc định theo tông; chỉ bỏ icon (`icon = null`) cho phân loại.
- ✅ `inverted` chỉ cho trạng thái chính ở đầu trang chi tiết.
- ✅ `label` của badge là câu đầy đủ có đơn vị: "12 đơn chờ duyệt".
- ✅ Ẩn badge khi đếm bằng 0; `@if` quanh tag khi nhãn rỗng.
- ❌ Không chấm màu thay chữ; không dùng nền đặc cho nhãn trạng thái thường.
- ❌ Không cho tag bấm được — đó là chip lọc.
- ❌ Không dùng màu trạng thái cho một định danh (không `success` cho "Quản trị").
- ❌ Không đặt `tabindex` cho tag.
- ❌ Không dùng `core-badge` làm nhãn trạng thái.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Hai chỗ hôm nay phân biệt "tên vai trò" với "nhãn loại Hệ thống" bằng `neutral` cạnh `outline`. Spec này không có `outline`, nên cả hai thành `neutral`. Có cần một tông thứ hai cho định danh phụ không | Người dùng, ở lần duyệt mắt cuối của đợt — xem hàng 2 bảng hành vi |
| 2 | Định dạng số của badge: component không định dạng. Có để `format` (pha 3) định dạng `value` trong badge, hay nơi dùng truyền chuỗi | `design-expert`, khi viết spec `format` |
| 3 | Số điều kiện lọc của nút lọc dùng `core-badge` — spec của nút đó thuộc lượt `filter`; tông và cách đọc ("3 điều kiện đang bật" nằm ở tên nút hay ở `label` của badge) do lượt đó quyết | `design-expert`, lượt `filter` |
| 4 | **Đã chốt 2026-11-11: `core-badge` giữ API đang có.** Hình theo khối số đếm của bản xem trước; chuyển `core-badge` thành huy hiệu của nút và đếm của tab là việc của spec `Filter`, `Tabs` khi cần | Người dùng, khi spec đó cần |
| 5 | **Đã chốt 2026-11-13 (người dùng):** giữ input `inverted` nhưng vẽ như tag thường tới khi người dùng duyệt mẫu hình đặc; giữ năm tông và icon mặc định theo tông | Đã trả lời. Mẫu hình đặc: người dùng, khi cần |
| 6 | Hai chỗ mã khác spec: **(a)** không harness — spec khai `TagHarness`, `BadgeHarness`; **(b)** tên token: tông `none` đọc `--core-tag-neutral-*` và `-dot`, spec khai `--core-tag-<tông>-bg`, `-text`. Mặc định tông `core-badge` đã về `neutral` ở mã, khớp spec. Khuyến nghị: (a) harness mã riêng theo mục *Harness*; (b) đổi tên token theo spec ở lượt W4 | `frontend-expert` |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Badge` cũ, `badge.giu-hanh-vi-icon.spec.ts`, các màn dùng `core-badge`, ca khối danh sách của `Toolbar`, lưới giao diện.

Viết tắt tệp ca, đều dưới `src/FE/`: **[BG]** = `src/app/shared/components/badge/badge.giu-hanh-vi-icon.spec.ts`; **[TB-K]** = `src/app/shared/components/toolbar/toolbar.component.khoi-danh-sach.spec.ts`; **[E-ND]** = `e2e/man/10-nguoi-dung.spec.ts`. Nơi dùng hôm nay, dưới `src/FE/src/app/`: `platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.page.html`, `platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`, `platform/quan-tri/nguoi-dung/pages/chi-tiet/chi-tiet-nguoi-dung.page.html`, `platform/quan-tri/nguoi-dung/components/the-vai-tro-nguoi-dung/the-vai-tro-nguoi-dung.component.html`, `platform/quan-tri/nguoi-dung/components/hop-gan-vai-tro/hop-gan-vai-tro.component.html`, `platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.html`, và nút lọc của `shared/components/toolbar/toolbar.component.html`.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Bốn tông trạng thái `success` / `warning` / `danger` / `info` mang đúng nghĩa; cùng trạng thái cùng tông cùng chữ ở mọi màn. Hôm nay: Hoạt động → `success`, Ngưng hoạt động / Đã khoá → `danger` | **giữ.** Tên input đổi `variant` → `tone`; nơi dùng đổi tên thuộc tính, không đổi tông | *chưa có ca* ở mức màn — các spec màn kiểm theo chữ của nhãn; ca ở unit test của component mới |
| 2 | `neutral` mặc định cho định danh; `outline` cho định danh phụ ("Hệ thống" cạnh tên vai trò) | **giữ** `neutral`. **bỏ có chủ đích** `outline`: NXT không có biến thể nền trong suốt — nơi dùng `the-vai-tro-nguoi-dung` đổi `outline` thành `neutral`. Mất khác biệt hình thức giữa tên vai trò và nhãn loại đứng cạnh nhau: chữ vẫn phân biệt (`Cần chốt` #1) | *chưa có ca* |
| 3 | Icon dẫn: đúng một phần tử trang trí, đứng trước chữ; không sinh chữ; `null` hay chuỗi rỗng không vẽ icon | **giữ.** Input `icon` kiểu `CoreIconName \| '' \| null`; icon là `core-icon` không `label` | [BG] `có icon: đúng một phần tử trang trí, đứng trước chữ`; `có icon: chữ badge đọc lên vẫn chỉ là nội dung, icon không sinh chữ`; `icon null: không có phần tử icon nào`; `icon là chuỗi rỗng: không có phần tử icon nào` — đổi phép đo từ lớp `pi` sang `core-icon` và selector `core-tag`, không đổi ý khẳng định |
| 4 | Hai cỡ `sm` / `md`; ô bảng và hộp gán vai trò dùng `sm` | **giữ** | *chưa có ca* |
| 5 | Hình dạng `pill` / `square` | **bỏ có chủ đích.** NXT chỉ có viên thuốc; `wrap` đổi sang bo `--core-tag-radius-wrap`. Hôm nay không nơi dùng nào truyền `shape` | *chưa có ca* |
| 6 | `uppercase` kèm giãn chữ | **bỏ có chủ đích.** Chữ hoa có dấu ở cỡ nhỏ khó đọc; spec cũ đã khuyên không bật cho tiếng Việt, và nhãn NXT viết hoa kiểu câu. Hôm nay không nơi dùng nào bật | *chưa có ca* |
| 7 | `onSurface2` đổi viền khi tag nằm trên nền `surface-2` để đạt 3:1 | **bỏ có chủ đích.** Tag NXT không có viền — nền tông nhạt làm ranh giới, nên lý do cũ hết. Mã cũ chưa từng cưỡng chế cờ này | *chưa có ca* |
| 8 | Nhãn rỗng hoặc `null` → không vẽ gì, kể cả viên rỗng (spec cũ; mã cũ chưa làm) | **nơi dùng tự lo.** Component chiếu nội dung nên không biết nhãn rỗng; nơi dùng đặt `@if` — các màn hôm nay đều truyền chuỗi dịch nên không rỗng | *chưa có ca* |
| 9 | Không tương tác, không focus, không `tabindex`, không `aria-live` trên từng nhãn | **giữ** | *chưa có ca* — ca ở unit test của component mới: không `tabindex`, không `role` |
| 10 | Không cắt nhãn bằng dấu ba chấm (spec cũ: nhãn trạng thái bị cắt là nhãn nói dối) | **bỏ có chủ đích.** Theo NXT: cắt "…" cộng lời chú khi thật sự bị cắt; nơi cần thấy đủ chữ dùng `wrap`. Cái giá: người dùng bàn phím không thấy chữ đầy đủ của nhãn bị cắt — bù bằng nhãn 1–3 từ và `wrap` ở màn chi tiết | *chưa có ca* |
| 11 | Số điều kiện lọc của `Toolbar`: badge `neutral` cỡ `sm`, `aria-hidden`, mang con số; 0 điều kiện thì không vẽ | **nơi dùng tự lo** — nút lọc thuộc lượt `filter`. Component mới cho phép: `core-badge` `tone="neutral"` (không cỡ — một cỡ duy nhất), `aria-hidden="true"` đặt ở nơi dùng; `@if` khi bằng 0 | [TB-K] `0 điều kiện: không badge, không aria-label — tên đọc lên là chữ nhìn thấy`; `3 điều kiện: badge neutral sm aria-hidden mang con số; aria-label mở đầu bằng đúng chữ nhìn thấy` — phép đo `.badge--sm` đổi theo DOM mới. [E-ND] đếm `.toolbar__nut-loc core-badge` bằng 1 — đổi selector theo nút lọc mới |
| 12 | Badge đếm số trong spec cũ để ngỏ (`Cần chốt` #3 của `Badge`) | **giữ** — nay có: `core-badge` | *chưa có ca* |

Việc cho `test-engineer` ở lượt thay: ca hàng 3 và 11 đổi phép đo theo bảng trên; viết các ca *chưa có ca* ở unit test của component mới.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | `core-tag` viên thuốc có nền, sáu tông `neutral` · `info` · `success` · `warning` · `danger` · `brand`, chấm `dot`, cắt chữ kèm lời chú → kiểu `ObjectStatus`: chữ màu kèm icon, không nền (trừ `inverted`), năm tông `none` · `info` · `success` · `warning` · `danger`, xuống dòng | Fiori `sap.m.ObjectStatus` (lô 0b) |
| 2026-11-11 | "Đã khoá" tông `danger` → `warning`; "Ngưng hoạt động" → `none` | Người dùng duyệt Q4 |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-11 | `core-badge` chờ đối chiếu Fiori → giữ theo NXT, tiền tố `core-badge` ở lô 2 | Phiên chính chốt theo uỷ quyền 11/11 |
| 2026-11-12 | Tên lớp `TagComponent`, `BadgeComponent`, kiểu `TagTone` → `CoreTag`, `CoreBadge`, `CoreTone` của tệp sinh; tên token badge `--core-tag-badge-*` → `--core-badge-*`, tông `none` đọc `--core-tag-neutral-*` | Mã lô 2 là tệp sinh, tên theo NXT đổi tiền tố (ADR-0139 quyết định 8). Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | *Cần chốt* `inverted` (bỏ nếu không màn nào dùng) → **giữ**, ghi nợ token nền đặc theo tông, chưa làm | Fiori có `ObjectStatus.inverted`; `Screens/10-nguoi-dung.md` dùng ở trang chi tiết. Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | `inverted` từ "chưa có, nợ token" → **có**; mặc định tông `core-badge` `danger` → `neutral`; còn harness | Mã đã về (đợt 1 component); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | `core-tag` chữ màu kèm icon không nền (`ObjectStatus`) → viên thuốc nền nhạt theo token trạng thái; dòng *Nguồn gốc*, *Mốc Fiori*, hai bảng ngoại lệ → *Mốc nguồn*, *Ngoại lệ so với nguồn hình thức* | ADR-0143: Fiori, NXT thôi là nguồn; khối huy hiệu của bản xem trước đã duyệt |
| 2026-11-16 | Dòng *Mốc nguồn* theo bản xem trước → trỏ HIG `labels`, `color` (suy diễn); hai hàng ngoại lệ gỡ vì đã là hàng 11 của bảng dịch và chọn mặc định của component | ADR-0153 quyết định 11, 12 |
