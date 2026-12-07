---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Cấu hình kho nguyên vật liệu và Quản lý kho nguyên vật liệu (Pha 3) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 3 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**; mặc định là của `design-expert` theo lời giao "không dừng hỏi" (mục *Cần chốt* cuối mỗi màn). Hai màn: **Cấu hình kho** (một trang cài đặt, ba thẻ — quyết định các ô và luật của mọi phiếu kho) và **Quản lý kho** (danh mục kho — theo khuôn danh mục K của [44](./44-nong-nghiep-khuon-man-danh-muc.md)). Khuôn chung kho và phiếu chứng từ ở [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) (CT1–CT13); khuôn Pha 2 ở [52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (C1–C10).

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Trang cấu hình ba thẻ, hỏi bỏ khi rời trang: `src/FE/src/app/modules/nong-nghiep/material-warehouse-config/pages/warehouse-config/warehouse-config.page.html` — `<core-object-page navigation="tabs">`, `<app-warehouse-config-business-tab [store]="store" />`; `src/FE/src/app/modules/nong-nghiep/material-warehouse-config/material-warehouse-config.routes.ts` — `canDeactivate: [unsavedChangesGuard],` | Ô từng thẻ, xem trước mã, khoá khi đã có dữ liệu, chấm lỗi ở nhãn thẻ: chưa đối chiếu từng câu |
| Dải mặc định, dải ô chưa hợp lệ, tag chỉ xem: cùng tệp trang — `'nongNghiep.materialWarehouseConfig.notice.defaults'`, `'nongNghiep.materialWarehouseConfig.notice.invalid'`, `'nongNghiep.materialWarehouseConfig.readOnly'` | Câu chữ đã duyệt 2026-12-04 (tiền tố chờ duyệt đã gỡ) |
| Quản lý kho: danh sách lưới, trang form `new` · `:id/edit`, hộp xem: `src/FE/src/app/modules/nong-nghiep/material-warehouses/material-warehouses.routes.ts` — `path: ':id/edit',`; `src/FE/src/app/modules/nong-nghiep/material-warehouses/pages/warehouse-list/warehouse-list.page.html` — `<core-data-grid`; `src/FE/src/app/modules/nong-nghiep/material-warehouses/components/warehouse-view-dialog/warehouse-view-dialog.component.ts` — `selector: 'app-warehouse-view-dialog'` | Cột, bộ lọc, ô form, responsive, accessibility: chưa đối chiếu từng câu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); nhóm *Quản lý kho vật tư*, hai mục đầu
> **Quyền:** mục *Quyền* của [`vat-tu-cau-hinh-kho`](../../../spec/nong-nghiep/vat-tu-cau-hinh-kho/business-rules.md) và [`vat-tu-kho`](../../../spec/nong-nghiep/vat-tu-kho/business-rules.md); ẩn nút theo `CH-BR-08`

**Nguồn nghiệp vụ:** `VTCH-US-01…03`, `VTCH-AC-…`, `VTCH-BR-01…08`, `VTCH-TB-01…04`; `VTKH-US-01…02`, `VTKH-AC-…`, `VTKH-BR-01…05`; `KHO-BR-07`, `KHO-BR-08`, `KHO-BR-12`, `KHO-BR-18`. Giả định áp: `P3-Q01`, `Q15`, `Q18`, `Q19`, `Q21`.

---

## Cấu hình kho nguyên vật liệu (`/nong-nghiep/material-warehouse-config`)

