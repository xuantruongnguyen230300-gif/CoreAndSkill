---
kind: lich-su
scope: core
verified: chua-doi-chieu
---

# Drawer

> # 🗄️ TÀI LIỆU LỊCH SỬ
>
> **Spec đã rút ngày 2026-11-12 — đừng ghép vào screen spec nào, đừng dựng theo nó.** Fiori 1.154 không có tấm trượt từ cạnh cho form: người dùng duyệt Q2 (form ngắn → `sap.m.Dialog`, form dài → trang riêng) và câu 8 của [ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md), phương án (a) — không chép entry point NXT `drawer`. Rút vì khuôn này trái Fiori, không vì spec sai: nghiệp vụ của ba form tạo — trường, điều kiện, nút, câu chữ, luật hỏi trước khi bỏ thay đổi — chuyển nguyên sang hộp thoại cỡ `md` (ADR-0141 quyết định 42). Bước 1 của thủ tục rút thoả (đọc mã 2026-11-12): thư mục `shared/components/drawer/`, `shared/components/drawer-host/` và trang trưng bày `mau-drawer` không còn dưới `src/FE/src/app`; lệnh `grep -rn "core-drawer\|DrawerService" src/FE/src` không in nơi dùng nào.
>
> | Trong file này | Thực tế hiện nay |
> | --- | --- |
> | Nhãn `🚧` cấp tệp; khung sinh `core-drawer-layout` ở `shared/components/drawer/`, lớp ghép `CoreDrawerHost` (`core-drawer`) và `DrawerService` ở `shared/components/drawer-host/` | Đã rút: không nhãn cấp tệp, không dòng ở bảng §3.2 của [`../COMPONENTS.md`](../COMPONENTS.md); hàng `drawer` của §3.1 còn vì entry point còn trong bản chụp NXT, ghi *không chép*. Mã đã gỡ |
> | Form tạo, sửa vừa phải dựng trên ngăn kéo cạnh phải; ranh giới với hộp thoại là câu *"có cần nhìn thấy thứ phía sau không"* | Form ngắn → hộp thoại cỡ `md` — [`Dialog.md`](./Dialog.md) (ba form tạo người dùng, đơn vị, quản trị mới); form dài → trang riêng, [`ObjectPage.md`](./ObjectPage.md) chế độ sửa |
> | `canClose`, `canCloseKhiDaDoi` — hỏi trước khi đóng khi form đã đổi; câu hỏi dùng khoá `chung.roiBieuMau.*` | Luật nghiệp vụ giữ ở đường đóng của hộp thoại: `dirty` + `dismissAttempted` — [`Dialog.md`](./Dialog.md) mục *Hành vi khi người dùng đóng*; câu chữ giữ ở spec màn |
> | Panel lọc từng dựng trên ngăn kéo | Panel neo dưới nút lọc — [`Filter.md`](./Filter.md) |
> | Tầng 5 của luật chống lồng nhau có `Drawer` | Không còn — [`../COMPONENTS.md`](../COMPONENTS.md) §2.4. Dải điều hướng thành ngăn kéo ở khổ hẹp là hành vi riêng của [`AppShell.md`](./AppShell.md), không dùng component này |
> | Ca `danh-sach-nguoi-dung.giu-hanh-vi-drawer.spec.ts` (bảng *Có thật hôm nay* dưới) | Tệp còn, tên còn nhắc Drawer nhưng nội dung ghim panel lọc của `core-filter` (đọc 2026-11-12, chuỗi `describe('DanhSachNguoiDungPage — giữ hành vi Drawer (bảng lọc)'`) — đổi tên là việc của `test-engineer` |
>
> Nguồn sống: [`Dialog.md`](./Dialog.md); bảng đối chiếu entry point NXT ↔ component: [`../COMPONENTS.md`](../COMPONENTS.md) §3.1.

Phần dưới là nguyên văn spec lúc rút, **không sửa** — chỉ giữ để người sau thấy hiện trạng và quyết định cũ. Dòng nhãn `🚧` cấp tệp đã gỡ; mọi câu *"có thật hôm nay"* dưới đây đúng tới 2026-11-12, trước khi mã gỡ.

