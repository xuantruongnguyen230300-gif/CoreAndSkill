---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Tồn kho vật tư đầu kỳ và hộp Kết chuyển kho (Pha 3) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 3 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì**; mặc định là của `design-expert` theo lời giao "không dừng hỏi" (mục *Cần chốt* cuối mỗi màn). Ba màn: **danh sách tồn đầu kỳ**, **trang Khai báo / xem tồn đầu kỳ** (một biến thể của phiếu chứng từ kho — [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) CT2, CT3, CT4) và **hộp Kết chuyển kho**. Khuôn Pha 2 ở [52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (C1–C10, mục C6 hộp xác nhận).

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Hộp Kết chuyển là tuyến con của danh sách; trang Khai báo, xem, sửa dùng trang chứng từ kho chung: `src/FE/src/app/modules/nong-nghiep/material-opening-stocks/material-opening-stocks.routes.ts` — `path: 'carry-forward',`, `import('../shared/stock/pages/stock-doc-form/stock-doc-form.page')`; `src/FE/src/app/modules/nong-nghiep/material-opening-stocks/material-opening-stocks.screen.ts` — `kind: 'opening',`; `src/FE/src/app/modules/nong-nghiep/material-opening-stocks/components/carry-forward-dialog/carry-forward-dialog.component.ts` — `selector: 'app-carry-forward-dialog'` | Cột, bộ lọc, nút chân [Lưu nháp] · [Chốt sổ…], hai trạng thái của hộp Kết chuyển, câu chữ: chưa đối chiếu từng câu |
| Khối tệp theo bộ chung của thẻ [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1: `src/FE/src/app/modules/nong-nghiep/shared/models/document-attachment.model.ts` — `'material-opening-stocks': of('nong-nghiep-material-opening-stock'),`; `src/FE/src/app/modules/nong-nghiep/shared/stock/pages/stock-doc-form/stock-doc-form.page.html` — `<app-file-attachments` | Khớp phần khối tệp |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); nhóm *Quản lý kho vật tư*, mục *Tồn kho vật tư đầu kỳ*
> **Quyền:** mục *Quyền* của [`vat-tu-ton-dau-ky`](../../../spec/nong-nghiep/vat-tu-ton-dau-ky/business-rules.md): Xem, Khai báo / Lưu nháp (`create`), Sửa, Xoá bản chưa chốt, **Chốt sổ**, **Kết chuyển kho** — hai hành động cuối là quyền riêng, tách khỏi Thêm/Sửa; ẩn nút theo `CH-BR-08`

**Nguồn nghiệp vụ:** `VTTK-US-01…03`, `VTTK-AC-01.1…15`, `02.1…15`, `03.1…5`, `VTTK-BR-01…07`, `VTTK-TB-01…08`; `KHO-BR-09`, `KHO-BR-18`, `KHO-BR-19`. Giả định áp: `P3-Q09`, `Q10`, `Q22`, `Q23`, `Q24`, `Q32`.

**Tồn đầu kỳ khác phiếu chứng từ thường ở bốn chỗ:** (1) **không có "số phiếu"** — định danh là **(kho, năm tài chính)**; (2) hai bước là **Lưu nháp → Chốt sổ** (nhãn `Chưa chốt sổ` · `Đã chốt sổ`), không Ghi sổ; (3) Chốt sổ là **một chiều**, không mở lại (`VTTK-BR-06`); (4) loại `Chốt sổ năm tài chính` do **Kết chuyển** sinh, không tạo tay.

---

## Danh sách tồn đầu kỳ (`/nong-nghiep/material-opening-stocks`)

### Sơ đồ bố cục

Theo C1 và [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) CT1; chỉ nêu khác:

```text
- khối danh sách = core-data-grid fill
  - Toolbar placement="attached"
    - nhóm trái: ô tìm (Mã hoặc tên kho) · Bộ lọc + chip
    - nhóm phải: nút "…" mang liên kết phụ "Kết chuyển kho…" (config.links; chỉ khi có quyền Kết chuyển — như K10) · vạch ngăn · Button primary "Khai báo" icon `add` → /new
    - (KHÔNG Nhập tệp, KHÔNG Xuất: bản đầu chỉ khai tay)
  - cột: Kho (Mã kho + Tên kho NVL; ghim trái, liên kết sang /:id; sắp xếp) · Năm tài chính (sắp xếp, mặc định GIẢM DẦN) · Loại nghiệp vụ · Kỳ chốt · Số vật tư (căn phải) · Người phụ trách · Trạng thái (Tag, tông CT9) · cột hành động
  - cột hành động: `edit`, `delete` — CHỈ bản `Chưa chốt sổ` (loại Khai báo lần đầu); bản `Đã chốt sổ` hay loại `Chốt sổ năm tài chính`: không nút
```

- **Bộ lọc** (`VTTK-AC-03.1…03.3`): **Năm tài chính** (`select`, danh sách năm có bản ghi — máy chủ trả), **Loại nghiệp vụ** (Khai báo lần đầu · Chốt sổ năm tài chính), **Trạng thái** (Chưa chốt sổ · Đã chốt sổ), **Người phụ trách** (`Combobox` người dùng, `clearable`). Chip cho mọi điều kiện đang bật.
- **Kết chuyển kho…** là liên kết phụ trong menu `…` (K10: `Toolbar` chưa có nút phụ có nhãn ngoài Nhập và Xuất — *Cần chốt* 1) trỏ tuyến con `/nong-nghiep/material-opening-stocks/carry-forward` **mở hộp trên danh sách** (màn C bên dưới); đóng hộp thì quay về tuyến danh sách giữ trạng thái lưới. Cũng có nút `secondary` cùng nhãn ở trạng thái rỗng lần đầu **chỉ khi** có quyền Kết chuyển.
- **Loại "Chốt sổ năm tài chính"** do hệ thống sinh: dòng hiện thêm `core-tag` `none` "Hệ thống sinh" cạnh Loại nghiệp vụ.
- **Ô "Kỳ chốt":** ngày cuối năm tài chính đã chốt (`coreDate`) khi `Đã chốt sổ`, "—" khi chưa; nguồn chưa nói điền gì — *Cần chốt* 3.

### Câu chữ

Khoá `nongNghiep.materialOpeningStocks.*`.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Tồn kho vật tư đầu kỳ · Khai báo số tồn có sẵn của từng kho, chốt sổ và kết chuyển sang năm mới. | `nongNghiep.materialOpeningStocks.title` · `.description` · `menu.nong-nghiep-material-opening-stocks` |
| Nút chính · liên kết phụ | Khai báo · Kết chuyển kho… | `nongNghiep.materialOpeningStocks.action.declare` · `.action.carryForward` |
| Ô tìm | Tìm theo mã hoặc tên kho | `nongNghiep.materialOpeningStocks.search.label` |
| Cột | Kho · Năm tài chính · Loại nghiệp vụ · Kỳ chốt · Số vật tư · Người phụ trách · Trạng thái | `nongNghiep.materialOpeningStocks.column.warehouse` · `.fiscalYear` · `.businessType` · `.closingPeriod` · `.itemCount` · `.manager` · `.status` |
| Trường lọc | Năm tài chính · Loại nghiệp vụ · Trạng thái · Người phụ trách | `nongNghiep.materialOpeningStocks.filter.fiscalYear` · `.businessType` · `.status` · `.manager` |
| Hai loại nghiệp vụ | Khai báo lần đầu · Chốt sổ năm tài chính | `nongNghiep.materialOpeningStocks.businessType.initial` · `.businessType.carryForward` |
| Hai trạng thái | Chưa chốt sổ · Đã chốt sổ | `nongNghiep.materialOpeningStocks.status.draft` · `.status.closed` |
| Rỗng — chưa có · không có kết quả | Chưa có tồn đầu kỳ. Khai báo số tồn có sẵn của kho để bắt đầu. · Không có bản tồn đầu kỳ phù hợp. | `nongNghiep.materialOpeningStocks.empty.title` · `.empty.description` · `.noResults.title` |
| Xoá bản chưa chốt — tiêu đề · mô tả | Xoá tồn đầu kỳ của {{kho}} năm {{nam}}? · Bản nháp và các dòng vật tư sẽ bị xoá. Không thể hoàn tác. | `nongNghiep.materialOpeningStocks.delete.confirmTitle` · `.delete.confirmMessage` |
| Lỗi tải danh sách | Không tải được danh sách tồn đầu kỳ | `nongNghiep.materialOpeningStocks.error.loadFailed` |

Câu còn lại (aria-label nút, toast, rỗng) theo K15 và C1 với {{doiTuong}} = "tồn đầu kỳ".

### Trạng thái

Như C1 và K12. Rỗng lần đầu: EmptyState `first-use`, nút `primary` "Khai báo" (quyền Thêm) và `secondary` "Kết chuyển kho…" (quyền Kết chuyển); rỗng lọc: `no-results`, "Xoá tìm kiếm và bộ lọc". Kiểm tra dữ liệu: không áp dụng ở danh sách.

### Responsive

Như K13 và C1: Toolbar tự gộp; cột *Kho* ghim trái, hành động ghim phải, cột còn lại cuộn ngang — không cột nào ẩn, không thông tin nào mất.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `edit`, `delete`, `overflow`, `table-view` (menu). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Lối vào "Kết chuyển kho…" nằm trong menu `…`** — ít thấy; đề xuất mở rộng `Toolbar` nhận nút phụ có nhãn (cùng điểm 9 của tệp 44). *Ai trả lời:* người dùng.
2. **Không nút `show`** (C1: liên kết ở ô Kho). *Ai trả lời:* người dùng, cùng điểm 8 của tệp 52.
3. **Cột "Kỳ chốt" điền gì** (nguồn không thấy dữ liệu). Mặc định: ngày cuối năm tài chính khi đã chốt. *Ai trả lời:* `ba-analyst`.

---

## Trang Khai báo / xem tồn đầu kỳ (`/new`, `/:id`, `/:id/edit`)

Một biến thể của phiếu chứng từ kho: **theo [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) CT2, CT3, CT4** (trang riêng `ObjectPage`, khối dòng K5, ô theo công tắc cấu hình, lỗi theo dòng, thanh chân). Nguồn dùng hộp lớn; spec dùng trang vì có bảng con nhiều ô. Nguồn nghiệp vụ: `VTTK-US-01`, `VTTK-AC-01.1…15`, `VTTK-BR-01…07`.

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — cuộn theo nội dung
    - PageHeader — breadcrumb "Tồn kho vật tư đầu kỳ / Khai báo" · "… / {kho} · {năm}"; tiêu đề "Khai báo tồn đầu kỳ"
      - [corePageMeta] — core-tag trạng thái (Chưa chốt sổ khi thêm)
    - Alert tone="info" (chỉ khi Đã chốt sổ, hay loại Chốt sổ năm tài chính) — chỉ xem (CT7)
    - Alert tone="warning" (chỉ khi xung đột đồng thời) — C9
    - core-object-page navigation="anchors"
      - section "Thông tin chung" — core-grid hai cột; FormField có nhãn thật:
          - Kho nguyên vật liệu*    — Combobox; kho Hoạt động; disabled khi Sửa (kho, năm là định danh, không đổi)
          - Năm tài chính*          — select năm; disabled khi Sửa
          - Loại nghiệp vụ          — FormField readonly "Khai báo lần đầu" (ô tự điền, không chọn tay — VTTK-AC-01.1)
          - Thời gian khai báo      — core-date-picker, chọn sẵn hôm nay
          - Ghi chú                 — textarea[coreInput] span cả hàng, bộ đếm n/500
      - section "Tệp đính kèm" — khối tệp K6; giới hạn và bộ kiểu theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1
      - section "Danh sách vật tư" — khối dòng CT4 (không có "Số phiếu", không Loại tạo tay); cột dòng:
          Mặt hàng* · Số lô* (khi bật lô) · Số lượng tồn* · Đơn vị tính* · Hạn sử dụng (không bắt buộc, VTTK-AC-01.9) · Mùa vụ (khi bật mùa vụ)
          hàng lọc đầu khối: Danh mục · Loại vật tư (CT4)
      - [coreObjectPageFooter] — [Huỷ] (secondary) · [Chốt sổ…] (secondary, icon `accept`; quyền Chốt sổ) · [Lưu nháp] (primary, ngoài cùng phải)
```

- **Khác CT2:** nhãn nút chính là **[Lưu nháp]**, nút phụ là **[Chốt sổ…]** (thay [Ghi sổ…]); không ô *Số phiếu* (định danh là kho + năm); *Loại nghiệp vụ* là chữ chỉ đọc; ô *Ngày chứng từ* là *Thời gian khai báo*.
- **[Lưu nháp]** (`VTTK-AC-01.2`, `01.3`): bản `Chưa chốt sổ`, tồn **chưa đổi**; kiểm đủ ô như Chốt sổ (lỗi đúng ô — `VTTK-AC-01.8`); không dòng nào → `KHO-TB-01` (`VTTK-AC-01.7`). Xong: đi tới `/:id` kèm toast `…toast.savedDraft`.
- **[Chốt sổ…]** (`VTTK-AC-01.4`): hộp xác nhận mức `warning` theo [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) CT6 (mô tả nói **một chiều, không mở lại**); thành công → `/:id` ở `Đã chốt sổ`, toast `…toast.closed`. Chặn: kho đã có khai báo lần đầu năm đó (`VTTK-TB-01`, lỗi dưới ô Kho/Năm), kho đã có **phát sinh** (`VTTK-TB-02`, hộp `warning` gợi ý dùng phiếu nhập — `VTTK-AC-01.10`), người khác vừa chốt.
- **Trang xem `/:id`** (CT3): `Descriptions` + bảng dòng chỉ đọc; thêm khối **"Chứng từ chốt sổ năm"** cho loại `Chốt sổ năm tài chính` — hai liên kết tới **phiếu xuất** và **phiếu nhập** do kết chuyển sinh (`VTTK-AC-02.11`, `02.12`, `KHO-BR-19`), mở như phiếu hệ thống sinh (CT7). Thanh chân chỉ khi `Chưa chốt sổ`: [Xoá] · [Sửa…] · [Chốt sổ…] (primary).
- **Đóng trang khi còn đổi** (`VTTK-AC-01.14`): `unsavedChangesGuard`, hỏi bỏ (`CH-TB-08`).
- **Hạn sử dụng** (`P3-Q10`): bắt buộc hay không khi `Quản lý hạn sử dụng` bật — spec **theo nguồn: không bắt buộc** (cột không dấu `*`); đổi thì sửa ô này. Ô *Hạn sử dụng* chỉ hiện khi công tắc hạn bật.

### Câu chữ

Khoá `nongNghiep.materialOpeningStocks.*`.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang · đường dẫn | Khai báo tồn đầu kỳ · Tồn kho vật tư đầu kỳ / {{name}} | `nongNghiep.materialOpeningStocks.form.titleCreate` · `.breadcrumb` |
| Tiêu đề trang xem | Tồn đầu kỳ {{kho}} năm {{nam}} | `nongNghiep.materialOpeningStocks.detail.title` |
| Tên ba khối · khối chốt sổ năm | Thông tin chung · Tệp đính kèm · Danh sách vật tư · Chứng từ chốt sổ năm | `nongNghiep.materialOpeningStocks.form.section.general` · `.section.files` · `.section.lines` · `.detail.closingDocs` |
| Nhãn ô | Kho nguyên vật liệu · Năm tài chính · Loại nghiệp vụ · Thời gian khai báo · Ghi chú | `nongNghiep.materialOpeningStocks.form.field.warehouse` · `.fiscalYear` · `.businessType` · `.declaredAt` · `.note` |
| Cột dòng — số lượng tồn | Số lượng tồn | `nongNghiep.materialOpeningStocks.form.line.quantity` |
| Hai nút chân khác Ghi sổ | Lưu nháp · Chốt sổ… | `nongNghiep.materialOpeningStocks.action.saveDraft` · `.action.close` |
| Hộp chốt sổ — tiêu đề · mô tả · nút | Chốt sổ tồn đầu kỳ {{kho}} năm {{nam}}? · Số tồn của {{soDong}} dòng có hiệu lực ngay. Bản đã chốt không mở lại, không sửa và không xoá. · Chốt sổ | `nongNghiep.materialOpeningStocks.close.title` · `.close.message` · `.close.confirm` |
| Toast lưu nháp · chốt sổ | Đã lưu nháp tồn đầu kỳ của {{kho}} năm {{nam}}. Tồn kho chưa đổi. · Đã chốt sổ tồn đầu kỳ của {{kho}} năm {{nam}}. | `nongNghiep.materialOpeningStocks.toast.savedDraft` · `.toast.closed` |
| Dải đã chốt sổ · dải loại chốt sổ năm | Bản đã chốt sổ nên chỉ xem. · Bản do kết chuyển sinh ra nên chỉ xem. | `nongNghiep.materialOpeningStocks.notice.closed` · `.notice.carryForward` |
| Lỗi đã khai báo · kho đã phát sinh | Kho này đã khai báo tồn đầu kỳ năm {{nam}}. · Kho đã có phiếu ghi sổ nên không khai báo lần đầu được; hãy dùng phiếu nhập kho. | `nongNghiep.materialOpeningStocks.validation.duplicateInitial` · `.validation.hasMovement` |
| Lỗi tệp sai loại · quá cỡ | dùng `nongNghiep.chung.tep.loiDinhDang` · `.loiQuaCo` (giới hạn ở [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1) | — |
| Khối dòng, ô chọn lô, hạn, tồn, lỗi dòng | dùng `nongNghiep.chung.chungTu.*` ([61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md)) | — |

### Trạng thái

- **mặc định:** form theo mục *Sơ đồ bố cục*; thêm mới — ô trống, Kho và Năm bắt buộc; dòng đầu trống.
- **đang tải** (mở `:id`, `:id/edit`): như 55: `PageHeader` `loading`, section giữ chỗ bằng `Skeleton`; nút chân `disabled`.
- **rỗng:** không áp dụng cho trang form; khối dòng 0 dòng hiện chữ phụ "Chưa có dòng nào." + lỗi khi bấm Lưu nháp.
- **lỗi:** tải hỏng — `EmptyState` `error` cỡ md, "Thử lại"; bản không còn — "Tồn đầu kỳ không còn tồn tại" nút về danh sách; xung đột — `Alert` `warning`, tải lại.
- **kiểm tra dữ liệu:** như K4/K5 — lỗi dưới ô khi rời và khi bấm Lưu nháp/Chốt sổ (thiếu lô, số lượng ≤ 0, thiếu đơn vị — `VTTK-AC-01.8`; kho Ngừng hoạt động không chọn được — `VTTK-AC-01.11`); lỗi tệp dưới khối tệp.
- **đang lưu / đang chốt:** nút đang chạy `loading`, nút khác `disabled`.

### Responsive

Như K13 và 61 CT2: dưới `$bp-md` lưới một cột, ô của một dòng xếp dọc, thanh neo cuộn ngang, thanh chân giữ ba nút — [Chốt sổ…] chỉ còn icon `accept` giữ tên truy cập đầy đủ.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `delete`, `edit`, `accept` (Chốt sổ), `document` (tệp). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Trang riêng thay hộp lớn của nguồn** (theo K4: có bảng con nhiều ô). *Ai trả lời:* người dùng.
2. **Cột Mùa vụ ở dòng** (`VTTK-AC-01.15`, `P3-Q32`): nguồn không có dù công tắc mùa vụ bật; spec hiện ô khi công tắc bật (như [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) *Cần chốt chung* 4). *Ai trả lời:* người dùng.
3. **Danh sách năm của ô Năm tài chính:** mặc định năm hiện tại và ba năm trước, một năm sau; chưa có luật. *Ai trả lời:* `ba-analyst`.
4. **Hiệu lực lên tồn khi Chốt sổ** (`P3-Q22`) và **số bản một kho một năm** là giả định; đổi thì sửa hộp chốt sổ. *Ai trả lời:* người dùng.

---

## Hộp Kết chuyển kho (`/nong-nghiep/material-opening-stocks/carry-forward`)

Nguồn nghiệp vụ: `VTTK-US-02`, `VTTK-AC-02.1…15`, `VTTK-BR-05`, `KHO-BR-19`, `VTTK-TB-03`, `06`, `07`, `08`. Hộp `Dialog` cỡ `md` mở **trên danh sách**; đóng thì về tuyến danh sách giữ trạng thái lưới. Có **hai trạng thái nội dung**: *nhập* rồi *kết quả* (kho nào xong, kho nào không).

### Sơ đồ bố cục

```text
- Dialog md — tiêu đề "Kết chuyển kho"; thân là cột, khe --core-space-gap-lg
  - mô tả — "Hệ thống lấy tồn cuối kỳ của năm cũ để lập tồn đầu kỳ cho năm mới đối với các kho đủ điều kiện."
  - core-grid hai cột — FormField có nhãn thật:
      - Từ năm* — select năm; chọn sẵn năm tài chính trước năm hiện tại
      - Đến năm* — FormField readonly, tự điền = Từ năm + 1 (VTTK-AC-02.6)
  - khối "Trạng thái dữ liệu" — role="status" aria-live="polite" (MỘT vùng, đọc lên khi Từ năm đổi và số về)
      - "{{n}} kho đủ điều kiện (đã chốt sổ)" · "{{m}} kho chưa đủ điều kiện (chưa chốt sổ)" — mỗi số đi kèm icon + chữ
      - đang đếm: chữ phụ "Đang tính…" (không số cũ)
  - chữ hậu quả — "Mỗi kho đủ điều kiện sinh một phiếu xuất cuối năm {{tu}} và một phiếu nhập đầu năm {{den}} (tồn kho không đổi), cùng tồn đầu kỳ năm {{den}}." (KHO-BR-19)
  - Alert tone="danger" (trong hộp, khi lỗi cả hộp) — mất kết nối / không xác nhận được (C9)
  - chân: [Huỷ] (secondary) · [Xác nhận] (primary, ngoài cùng phải; disabled khi 0 kho đủ điều kiện hay thiếu Từ năm)

- Dialog md — trạng thái KẾT QUẢ (sau khi Xác nhận xong)
  - tiêu đề "Kết quả kết chuyển {{tu}} → {{den}}"
  - <table> thật cùng lớp coreTable, <caption> ẩn: cột Kho · Kết quả (core-tag + chữ: Đã kết chuyển `success` · Đã kết chuyển trước đó `none` · Không kết chuyển được `danger` kèm lý do ở ô dưới)
  - chân: [Đóng] (primary)
```

- **Focus lúc mở** vào ô *Từ năm*; đóng thì về mục menu `…` đã mở (hay nút trạng thái rỗng). `Esc` và [Huỷ] đóng; bấm nền không đóng. Đang gửi: [Xác nhận] `loading`, [Huỷ] `disabled`, hộp không đóng được.
- **Số kho đủ/chưa đủ** do máy chủ đếm theo **Từ năm** (`VTTK-AC-02.2`); không cộng ở trình duyệt. Không số: 0 kho đủ → [Xác nhận] `disabled` kèm `aria-describedby` trỏ câu "Không có kho nào đã chốt sổ năm {{tu}}." (`VTTK-AC-02.8`, `VTTK-TB-07`).
- **Kết quả theo từng kho** (`VTTK-AC-02.13`, `02.15`): mỗi kho một giao dịch; kho lỗi **không** làm hỏng kho khác. Lý do không kết chuyển được: còn phiếu `Khởi tạo` hay `Chờ duyệt kho nhận` ngày thuộc năm nguồn (`VTTK-TB-03`, nêu **số phiếu còn dở**); lỗi hệ thống. Chạy lại cùng kho cùng năm: dòng "Đã kết chuyển trước đó" (`VTTK-AC-02.7`).
- **Xong:** toast `success` "Đã kết chuyển {{n}} kho." (hay toast `warning` khi có kho không xong, kèm "Xem kết quả" — hộp ở lại ở trạng thái kết quả); danh sách tải lại về trang 1.
- **Người khác vừa kết chuyển** (`VTTK-AC-02.10`, `VTTK-TB-08`): hộp thông báo `warning` nêu thời điểm; sau đó trạng thái kết quả hiện "Đã kết chuyển trước đó".
- **Mất quyền Kết chuyển:** không vẽ lối vào; mở tuyến bằng địa chỉ → đường chung 403.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả | Kết chuyển kho · Hệ thống lấy tồn cuối kỳ của năm cũ để lập tồn đầu kỳ cho năm mới đối với các kho đủ điều kiện. | `nongNghiep.materialOpeningStocks.carryForward.title` · `.description` |
| Nhãn hai ô | Từ năm · Đến năm | `nongNghiep.materialOpeningStocks.carryForward.fromYear` · `.toYear` |
| Khối trạng thái — nhãn · đủ · chưa đủ · đang tính | Trạng thái dữ liệu · {{count}} kho đủ điều kiện (đã chốt sổ) · {{count}} kho chưa đủ điều kiện (chưa chốt sổ) · Đang tính… | `nongNghiep.materialOpeningStocks.carryForward.status.label` · `.status.eligible` · `.status.ineligible` · `.status.counting` |
| Chữ hậu quả | Mỗi kho đủ điều kiện sinh một phiếu xuất cuối năm {{from}} và một phiếu nhập đầu năm {{to}} (tồn kho không đổi), cùng tồn đầu kỳ năm {{to}}. | `nongNghiep.materialOpeningStocks.carryForward.effect` |
| Không có kho đủ điều kiện | Không có kho nào đã chốt sổ năm {{from}}. | `nongNghiep.materialOpeningStocks.carryForward.nothingEligible` |
| Nút xác nhận | Xác nhận | `nongNghiep.materialOpeningStocks.carryForward.confirm` |
| Kết quả — tiêu đề · cột · ba kết quả | Kết quả kết chuyển {{from}} → {{to}} · Kho · Kết quả · Đã kết chuyển · Đã kết chuyển trước đó · Không kết chuyển được | `nongNghiep.materialOpeningStocks.carryForward.result.title` · `.result.warehouse` · `.result.outcome` · `.result.done` · `.result.already` · `.result.failed` |
| Lý do không kết chuyển được | Còn {{count}} phiếu chưa ghi sổ hoặc chờ duyệt của năm {{from}}; hãy xử lý trước. | `nongNghiep.materialOpeningStocks.carryForward.result.openDocs` |
| Toast xong · xong một phần | Đã kết chuyển {{count}} kho. · Đã kết chuyển {{done}} kho; {{failed}} kho chưa kết chuyển được. | `nongNghiep.materialOpeningStocks.carryForward.toast.done` · `.toast.partial` |
| Hộp: người khác đã kết chuyển | Kết chuyển đã được người khác thực hiện lúc {{time}}. | `nongNghiep.materialOpeningStocks.carryForward.alreadyDone` |

### Trạng thái

- **mặc định (nhập):** hộp như sơ đồ; Từ năm chọn sẵn, số kho đã đếm.
- **đang tải:** lúc đếm số kho — khối *Trạng thái dữ liệu* hiện "Đang tính…" (không số cũ, không `Skeleton` vì chỉ một dòng); [Xác nhận] `disabled`.
- **rỗng:** 0 kho đủ điều kiện — câu "Không có kho nào đã chốt sổ năm …"; không `EmptyState`.
- **lỗi:** lỗi đếm — `Alert` `danger` trong hộp kèm "Thử lại"; mất kết nối khi Xác nhận — **C9** (hộp ở lại, "Không xác nhận được kết quả", nút "Tải lại"; không tự gửi lại, không báo thành công).
- **kiểm tra dữ liệu:** thiếu Từ năm — lỗi dưới ô (`VTTK-AC-02.5`); *Đến năm* tự điền nên không lỗi khoảng (`VTTK-TB-06` chỉ xảy ra khi gọi thẳng — hộp thông báo `warning`).
- **kết quả:** bảng theo kho (mục trên).

### Responsive

Hộp `md` hẹp hơn khung nhìn thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`; lưới hai ô về một cột; bảng kết quả cuộn ngang trong khung (cột *Kho* ghim trái); chân giữ hai nút. Không dữ liệu nào bị ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `accept`, `alert`, `information`. Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **"Đến năm" tự điền = Từ năm + 1** (`VTTK-AC-02.6`, `P3-Q23`): nguồn có hai ô chọn; BA đã chốt `VTTK-AC-02.6` (tự điền, khoá, đổi Từ năm thì Đến năm đổi theo) nên spec khoá ô thứ hai. *Ai trả lời:* đã chốt.
2. **Hộp không có chọn kho cụ thể:** kết chuyển **mọi** kho đủ điều kiện (nguồn: hộp chỉ có Từ năm, Đến năm). Muốn chọn từng kho thì thêm `Combobox` nhiều giá trị. *Ai trả lời:* người dùng.
3. **Đếm kho khi đổi Từ năm** là một lệnh đọc riêng — hợp đồng của `backend-expert`. *Ai trả lời:* `backend-expert`.

---

## Mã lỗi → chỗ hiện (tồn đầu kỳ, kết chuyển)

Đề xuất dạng, theo [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) CT11; `<TÀI_NGUYÊN>` = `OPENING_STOCK`.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Đã có khai báo lần đầu của (kho, năm) (`VTTK-TB-01`) | `NONGNGHIEP.OPENING_STOCK.DUPLICATE_INITIAL` | Dưới ô Kho / Năm tài chính | Có — Lưu nháp, Chốt sổ |
| Kho đã có phát sinh (`VTTK-TB-02`) | `NONGNGHIEP.OPENING_STOCK.WAREHOUSE_HAS_MOVEMENT` | Hộp thông báo `warning` | Có — Chốt sổ |
| Sửa/xoá bản đã chốt (`VTTK-TB-04`) | `NONGNGHIEP.OPENING_STOCK.LOCKED` | Hộp thông báo `warning`, tải lại | Có — Sửa, Xoá |
| Tệp sai loại / quá cỡ (`VTTK-TB-05`) | `CORE.FILE.TOO_LARGE` · mã định dạng theo hợp đồng tệp | Dưới khối tệp | Có |
| Khoảng năm sai (`VTTK-TB-06`) | `NONGNGHIEP.OPENING_STOCK.YEAR_RANGE_INVALID` | Hộp thông báo `warning` | Có — Kết chuyển |
| Còn chứng từ dở ở năm nguồn (`VTTK-TB-03`) | không là lỗi cả lệnh: trả **kết quả theo kho** | Bảng kết quả, dòng "Không kết chuyển được" | Có — Kết chuyển |
| Không có kho đủ điều kiện (`VTTK-TB-07`) | `NONGNGHIEP.OPENING_STOCK.NOTHING_ELIGIBLE` | Câu dưới khối trạng thái; [Xác nhận] đã `disabled` | Có — Kết chuyển |
| Người khác đã kết chuyển (`VTTK-TB-08`) | `NONGNGHIEP.OPENING_STOCK.ALREADY_CARRIED` | Hộp thông báo `warning` | Có — Kết chuyển |
| Mất kết nối | không phản hồi | Hộp ở lại, `Alert` `danger` + "Tải lại" (C9) | — |

## Phân quyền theo nút

Theo nguyên tắc ở [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) (đúng quyền, đúng trạng thái, đúng phạm vi). Khoá ở mục *Quyền* của [`vat-tu-ton-dau-ky`](../../../spec/nong-nghiep/vat-tu-ton-dau-ky/business-rules.md), không chép sang đây.

| Phần tử | Hành động | Điều kiện trạng thái |
| --- | --- | --- |
| Mục menu, danh sách, trang xem | Xem | — |
| Nút "Khai báo", tuyến `new`, nút [Lưu nháp] | Thêm | — |
| `edit`, [Sửa…], tuyến `:id/edit` | Sửa | `Chưa chốt sổ`, loại Khai báo lần đầu |
| `delete`, [Xoá] | Xoá | `Chưa chốt sổ` |
| [Chốt sổ…] | **Chốt sổ** (quyền riêng) | `Chưa chốt sổ` |
| "Kết chuyển kho…" (menu `…`, nút trạng thái rỗng), tuyến `carry-forward` | **Kết chuyển kho** (quyền riêng) | — |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`. Tồn đầu kỳ nông sản (Pha 5) dùng lại tệp này làm khuôn, như [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) CT13.
