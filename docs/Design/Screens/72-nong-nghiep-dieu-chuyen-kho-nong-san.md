---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Điều chuyển kho nông sản (Pha 5) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 5 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**; lựa chọn là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi". **Form điều chuyển nông sản chưa đọc được từ nguồn** (màn báo `Lỗi`, `nong-san-dieu-chuyen` mục *Nguồn thấy*): cấu trúc dòng là **giả định theo điều chuyển vật tư**. Chỉ dùng token ngữ nghĩa.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Phiếu điều chuyển dùng khuôn chứng từ kho chung, nút [Điều chuyển…], trạng thái *Đã điều chuyển*: `src/FE/src/app/modules/nong-nghiep/produce-transfers/produce-transfers.routes.ts` — `stockDocRoutes(PRODUCE_TRANSFERS_SCREEN)`; `src/FE/src/app/modules/nong-nghiep/produce-transfers/produce-transfers.screen.ts` — `postedLabelKey: 'nongNghiep.produceTransfers.status.transferred',`, `columns: ['docNo', 'lineCount', 'docDate', 'note', 'status'],` | Ô dòng, khối *Chứng từ sinh ra*, cột *Tình trạng nhận hàng*, câu chữ: chưa đối chiếu từng câu |
| Dải điều kiện lập điều chuyển trên danh sách: `src/FE/src/app/modules/nong-nghiep/shared/stock/pages/stock-doc-list/stock-doc-list.page.html` — `k('unavailable.title')`, `k('unavailable.virtualWarehouse')` | Hai ca của dải, ca lời đọc điều kiện lỗi: chưa đối chiếu từng câu |
| Khối tệp theo bộ chung của thẻ [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1: `src/FE/src/app/modules/nong-nghiep/shared/models/document-attachment.model.ts` — `'produce-transfers': of('nong-nghiep-produce-transfer'),`; `src/FE/src/app/modules/nong-nghiep/shared/stock/pages/stock-doc-form/stock-doc-form.page.html` — `<app-file-attachments` | Khớp phần khối tệp |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Một phiếu điều chuyển chuyển nông sản từ kho này sang kho khác. **Hai bước** (`NSDC-BR-02`, giả định `P5-Q06`): thực hiện điều chuyển → **trừ ngay kho xuất** (phiếu xuất điều chuyển đã ghi sổ) và sinh phiếu nhập điều chuyển ở **Chờ duyệt kho nhận** cho kho nhận (tồn kho nhận chưa tăng); khi kho nhận duyệt ([71](./71-nong-nghiep-phieu-nhap-xuat-nong-san.md), NS6) tồn kho nhận mới tăng. Màn **chỉ lập được khi đơn vị có ≥ 2 kho vật lý đang hoạt động** (NS7). Đi đúng khuôn "phiếu chứng từ kho" CT1–CT13 ([61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md)) cộng NS1–NS8 ([70](./70-nong-nghiep-pha5-khung-menu-kho-nong-san-cau-hinh-kho.md)); tệp vật tư tương ứng: [64](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md) mục 3. Tệp này chỉ nêu chỗ khác.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); nhóm *Quản lý kho nông sản*, mục *Điều chuyển kho nông sản*
> **Quyền:** mục *Quyền* của [`nong-san-dieu-chuyen`](../../../spec/nong-nghiep/nong-san-dieu-chuyen/business-rules.md): Xem, Thêm, Sửa, Xoá, **Ghi sổ** (thực hiện điều chuyển); duyệt kho nhận là quyền của tài nguyên phiếu nhập ([`nong-san-phieu-nhap`](../../../spec/nong-nghiep/nong-san-phieu-nhap/business-rules.md)), không ở màn này. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** `NSDC-US-01…03`, `NSDC-AC-01.1…01.10`, `02.1…02.2`, `03.1…03.6`, `NSDC-BR-01…04`, `NSDC-TB-01…02`; `VTDC-TB-01`; luật kho `KHO-BR-01…19`. Giả định `P5-Q06`, `P5-Q07`, `P5-Q08`, `P3-Q04`, `Q05`, `Q07`, `Q17`. **Tên không gian dịch:** `nongNghiep.produceTransfers.*`; câu chung `nongNghiep.chung.chungTu.*`, `nongNghiep.chung.nongSan.*`.

---

## Danh sách điều chuyển (`/nong-nghiep/produce-transfers`)

### Sơ đồ bố cục