**Đang rút khỏi màn Core — viết lại theo Fiori 2026-11-11 (lô 0b).** Người dùng duyệt Q2: Fiori 1.154 không có tấm trượt từ cạnh cho form; **form tạo, sửa ngắn → [`Dialog.md`](./Dialog.md); form dài → trang riêng** ([`ObjectPage.md`](./ObjectPage.md) ở chế độ sửa). Màn Core không dùng `drawer` ([`ADR-0141`](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 40). Đổi khung **không** đổi nghiệp vụ: mọi trường, điều kiện, nút, câu thông báo và luật "hỏi trước khi bỏ thay đổi" (`canClose`) chuyển nguyên sang khung mới (ADR-0141 quyết định 42). Phần thân dưới đây tả component **đang có ở mã**, giữ làm mô tả hiện trạng cho tới khi rút. Rút theo thủ tục bốn bước ở [`../COMPONENTS.md`](../COMPONENTS.md) §8 — tệp này chỉ đổi `kind` thành `lich-su` khi bước 1 thoả (ba form tạo đã chuyển khung, không còn nơi import dưới `src/`) và hàng của nó đã rời bảng §3; entry point NXT `drawer` còn chép hay loại khỏi công cụ chép là câu 8 của ADR-0141, còn mở.

| Mục trong spec | Có thật hôm nay (đối chiếu neo trong mã 2026-11-12) | Sẽ thành |
| --- | --- | --- |
| Nền và hình dạng | **Có.** Khung sinh `src/FE/src/app/shared/components/drawer/src/drawer.ts`, chuỗi `selector: 'core-drawer-layout'` (tệp sinh — không sửa tay); lớp ghép `src/FE/src/app/shared/components/drawer-host/drawer.service.ts`, chuỗi `export class DrawerService`, chuỗi `positionStrategy: this.overlay.position().global().right('0').top('0'),` (neo cạnh phải) | — |
| API | **Có.** `src/FE/src/app/shared/components/drawer-host/drawer.component.ts`, chuỗi `selector: 'core-drawer',` (lớp `CoreDrawerHost`). `variant`, `position` đã bỏ. **Không còn nơi dùng trong màn Core** (đọc mã 2026-11-12: chuỗi `<core-drawer` chỉ còn ở trang trưng bày `src/FE/src/app/platform/trung-bay/components/mau-drawer/mau-drawer.component.html`); panel lọc không còn dựng trên Drawer | — |
| Vai trò, tên, `id` | **Có.** `src/FE/src/app/shared/components/drawer-host/drawer.service.ts`, chuỗi `ariaLabelledBy:` trỏ vào `<h2>` của khung; `src/FE/src/app/shared/components/drawer-host/drawer.component.ts`, chuỗi `id: this.panelId() ?? undefined,` — `<h2>` mang id suy từ `DialogRef` | — |
| Focus lúc mở, lúc đóng | **Có.** `src/FE/src/app/shared/components/dialog-host/dialog-focus.ts`, chuỗi `export function datFocusDauTam(`; trả focus ở `src/FE/src/app/shared/components/dialog-host/overlay-stack.service.ts`, chuỗi `private traFocus(` | — |
| Dọn lớp phủ khi component bị huỷ | **Có.** `src/FE/src/app/shared/components/drawer-host/drawer.component.ts`, chuỗi `this.destroyRef.onDestroy(() => this.dong());`; ca ghim ở `drawer.component.spec.ts` cùng thư mục, chuỗi `đặt open=false rồi huỷ chủ NGAY` | — |
| `canClose` | **Có.** `src/FE/src/app/shared/components/drawer-host/drawer.service.ts`, chuỗi `private choPhepDong(`: hỏi qua `closePredicate` của CDK (`coreDrawerLayoutCanClose` đọc `canClose` mà khung đã đăng ký) | — |
| Hàm hỗ trợ "đóng khi đã đổi" | **Có.** `src/FE/src/app/shared/components/drawer-host/drawer-can-close.ts`, chuỗi `export function canCloseKhiDaDoi(` — không còn nơi dùng dưới `platform/` ngoài trang trưng bày; `drawer.component.ts` cùng thư mục, chuỗi `requestClose(): void {`. Ca: `drawer-can-close.spec.ts`, chuỗi `describe('canCloseKhiDaDoi`; `drawer.component.spec.ts`, chuỗi `describe('CoreDrawerHost'` | — |
| Neo đáy dưới `$bp-sm`, vạch trang trí | Mã không có neo đáy: `src/FE/src/app/shared/components/drawer/src/drawer.css`, chuỗi `.core-drawer-pane--sm`; bề rộng `min(100vw, …)` | — |
| Harness | **Có.** `src/FE/src/app/shared/components/drawer/drawer.harness.ts`, chuỗi `export class DrawerHarness` | — |
| Ca đang ghim | `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.giu-hanh-vi-drawer.spec.ts`, chuỗi `describe('DanhSachNguoiDungPage — giữ hành vi Drawer (bảng lọc)'` — tên còn nhắc Drawer, chưa đối chiếu nội dung ca trong lượt này | `test-engineer` đổi tên theo khung hiện hành |
| Rút khỏi màn Core (Fiori, Q2) | **Đang rút.** Ba form tạo đã sang `Dialog` cỡ `md`: `src/FE/src/app/platform/quan-tri/nguoi-dung/components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.component.html`, `src/FE/src/app/platform/he-thong/don-vi/components/hop-tao-don-vi/hop-tao-don-vi.component.html`, `src/FE/src/app/platform/he-thong/don-vi/components/hop-quan-tri-don-vi/hop-quan-tri-don-vi.component.html` (mỗi tệp chuỗi `<core-dialog`). Còn lại: thư mục `drawer/`, `drawer-host/` và trang trưng bày `mau-drawer` | **Nợ FE đợt 2:** gỡ `drawer/`, `drawer-host/`, `mau-drawer` khỏi mã; sau đó tệp spec này chỉ đổi `kind` thành `lich-su` theo thủ tục ở [`../COMPONENTS.md`](../COMPONENTS.md) §8 — **không chuyển lịch sử ở lượt này** |

Mục không có tên trong bảng thì chưa ai đối chiếu với mã. Không ca `it.fails` nào ghim lỗi của `Drawer`.

**Nền:** tự dựng, trên `@angular/cdk/dialog` (gói CDK đã có sẵn, không thư viện UI). Bẫy focus, khôi phục focus, khoá cuộn nền là hành vi "khó" của [`../COMPONENTS.md`](../COMPONENTS.md) §4; bản cũ giao việc đó cho PrimeNG, bản mới giao cho CDK — cùng gói với [`Dialog.md`](./Dialog.md). Thư mục lớp ghép `src/FE/src/app/shared/components/drawer-host/` (khung sinh ở `shared/components/drawer/src/drawer.ts`), tệp chính `drawer.component.ts`, lớp `CoreDrawerHost` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5). Tệp chia theo F22: service, khung, mặt khai báo.

**Nguồn gốc:** NXT Design, bản chụp `nxt-2026-11-11` — HEAD `d7471a7e30171eb0c74ee953318c0479a0e9a45b` cộng thay đổi chưa commit lúc chụp, sha256 manifest `0ad357bdd782149be4686436d247f5dd11c0150494c5ffa3e9b138f369ac517d`; entry point `packages/ui/drawer` (`NxtDrawer`, `nxt-drawer-layout`; `SPEC.md` ghi cập nhật 2026-11-06); ngày chép: 2026-11-12; API deprecated đã bỏ: không có.

**Mốc Fiori:** Fiori không có tấm trượt từ cạnh cho form tạo, sửa — `sap.m.Dialog` OpenUI5 1.154.0 cho form ngắn, trang riêng cho form dài. Component này rút khỏi màn Core (Q2).

---

## Mục đích