Một trang cài đặt **mỗi đơn vị một bộ** (`VTCH-BR-01`), không danh sách. Nguồn là bộ ba thẻ nối nhau bằng nút *Tiếp theo*; spec dùng **ba tab của một `ObjectPage` và một nút Lưu chung** (đơn giản nhất: một trạng thái "đã đổi", một lần lưu, không phải đi hết ba bước mới lưu). Hình dạng này khác nguồn — *Cần chốt* 1.

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — cuộn theo nội dung
    - PageHeader — tiêu đề "Cấu hình kho nguyên vật liệu" + mô tả một dòng; không nút
    - Alert tone="info" (chỉ khi đơn vị chưa lưu cấu hình) — "Đơn vị chưa lưu cấu hình: đang hiện giá trị mặc định, mọi công tắc tắt." (KHO-BR-18)
    - Alert tone="danger" (chỉ sau bấm [Lưu] không hợp lệ) — "Có {{n}} ô chưa hợp lệ ở: {{cacThe}}."
    - core-object-page navigation="tabs" — ba tab; mỗi tab là một core-object-page-section
      - tab "Kiểu kho"
          - ba core-card (không link) xếp dọc, mỗi card: tiêu đề · mô tả một câu · RadioGroup
              - "Kho công ty" — RadioGroup hai giá trị "Kho vật lý" · "Kho ảo"; kèm FormField hint giải thích vật lý/ảo
              - "Kho nhóm sản xuất" — RadioGroup MỘT giá trị "Kho ảo", chọn sẵn
              - "Kho nông hộ" — RadioGroup MỘT giá trị "Kho ảo", chọn sẵn, disabled (không đổi — VTCH-BR-04)
      - tab "Sinh mã tự động"
          - section phụ "Mã kho" — RadioGroup "Cấu hình mã kho tự động" · "Tự khai báo mã kho khi thêm mới";
              khi tự động: core-grid hai cột — Độ dài tối đa* · Tiền tố* · Dấu phân cách* (select 4 giá trị) · Số chữ số* (select 1–10) · Xem trước (FormField readonly)
          - section phụ "Mã phiếu" — Checkbox "Reset số thứ tự mã phiếu";
              tắt: Độ dài tối đa* · Dấu phân cách* · Số chữ số*;
              bật: thêm Cấu hình theo* (RadioGroup Tháng · Năm) · Dấu phân cách chu kỳ* · Định dạng năm* (RadioGroup yyyy · yy)
          - khối bốn dòng cố định (không thêm, không xoá) — mỗi dòng core-grid ba ô: Tên hiển thị (chữ chỉ đọc) · Tiền tố* (FormField) · Xem trước (FormField readonly)
              bốn loại: Phiếu nhập kho · Phiếu xuất kho · Phiếu điều chuyển kho · Phiếu kiểm kê
      - tab "Nghiệp vụ" — bốn core-card xếp dọc, ô là Checkbox (hiệu lực sau Lưu, K3 — không Switch):
          - "Ngày bắt đầu năm tài chính" — hai select Ngày · Tháng
          - "Quản lý kho" — Checkbox "Cho phép xuất âm tồn kho"
          - "Quản lý kho theo mùa vụ" — Checkbox "Theo dõi kho theo mùa vụ" · Checkbox "Cho phép xuất âm tồn kho theo mùa vụ"
          - "Quản lý lô và hạn sử dụng" — Checkbox "Quản lý theo lô hàng" · Checkbox "Quản lý hạn sử dụng vật tư" + FormField "Cảnh báo vật tư sắp hết hạn (số ngày trước)*" · Checkbox "Cho phép xuất âm tồn kho theo lô (batch)"
      - [coreObjectPageFooter] — [Huỷ] (secondary) · [Lưu] (primary, ngoài cùng phải); KHÔNG vẽ khi thiếu quyền Sửa