Theo CT1. Khác: **dải điều kiện** trên khối danh sách và nút "Thêm" phụ thuộc điều kiện.

```text
- trang — [coreFill]; khe giữa các khối --core-space-section-sm
  - PageHeader — tiêu đề "Điều chuyển kho nông sản" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
  - Alert tone="warning" (CHỈ khi chưa đủ điều kiện, NS7) — NGOÀI, phía trên khối danh sách (ngoại lệ có tên, mục cuối tệp)
      tiêu đề + thân theo ca (mục dưới); hành động: liên kết a[coreButton] "Xem danh sách kho nông sản" → /nong-nghiep/produce-warehouses (chỉ khi có quyền Xem kho)
  - core-data-grid fill
    - Toolbar attached
      - nhóm trái: ô tìm "Số phiếu điều chuyển" · nút "Bộ lọc" + chip — trường: Thời gian (core-date-range-picker, theo ngày điều chuyển — C4) · Trạng thái (Khởi tạo · Đã điều chuyển)
      - nhóm phải: vạch ngăn · Button primary "Thêm phiếu điều chuyển" icon `add` → /new — KHÔNG VẼ khi chưa đủ điều kiện (NSDC-AC-03.1…03.5: không có nút lập phiếu)
    - cột: Số phiếu điều chuyển (ghim trái, liên kết, sắp xếp) · Số lượng nông sản (căn phải) · Ngày điều chuyển (mặc định GIẢM DẦN) · Ghi chú (cắt "…" kèm Tooltip) · Trạng thái (core-tag) · hành động
    - hành động: `edit`, `delete` (phiếu Khởi tạo, quyền Sửa/Xoá); phiếu Đã điều chuyển không nút
```

- **Hai ca của dải điều kiện** (lời đọc điều kiện do máy chủ trả: đơn vị có kho công ty vật lý hay ảo, và **số kho vật lý đang hoạt động** — việc của `backend-expert`, *Cần chốt* 1); ưu tiên ca đầu:
  1. **Kho công ty cấu hình Kho ảo** (`NSDC-AC-03.4`): thân "Tính năng này chỉ khả dụng khi cấu hình kho vật lý." — kèm liên kết "Cấu hình kho nông sản" → `/nong-nghiep/produce-warehouse-config` (chỉ khi có quyền Xem cấu hình).
  2. **Dưới 2 kho vật lý hoạt động** (`NSDC-AC-03.1`, `03.2`, `03.5`): tiêu đề "Không khả dụng chức năng Lập điều chuyển"; thân "Hệ thống hiện ghi nhận {{count}} kho vật lý đang hoạt động. Cần tối thiểu 2 kho vật lý hoạt động để thực hiện điều chuyển kho nông sản." (số 0 hay 1 theo thực tế).
  Đủ điều kiện (≥ 2 kho vật lý hoạt động, kho công ty vật lý — `NSDC-AC-03.3`): **không dải**, có nút lập phiếu.