Mở một tấm trượt từ cạnh phải để tạo, sửa một bản ghi, hay xem nhanh chi tiết, trong khi danh sách phía sau giữ nguyên ngữ cảnh — bộ lọc, vị trí cuộn.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Form tạo/sửa vừa phải; xem nhanh chi tiết một hàng bảng. Bộ lọc nâng cao **không** dùng `Drawer` nữa: panel lọc là phần của [`Filter.md`](./Filter.md), neo dưới nút lọc | 🛑 Xác nhận ngắn một câu → hộp xác nhận của [`Dialog.md`](./Dialog.md). Xác nhận xoá cần cắt ngữ cảnh để người dùng dừng và đọc |
| | 🛑 Việc cần **dứt điểm** trước khi làm tiếp, form 1–3 trường → [`Dialog.md`](./Dialog.md) |
| | 🛑 Form rất dài, nhiều bước, cần cả màn hình → một **trang riêng** |
| | 🛑 Mở drawer từ trong drawer: **cấm** — chia bước trong cùng drawer, hay đó là một màn riêng |
| | 🛑 Danh sách hành động ngắn → [`Menu.md`](./Menu.md); một dòng chú → [`Tooltip.md`](./Tooltip.md) |
| | 🛑 Thông tin không cần chặn tương tác với trang → hiện trong trang |

**Ranh giới với `Dialog` — một câu hỏi.** *Người dùng có cần nhìn thấy thứ phía sau trong lúc thao tác không?* Có → `Drawer`. Không → `Dialog`. `Drawer` luôn **modal**: có lớp phủ, bẫy focus, `aria-modal`; "xem tiếp hàng khác mà không đóng" (biến thể `inspect` của bản cũ) hoãn và không có trong spec này — hàng 15 bảng hành vi.

Sau khi lưu rồi đóng, báo kết quả bằng [`Toast.md`](./Toast.md): drawer đã biến mất nên không còn chỗ trong trang.

## Biến thể

Không có biến thể hình thức. Hai thứ hay bị nhầm là biến thể:

| Thứ | Là gì |
| --- | --- |
| Vị trí | Luôn **cạnh phải**, toạ độ vật lý, không đổi theo chiều chữ của trang. Cạnh trái và đáy của bản cũ bỏ — hàng 13 |
| Hộp xác nhận "rời khỏi biểu mẫu khi chưa lưu?" | Không phải biến thể của drawer: là hộp xác nhận [`Dialog.md`](./Dialog.md) mở từ `canClose`, ngoại lệ duy nhất của luật *không mở hộp từ trong drawer* |

## Kích thước

| Cỡ | Bề rộng tối đa | Dùng khi |
| --- | --- | --- |
| `sm` | `--core-drawer-width-sm` | Bộ lọc, chi tiết ngắn |
| `md` | `--core-drawer-width-md` | **Mặc định.** Form tạo/sửa |
| `lg` | `--core-drawer-width-lg` | Chi tiết có bảng con; panel lọc nhiều trường |

Bề rộng thật là `min(100vw, bề rộng cỡ)`: màn hẹp hơn thì drawer chiếm toàn bộ bề rộng. Chiều cao luôn là trọn khung nhìn. Ba phần: đầu (tiêu đề `<h2>`, mô tả, nút Đóng), thân cuộn riêng, chân dính đáy căn phải, ẩn khi rỗng. **Chỉ thân cuộn** — nút Đóng phải luôn với tới và nút Lưu không được trôi mất. Đệm đầu và thân `--core-space-inset-lg`, đệm chân `--core-space-inset-md` dọc, khe giữa các nút `--core-space-gap-sm`, khe tiêu đề — mô tả `--core-space-gap-xs`. Viền một cạnh về phía nội dung `--core-border-width-default`, đường kẻ đầu — chân `--core-drawer-border`, bóng `--core-elevation-modal`. Bề rộng không đổi theo mật độ.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nền `--core-drawer-bg`; viền và đường kẻ `--core-drawer-border`; `--core-elevation-modal`; lớp phủ `--core-drawer-backdrop`. Trượt vào từ cạnh phải | Có |
| `hover` | **Không áp dụng cho chính tấm.** Nó là vùng chứa; hover thuộc từng control bên trong | — |
| `focus-visible` | **Không áp dụng cho chính tấm** — nó không nhận focus. Thứ tự Tab bên trong là bắt buộc: nút Đóng → thân theo thứ tự đọc → chân | — |
| `active` | **Không áp dụng.** Không có gì để nhấn xuống | — |
| `disabled` | **Không áp dụng cho chính tấm.** Từng control con nhận `disabled` thật. 🛑 Không phủ `pointer-events: none` lên cả drawer — control biến khỏi thứ tự Tab mà trình đọc màn hình không biết vì sao. Chặn *đóng* là `disableClose`, không phải `disabled` | — |
| `loading` | Input `loading` đặt `aria-busy="true"` trên thân. **Đầu và chân dựng ngay** — tiêu đề và nút Đóng có mặt từ khung hình đầu tiên, để người mở nhầm có đường thoát. Khung chờ hiện trong thân do màn đặt (`SkeletonLoader` (spec đã rút)). Đang ghi thì nơi dùng đặt `disableClose` cùng nút Lưu `loading` | Có |
| `error` | Tải nội dung hỏng: màn đặt [`EmptyState.md`](./EmptyState.md) biến thể `error` kèm nút "Thử lại" vào thân. **Drawer không tự đóng** — đóng đi thì người dùng không biết vừa có chuyện gì. Lỗi trường: `form-field` trong thân | Có |
| `empty` | Bản ghi không còn tồn tại: màn đặt `EmptyState` nói rõ điều đó vào thân, chỉ có nút "Đóng". Phân biệt hẳn với `error` — một cái hỏng, một cái mất | Có |

### Hành vi khi người dùng đóng

Đường đóng của người dùng có ba: Escape, bấm nền, nút Đóng ở đầu. Mặt khai báo xử lý theo thứ tự, **dừng ở điều kiện đúng đầu tiên**:

| # | Điều kiện | Kết quả |
| --- | --- | --- |
| 1 | `disableClose` là `true` | Không gì xảy ra: tấm ở lại, không phát output, không gọi `canClose` |
| 2 | Có `canClose` | Gọi `canClose()`. Trả `true` (đồng bộ) thì đóng; `false` thì ở lại; `Promise` hay `Observable` thì ở lại tới khi có câu trả lời, `true` mới đóng; trong lúc chờ, các yêu cầu đóng khác bị bỏ qua |
| 3 | Còn lại | Tấm đóng, focus về nơi đã mở, rồi phát `closed` đúng một lần |

Đóng **kèm kết quả** (`DrawerRef.close(kếtQuả)` với kết quả khác `undefined`, ca nút "Lưu" của mặt dịch vụ) luôn đóng, không hỏi. Nút "Huỷ" gọi `ref.close()` không kèm kết quả nên đi qua `canClose`; ở mặt khai báo, chân là phần tử chiếu của nơi dùng nên không với tới `DialogRef` — nơi dùng gọi `requestClose()` của `core-drawer` (mục *API dự kiến*). Nội dung trả `false` ngay khi chưa có thay đổi là sai: kiểm "đã đổi chưa" trước, chỉ hỏi khi có thay đổi. `canClose` mở hộp xác nhận thì dùng tiêu đề "Rời khỏi biểu mẫu khi chưa lưu?", nút "Rời khỏi" và "Ở lại", mức `ask` — không phải `danger`, vì người dùng nhập lại được. Chữ và việc dựng `canClose` cho form nằm một chỗ: hàm `canCloseKhiDaDoi` (mục *API dự kiến*), khoá `chung.roiBieuMau.*` (mục *Khoá i18n*).

**Đặc tính của CDK ở đường bấm nền.** CDK hỏi `closePredicate` **hai lần** khi người dùng bấm nền: một lần của chính nó, một lần ở lời gọi `close()` kế tiếp. Với `canClose` đồng bộ thì vô hại; với `canClose` trả `Promise` hay `Observable` (hộp xác nhận) thì cờ `pending` của `DrawerService` (`drawer-host/drawer.service.ts`, chuỗi `if (guard.pending) return false;`) chặn lần hỏi thứ hai — người dùng chỉ thấy **một** hộp. Ca ghim: `src/FE/src/app/shared/components/drawer-host/drawer.service.spec.ts`, chuỗi `yêu cầu xen giữa bị bỏ qua` (ca ghim ở màn `danh-sach-nguoi-dung.drawer-tao.spec.ts` đã xoá cùng form tạo chuyển sang `Dialog`, nơi bấm nền không đóng). Hệ quả cho người viết ca: số lần gọi `canClose` ở đường bấm nền **không** bằng một.

Khi nơi dùng tự đặt `open` về `false` (bấm "Áp dụng" ở panel lọc) tấm cũng đóng và trả focus nhưng **không** phát `closed` — handler `closed` của `FilterPanel` (spec đã rút) bỏ phần chưa áp, không được chạy khi vừa áp xong. Khi component chủ bị huỷ (đổi tuyến, bấm Back, rời màn ngay sau Escape) tấm gỡ ngay, không để lại lớp phủ hay khoá cuộn nền.

**Chuyển động.** Tấm trượt vào từ cạnh phải: `--core-motion-duration-slow` và `--core-motion-ease-enter` — bậc `slow` vì tấm đi vào từ rìa tầm nhìn ([`../DESIGN.md`](../DESIGN.md) §7). Ra: tấm gỡ tức thì, như mã NXT; bản cũ trượt ra `--dur-base` với đường cong tăng tốc — hàng 12 bảng hành vi. Khai `prefers-reduced-motion: reduce` thì token về 0 và khối giảm chuyển động toàn cục phủ nốt.

## Token dùng

Tầng component — [`../DESIGN.md`](../DESIGN.md) §12.5 `drawer`, không chép giá trị:

| Nhóm | Token |
| --- | --- |
| Hộp | `--core-drawer-bg`, `--core-drawer-border`, `--core-drawer-backdrop` |
| Bề rộng | `--core-drawer-width-sm`, `--core-drawer-width-md`, `--core-drawer-width-lg` |

Ngữ nghĩa dùng thẳng, như CSS của NXT: `--core-color-text-default`, `--core-color-text-strong`, `--core-color-text-subtle`, `--core-elevation-modal`, `--core-border-width-default`, `--core-space-inset-md`, `--core-space-inset-lg`, `--core-space-gap-xs`, `--core-space-gap-sm`, `--core-space-gap-md`, `--core-typography-heading-md`, `--core-typography-body-sm`, `--core-motion-duration-slow`, `--core-motion-ease-enter`. Khe tiêu đề — mô tả là `--core-space-gap-xs`, không phải bậc nguyên thuỷ `--nxt-space-0-5` mà CSS NXT đọc — CSS component không đọc tầng nguyên thuỷ (ADR-0132 quyết định 1).

Lớp xếp chồng: top layer khi trình duyệt hỗ trợ popover; lớp mở sau nằm trên lớp mở trước, nên hộp "rời khỏi biểu mẫu?" mở trên drawer, và bảng gợi ý của `combobox`, `tooltip`, `menu` mở từ trong drawer hiện trên tấm; không `z-index` bằng số — [`../DESIGN.md`](../DESIGN.md) §6.4, luật 1.

## Responsive

Không có ngưỡng `$bp-*` riêng.