```

- **Xem trước** (`VTCH-AC-02.2…02.4`): chữ readonly, **tính ở trình duyệt** bằng hàm định dạng với **số 1** từ các ô đang nhập (không đọc bộ đếm — `KHO-AC-03.1`): tiền tố + [tháng + năm theo định dạng nếu bật reset] + số thứ tự đệm đủ số chữ số, theo dấu phân cách. Reset theo Năm không có phần tháng (`VTCH-AC-02.4`). Cập nhật khi rời ô; **không** `aria-live` (không đọc lên mỗi lần gõ). Là **mẫu**, không phải số sẽ cấp (số cấp lúc Lưu phiếu — [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) CT5).
- **Ô phụ thuộc theo công tắc.** *Cảnh báo … số ngày* **ẩn** khi `Quản lý hạn sử dụng` tắt (`VTCH-AC-03.2`), bắt buộc, số nguyên dương khi bật (`VTCH-AC-03.3`, `03.4`). "Cho phép xuất âm tồn kho theo mùa vụ" và "… theo lô" `disabled` kèm hướng dẫn `nongNghiep.materialWarehouseConfig.hint.needsParent` khi công tắc cha tắt (xuất âm chỉ có tác dụng khi **mọi** công tắc áp cho bộ chiều đều bật — `KHO-AC-02.4b`); giá trị đã lưu của ô con **giữ nguyên** khi cha tắt.
- **Khoá khi đã có dữ liệu** (`VTCH-AC-01.4`, `03.10`; `P3-Q18`, `Q19`): trang đọc từ máy chủ cờ khoá. Khi **đã có kho hay chứng từ ghi sổ**: RadioGroup *Kho công ty* `disabled`. Khi **đã có chứng từ Đã ghi sổ**: Checkbox "Quản lý theo lô hàng" và "Theo dõi kho theo mùa vụ" `disabled` — mỗi ô kèm hướng dẫn `.hint.locked` ("Đã có phiếu ghi sổ nên không đổi được."). Các công tắc **xuất âm, hạn sử dụng, khuôn số phiếu** luôn đổi được (`VTCH-AC-03.10a`), chỉ tác động việc về sau.
- **Hai tab còn lại khi tab đang xem hợp lệ**: tab nào có ô lỗi hiện chấm cảnh báo ở nhãn tab (chữ phụ "có lỗi" cho trình đọc màn hình, không chỉ chấm). Bấm [Lưu] không hợp lệ: không gửi, **chuyển sang tab có lỗi đầu**, focus vào ô lỗi đầu, `Alert` `danger` đầu trang liệt kê tab có lỗi.
- **Không quyền Sửa** (`VTCH-AC-01.6`): mọi ô `readonly`/`disabled`, không thanh chân, `core-tag` "Chỉ xem" cạnh tiêu đề (`PageHeader` `[corePageMeta]`); vẫn đọc đủ ba tab.
- **Đóng khi còn thay đổi:** `unsavedChangesGuard` hỏi bỏ (`CH-TB-08`, `chung.roiBieuMau.*`). [Huỷ] khi đã đổi: hỏi bỏ rồi đưa form về giá trị đã lưu (`VTCH-AC-01.5`, `03.11`); chưa đổi: không làm gì (trang không có chỗ để "đóng").
- **Lưu xong:** toast `success` (`VTCH-TB-03`), form giữ ở tab đang xem, cờ khoá đọc lại.

### Câu chữ

Khoá `nongNghiep.materialWarehouseConfig.*`. Nhãn ô bám chữ của nguồn (đọc 27/11/2026).

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Cấu hình kho nguyên vật liệu · Khai báo kiểu kho, cách sinh mã và các luật nghiệp vụ của kho vật tư. | `nongNghiep.materialWarehouseConfig.title` · `.description` · `menu.nong-nghiep-material-warehouse-config` |
| Ba tab | Kiểu kho · Sinh mã tự động · Nghiệp vụ | `nongNghiep.materialWarehouseConfig.tab.warehouseType` · `.tab.numbering` · `.tab.business` |
| Dải chưa lưu cấu hình | Đơn vị chưa lưu cấu hình: đang hiện giá trị mặc định, mọi công tắc tắt. | `nongNghiep.materialWarehouseConfig.notice.defaults` |
| Dải lỗi tổng hợp | Có {{count}} ô chưa hợp lệ ở: {{tabs}}. | `nongNghiep.materialWarehouseConfig.notice.invalid` |
| Tag chỉ xem | Chỉ xem | `nongNghiep.materialWarehouseConfig.readOnly` |
| Tab Kiểu kho — tên ba card · mô tả | Kho công ty · Kho trung tâm, quản lý toàn bộ vật tư. · Kho nhóm sản xuất · Kho của từng nhóm sản xuất. · Kho nông hộ · Kho của nông hộ thành viên. | `nongNghiep.materialWarehouseConfig.type.company` · `.type.companyDesc` · `.type.group` · `.type.groupDesc` · `.type.household` · `.type.householdDesc` |
| Hai giá trị · giải thích | Kho vật lý · Kho ảo · Kho vật lý có vị trí thực; kho ảo chỉ là thực thể dữ liệu, không có vị trí. | `nongNghiep.materialWarehouseConfig.type.physical` · `.type.virtual` · `.type.hint` |
| Tab Sinh mã — hai mục | Mã kho · Mã phiếu | `nongNghiep.materialWarehouseConfig.numbering.warehouse` · `.numbering.document` |
| Mã kho — hai lựa chọn | Cấu hình mã kho tự động · Tự khai báo mã kho khi thêm mới | `nongNghiep.materialWarehouseConfig.numbering.auto` · `.numbering.manual` |
| Nhãn ô sinh mã | Độ dài tối đa · Tiền tố · Dấu phân cách · Số chữ số · Xem trước · Cấu hình theo · Dấu phân cách chu kỳ · Định dạng năm | `nongNghiep.materialWarehouseConfig.field.maxLength` · `.prefix` · `.separator` · `.digits` · `.preview` · `.cycle` · `.cycleSeparator` · `.yearFormat` |
| Bốn giá trị dấu phân cách | Dấu gạch ngang (-) · Dấu gạch chéo (/) · Dấu chấm (.) · Không sử dụng dấu phân cách | `nongNghiep.materialWarehouseConfig.separator.dash` · `.slash` · `.dot` · `.none` |
| Reset — nhãn · hai chu kỳ · hai định dạng năm | Reset số thứ tự mã phiếu · Tháng · Năm · yyyy · yy | `nongNghiep.materialWarehouseConfig.reset.label` · `.cycle.month` · `.cycle.year` · `.yearFormat.long` · `.yearFormat.short` |
| Bốn loại phiếu | Phiếu nhập kho · Phiếu xuất kho · Phiếu điều chuyển kho · Phiếu kiểm kê | `nongNghiep.materialWarehouseConfig.docType.receipt` · `.issue` · `.transfer` · `.stocktake` |
| Cột dòng loại phiếu | Tên hiển thị · Tiền tố · Xem trước | `nongNghiep.materialWarehouseConfig.docType.displayName` · dùng `.field.prefix` · `.field.preview` |
| Tab Nghiệp vụ — bốn card | Ngày bắt đầu năm tài chính · Quản lý kho · Quản lý kho theo mùa vụ · Quản lý lô và hạn sử dụng | `nongNghiep.materialWarehouseConfig.business.fiscalYear` · `.business.stock` · `.business.season` · `.business.lot` |
| Ô ngày bắt đầu năm tài chính | Ngày · Tháng · Tồn kho đầu kỳ — cho phép cấu hình ngày bắt đầu năm tài chính. | `nongNghiep.materialWarehouseConfig.field.fiscalDay` · `.field.fiscalMonth` · `.hint.fiscalYear` |
| Công tắc xuất âm chung · hướng dẫn | Cho phép xuất âm tồn kho · Tắt: không thể tạo phiếu xuất khi tồn kho không đủ. | `nongNghiep.materialWarehouseConfig.switch.allowNegative` · `.hint.negative` |
| Công tắc theo mùa vụ · xuất âm theo mùa vụ | Theo dõi kho theo mùa vụ · Cho phép xuất âm tồn kho theo mùa vụ | `nongNghiep.materialWarehouseConfig.switch.trackSeason` · `.switch.allowNegativeSeason` |
| Công tắc lô · hạn · xuất âm theo lô | Quản lý theo lô hàng · Quản lý hạn sử dụng vật tư · Cho phép xuất âm tồn kho theo lô (batch) | `nongNghiep.materialWarehouseConfig.switch.trackLot` · `.switch.trackExpiry` · `.switch.allowNegativeLot` |
| Ô số ngày cảnh báo | Cảnh báo vật tư sắp hết hạn (số ngày trước) | `nongNghiep.materialWarehouseConfig.field.expiryWarnDays` |
| Hướng dẫn công tắc cha · khoá | Chỉ có tác dụng khi bật công tắc bên trên. · Đã có phiếu ghi sổ nên không đổi được. | `nongNghiep.materialWarehouseConfig.hint.needsParent` · `.hint.locked` |
| Lỗi tiền tố trùng · mã vượt độ dài · số ngày | Tiền tố đã dùng cho loại phiếu khác. · Mã dự kiến của {{loai}} dài {{dai}} ký tự, vượt độ dài tối đa {{max}}. · Số ngày phải là số nguyên dương. | `nongNghiep.materialWarehouseConfig.validation.prefixDuplicate` · `.validation.codeTooLong` · `.validation.expiryDays` |
| Hộp không đổi được vì có dữ liệu — tiêu đề · mô tả | Không đổi được cấu hình · Đã có dữ liệu dùng {{ten}} nên không đổi được. | `nongNghiep.materialWarehouseConfig.locked.title` · `.locked.message` |
| Toast lưu · hộp bỏ thay đổi | Đã lưu cấu hình kho. · dùng `chung.roiBieuMau.*` | `nongNghiep.materialWarehouseConfig.toast.saved` |
| Lỗi tải cấu hình | Không tải được cấu hình kho | `nongNghiep.materialWarehouseConfig.error.loadFailed` |

### Trạng thái

- **mặc định:** ba tab theo mục *Sơ đồ bố cục*; thanh chân khi có quyền Sửa.
- **đang tải:** lần đầu — `ObjectPage` giữ khung, các tab và ô giữ chỗ bằng `Skeleton` (khung trễ LW14); [Lưu] `disabled` tới khi có dữ liệu.
- **rỗng:** không áp dụng — đơn vị chưa lưu cấu hình thì trang hiện **giá trị mặc định** kèm `Alert` `info` (không phải trạng thái rỗng); lần Lưu đầu tạo bộ cấu hình.
- **lỗi:** tải hỏng — `EmptyState` `error` cỡ md, nút "Thử lại"; mất kết nối khi lưu — toast lỗi của interceptor, form giữ nguyên; xung đột đồng thời `CORE.CONCURRENCY.CONFLICT` — `Alert` `warning` đầu trang, tải lại (C9). 403 đường chung.
- **kiểm tra dữ liệu:** lỗi dưới từng ô (icon cộng chữ) khi rời ô và khi bấm [Lưu] (tiền tố trống, dấu phân cách trống, số chữ số trống — `VTCH-AC-02.7`; số ngày — `VTCH-AC-03.3`, `03.4`; **tiền tố trùng** giữa các loại phiếu — `VTCH-AC-02.9`; **mã vượt độ dài tối đa** — `VTCH-AC-02.8`); tóm tắt ở `Alert` đầu trang; lỗi máy chủ gắn vào đúng ô, mất khi sửa ô đó.
- **đang lưu:** [Lưu] `loading`, [Huỷ] `disabled`; bấm lặp chỉ gửi một lần.

Bảng mã lỗi (đề xuất, theo CT11 của [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md)):

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô trống / sai kiểu | `CORE.VALIDATION.FAILED` kèm `fieldErrors` | Dưới ô | Có — Lưu |
| Đổi công tắc khoá khi đã có dữ liệu (`VTCH-TB-01`; kèm nơi đang dùng) | `NONGNGHIEP.WAREHOUSE_CONFIG.LOCKED` | Hộp thông báo `warning` (C6) rồi tải lại cờ khoá | Có — Lưu |
| Trùng tiền tố, mã vượt độ dài (`VTCH-TB-02`) | `NONGNGHIEP.WAREHOUSE_CONFIG.PREFIX_DUPLICATE` · `.CODE_TOO_LONG` | Dưới ô Tiền tố / Độ dài tối đa của loại phiếu | Có — Lưu |

### Responsive

Như K13. Trên `$bp-md`: ba card của tab Kiểu kho xếp dọc; `core-grid` hai cột của tab Sinh mã. **Dưới `$bp-md`:** lưới về một cột; bốn dòng loại phiếu mỗi dòng ba ô xếp dọc; thanh tab của `ObjectPage` cuộn ngang (không xuống dòng), tab hiện tại tự cuộn vào; thanh chân giữ hai nút. Không dữ liệu nào bị ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `settings` (mục menu), `alert`, `information`. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Một Lưu chung cho ba tab thay vì "Tiếp theo" từng bước** (nguồn). *Ai trả lời:* người dùng.
2. **Ô "Ngày bắt đầu năm tài chính" là hai select ngày–tháng** (nguồn chọn ngày/tháng, không năm; `P3-Q20`). `DatePicker` luôn có năm nên không dùng. *Ai trả lời:* người dùng.
3. **Ba mục giá trị khoá** (kiểu kho; lô và mùa vụ): cờ khoá do máy chủ trả — hợp đồng của `backend-expert`. *Ai trả lời:* `backend-expert`.
4. **Câu chữ:** đã duyệt (người dùng 2026-12-04); câu *Xem trước* là mẫu, không phải số sẽ cấp.

---

## Quản lý kho nguyên vật liệu — danh sách (`/nong-nghiep/material-warehouses`)

Danh mục kho của đơn vị — **theo khuôn danh mục K1–K15 của [44](./44-nong-nghiep-khuon-man-danh-muc.md)**, không theo khuôn Pha 2: có cột *Mã kho* ghim trái, ba nút hành động `show`·`edit`·`delete` (K2), hộp xem chỉ đọc (K8), xoá có "đang được dùng" (K9). Chỉ nêu chỗ khác. Kho dùng chung hai loại hàng (cột loại hàng = vật tư) — màn Pha 3 **chỉ thấy kho vật tư**; kho nông sản là menu của Pha 5.

### Sơ đồ bố cục

Như K1. Khác:

```text
- khối danh sách = core-data-grid fill
  - Toolbar — ô tìm (Mã hoặc Tên kho, VTKH-AC-02.1) · Bộ lọc + chip · nút chính "Thêm mới" `add` → /new
      (KHÔNG Nhập, KHÔNG Xuất, KHÔNG "Thêm từ hệ thống": kho là dữ liệu của đơn vị)
  - cột: Mã kho (ghim trái, sắp xếp, mặc định TĂNG) · Tên kho (grow, sắp xếp) · Loại kho (Tag: Kho vật lý `none` · Kho ảo `info`) · Địa chỉ (cắt "…" kèm Tooltip; khối địa chỉ [49]) · Người phụ trách · Diện tích (m², căn phải) · Sức chứa (tấn, căn phải) · Trạng thái (Tag: Hoạt động `success` · Ngừng hoạt động `none`) · cột hành động (show · edit · delete)
  - Pagination — DataGrid ghép