- **Phiếu điều chuyển đã có khi điều kiện mất** (một kho vật lý ngừng hoạt động — `NSDC-AC-03.5`): danh sách và trang xem **vẫn xem được**; phiếu `Khởi tạo` vẫn `edit`, `delete`, nhưng **không** nút [Điều chuyển…] (trang phiếu, mục sau).
- **Số lượng nông sản** là số dòng hàng của phiếu (nghĩa như `P3-Q13`, suy diễn — *Cần chốt* 4 tệp 71). Cột *Ghi chú* hiện ghi chú của phiếu (`NSDC-AC-01.10`), không sửa tại lưới.
- Sắp mặc định Ngày điều chuyển **giảm dần**; tìm số phiếu không phân biệt hoa thường. Hai ca rỗng, tải, lỗi: K12.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả màn | Điều chuyển kho nông sản · Chuyển nông sản giữa các kho vật lý; kho nhận xác nhận trước khi tồn tăng. | `nongNghiep.produceTransfers.title` · `.description` |
| Nút thêm · nhãn ô tìm | Thêm phiếu điều chuyển · Số phiếu điều chuyển | `nongNghiep.produceTransfers.create` · `.search` |
| Tiêu đề cột | Số phiếu điều chuyển · Số lượng nông sản · Ngày điều chuyển · Ghi chú · Trạng thái | `nongNghiep.produceTransfers.col.number` · `.itemCount` · `.date` · `.note` · `.status` |
| Hai trạng thái | Khởi tạo · Đã điều chuyển | `nongNghiep.chung.chungTu.trangThai.khoiTao` · `nongNghiep.produceTransfers.status.transferred` |
| Dải điều kiện — tiêu đề · thân dưới 2 kho · thân kho ảo | Không khả dụng chức năng lập điều chuyển · Hệ thống hiện ghi nhận {{count}} kho vật lý đang hoạt động. Cần tối thiểu 2 kho vật lý hoạt động để thực hiện điều chuyển kho nông sản. · Tính năng này chỉ khả dụng khi cấu hình kho vật lý. | `nongNghiep.produceTransfers.unavailable.title` · `.unavailable.fewWarehouses` · `.unavailable.virtualWarehouse` |
| Liên kết trong dải | Xem danh sách kho nông sản · Cấu hình kho nông sản | `nongNghiep.produceTransfers.unavailable.toWarehouses` · `.unavailable.toConfig` |
| Rỗng — chưa có · không ra | Chưa có phiếu điều chuyển nào. Hãy lập phiếu đầu tiên. · Không có phiếu điều chuyển nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.produceTransfers.empty.firstUse` · `.noResults` |
| Rỗng — chưa đủ điều kiện, chưa có phiếu nào (không mời lập) | Chưa có phiếu điều chuyển nào. | `nongNghiep.produceTransfers.empty.unavailable` |

### Trạng thái

- **mặc định · đang tải · lỗi:** K12, CT1. *Đang tải lần đầu:* **dải điều kiện không vẽ cho tới khi lời đọc điều kiện về** (không chớp dải rồi mất); trong lúc chờ, nút "Thêm phiếu điều chuyển" **chưa vẽ** (tránh bấm khi chưa biết), lưới theo K12; không dời khối lưới khi dải xuất hiện nhờ giữ chỗ chiều cao dải bằng khung chờ cùng cỡ (`aria-busy`, sau khoảng trễ LW14).
- **rỗng — chưa có phiếu:** đủ điều kiện → `EmptyState` `first-use` + nút `primary` "Thêm phiếu điều chuyển" **chỉ khi có quyền Thêm**; **chưa đủ điều kiện** → `EmptyState` cỡ md, câu `empty.unavailable`, **không nút** (dải phía trên đã nói lý do); **rỗng — lọc/tìm không ra:** `no-results` + "Xoá tìm kiếm và bộ lọc", không mời lập.
- **lỗi:** lưới `errorTemplate` + "Thử lại"; **lời đọc điều kiện lỗi** (mất mạng, 5xx): không dải, nút "Thêm" **không vẽ**, `Alert` `warning` nhỏ "Chưa kiểm tra được điều kiện lập điều chuyển." kèm nút "Thử lại" — để không cho lập khi chưa chắc (an toàn hơn); *Cần chốt* 1.
- **kiểm tra dữ liệu:** không áp dụng ở danh sách.
- **không quyền:** thiếu Xem → không thấy menu; thiếu Thêm → không nút "Thêm phiếu điều chuyển" (dù đủ điều kiện); dải điều kiện vẫn hiện khi chưa đủ điều kiện (thông tin, không phải thao tác).

### Responsive

K13; dải `Alert` xuống dòng theo bề rộng, liên kết xuống dưới thân khi hẹp, không cắt. Không cột ẩn; cuộn ngang, Số phiếu ghim trái.

### Icon

`add`, `edit`, `delete`, `compare` (menu), `alert` (dải) ([Icons.md](../Icons.md) §5.1). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Lời đọc "điều kiện lập điều chuyển"** (kho công ty vật lý/ảo, số kho vật lý hoạt động) chưa có trong hợp đồng; khi lời đọc lỗi, spec **không cho lập** (an toàn). *Ai trả lời:* `backend-expert`.
2. **Điều chuyển vật tư có áp cùng điều kiện** không (`NSDC-AC-03.6`, `P3-Q17`): nguồn vật tư không báo; việc của tệp 64, không ở đây. *Ai trả lời:* `ba-analyst`.

---

## Trang phiếu điều chuyển (`/nong-nghiep/produce-transfers/new`, `/:id`, `/:id/edit`)

Theo CT2, CT3, CT4, CT5, CT6, CT7, CT8. Khác ở đầu phiếu, dòng, nút và khối sau khi điều chuyển:

### Sơ đồ bố cục

```text
- core-object-page navigation="anchors"
  - section "Thông tin chung" — core-grid hai cột:
      - Số phiếu điều chuyển — FormField readonly "Tự sinh khi lưu" (CT5)
      - Ngày điều chuyển* — core-date-picker, chọn sẵn hôm nay
      - Ghi chú — textarea[coreInput] span cả hàng, bộ đếm n/500 (NSDC-AC-01.10: hiện ở danh sách)
      (KHÔNG ô "Loại nghiệp vụ" — một loại, như vật tư)
  - section "Tệp đính kèm" — khối tệp K6; giới hạn và bộ kiểu theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1
  - section "Danh sách hàng" — khối dòng CT4; mỗi dòng theo thứ tự phụ thuộc (K7):
      Kho xuất* (CHỈ kho VẬT LÝ hoạt động — NSDC-BR-04) → Sản phẩm* → Phân loại sản phẩm (NS2; khi bật) → Số lô* (khi bật lô; Combobox lô có tồn > 0)
      → [chữ phụ "Tồn khả dụng: n đv" (NS3)] · Hạn sử dụng (chỉ đọc, tự điền) · Số lượng* · Đơn vị tính* · Kho nhận* (CHỈ kho vật lý hoạt động, KHÁC kho xuất của dòng) · Mùa vụ (khi bật)
  - section "Chứng từ sinh ra" — CHỈ trang xem phiếu Đã điều chuyển (mục dưới)
  - [coreObjectPageFooter] — [Huỷ] · [Điều chuyển…] (secondary, icon `accept`; THAY [Ghi sổ…]; quyền Ghi sổ; KHÔNG vẽ khi chưa đủ điều kiện — NS7) · [Lưu nháp] (primary, ngoài cùng phải)