| Điều kiện | Hành vi |
| --- | --- |
| Khung nhìn hẹp hơn bề rộng cỡ | Tấm chiếm 100vw, vẫn neo cạnh phải — người dùng chốt 2026-11-11, nguyên tắc «component viết mới là nguồn», theo mã `src/FE/src/app/shared/components/drawer/src/drawer.css`, chuỗi `inline-size: min(100vw, var(--core-drawer-width-md, var(--core-size-drawer-md)));`. Bản cũ neo **đáy**, cao tối đa `85vh`, có một vạch trang trí ở đầu, dưới `$bp-sm`; trần `92vw` ở khổ rộng hơn — hàng 13, 14 bảng hành vi |
| Form trong thân | Nơi dùng đặt lưới layout để về một cột theo container query — lưới là entry point `layout` của pha 3; tới đó nơi dùng tự xếp một cột |
| Thân cao hơn khung nhìn | Thân cuộn riêng, đầu và chân luôn hiện |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Vai trò | Phần tử gốc của tấm `role="dialog"` và `aria-modal="true"`; CDK đặt `aria-hidden` cho phần còn lại của trang |
| Tên | `aria-labelledby` trỏ vào `<h2>` **có thật** của khung, id do khung cấp — **một chuỗi duy nhất**, hết chỗ lệch giữa tên truy cập và tiêu đề nhìn thấy (NXT tự ghi là điểm dễ lệch). Tiêu đề nói **bản ghi nào**, không phải "Chi tiết" |
| `id` | Phần tử gốc mang `id` = input `panelId` — đích `aria-controls` của nút mở. Nút mở giữ `aria-expanded` đồng bộ với `open` |
| Bẫy focus | `Tab` và `Shift+Tab` vòng trong tấm, không ra nền sau |
| Focus lúc mở | `initialFocus` mặc định `first-field`: ô nhập đầu tiên của thân (không `disabled`, `hidden`, `readonly`), đặt qua `datFocusLucMo` nên ô mang cờ ô tự nhận focus ([`FormField.md`](./FormField.md)); thân không có ô nhập thì **nút Đóng**. `first-tabbable` — mặc định của NXT, luôn rơi vào nút Đóng — chỉ nhận khi nơi dùng thật sự cần |
| Focus lúc đóng | Về **đúng phần tử đã mở tấm** — nút lọc hay nút trong hàng bảng; phần tử đó không còn trong DOM thì về `main`. Áp cho mọi đường: nút Đóng, Escape, bấm nền, nơi dùng đặt `open` về `false`. Đây là khoản hay bị bỏ nhất |
| Escape | Chỉ lớp **trên cùng** nhận: bảng gợi ý của `combobox` và `tooltip` mở từ trong tấm đóng trước, tấm đóng ở lần Escape kế. Thứ tự đóng theo bảng *Hành vi khi người dùng đóng* |
| Khoá cuộn nền | Nền không cuộn khi tấm mở; nhả khi đóng; giữ vị trí cuộn |
| Nút Đóng | `coreIconButton` `variant="ghost"`, icon `x` trang trí, `aria-label` từ khoá `chung.dong` |
| Chữ | Mọi chữ mặc định qua khoá dịch — mục *Khoá i18n* |

## API dự kiến

| Lớp | Selector / chỗ dùng | Vai |
| --- | --- | --- |
| `DrawerService` | `providedIn: 'root'` | Mở bằng mã: `open` — chép từ NXT |
| `DrawerLayoutComponent` | `core-drawer-layout`; chân `[coreDrawerFooter]` | Khung đầu — thân — chân; chép từ NXT |
| `DrawerComponent` | `core-drawer` | Tấm khai báo `[open]` + output, cho mọi nơi dùng hiện có. **CoreAndSkill thêm** |

Mặt khai báo dựng trên `DrawerService` và khung, không cài hành vi thứ hai; tấm khai báo sống theo component chủ. Cùng lý do với [`Dialog.md`](./Dialog.md): nơi dùng giữ `open` là giá trị dẫn xuất của store và đóng đi qua `closed`.

### `DrawerComponent`

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `open` | `input` | `boolean` | `false` | Nơi dùng giữ nguồn sự thật |
| `title` | `input.required` | `string` | — | Không có mặc định; một lớp nổi không tiêu đề là một lớp nổi vô danh. Là chuỗi duy nhất — vừa tiêu đề nhìn thấy vừa tên truy cập |
| `description` | `input` | `string \| null` | `null` | Phạm vi hay điều kiện: "Các trường có dấu * là bắt buộc." |
| `size` | `input` | `'sm' \| 'md' \| 'lg'` | `'md'` | Mục *Kích thước* |
| `panelId` | `input` | `string \| null` | `null` | `id` đặt lên phần tử gốc — đích `aria-controls` của nút mở |
| `loading` | `input` | `boolean` | `false` | `aria-busy` trên thân |
| `disableClose` | `input` | `boolean` | `false` | Chặn mọi đường đóng của người dùng, ví dụ khi đang ghi |
| `canClose` | `input` | `() => boolean \| Promise<boolean> \| Observable<boolean>`, hay `undefined` | `undefined` | Hỏi trước khi đóng không kèm kết quả. Chép từ NXT |
| `initialFocus` | `input` | `'first-field' \| 'first-tabbable' \| 'container'` hoặc một selector chuỗi | `'first-field'` | Mục *Accessibility* |
| `closed` | `output` | `void` | — | Người dùng đóng và việc đóng được phép — bảng *Hành vi khi người dùng đóng*, hàng 3. Phát sau khi tấm đã gỡ và focus đã về nơi mở. Không phát khi nơi dùng đặt `open` về `false` |

**Phương thức của `DrawerComponent`:**

| Tên | Chữ ký | Ghi chú |
| --- | --- | --- |
| `requestClose` | `() => void` | Đóng như người dùng bấm nút Đóng ở đầu: theo `disableClose` rồi `canClose`; được phép thì phát `closed`. Cho nút "Huỷ" ở chân (`(click)="drawer.requestClose()"` với `#drawer` trên `core-drawer`). `disableClose` bật hay tấm chưa mở thì không làm gì. **CoreAndSkill thêm** — NXT dựng `NxtDrawer` bằng `DrawerService` nên nút chân có `DialogRef` trong tay |

**Hàm hỗ trợ `canCloseKhiDaDoi`** (`drawer-can-close.ts`, cùng thư mục): `(daDoi: () => boolean, dialogs: DialogService, translate: TranslateService) => DrawerCanClose`. Chưa đổi thì trả `true` đồng bộ — không hộp nào chớp lên; đã đổi thì mở hộp xác nhận mức `ask` bằng `DialogService.confirm` với bốn khoá `chung.roiBieuMau.*` và trả `Observable<boolean>` — `true` chỉ khi chọn "Rời khỏi". `daDoi` được hỏi mỗi lần người dùng đóng, không chụp lúc dựng. Nơi dùng gán kết quả vào input `canClose`; hàm không phải một component nên không thêm vào danh sách selector ở đầu mục.