```

- **Bộ lọc:** *Trạng thái* (hai giá trị), *Người phụ trách* (`Combobox` người dùng của đơn vị, `searchMode="server"`, `clearable`) — `VTKH-AC-02.2`. Không trường Nguồn dữ liệu (kho không có nguồn).
- **Sắp xếp mặc định Mã tăng dần** (K1). Tìm không phân biệt hoa thường và dấu.
- **Xoá:** hộp xác nhận K9; kho **đã có tồn hay chứng từ** → hộp `warning` "đang được dùng" (`VTKH-AC-02.6`, `KHO-BR-12`) với nơi dùng *"{{count}} phiếu chứng từ"* và *"{{count}} dòng tồn"* (bỏ dòng 0) kèm gợi ý "Hãy chuyển sang Ngừng hoạt động." Ngừng hoạt động làm bằng ô *Hoạt động* của form Sửa (kho còn tồn vẫn ngừng được, **không cảnh báo** — `VTKH-AC-02.5`).
- Tài khoản **không có Thêm**: không nút "Thêm mới" (`VTKH-AC-01.8`); không có Sửa: không `edit`.

### Câu chữ

Khoá `nongNghiep.materialWarehouses.*`; câu mẫu K15 với {{doiTuong}} = "kho" (viết hoa đầu câu: "Kho"). Riêng:

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Quản lý kho nguyên vật liệu · Danh sách kho vật tư của đơn vị: tìm, lọc, thêm và cập nhật. | `nongNghiep.materialWarehouses.title` · `.description` · `menu.nong-nghiep-material-warehouses` |
| Ô tìm | Tìm theo mã hoặc tên kho | `nongNghiep.materialWarehouses.search.label` |
| Cột | Mã kho · Tên kho · Loại kho · Địa chỉ · Người phụ trách · Diện tích (m²) · Sức chứa (tấn) · Trạng thái | `nongNghiep.materialWarehouses.column.code` · `.name` · `.type` · `.address` · `.manager` · `.area` · `.capacity` · `.status` |
| Trường lọc | Trạng thái · Người phụ trách | `nongNghiep.chung.trangThai.nhan` · `nongNghiep.materialWarehouses.filter.manager` |
| Hộp "đang được dùng" — dòng nơi dùng | {{count}} phiếu chứng từ · {{count}} dòng tồn kho | `nongNghiep.materialWarehouses.inUse.byDocuments` · `.inUse.byStock` |
| Rỗng — chưa có · không có kết quả | Chưa có kho nào. Hãy thêm kho đầu tiên để lập phiếu nhập. · Không có kho phù hợp. | `nongNghiep.materialWarehouses.empty.title` · `.empty.description` · `.noResults.title` |

Các câu còn lại (nút, toast, xoá, lỗi tải, rỗng) theo K15 với khoá `nongNghiep.materialWarehouses.*`.

### Trạng thái

Như K12 (`DataGrid` giữ `state`; không ca nào đổi kích thước khung). Rỗng lần đầu: EmptyState `first-use`, nút `primary` "Thêm mới" nếu có quyền Thêm. Rỗng lọc: `no-results`, nút "Xoá tìm kiếm và bộ lọc". Kiểm tra dữ liệu: không áp dụng ở danh sách (thuộc form).

### Responsive

Như K13. Cột *Mã kho* ghim trái, hành động ghim phải, mọi cột còn lại cuộn ngang trong vùng lưới — **không cột nào ẩn**, nên không thông tin nào mất.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `show`, `edit`, `delete`, `building` (mục menu). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Danh sách theo K (có Mã, nút `show`)** — khác phiếu chứng từ (C1, liên kết ở ô tên). Cùng một menu Pha 3 mà hai kiểu — đồng bộ với điểm 8 của tệp 52. *Ai trả lời:* người dùng.
2. **Loại kho hiện cột Tag** (`VTKH-BR-05`): kho ảo không bắt buộc địa chỉ, diện tích, sức chứa nên ô đó trống "—". *Ai trả lời:* người dùng.

---

## Form Thêm / Sửa kho và hộp xem (`/nong-nghiep/material-warehouses/new`, `/:id/edit`)

Nguồn nghiệp vụ: `VTKH-US-01`, `VTKH-AC-01.1…08`, `VTKH-BR-01…05`, `KHO-AC-03.4`, `KHO-AC-03.5`. Mười ô nhập nên **trang riêng** (K4, từ chín ô trở lên) dù nguồn dùng hộp.

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — cuộn theo nội dung
    - PageHeader — breadcrumb "Quản lý kho nguyên vật liệu / Thêm mới" · "… / {tên}"; tiêu đề "Thêm kho" · "Sửa kho"
    - core-object-page navigation="anchors"
      - section "Thông tin cơ bản" — core-grid hai cột; FormField có nhãn thật:
          - Mã kho* — coreInput (≤ 50, khởi điểm) khi cấu hình mã kho là "Tự khai báo"; khi "Tự động": FormField readonly hiện "Tự sinh khi lưu" (KHO-AC-03.5), sau Lưu là mã thật; mã duy nhất trong đơn vị (KHO-TB-05, lỗi dưới ô)
          - Tên kho* — coreInput (≤ 200, khởi điểm)
          - Loại kho — FormField readonly: "Kho vật lý" hay "Kho ảo", theo màn cấu hình (không sửa ở đây — VTKH-BR-05)
          - Người phụ trách* — Combobox searchMode="server", người dùng của đơn vị
          - Diện tích kho* (m²) — coreInput decimal, > 0
          - Sức chứa kho* (tấn) — coreInput decimal, > 0; chữ phụ "Chỉ để tham khảo, không chặn nhập vượt." (VTKH-BR-03)
          - Mô tả — textarea[coreInput] span cả hàng, bộ đếm n/500
          - Hoạt động — Checkbox, tick sẵn ở form Thêm (K3)
      - section "Địa chỉ" — khối địa chỉ Tỉnh → Xã + địa chỉ chi tiết (49); Tỉnh*, Phường/Xã*, Địa chỉ chi tiết* (kho vật lý);
          kho ảo: ba ô KHÔNG bắt buộc (dấu * bỏ), và Diện tích, Sức chứa cũng không bắt buộc
      - [coreObjectPageFooter] — [Huỷ] · [Lưu và tạo mới] (chỉ form Thêm) · [Lưu] (primary)
```