```

- **Ô Kho (xuất, nhận):** `Combobox` chỉ kho **vật lý đang hoạt động** (kho ảo không tham gia — `NSDC-BR-04`); kho nhận **loại bỏ kho xuất đã chọn ở cùng dòng** khỏi danh sách (chặn trước thay vì báo sau); nếu vẫn trùng (nhập tay qua đường khác), lỗi `VTDC-TB-01` dưới ô Kho nhận của dòng. Đổi Kho xuất xoá Sản phẩm, Phân loại, Lô, Hạn, Tồn của dòng và đọc lên `nongNghiep.chung.chon.daXoaCon` (K7, CT4).
- **[Lưu nháp]** (nhãn nguồn nông sản; CT13): phiếu `Khởi tạo`; **tồn kho xuất và kho nhận đều không đổi** (`NSDC-AC-01.1`); toast `daLuuNhap` nêu rõ điều đó. **Hiện cả ô Số lô, Tồn, Kho nhận trước khi Lưu** — phiếu không có dòng bị chặn `KHO-TB-01` (lỗi đầu khối dòng).
- **[Điều chuyển…]** (`NSDC-AC-01.2`): kiểm form như [Lưu nháp] rồi hộp xác nhận mức `warning` (CT6, C6): "Điều chuyển phiếu {{soPhieu}}?" — "Kho xuất sẽ giảm ngay theo {{n}} dòng. Kho nhận chỉ tăng sau khi người phụ trách kho nhận duyệt. Phiếu bị khoá." Chân [Huỷ] (focus lúc mở) · [Điều chuyển] (`warning`, nền đặc). Cùng một lượt "lưu và điều chuyển" nếu form chưa lưu (CT6, hợp đồng do `backend-expert` chốt — tệp 61 *Cần chốt* 5). Thành công: toast `success`, trang đi tới `/:id` ở **Đã điều chuyển**, focus vào tiêu đề.
- **Điều chuyển vượt tồn** (`NSDC-AC-01.6`, `P3-Q04`): chặn như phiếu xuất — lỗi `KHO-TB-02` dưới ô Số lượng lúc Lưu, hộp `warning` lúc điều chuyển; công tắc xuất âm bật (mọi công tắc áp cho bộ chiều) thì không chặn, giống CT6.
- **Trang xem phiếu Đã điều chuyển** (`NSDC-AC-01.8`, khoá CT7): `Descriptions`, bảng dòng chỉ đọc, **không** thanh chân; thêm hai khối:
  - **"Chứng từ sinh ra"** (`NSDC-AC-01.2`, `KHO-BR-11`): hai hàng — *Phiếu xuất điều chuyển* (liên kết sang phiếu xuất [71](./71-nong-nghiep-phieu-nhap-xuat-nong-san.md), `core-tag` `success` "Đã ghi sổ", tag "Hệ thống sinh") và *Phiếu nhập điều chuyển* (liên kết sang phiếu nhập, `core-tag` theo trạng thái: **Chờ duyệt kho nhận** `warning` · **Đã ghi sổ** `success` · **Từ chối** `danger`). Hai phiếu **không sửa, không xoá tay** (`KHO-BR-11`); muốn đổi thì đổi ở phiếu điều chuyển gốc — nhưng phiếu này đã khoá nên sai thì lập chứng từ ngược (CT7).
  - **Cột "Tình trạng nhận hàng" ở bảng dòng**: tag cho cả phiếu theo phiếu nhập liên kết (máy chủ trả) — "Đang chuyển" `warning` khi Chờ duyệt kho nhận · "Đã nhận" `success` khi đã ghi sổ · "Đã trả về kho xuất" `danger` khi bị từ chối. Số "đang chuyển" **không tính vào kho nào** (`NSDC-AC-01.5`): chữ phụ dưới tag "Chưa tính vào tồn kho nhận." khi Chờ duyệt; ở trang **tồn** không hiện hàng đang chuyển. Duyệt, từ chối ở **phiếu nhập** (NS6), không ở đây; dải `Alert` `info` cho người có quyền Duyệt kho nhận trỏ liên kết "Đi duyệt ở phiếu nhập" — không nút Duyệt trên phiếu điều chuyển (một nơi làm một việc).
- **Trang `/:id/edit` của phiếu Đã điều chuyển** chuyển về `/:id` kèm `Alert` `info` (CT2).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang thêm · sửa · xem | Thêm phiếu điều chuyển · Sửa phiếu điều chuyển · Phiếu điều chuyển {{soPhieu}} | `nongNghiep.produceTransfers.form.titleNew` · `.titleEdit` · `.titleView` |
| Nhãn ô | Số phiếu điều chuyển · Ngày điều chuyển · Ghi chú | `nongNghiep.produceTransfers.form.field.number` · `.date` · `.note` |
| Nhãn ô dòng riêng | Kho xuất · Kho nhận | `nongNghiep.produceTransfers.form.line.fromWarehouse` · `.toWarehouse` |
| Nút chân trang | Lưu nháp · Điều chuyển… | `nongNghiep.chung.nongSan.luuNhap` · `nongNghiep.produceTransfers.form.transfer` |
| Hộp điều chuyển — tiêu đề · mô tả · nút | Điều chuyển phiếu {{soPhieu}}? · Kho xuất sẽ giảm ngay theo {{soDong}} dòng. Kho nhận chỉ tăng sau khi người phụ trách kho nhận duyệt. Phiếu bị khoá. · Điều chuyển | `nongNghiep.produceTransfers.transfer.title` · `.transfer.message` · `.transfer.confirm` |
| Toast lưu nháp · điều chuyển | Đã lưu phiếu {{soPhieu}} ở trạng thái Khởi tạo. Tồn kho chưa đổi. · Đã điều chuyển phiếu {{soPhieu}}, {{soDong}} dòng. | `nongNghiep.chung.chungTu.toast.daLuuNhap` · `nongNghiep.produceTransfers.toast.transferred` |
| Khối chứng từ sinh ra — tên · hai hàng | Chứng từ sinh ra · Phiếu xuất điều chuyển · Phiếu nhập điều chuyển | `nongNghiep.produceTransfers.view.generated` · `.view.issueDoc` · `.view.receiptDoc` |
| Tình trạng nhận hàng — nhãn cột · ba giá trị | Tình trạng nhận hàng · Đang chuyển · Đã nhận · Đã trả về kho xuất | `nongNghiep.produceTransfers.view.receiveStatus` · `.view.inTransit` · `.view.received` · `.view.returned` |
| Chữ phụ hàng đang chuyển | Chưa tính vào tồn kho nhận. | `nongNghiep.produceTransfers.view.notCounted` |
| Dải gợi ý đi duyệt · liên kết | Phiếu nhập điều chuyển đang chờ kho nhận duyệt. · Đi duyệt ở phiếu nhập | `nongNghiep.produceTransfers.view.approveHint` · `.view.approveLink` |
| Lỗi kho xuất trùng kho nhận · kho ảo không tham gia | Kho xuất và kho nhận phải khác nhau. · Chỉ kho vật lý đang hoạt động mới điều chuyển được. | `nongNghiep.chung.chungTu.loi.khoTrung` · `nongNghiep.produceTransfers.error.virtualWarehouse` |
| Lỗi tệp sai loại · quá cỡ | dùng `nongNghiep.chung.tep.loiDinhDang` · `.loiQuaCo` (giới hạn ở [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1) | — |

Mọi câu khác (số phiếu, vượt tồn, khoá, đã ghi sổ rồi…) dùng `nongNghiep.chung.chungTu.*` của tệp 61.

### Trạng thái

Theo CT2, CT3, CT6, CT7, CT8:

- **mặc định:** Thêm — ngày hôm nay, 0 dòng (chữ mời); Sửa — điền sẵn; xem — như trên.
- **đang tải:** trang Sửa/xem lần đầu — khung chờ cùng chiều cao, `aria-busy`; **điều kiện lập điều chuyển và cấu hình** đọc một lần khi mở; khối "Chứng từ sinh ra" tải riêng (`Skeleton` hai hàng sau khoảng trễ), không dời bảng dòng.
- **rỗng:** chưa có dòng — chữ mời; Kho xuất chưa có kho vật lý hoạt động nào — không xảy ra khi đủ điều kiện (≥ 2); nếu xảy ra, ô "Không có dữ liệu" kèm hướng dẫn "Cần ít nhất 2 kho vật lý hoạt động."; **không có ca tìm/lọc** ở trang phiếu.
- **lỗi:** tải hỏng `EmptyState` `error` + "Thử lại"; phiếu không còn "Phiếu không còn tồn tại" + nút về danh sách; điều chuyển bị chặn (`KHO-TB-02` lúc điều chuyển, kỳ chốt `KHO-TB-07`, người khác vừa điều chuyển `KHO-TB-04`, **không đủ kho vật lý** `NSDC-TB-02`) → hộp thông báo `warning` kèm lỗi dòng khi biết dòng; mất kết nối giữa lúc điều chuyển → "Không xác nhận được kết quả" (C9).
- **kiểm tra dữ liệu:** lỗi dưới ô khi rời ô và khi bấm; bấm [Lưu nháp]/[Điều chuyển…] không hợp lệ thì không gửi, focus vào ô lỗi đầu. Bắt buộc: Ngày; dòng: Kho xuất, Sản phẩm, Số lượng > 0, Đơn vị tính, Kho nhận, **Số lô** khi bật lô, **Phân loại** khi bật phân loại, **Mùa vụ** khi bật mùa vụ; kho xuất ≠ kho nhận (`NSDC-AC-01.7`).
- **không quyền:** có Thêm không có Ghi sổ → có [Lưu nháp], **không** [Điều chuyển…]; chưa đủ điều kiện → **không** [Điều chuyển…] và không vào được `/new` (đường chung 404 hay chuyển về danh sách kèm dải) — spec chọn chuyển về danh sách (*Cần chốt* 3).

### Responsive

Theo CT2, K13: lưới hai cột về một cột dưới `$bp-md`; dòng hàng (tối đa chín ô) xuống nhiều hàng khi hẹp, không cuộn ngang; thanh chân giữ ba nút (hai hàng, nút chính hàng dưới). Trang xem: bảng dòng cuộn ngang, cột Sản phẩm ghim trái; khối "Chứng từ sinh ra" hai hàng xếp dọc khi hẹp. Không gì ẩn.

### Icon

`add`, `delete`, `edit`, `accept` (Điều chuyển), `document` (tệp), `compare` (menu), `slim-arrow-right` (liên kết đi duyệt) ([Icons.md](../Icons.md) §5.1). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

3. **Mở `/new` khi chưa đủ điều kiện:** spec chuyển về danh sách kèm dải điều kiện (không trang lỗi). *Ai trả lời:* người dùng.
4. **Cấu trúc dòng điều chuyển nông sản** (kho xuất/nhận ở từng dòng, có phân loại, mùa vụ) là giả định theo vật tư vì form nguồn chưa đọc được; đổi theo form thật khi có. *Ai trả lời:* `ba-analyst` (đọc lại nguồn).
5. **Từ chối của kho nhận → hàng về kho xuất bằng chứng từ ngược** (`NSDC-BR-03`, `P5-Q07`): giả định; giao diện chỉ hiện trạng thái "Đã trả về kho xuất" và liên kết tới chứng từ ngược. *Ai trả lời:* `ba-analyst`.
6. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

### Mã lỗi → chỗ hiện

Dùng **CT11**, **NS8** (tệp 61, 70), `<TÀI_NGUYÊN>` `STOCK_DOCUMENT`; riêng điều chuyển:

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Không đủ kho vật lý / kho công ty là kho ảo (`NSDC-TB-02`; kèm số kho đang có, số tối thiểu) | `NONGNGHIEP.STOCK_DOCUMENT.TRANSFER_NOT_AVAILABLE` | Hộp thông báo `warning` (khi gọi thẳng); giao diện chặn bằng dải (danh sách) | Có — Lập, Lưu nháp, Điều chuyển |
| Kho xuất trùng kho nhận (`VTDC-TB-01`) | `NONGNGHIEP.STOCK_DOCUMENT.SAME_WAREHOUSE` | Dưới ô Kho nhận của dòng | Có — Lưu nháp, Điều chuyển |
| Chọn kho ảo / kho ngừng hoạt động | `NONGNGHIEP.STOCK_DOCUMENT.WAREHOUSE_NOT_PHYSICAL` · `.WAREHOUSE_INACTIVE` (đề xuất) | Dưới ô Kho của dòng | Có — Lưu nháp, Điều chuyển |
| Vượt tồn (`KHO-TB-02`) | `INSUFFICIENT_STOCK` | Lưu: dưới ô Số lượng; Điều chuyển: hộp `warning` + lỗi dòng | Có |
| Kỳ chốt, đã điều chuyển rồi, khoá, phân loại thiếu | `PERIOD_CLOSED` · `ALREADY_POSTED` · `LOCKED` · `CLASSIFICATION_REQUIRED` | Như CT11, NS8 | Có |
| Mở phiếu đã xoá / ngoài phạm vi | `NONGNGHIEP.STOCK_DOCUMENT.NOT_FOUND` | `EmptyState` `error` + nút về danh sách | Không |
| 409, 429, 403 | như Core | Đường chung; 409 thêm `Alert` `warning` đầu trang (C9) | Không |

---

## Phân quyền theo nút — Điều chuyển kho nông sản

Thiếu quyền thì **không vẽ** (`CH-BR-08`); tên hành động ở mục *Quyền* của `nong-san-dieu-chuyen` và (cho duyệt) `nong-san-phieu-nhap`; không chép khoá ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7). Nút được vẽ khi **cả ba** đúng: có quyền, đúng trạng thái, **đúng điều kiện lập điều chuyển** (NS7).

| Phần tử | Cần | Trạng thái / điều kiện |
| --- | --- | --- |
| Menu, danh sách, trang xem | Xem | Mọi trạng thái |
| "Thêm phiếu điều chuyển", `/new` | Thêm | Đủ điều kiện lập (≥ 2 kho vật lý hoạt động, kho công ty vật lý) |
| `edit`, [Sửa…], `/:id/edit`, [Lưu nháp] | Sửa | Khởi tạo |
| `delete`, [Xoá] | Xoá | Khởi tạo |
| [Điều chuyển…] | Ghi sổ (`post`) | Khởi tạo **và** đủ điều kiện lập |
| Liên kết "Đi duyệt ở phiếu nhập" | Duyệt kho nhận (tài nguyên phiếu nhập) và là người phụ trách kho nhận | Phiếu nhập liên kết đang Chờ duyệt kho nhận |

## Ngoại lệ so với khuôn danh sách của Core

Không thêm component. **Một ngoại lệ có tên** (mã lý do theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 11; người dùng duyệt theo mã):

| # | Chỗ | Khuôn danh sách của Core | Điều chuyển nông sản | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Dải điều kiện lập điều chuyển | K1: không dải `Alert` trên khối danh sách; không vùng nào giữa `PageHeader` và khối danh sách | `Alert` `warning` **phía trên** khối danh sách khi chưa đủ điều kiện lập điều chuyển | `nghiep-vu` | Nguồn hiện thông báo "Không khả dụng chức năng Lập điều chuyển" ngay trên danh sách (`NSDC-AC-03.1`); điều kiện áp cho cả màn, không cho một dòng, nên không đặt ở `EmptyState` (danh sách có thể có phiếu cũ) |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module do dự án sở hữu, không có seam `CORE_SCREEN_EXT`.