Thân vào qua `<ng-content>`; chân qua phần tử mang `coreDrawerFooter`. Nút "Áp dụng" ở chân gắn vào form trong thân bằng thuộc tính `form` — chân nằm ngoài thẻ `<form>` mà Enter trong một trường vẫn gửi. Chân theo luật chung của chân hộp ([`Dialog.md`](./Dialog.md), mục *API dự kiến*): tối đa một `primary`, đứng cuối; "Huỷ" là `ghost`; drawer chỉ xem thì nút "Đóng" là `secondary`.

### `DrawerService`

| Phương thức | Chữ ký | Ghi chú |
| --- | --- | --- |
| `open` | `(content: ComponentType<C> \| TemplateRef<C>, config?: DrawerConfig<D>) => DialogRef<R, C>` | Nội dung đặt `core-drawer-layout` ở gốc. `DrawerConfig`: `size` (`'md'`), `data`, `disableClose` (`false`), `canClose`, `initialFocus` (`'first-field'`). **Không có `title` trong config** — tiêu đề nằm ở khung, để tên truy cập không thể lệch tiêu đề. `ref.close(kếtQuả)` kèm kết quả khác `undefined` luôn đóng, không hỏi |

`DrawerLayoutComponent`: `title` (`input.required`), `description`, và `canClose` khai ngay trong nội dung — nơi biết form đã đổi chưa; config thắng nếu có cả hai.

Tấm tạo bằng `DrawerService` gắn vòng đời như hộp của [`Dialog.md`](./Dialog.md): không để `closeOnNavigation` của CDK đóng nó lúc bấm Back khi `canClose` đang hỏi — `canClose` đi qua `closePredicate` của CDK nên cũng áp cho việc đóng khi Back; NXT chưa có e2e cho ca này. Như hộp, tấm chỉ gỡ khi lượt điều hướng hoàn tất **và path đổi**; đổi query param hay fragment không đóng tấm (xem [`Dialog.md`](./Dialog.md), mục *Vòng đời*).

### Checklist API — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70

| # | Mục | Ở `Drawer` |
| --- | --- | --- |
| 1 | Bốn quy ước | Có: `input()`/`output()` dạng hàm; `input.required` cho `title`; tên trung tính nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có: thân `<ng-content>`, chân `coreDrawerFooter`; `open()` nhận `TemplateRef` hay component. Nội dung `loading`, `error`, `empty` do màn đặt vào thân |
| 3 | `ControlValueAccessor` | Không áp dụng: không phải control biểu mẫu |
| 4 | `input()`, `model()`, `output()` | `input()` và `output()`; **không `model()` cho `open`** — cùng lý do `Dialog` |
| 5 | Chuỗi qua khoá dịch | Có — mục *Khoá i18n* |
| 6 | Token tầng component | Có: các token `--core-drawer-*` ở [`../DESIGN.md`](../DESIGN.md) §12.5 |
| 7 | Harness | Có — mục dưới |
| 8 | API công khai ổn định | Đổi tên hay kiểu một input, output, slot, hay thứ tự ba hàng *Hành vi khi người dùng đóng* là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). Bỏ `variant`, `position`, đổi `slot="footer"` thành `coreDrawerFooter` là phá vỡ của chính lượt này |

### Khoá i18n

| Khoá | Câu | Chỗ dùng |
| --- | --- | --- |
| `chung.dong` | Đóng (có sẵn) | `aria-label` nút Đóng của khung |
| `chung.roiBieuMau.tieuDe` | Rời khỏi biểu mẫu khi chưa lưu? | Tiêu đề hộp xác nhận của `canCloseKhiDaDoi` |
| `chung.roiBieuMau.moTa` | Thay đổi của bạn sẽ mất nếu rời đi. | Mô tả hộp |
| `chung.roiBieuMau.roi` | Rời khỏi | Nút xác nhận (`confirmLabel`) |
| `chung.roiBieuMau.o` | Ở lại | Nút huỷ (`cancelLabel`) |

Bốn khoá `chung.roiBieuMau.*` đã có ở `src/FE/public/i18n/vi.json` (đọc mã 2026-11-11) và do hàm `canCloseKhiDaDoi` dùng; không dùng `chung.roiTrang.*` — người dùng không rời trang. Mọi chữ khác — tiêu đề, mô tả, nút ở chân — do nơi gọi truyền đã dịch. Dự án ghi đè bằng tệp dịch của mình.

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `DrawerHarness` | `.cdk-dialog-container` có khung `core-drawer-layout`, tìm bằng `documentRootLocatorFactory()` | `with({ title?, id? })`; `getTitle()`, `getId()`, `isBusy()`; `pressEscape()`, `clickBackdrop()`, `clickClose()`; `getFooterButtons()`; `getFocusedElement()` |

## Do / Don't

- ✅ Dựng đầu và chân ngay từ khung hình đầu tiên, kể cả khi thân còn đang tải.
- ✅ Hỏi xác nhận trước khi đóng một drawer có thay đổi chưa lưu — bằng `canClose`.
- ✅ Trả focus về đúng nút đã mở.
- ✅ Báo kết quả sau khi lưu bằng `Toast`.
- ✅ Đặt `disableClose` khi đang ghi.
- ❌ Không dùng `Drawer` cho xác nhận xoá. Đó là việc của hộp xác nhận.
- ❌ Không cho thân, đầu và chân cùng cuộn.
- ❌ Không mở drawer chồng lên drawer.
- ❌ Không phủ `pointer-events: none` lên cả tấm để "khoá".
- ❌ Không truyền tên truy cập tách khỏi tiêu đề hiển thị.
- ❌ Không ghi `z-index` bằng số cho lớp nổi.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Có cho kéo đổi bề rộng không? Người dùng bảng nhiều cột hay muốn drawer hẹp lại. Đổi lại là một thao tác chuột nữa phải có đường đi bằng bàn phím | Dự án đầu tiên có bảng nhiều cột kèm drawer |
| 2 | Giá trị thô trong CSS NXT không có token: `translateX(100%)` của chuyển động vào. [`../CLAUDE.md`](../CLAUDE.md) §6: giá trị thô không có token là lỗi phải ghi ở đây. `100%` là toàn bề rộng của chính tấm, không phải một cỡ — có thể giữ như hằng cấu trúc nếu bộ dò F71 không bắt. Mã về 2026-11-10 giữ `translateX(100%)`; bộ dò F71 không bắt | `test-engineer` (chạy bộ dò); `design-expert` |
| 3 | `canClose` đi qua `closePredicate` nên cũng chặn việc CDK đóng tấm khi bấm Back (NXT ghi chưa có e2e). Hợp đồng quan sát được: khi `canClose` đang hỏi mà người dùng Back, hỏi một lần; Back bị guard huỷ thì tấm ở lại | `frontend-expert`; `test-engineer` viết ca khi có nơi dùng truyền `canClose` |

