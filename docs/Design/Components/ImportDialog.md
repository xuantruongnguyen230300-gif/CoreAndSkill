---
kind: luat
scope: core
verified: chua-doi-chieu
---

# ImportDialog

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG — có mã, test chưa chạy.** Viết 2026-11-18 theo luồng nhập người dùng chốt sau khi thử tay: nút Nhập chỉ icon mở một form chọn tệp kèm nút tải tệp mẫu; form chờ trong lúc nhập rồi đóng ([ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 19, 25). Mã về cùng ngày; chưa ai chạy test và đối chiếu trọn spec với mã, nên `verified:` giữ `chua-doi-chieu` và chưa lật ✅. Bảng dưới khai phần đã neo (đọc mã 2026-11-18, đường dẫn dưới `src/FE/src/app/shared/components/import-dialog/`).

| Mục trong spec | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Component, selector | `import-dialog.component.ts`, chuỗi `selector: 'core-import-dialog'`, chuỗi `export class CoreImportDialog {` | — |
| Đầu vào `data` | `import-dialog.component.ts`, chuỗi `export interface DuLieuHopNhap`, chuỗi `inject<DuLieuHopNhap>(DIALOG_DATA)`; form gọi thẳng `source.execute` — chuỗi `this.du.source.execute(f).subscribe({`. **Lệch câu cũ của spec** (cấu hình `CauHinhNhapTep` cộng một hàm thực hiện của luồng): `data` mang `source`. Spec để tên trường, tên hàm cho `frontend-expert`; mục *API* đã viết theo mã | Chạy test — `test-engineer` |
| Nút Nhập đổi chữ, giữ bề rộng | `import-dialog.component.html`, chuỗi `K.dangXuLy \| translate`; `import-dialog.component.scss`, chuỗi `visibility: hidden;` | Đo bề rộng không đổi trên trình duyệt — `test-engineer` |
| Tệp đã chọn đọc lên | `import-dialog.component.html`, chuỗi `aria-live="polite"` | — |
| Kiểm đuôi, dung lượng lúc chọn | Báo ngay khi chọn tệp, đúng hàng *Chọn hay thả một tệp* của mục *Luồng trong hộp*; khoá ở `import-dialog-loi.ts` | — |
| Thả nhiều tệp | Lấy tệp đầu: `import-dialog.component.ts`, chuỗi `e.dataTransfer?.files.item(0)`. Spec nay ghi đúng hành vi này | — |
| Hướng dẫn giới hạn | Hai khoá riêng `chung.nhapTep.luatDungLuong`, `chung.nhapTep.luatSoDong` (`import-dialog-loi.ts`, chuỗi `luatDungLuong: 'chung.nhapTep.luatDungLuong',`), thay khoá gộp `luatGioiHan` của bản spec đầu — mục *Khoá i18n* đã theo | — |
| Harness | `import-dialog.harness.ts`, chuỗi `export class ImportDialogHarness` | — |
| Nhãn cột trong câu lỗi; viền ô Tệp | `frontend-expert` đang sửa hai lỗi nhỏ (2026-11-18); chưa đối chiếu | Theo mục *Luồng trong hộp* và *Kích thước* của spec |
| Chuyển động (🚧 đã chốt 2026-11-26, đang thi công — [ADR-0173](../../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án) | Khung là `Dialog`, chuyển động hôm nay của `Dialog` — [`Dialog.md`](./Dialog.md) bảng đầu tệp, hàng *Chuyển động, nền che* | Mở, đóng theo [`Dialog.md`](./Dialog.md) mục *Chuyển động*; hộp này không thêm nhịp riêng |

Mục không có tên trong bảng thì chưa ai đối chiếu với mã.

**Nền:** tự dựng. Khung là [`Dialog.md`](./Dialog.md) — hộp thoại có form, mở bằng `DialogService.open`; bẫy focus, trả focus, khoá cuộn nền giao cho `@angular/cdk/dialog`. Thân ghép [`FormField.md`](./FormField.md) (nhãn, hướng dẫn, dòng lỗi của ô), [`Button.md`](./Button.md), [`Icon.md`](./Icon.md). Ô chọn tệp là **phần riêng của hộp**, không phải component công khai (quyết định 25). Nó dùng `input type="file"` gốc và sự kiện kéo thả gốc của HTML, theo luật truy cập của spec `FileUpload` đã rút; spec đó là tài liệu lịch sử nên không ghép được. Hộp không đọc nội dung tệp: nó đưa tệp cho luồng nhập dùng chung (`NhapTepService`, [`Toolbar.md`](./Toolbar.md) đoạn *Nhập từ tệp — luồng của nơi dùng*). Thư mục đích `import-dialog` dưới `shared/components/`, selector `core-import-dialog`, lớp `CoreImportDialog`.

**Mốc nguồn:** HIG `sheets` cho hộp thoại có form, `progress-indicators` cho lúc đang nhập, `feedback` cho lý do nút vô hiệu (đọc 2026-11-16 — ngày đọc ở hàng 66, 69, 68 bảng dịch; lượt này không đọc lại). Ô chọn tệp: HIG không có trang tương ứng — suy diễn từ `sheets`. Giá trị: tự dựng. Token: không có nhóm `--core-import-dialog-*`; dùng nhóm `--core-dialog-*` và token ngữ nghĩa.

---

## Mục đích

Một form dùng chung để chọn một tệp bảng tính và nhập nó vào danh sách đang xem — kèm nút tải tệp mẫu —, chờ tới khi nhập xong rồi tự đóng; màn chỉ khai cấu hình.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Nút Nhập (`import`) của [`Toolbar.md`](./Toolbar.md) trên một màn có lưới; tài nguyên có endpoint nhập theo card khuôn [`../../contracts/exports.md`](../../contracts/exports.md) §2, hoặc một nguồn trong bộ nhớ trả đúng kiểu đó | 🛑 Đính kèm tệp vào một bản ghi → chưa có component; ô chọn tệp của hộp nâng thành `FileUpload` bằng spec mới khi có nơi dùng thứ hai (quyết định 25) |
| Thêm mới nhiều bản ghi từ một tệp; cột là khai báo trường của danh mục (quyết định 35) | 🛑 Sửa hàng loạt, cập nhật theo khoá → không có: nhập chỉ thêm mới (quyết định 3) |
| | 🛑 Báo kết quả nhập trong hộp → hộp đóng khi xong; kết quả là toast ([`Toast.md`](./Toast.md)) |

### Tầng lồng nhau

Tầng 5 — nội dung của `Dialog` ([`../COMPONENTS.md`](../COMPONENTS.md) §2.4); ghép `FormField`, `Button`, `Icon`. Không mở lớp nổi nào chồng lên; lỗi hiện trong hộp.

## Biến thể

Không có biến thể. Một hộp thoại cỡ `md`, một form:

| Vùng | Nội dung |
| --- | --- |
| Đầu | Tiêu đề từ `titleKey` của cấu hình, vắng thì `chung.nhapTep.tieuDe` |
| Thân — ô **Tệp** (bắt buộc) | Nhãn `chung.nhapTep.nhanTep`. Hướng dẫn của ô: các đuôi nhận (`chung.nhapTep.luatDuoi`), cộng giới hạn khi nguồn có `limits` (`chung.nhapTep.luatDungLuong`, `chung.nhapTep.luatSoDong`) — nói **trước** khi chọn. Vùng thả cao một hàng control: chưa chọn — icon `upload` · *Kéo tệp vào đây, hoặc* · nút `secondary` *Chọn tệp…*; đã chọn — icon `document` · tên tệp (cắt `…` một dòng) · cỡ tệp theo [`Format.md`](./Format.md) · nút chỉ icon `decline` *Bỏ tệp*. Dưới ô là dòng lỗi giữ chỗ một dòng của [`FormField.md`](./FormField.md) |
| Chân | Trái (`coreDialogStart`): nút dạng liên kết *Tải tệp mẫu*, icon `download`. Phải: **[Huỷ] rồi [Nhập]** — Huỷ `secondary`, Nhập `primary` `type="submit"` gắn `form` (luật *Hộp thoại có form* của `Dialog`) |

### Luồng trong hộp

| Lúc | Hộp |
| --- | --- |
| Mở | Ô Tệp trống; Nhập vô hiệu kèm lý do *Chọn một tệp trước*; focus vào *Chọn tệp…* |
| Chọn hay thả một tệp — thả nhiều tệp thì lấy tệp đầu | Tệp hiện trong vùng thả; dòng lỗi cũ **xoá**; kiểm đuôi và `limits` ở máy khách — sai thì lỗi dưới ô, Nhập vẫn vô hiệu |
| Bấm *Tải tệp mẫu* | Tải tệp mẫu của nguồn; nút `loading` trong lúc tải; hỏng thì lỗi dưới ô |
| Bấm Nhập (hay `Enter`) | Nút Nhập `loading`, chữ đổi thành **Đang xử lý** (`chung.nhapTep.dangXuLy`, không `…`); Huỷ, *Tải tệp mẫu*, ô Tệp `disabled`; `Esc` và Huỷ không đóng (`loading` + `loadingBlocksClose`); hộp `aria-busy="true"`. Hộp chờ tới khi việc nhập kết thúc |
| Lỗi cả tệp — `CORE.FILE.TOO_LARGE`, `CORE.IMPORT.TOO_MANY_ROWS`, `CORE.IMPORT.COLUMNS_MISMATCH`, `CORE.VALIDATION.FAILED` trên `File`, việc `failed`, mất theo dõi tiến độ | Hộp **ở lại**; câu lỗi dưới ô Tệp (câu của mã ở nhánh `loi.*`, hay `chung.nhapTep.matTheoDoi`); Nhập về chữ *Nhập*, hết `loading`; Huỷ dùng lại được. Chọn tệp khác thì xoá lỗi |
| Xong (việc `succeeded`, kể cả có dòng lỗi) | Hộp **đóng** và trả kết quả; luồng nhập tải lại lưới giữ trang và hiện toast kết quả — toast thường hay toast có nút hành động theo [`Toolbar.md`](./Toolbar.md) đoạn *Nhập từ tệp — luồng của nơi dùng*, [`Toast.md`](./Toast.md) |

**Đánh đổi — chờ trong hộp, không đóng được.** Người dùng chốt form chờ trong lúc nhập rồi đóng. Được: một chỗ nhìn, lỗi cả tệp hiện ngay cạnh ô để chọn lại tệp. Mất: trong lúc chạy không có lối thoát — một tệp lớn giữ hộp tới khi xong, vì không có endpoint huỷ việc (quyết định 24) và đóng giữa chừng là mất kết quả. Hàng ngoại lệ 1.

**Chữ nút đổi mà bề rộng không đổi.** Nút Nhập giữ bề rộng của nhãn dài hơn trong hai nhãn — hai nhãn xếp chồng một ô, nhãn không dùng ẩn bằng `visibility: hidden` —, nên đổi sang *Đang xử lý* không đẩy Huỷ (LW7). Đây là chỗ hộp khác luật *nhãn giữ nguyên khi `loading`* của `Button`: người dùng chốt đổi chữ.

## Kích thước

| Khoản | Token |
| --- | --- |
| Bề rộng hộp | `md` — `--core-dialog-width-md` ← `--core-size-dialog-md`; luật bề rộng thật của `Dialog` |
| Control | `--core-size-control-md`; vùng thả cao đúng một hàng control |
| Vùng thả | Đệm `--core-space-inset-lg`, bo `--core-radius-container`, viền `--core-border-width-default` nét đứt (từ khoá CSS ở component, như ô chỉ đọc — [`../DESIGN.md`](../DESIGN.md) §11) |
| Khe | Trong ô `--core-space-gap-md`; đầu, thân, chân `--core-dialog-gap` |

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Ô Tệp trống, hướng dẫn hiện, dòng lỗi giữ chỗ trống; Nhập vô hiệu kèm lý do | Có |
| `hover` | Không áp dụng ở mức hộp; vùng thả không đổi khi rê — control của nó là nút *Chọn tệp…* | — |
| `focus-visible` | Vòng của control con, `--core-focus-ring-width`, `--core-focus-ring-color` | Có, ở control con |
| `active` | Không áp dụng: hộp không phải control | — |
| `disabled` | Nhập khi chưa có tệp hay tệp sai đuôi, `limits`: `aria-disabled="true"`, giữ focus, lý do ở `Tooltip` nối `aria-describedby` (hàng 68). Lúc đang nhập: Huỷ, *Tải tệp mẫu*, *Chọn tệp…*, *Bỏ tệp* `disabled` thật, vùng thả bỏ qua tệp thả vào | Có |
| `loading` | Đang nhập: Nhập `loading` chữ *Đang xử lý*, `aria-busy` trên hộp, không lớp phủ (luật `Dialog`). Đang tải mẫu: *Tải tệp mẫu* `loading` | Có |
| `error` | Lỗi cả tệp và lỗi đuôi, `limits` là lỗi **của ô Tệp**: chữ `--core-color-text-danger` kèm icon `error` trong dòng giữ chỗ của `FormField` (`role="alert"` khi chèn chữ); ô mang `aria-invalid="true"`. Chọn tệp khác thì xoá | Có |
| `empty` | Ô Tệp chưa có tệp — chính là `default` | Có |

**Kéo tệp vào vùng thả:** viền `--core-color-border-input-focus`, nền `--core-color-bg-primary-subtle`, tức thì; chỉ ở thiết bị có chuột.

## Token dùng

Không token tầng component riêng.

| Nhóm | Token |
| --- | --- |
| Khung hộp | Nhóm `--core-dialog-*` ([`Dialog.md`](./Dialog.md) *Token dùng*), `--core-dialog-width-md`; control trong hộp đọc bậc `-raised` |
| Vùng thả | `--core-color-border-input`; kéo vào: `--core-color-border-input-focus`, `--core-color-bg-primary-subtle`; `--core-border-width-default`, `--core-radius-container`, `--core-space-inset-lg` |
| Chữ | Tên tệp `--core-color-text-default`; cỡ tệp, hướng dẫn `--core-color-text-subtle` (hướng dẫn theo `FormField`) |
| Lỗi | `--core-color-text-danger`, `--core-color-icon-danger` |
| Icon | `--core-size-icon-md`, `--core-color-icon-subtle` |
| Khe, focus | `--core-space-gap-md`, `--core-focus-ring-width`, `--core-focus-ring-color` |

Icon ([`../Icons.md`](../Icons.md) §5): `upload`, `document`, `decline`, `download`, `error`. Không thêm icon.

## Responsive

| Điều kiện | Hành vi |
| --- | --- |
| Khung nhìn hẹp hơn `md` | Hộp rộng bằng khung nhìn trừ hai lề, căn giữa (luật `Dialog`); tên tệp cắt `…` |
| `@media (hover: none)` | Vùng thả bỏ chữ *Kéo tệp vào đây, hoặc* và icon, chỉ còn nút *Chọn tệp…* |
| Chân hẹp | Nút xuống dòng, Huỷ rồi Nhập vẫn dồn phải, Nhập ngoài cùng phải; *Tải tệp mẫu* ở dạt trái lên hàng riêng |

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Vai trò, tên | `role="dialog"` của `Dialog`, `aria-labelledby` trỏ tiêu đề |
| Focus lúc mở | Nút *Chọn tệp…*, đặt bằng `initialFocus` dạng selector — không dùng `first-field` vì ô `input type="file"` ẩn có thể bị chọn |
| Ô chọn tệp | `input type="file"` thật, `accept` từ `extensions`, một tệp; ẩn về hình nhưng **không** `display: none`, ngoài thứ tự `Tab` (`tabindex="-1"`). Điểm dừng là `<button type="button">` *Chọn tệp…*, nó mở hộp chọn tệp của hệ điều hành và mang `aria-describedby` trỏ hướng dẫn và dòng lỗi của ô. Vùng thả không phải control, kéo thả chỉ là đường thêm |
| Tệp đã chọn | Vùng `aria-live="polite"` đọc `chung.nhapTep.daChon`; nút *Bỏ tệp* chỉ icon mang `aria-label` nêu **tên tệp** (`chung.nhapTep.boTep`). Bỏ tệp thì focus về *Chọn tệp…* |
| Thứ tự `Tab` | *Chọn tệp…* (hay *Bỏ tệp*) → *Tải tệp mẫu* → Huỷ → Nhập |
| Bàn phím | `Enter` trên nút: bấm nút đó; `Enter` ở nơi khác của form: gửi (Nhập), trừ khi Nhập vô hiệu hay `loading`. `Esc`: đóng khi không đang nhập |
| Đang nhập | `aria-busy="true"` trên hộp; chữ *Đang xử lý* là tên truy cập mới của nút, focus ở lại nút |
| Lỗi | `role="alert"` khi chèn chữ lỗi; ô `aria-invalid`. Focus ở lại chỗ đang đứng |
| Đóng | Focus về nút Nhập của `Toolbar`, hay nút `…` khi Nhập đang gộp trong đó (CDK `restoreFocus`). Toast kết quả không lấy focus |

## API

Checklist [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1:

| # | Mục | Có / không áp dụng | Tên hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | Nhận cấu hình qua `data` của `DialogService.open` (`DIALOG_DATA`); không inject service lấy dữ liệu — nhập đi qua hàm của luồng nhập truyền vào; tên trung tính; không `ViewChild` |
| 2 | Content projection | Không áp dụng | Hộp tự vẽ; phần theo màn vào qua cấu hình |
| 3 | `ControlValueAccessor` | Không áp dụng | Ô chọn tệp là phần riêng của hộp, không control biểu mẫu công khai |
| 4 | `input()`, `model()`, `output()` | Không áp dụng | Đầu vào `data`, đầu ra `DialogRef.close(ketQua)` |
| 5 | Khoá dịch | Có | `chung.nhapTep.*`, `chung.huy` — mục *Khoá i18n* |
| 6 | Token tầng component | Không áp dụng | Không số đo riêng |
| 7 | Harness | Có | `ImportDialogHarness` |
| 8 | API ổn định | Có | Đổi trường của `data`, của kết quả, khoá dịch là phá vỡ — `CHANGELOG.md` |

**Mở hộp.** Luồng nhập (`NhapTepService`) gọi `DialogService.open(CoreImportDialog, { size: 'md', data, disableClose: true })` khi nút Nhập của `Toolbar` phát `actionTriggered`; hộp tự xử lý `Esc`. `data` (`DuLieuHopNhap`): nguồn nhập `source` của màn — form gọi thẳng `source.execute` và tải mẫu qua nguồn —, đuôi nhận, `limits` tuỳ chọn, `titleKey` tuỳ chọn; lấy từ cấu hình `CauHinhNhapTep` ở `core/nhap-tep/`. Hộp đóng bằng `DialogRef.close` với kết quả việc khi xong; Huỷ, `Esc` đóng không kết quả. Tên trường, tên hàm do `frontend-expert` khai.

### Khoá i18n

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.nhapTep.tieuDe` | Nhập từ tệp | Tiêu đề mặc định |
| `chung.nhapTep.nhanTep` | Tệp | Nhãn ô |
| `chung.nhapTep.luatDuoi` · `.luatDungLuong` · `.luatSoDong` | Nhận tệp {{duoi}}. · Tối đa {{dungLuong}}. · Tối đa {{soDong}} dòng. | Hướng dẫn của ô; `duoi` nối bằng hàm danh sách của `Format` |
| `chung.nhapTep.keoTha` · `.chonTep` | Kéo tệp vào đây, hoặc · Chọn tệp… | Vùng thả |
| `chung.nhapTep.daChon` · `.boTep` | Đã chọn tệp {{ten}}. · Bỏ tệp {{ten}} | Vùng `aria-live` · `aria-label` nút bỏ |
| `chung.nhapTep.taiMau` | Tải tệp mẫu | Nút ở chân |
| `chung.nhapTep.nhap` · `.dangXuLy` | Nhập · Đang xử lý | Nút chính; chữ lúc đang nhập (phiên chính chọn, chờ duyệt) |
| `chung.nhapTep.chuaChonTep` | Chọn một tệp trước. | Lý do Nhập vô hiệu |
| `chung.nhapTep.saiDuoi` | Chỉ nhận tệp {{duoi}}. | Lỗi đuôi |
| `chung.nhapTep.loiTaiMau` | Không tải được tệp mẫu. Thử lại sau. | Lỗi tải mẫu không có mã |
| `chung.nhapTep.matTheoDoi` | Mất kết nối với việc nhập. Việc có thể vẫn đang chạy trên máy chủ. | Lỗi mất theo dõi |
| `chung.huy` | Huỷ (có sẵn) | Nút Huỷ |

Lỗi có mã dùng câu ở nhánh `loi.*`; câu `COLUMNS_MISMATCH` theo khối tuỳ chọn ở [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) §5.1. Câu toast kết quả ở [`Toolbar.md`](./Toolbar.md).

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `ImportDialogHarness` | `core-import-dialog`, tìm bằng `documentRootLocatorFactory()` | `getHint()`, `chooseFile(file)`, `dropFiles(files)`, `getFileName()`, `removeFile()`, `clickTemplate()`, `isImportDisabled()`, `getImportDisabledReason()`, `clickImport()`, `getImportLabel()`, `isBusy()`, `getError()`, `clickCancel()`, `pressEscape()` |

## Ngoại lệ so với nguồn hình thức

Chuẩn đo: `sheets`, `progress-indicators`, `feedback` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2).

| # | Chỗ | Nguồn hình thức | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Không lối thoát trong lúc nhập | Hàng 66 (`sheets`): có lối thoát ngoài nút Xong — `Esc`, Huỷ đóng | `Esc`, Huỷ vô hiệu tới khi việc nhập kết thúc | `nghiep-vu` | Người dùng chốt form chờ trong lúc nhập rồi đóng (2026-11-17); không endpoint huỷ việc (ADR-0158 quyết định 24) |
| 2 | Chỉ báo đang nhập | Hàng 69 (`progress-indicators`): ưu tiên chỉ báo xác định | Nút `loading` chữ *Đang xử lý*, không thanh tiến độ | `nghiep-vu` | Người dùng chốt chữ nút đổi; giữ form gọn một ô |

## Ổn định bố cục, hiệu năng

| Trạng thái | Dời bố cục? | Vì sao |
| --- | --- | --- |
| Chọn, bỏ tệp | Không | Vùng thả cao một hàng control ở cả hai nội dung |
| Lỗi hiện, mất | Không, với lỗi một dòng | Dòng lỗi giữ chỗ của `FormField`; lỗi nhiều dòng giãn hộp như `Dialog` |
| Nhập → *Đang xử lý* | Không | Nút giữ bề rộng nhãn dài hơn |

Hiệu năng: không `backdrop-filter`; bóng của `Dialog`; đổi viền vùng thả tức thì. Mở, đóng mang chuyển động của khung `Dialog` ([`Dialog.md`](./Dialog.md) mục *Chuyển động*), không nhịp riêng; nút trong hộp theo [`Button.md`](./Button.md). Hỏi tiến độ là việc của luồng nhập, ngừng khi hộp đóng.

## Do / Don't

- ✅ Nói đuôi nhận, giới hạn trước khi chọn tệp, trong hướng dẫn của ô.
- ✅ Xoá lỗi ngay khi người dùng chọn tệp khác.
- ✅ Đóng hộp khi xong; kết quả là toast, lưới tải lại giữ trang.
- ❌ Không cho đóng hộp giữa lúc nhập; không thêm `…` vào *Đang xử lý*.
- ❌ Không mở hộp thông báo chồng lên hộp nhập; lỗi ở dưới ô.
- ❌ Không đọc nội dung tệp trong hộp, không nạp thư viện bảng tính ở `shared/`, `core/`.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | ~~Duyệt các câu chờ duyệt — gồm *Đang xử lý*~~ **Đã trả lời 2026-12-04 (người dùng): duyệt toàn bộ, tiền tố đã gỡ** | Đã trả lời |
| 2 | Tệp lớn giữ hộp không đóng được tới khi xong (ngoại lệ 1). Có cần trần thời gian chờ, hay chỉ báo xác định cho tệp lớn, khi màn có máy chủ dùng hộp? Hôm nay chưa màn nào của repo mở hộp (đọc 2026-11-22; lệnh `grep -rln "NhapTepService" src/FE/src/app --include=*.html --include=*.page.ts` không in màn nào) | Người dùng, khi có màn thật có máy chủ |