- **Ô phụ thuộc:** Xã `disabled` tới khi chọn Tỉnh, đổi Tỉnh thì xoá Xã (K7; `VTKH-AC-01.5`). Địa chỉ lưu **chụp** mã và tên (`VTKH-BR-04`): kho cũ giữ địa chỉ khi danh mục đổi — hiện tên đã lưu kèm `core-tag` nếu xã không còn (theo 49).
- **Lưu / Lưu và tạo mới / Huỷ / đóng khi đã đổi:** theo K4 (`VTKH-AC-01.2`, `01.3`: Lưu và tạo mới giữ form **trống**, không giữ ô nào).
- **Hộp xem** (nút `show`, K8): `Dialog` `lg`, `Descriptions` `columns="2"`; mục theo form, địa chỉ một chuỗi, Loại kho và Trạng thái là `core-tag`, nhóm *Thông tin hệ thống*; chân [Đóng] · [Sửa…] (khi có quyền Sửa).
- **Ngừng hoạt động của kho** (ô *Hoạt động*): kho không còn trong ô chọn kho của phiếu **mới**; phiếu cũ giữ (`KHO-BR-08`).
- **Hai người sửa đè** (`VTKH-AC-02.8`): C9 — toast cảnh báo, tải lại, `Alert` `warning` đầu trang.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang · đường dẫn | Thêm kho · Sửa kho · Quản lý kho nguyên vật liệu / {{name}} | `nongNghiep.materialWarehouses.form.titleCreate` · `.titleEdit` · `.breadcrumb` |
| Tên hai khối | Thông tin cơ bản · Địa chỉ | `nongNghiep.materialWarehouses.form.section.basic` · `.section.address` |
| Nhãn ô | Mã kho · Tên kho · Loại kho · Người phụ trách · Diện tích kho (m²) · Sức chứa kho (tấn) · Mô tả · Hoạt động | `nongNghiep.materialWarehouses.form.field.code` · `.name` · `.type` · `.manager` · `.area` · `.capacity` · `.description` · `.active` |
| Chữ mã tự sinh | Tự sinh khi lưu | `nongNghiep.chung.chungTu.soPhieu.tuSinh` |
| Hướng dẫn sức chứa | Chỉ để tham khảo, không chặn nhập vượt. | `nongNghiep.materialWarehouses.form.hint.capacity` |
| Lỗi diện tích · sức chứa | {{tenTruong}} phải là số lớn hơn 0. | `nongNghiep.materialWarehouses.validation.positive` |
| Ba nhãn địa chỉ | dùng `nongNghiep.chung.diaChi.tinh` · `.xa` · `.chiTiet` (49) | — |
| Lỗi mã trùng | Mã kho {{code}} đã có trong đơn vị. | `nongNghiep.chung.validation.codeDuplicate` |
| Hộp xem — tiêu đề | Chi tiết kho | `nongNghiep.materialWarehouses.detail.title` |
| Toast thêm · sửa · xoá | Đã thêm kho {{name}}. · Đã lưu thay đổi của kho {{name}}. · Đã xoá kho {{name}}. | `nongNghiep.materialWarehouses.toast.created` · `.updated` · `.deleted` |