## Danh sách hành vi của bản cũ và phân loại

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `Drawer` cũ, unit test của lớp bọc cũ, spec ghim ở `platform/`, `e2e/`, khảo sát API 2026-11-09.

Viết tắt tệp ca, đường dẫn tính từ `src/FE/`: **[DR]** = `src/app/shared/ui/drawer/drawer.component.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi; **[ND]** = `src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.giu-hanh-vi-drawer.spec.ts`; **[E10]** = `e2e/man/10-nguoi-dung.spec.ts` (khối `người dùng — danh sách — bảng lọc`). Nơi dùng hôm nay: `FilterPanel` ở màn danh sách người dùng, cùng ba form tạo (người dùng, đơn vị, quản trị đơn vị — hàng *Nơi dùng ngoài `FilterPanel`* ở bảng đầu tệp); ca của ba form nằm ở màn của chúng.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Mở/đóng khai báo; nơi dùng đặt `open = false` (bấm "Áp dụng") thì **không** phát `closed` nhưng vẫn trả focus về nút đã mở | **giữ** | [DR] `trang cha đặt open = false (bấm Áp dụng): KHÔNG phát closed nhưng vẫn trả focus về nút đã mở`. [ND] `nút Áp dụng nằm ngoài <form> nhưng bấm vẫn gửi: URL mang điều kiện, bảng đóng, focus về nút Lọc`. [E10] `áp lọc: hộp thoại đóng, focus về nút lọc, URL và chip cập nhật, nút lọc mang số điều kiện` |
| 2 | Phần tử gốc `role="dialog"`, `aria-modal`, **`aria-labelledby` trỏ vào tiêu đề**, `id` = `panelId` (đích `aria-controls`); nút lọc `aria-expanded` đồng bộ | **giữ** — lệch NXT (`aria-label` = config `title`, không `id`) | [DR] `mở: phần tử gốc mang role="dialog", aria-modal, aria-labelledby trỏ vào tiêu đề và id = panelId`. [ND] `nút Lọc đồng bộ với bảng: đóng aria-expanded=false, mở aria-expanded=true, bảng là role=dialog mang đúng id`. [E10] `nút lọc mở hộp thoại modal; focus vào trường đầu tiên; nút mang aria-expanded/aria-controls` |
| 3 | Focus lúc mở: **ô nhập đầu tiên của thân**, không có ô thì nút Đóng; đặt qua `datFocusLucMo`; mở lại sau Escape vẫn vào trường đầu | **giữ** — lệch NXT (`first-tabbable` luôn rơi vào nút Đóng); `Xoá hết` giữ tấm mở và đưa focus về trường đầu là việc của `FilterPanel` — **nơi dùng tự lo** | [DR] `mở: focus vào ô nhập ĐẦU TIÊN của thân, không vào nút đóng`; `mở: thân không có ô nhập → focus vào nút đóng`. [ND] `Escape rồi mở lại ngay: mở được lần hai, vẫn focus vào trường đầu (không kẹt sau lần đóng trước)`. [E10] `Xoá hết: gỡ điều kiện ngay, hộp thoại giữ mở, focus về trường đầu` |
| 4 | Bẫy focus: Tab và Shift+Tab không ra nền | **giữ** | [DR] `bẫy focus: Tab ra khỏi phần tử cuối vòng về phần tử đầu, không thoát ra nền`. [E10] `bẫy focus: Tab và Shift+Tab không bao giờ ra khỏi hộp thoại` |
| 5 | Đóng bằng Escape, nút Đóng, bấm nền: phát `closed`, đóng, **trả focus về nút đã mở**, `aria-expanded` về `false`, URL không đổi | **giữ** | [DR] `Escape: phát closed, đóng drawer và trả focus về nút đã mở`; `nút đóng: phát closed và trả focus về nút đã mở`; `bấm lớp phủ: phát closed và trả focus về nút đã mở`. [ND] `bấm nền: bảng đóng, focus về nút Lọc, aria-expanded về false, URL không đổi`. [E10] `Escape đóng hộp thoại và trả focus về nút lọc` |
| 6 | Bấm nền khi đã chọn dở một trường: bỏ phần chưa áp, mở lại thấy trường trống | **giữ**; việc bỏ nháp là **nơi dùng tự lo** — `FilterPanel` nghe `closed` | [ND] `bấm nền khi đã chọn dở một trường: bỏ phần chưa áp, URL không đổi, mở lại thấy trường trống` |
| 7 | Phần tử đã mở không còn trong DOM thì focus về vùng `main` | **giữ** — NXT chỉ có `restoreFocus`, đường lui này CoreAndSkill thêm | [DR] `phần tử đã mở không còn trong DOM → focus về vùng <main>` |
| 8 | `loading`: `aria-busy="true"` trên thân; đầu và chân vẫn dựng | **giữ** | [DR] `loading → aria-busy="true" trên thân, đầu và chân vẫn có mặt` |
| 9 | Ba phần, **chỉ thân cuộn**; chân nằm ngoài thân cuộn | **giữ** | [DR] `chân nằm ngoài thân cuộn (chỉ thân cuộn)` |
| 10 | Nút "Áp dụng" ở chân gắn vào form bằng thuộc tính `form`: Enter trong một trường cũng áp lọc | **giữ** — chân chiếu nội dung; gắn form là việc của nơi dùng | [ND] `nút Áp dụng nằm ngoài <form> nhưng bấm vẫn gửi …` |
| 11 | Đóng xong thì gỡ lớp phủ và khoá cuộn; component bị huỷ giữa lúc lớp phủ đang ra, bấm Back khi tấm mở, rời màn ngay sau Escape — không để lại lớp phủ hay khoá cuộn | **giữ** — tấm gỡ theo vòng đời component chủ | [DR] `đóng thì không dựng gì vào <body>`; `đóng xong hoạt ảnh ra: lớp phủ được gỡ khỏi <body> và khoá cuộn nền được nhả`; `huỷ component giữa lúc lớp phủ đang ra: không để lại lớp phủ và khoá cuộn nền`. [ND] `bấm Back khi bảng đang mở: màn rời đi, không còn hộp thoại, lớp phủ hay khoá cuộn nền nào ở lại`; `rời màn NGAY sau Escape (lúc lớp phủ đang đóng): không để lại lớp phủ và khoá cuộn nền` — ca "giữa lúc lớp phủ đang ra" mất đối tượng khi tấm ra tức thì (hàng 12), viết lại thành "đóng rồi huỷ chủ ngay: không sót lớp phủ" |
| 12 | Chuyển động: tấm — vào `--dur-base` + `--ease-decelerate`, ra `--dur-base` + `--ease-accelerate`, `transition: transform` của thư viện gỡ; lớp phủ chạy keyframes riêng `--dur-base` + `--ease-standard` | **bỏ có chủ đích** — theo NXT: vào `--core-motion-duration-slow` + `--core-motion-ease-enter` (trượt từ cạnh phải); ra tức thì, khớp *Chiều thu* của [`../DESIGN.md`](../DESIGN.md) §7 *Lớp nổi neo*; lớp phủ theo token của lớp nổi | [DR] `tấm — pha vào: --dur-base, --ease-decelerate`; `tấm — pha ra: --dur-base, --ease-accelerate …`; `lớp phủ — cả hai pha: --dur-base, --ease-standard, keyframes riêng của app` — đổi token mong đợi; ca pha ra ghim hành vi mới (ra tức thì) |
| 13 | Vị trí `right`/`left`/`bottom`: dưới `$bp-sm` neo đáy, cao tối đa `85vh`, vạch trang trí ở đầu (hình thức do người dùng chốt 2026-10-08); `left` giữ neo trái ở mọi ngưỡng cho drawer của `Sidebar` | `right` **giữ**. `bottom` và vạch **bỏ có chủ đích** — người dùng chốt 2026-11-11, component mới là nguồn: tấm luôn neo phải, ở màn hẹp chiếm 100vw. `left` **bỏ có chủ đích** — nơi dùng duy nhất là drawer điều hướng của `Sidebar`, chưa dựng và sẽ thành sidenav của `app-shell` (pha 4) | [DR] `dưới $bp-sm: neo đáy; position="left" giữ neo trái ở mọi ngưỡng` — viết lại thành "khung nhìn hẹp: tấm chiếm 100vw, neo phải" |
| 14 | Ba cỡ `sm`/`md`/`lg`, trần `min(bề rộng cỡ, 92vw)`; bo góc `--radius-lg` ở hai góc phía trong, `--radius-0` ở cạnh dính mép | Ba cỡ **giữ**. Trần 92vw và bo góc **bỏ có chủ đích** — theo NXT trần `100vw`, tấm vuông góc, một viền ở cạnh phía nội dung | *chưa có ca* |
| 15 | Biến thể `edit` (lớp phủ, khoá cuộn, bẫy focus) và `inspect` (không lớp phủ, không bẫy focus, chọn hàng khác thì nội dung đổi tại chỗ, `aria-live` khi đổi bản ghi) — `inspect` hoãn từ 2026-10-08 | `edit` **giữ** — NXT luôn modal; input `variant` bỏ vì chỉ còn một giá trị. `inspect` **bỏ có chủ đích** — chưa nơi dùng nào, NXT không có; điều kiện mở lại: một spec màn cần "xem tiếp hàng khác mà danh sách phía sau vẫn bấm được" | *chưa có ca* |
| 16 | `dirty` và `confirmDiscard` — Escape hỏi xác nhận khi có dữ liệu chưa lưu (chưa dựng) | **bỏ có chủ đích** — thay bằng `canClose` của NXT, cùng việc, linh hoạt hơn; hôm nay panel lọc luôn `dirty = false` | *chưa có ca* |
| 17 | `fullScreen` của thư viện không phơi; không có tấm phủ kín màn | **giữ** — không có | *chưa có ca* |
| 18 | Lớp nổi mở từ trong drawer hiện trên tấm: hộp xác nhận, `tooltip`, bảng gợi ý của `combobox`; Escape đóng lớp trên cùng trước | **giữ** — top layer, thứ tự mở; theo NXT | *chưa có ca* cho riêng tấm; [`Tooltip.md`](./Tooltip.md) hàng 3 ghi *chưa có ca* ghim "`tooltip` trong drawer: `Escape` đóng tooltip, drawer ở lại" |

## Ngoại lệ so với Fiori

Không có — component không còn được màn Core dùng.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Form tạo dựng trên `Drawer` cạnh phải (người dùng, đơn vị, quản trị đơn vị) → **rút khỏi màn Core**: form ngắn `Dialog`, form dài trang riêng | Fiori không có ngăn kéo cho form; người dùng duyệt Q2 — ADR-0141 quyết định 40 |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-12 | Bảng *có thật hôm nay*: ba form tạo "còn dựng `<core-drawer`" → đã chuyển sang `Dialog` `md`; không còn nơi dùng ngoài trang trưng bày; neo đổi theo thư mục `drawer-host/`, tên lớp `DrawerComponent` → `CoreDrawerHost`. Nội dung spec **giữ nguyên**, chưa chuyển sang lịch sử | Mã đã về (lô 3a); phiên chính chốt theo uỷ quyền 2026-11-12 — việc chuyển `kind` làm khi gỡ mã |