### Trạng thái

- **mặc định:** form theo mục *Sơ đồ bố cục*; thêm mới — ô trống, *Hoạt động* tick, Xã `disabled` kèm "Chọn tỉnh/thành phố trước."
- **đang tải** (mở `:id/edit`): `PageHeader` `loading`, section giữ chỗ bằng `Skeleton`, [Lưu] `disabled`.
- **rỗng:** không áp dụng cho trang form.
- **lỗi:** tải hỏng — `EmptyState` `error` cỡ md, "Thử lại"; kho đã xoá — `EmptyState` "Kho không còn tồn tại" nút về danh sách (`CH-TB-11`); xung đột — `Alert` `warning` + tải lại.
- **kiểm tra dữ liệu:** như K3/K4 — lỗi dưới ô khi rời và khi bấm Lưu, focus ô lỗi đầu; mã trùng dưới ô Mã kho; số ≤ 0 dưới ô tương ứng.
- **đang lưu:** [Lưu] `loading`, hai nút khác `disabled`.

### Responsive

Như K13: dưới `$bp-md` lưới về một cột, thanh neo cuộn ngang, thanh chân giữ ba nút (hẹp quá thì [Lưu và tạo mới] vào menu `…`). Hộp xem rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `edit`, `delete`, `show`. Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Người phụ trách là ai** (`P3-Q21`): spec dùng người dùng Core của đơn vị (chọn một). Nguồn không nói. *Ai trả lời:* `ba-analyst`.
2. **Kho của nhóm sản xuất / nông hộ** (`KHO-BR-15` có "kho cấp nhóm"): form **chưa có** ô *Nhóm sản xuất* hay *Nông hộ* chủ kho vì nguồn kho NVL không có; ADR-0180 để cột nhóm tuỳ chọn. Thêm ô khi BA xác nhận. *Ai trả lời:* `ba-analyst`.
3. **Diện tích, sức chứa dương và không trần trên** (`P3-Q21`): khoảng hợp lệ chưa có. *Ai trả lời:* `ba-analyst`.
4. **Câu chữ:** đã duyệt (người dùng 2026-12-04).
