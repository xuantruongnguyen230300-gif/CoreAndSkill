---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Phiếu nhập và Phiếu xuất kho nông sản (Pha 5) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 5 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**; lựa chọn là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi", chỗ cần nhìn lại ở *Cần chốt*. Chỉ dùng token ngữ nghĩa.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Hai phiếu dùng khuôn chứng từ kho chung, nút [Lưu nháp], phiếu nhập có duyệt kho nhận: `src/FE/src/app/modules/nong-nghiep/produce-receipts/produce-receipts.routes.ts` — `stockDocRoutes(PRODUCE_RECEIPTS_SCREEN)`; `src/FE/src/app/modules/nong-nghiep/produce-receipts/produce-receipts.screen.ts` — `receiveApproval: true,`, `saveLabelKey: 'nongNghiep.chung.nongSan.luuNhap',` | Ô đầu phiếu, ô dòng, hộp Duyệt · Từ chối, câu chữ: chưa đối chiếu từng câu |
| Cột danh sách: `src/FE/src/app/modules/nong-nghiep/produce-receipts/produce-receipts.screen.ts` — `columns: ['docNo', 'businessType', 'warehouse', 'totalQuantity', 'docDate', 'status'],`; `src/FE/src/app/modules/nong-nghiep/produce-issues/produce-issues.screen.ts` — `columns: ['docNo', 'businessType', 'warehouse', 'lineCount', 'docDate', 'status'],` | Khớp danh sách cột của hai phiếu |
| Khối tệp theo bộ chung của thẻ [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1: `src/FE/src/app/modules/nong-nghiep/shared/models/document-attachment.model.ts` — `'produce-receipts': of('nong-nghiep-produce-receipt'),`, `'produce-issues': of('nong-nghiep-produce-issue'),`; câu lỗi tệp: `src/FE/src/app/modules/nong-nghiep/shared/components/file-attachments/file-attachments.component.ts` — `'nongNghiep.chung.tep.loiDinhDang'`, `'nongNghiep.chung.tep.loiQuaCo'` | Code có thêm khoá `nongNghiep.chung.tep.loiQuaSoTep` (quá số tệp) mà spec chưa khai |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Hai phiếu chứng từ kho của nông sản. **Đi đúng khuôn "phiếu chứng từ kho" CT1–CT13** ở [61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) (gọi tắt "CT<n>"; danh sách, trang tạo/sửa, trang xem, khối dòng hàng, số phiếu "Tự sinh khi lưu", Lưu nháp → Ghi sổ, khoá, xoá nháp, tông trạng thái, mã lỗi) cùng phần khác biệt **NS1–NS8** ở [70-nong-nghiep-pha5-khung-menu-kho-nong-san-cau-hinh-kho.md](./70-nong-nghiep-pha5-khung-menu-kho-nong-san-cau-hinh-kho.md); tệp này **chỉ nêu cột, ô, nút và câu riêng** của hai phiếu. Tệp vật tư tương ứng: [64](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md) mục 1, 2. Nền: K1–K15 ([44](./44-nong-nghiep-khuon-man-danh-muc.md)), C1–C10 ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md)).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); nhóm *Quản lý kho nông sản*, hai mục *Phiếu nhập kho nông sản*, *Phiếu xuất kho nông sản*
> **Quyền:** mục *Quyền* của [`nong-san-phieu-nhap`](../../../spec/nong-nghiep/nong-san-phieu-nhap/business-rules.md) và [`nong-san-phieu-xuat`](../../../spec/nong-nghiep/nong-san-phieu-xuat/business-rules.md): Xem, Thêm, Sửa, Xoá, **Ghi sổ**, và với phiếu nhập thêm **Duyệt kho nhận** (CT, NS6); ẩn nút theo `CH-BR-08`. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** `NSNK-US-01…03`, `NSNK-AC-…`, `NSNK-BR-01…05`, `NSNK-TB-01…02`; `NSXK-US-01`, `NSXK-AC-…`, `NSXK-BR-01…04`, `NSXK-TB-01`; luật kho `KHO-BR-01…19`, `KHO-TB-01…08`. Giả định `P5-Q02`, `Q05…Q11`, `P3-Q02…Q08`. **Tên không gian dịch:** `nongNghiep.produceReceipts.*`, `nongNghiep.produceIssues.*`; câu chung `nongNghiep.chung.chungTu.*` (tệp 61), `nongNghiep.chung.nongSan.*`.

**Khác khuôn ở cả hai phiếu — kho nằm ở đầu phiếu.** Form nguồn nông sản có **Kho nhận / Kho xuất ở đầu phiếu** (một phiếu một kho), không ở từng dòng như vật tư ([64](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md)); nên cột *Kho* của CT4 **không** có trong khối dòng ở đây. Ngày chứng từ: nguồn nông sản có cả *Ngày nhập kho\** lẫn *Ngày chứng từ* (không `*`); như tệp 64, spec **dùng một ngày** (*Ngày nhập kho* / *Ngày xuất kho*) làm ngày chứng từ — *Cần chốt* 1.

---

## Phiếu nhập kho nông sản — danh sách (`/nong-nghiep/produce-receipts`)

### Sơ đồ bố cục

Theo CT1 (khối `core-data-grid fill`, Toolbar attached, C1). Khác:

```text
- PageHeader — tiêu đề "Phiếu nhập kho nông sản" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
- core-data-grid fill
  - Toolbar attached
    - nhóm trái: ô tìm "Số phiếu nhập" · nút "Bộ lọc" + chip — trường: Ngày nhập kho (một FormField chứa core-date-range-picker, C4) · Loại nghiệp vụ (chọn nhiều, bảy loại) · Trạng thái (chọn nhiều)
    - nhóm phải: Xuất (chỉ icon; chỉ khi có quyền Xuất — nếu menu có khoá `export`; nguồn không có nút → mặc định KHÔNG vẽ) · vạch ngăn · Button primary "Thêm phiếu nhập kho" icon `add` → /new
  - cột: Số phiếu nhập (liên kết sang /:id, ghim trái, sắp xếp) · Loại nghiệp vụ · Kho nhận · Tổng khối lượng (căn phải) · Ngày nhập kho (sắp xếp, mặc định GIẢM DẦN) · Trạng thái (core-tag, CT9) · cột hành động
  - hành động theo trạng thái (tối đa hai icon + `overflow`, mục không áp dụng thì KHÔNG vẽ — C1): `edit`, `delete` (phiếu Khởi tạo do người dùng lập) · `overflow`: "Duyệt…", "Từ chối…" (phiếu Chờ duyệt kho nhận, có quyền Duyệt kho nhận — NS6)
```

- **Bảy loại nghiệp vụ trong bộ lọc** (nguồn): Nhập lại · Nhập thu mua · Nhập từ Nhóm sản xuất · Nhập điều chuyển · Nhập kiểm kê · Nhập khác · Nhập thu hoạch. **Chọn tay khi lập chỉ hai** — Nhập lại, Nhập khác (`NSNK-AC-01.1`, giả định `P5-Q05`); năm loại còn lại hệ thống sinh hay sinh từ chứng từ nguồn (xem trang xem).
- **Tổng khối lượng** (`NSNK-AC-01.10`) = tổng số lượng các dòng, quy về **đơn vị gốc** của sản phẩm (`P3-Q08`); hiện bằng `coreUnit` khi mọi dòng cùng đơn vị gốc; **khác đơn vị gốc** thì hiện chữ "Nhiều đơn vị" thay vì cộng khác đơn vị (không "NaN", không trộn). *Cần chốt* 2.
- **Không** cột *Số dòng* (khác CT1: nguồn có *Tổng khối lượng*); trạng thái lọc gồm *Khởi tạo · Chờ duyệt kho nhận · Đã ghi sổ · Từ chối*.
- Sắp mặc định Ngày nhập kho **giảm dần**; tìm theo số phiếu, không phân biệt hoa thường (CT1). Hai ca rỗng, tải, lỗi: K12.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả màn | Phiếu nhập kho nông sản · Phiếu nhập nông sản vào kho: thu mua, thu hoạch, từ nhóm sản xuất, điều chuyển, kiểm kê. | `nongNghiep.produceReceipts.title` · `.description` |
| Nút thêm · nhãn ô tìm | Thêm phiếu nhập kho · Số phiếu nhập | `nongNghiep.produceReceipts.create` · `.search` |
| Tiêu đề cột | Số phiếu nhập · Loại nghiệp vụ · Kho nhận · Tổng khối lượng · Ngày nhập kho · Trạng thái | `nongNghiep.produceReceipts.col.number` · `.type` · `.warehouse` · `.totalQuantity` · `.date` · `.status` |
| Nhiều đơn vị | Nhiều đơn vị | `nongNghiep.chung.nongSan.nhieuDonVi` |
| Bảy loại nghiệp vụ | Nhập lại · Nhập thu mua · Nhập từ Nhóm sản xuất · Nhập điều chuyển · Nhập kiểm kê · Nhập khác · Nhập thu hoạch | `nongNghiep.produceReceipts.type.relot` · `.purchase` · `.fromGroup` · `.transfer` · `.stocktake` · `.other` · `.harvest` |
| Bốn trạng thái | Khởi tạo · Chờ duyệt kho nhận · Đã ghi sổ · Từ chối | `nongNghiep.chung.chungTu.trangThai.khoiTao` · `nongNghiep.chung.nongSan.trangThai.choDuyetKhoNhan` · `nongNghiep.chung.chungTu.trangThai.daGhiSo` · `nongNghiep.chung.nongSan.trangThai.tuChoi` |
| Mục menu hàng | Duyệt… · Từ chối… | `nongNghiep.chung.nongSan.duyet.nut` · `.tuChoi.nut` |
| Rỗng — chưa có · không ra | Chưa có phiếu nhập kho nào. Hãy lập phiếu đầu tiên. · Không có phiếu nhập nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.produceReceipts.empty.firstUse` · `.noResults` |

### Trạng thái

- **mặc định · đang tải · lỗi:** K12, CT1.
- **rỗng — chưa có phiếu:** `EmptyState` `first-use`, nút `primary` "Thêm phiếu nhập kho" **chỉ khi có quyền Thêm**; **rỗng — lọc/tìm không ra:** `no-results`, nút "Xoá tìm kiếm và bộ lọc", không mời thêm.
- **kiểm tra dữ liệu:** không áp dụng ở danh sách (thuộc trang phiếu).
- **không quyền:** thiếu Xem → không thấy menu; thiếu Thêm/Sửa/Xoá/Duyệt → không vẽ nút tương ứng (C1, CT10).

### Responsive

K13: Xuất (nếu có) gộp vào `…` dưới 980px; "Thêm phiếu nhập kho" chỉ còn icon dưới `$bp-md`. Không cột ẩn; cuộn ngang, Số phiếu ghim trái, hành động ghim phải.

### Icon

`add`, `edit`, `delete`, `overflow`, `accept` (Duyệt), `decline` (Từ chối) ([Icons.md](../Icons.md) §5.1). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Một ngày hay hai** (*Ngày nhập kho* và *Ngày chứng từ*, `P3-Q12`): spec dùng *Ngày nhập kho*; kỳ chốt sổ (`KHO-BR-09`) so với ngày đó. *Ai trả lời:* `ba-analyst`.
2. **"Tổng khối lượng" khi khác đơn vị gốc:** nghiệp vụ chưa nói (`P5-Q11`, `P3-Q08`); mặc định chữ "Nhiều đơn vị". *Ai trả lời:* `ba-analyst`.

---

## Trang phiếu nhập kho nông sản (`/new`, `/:id`, `/:id/edit`)

Theo CT2, CT3, CT4, CT5, CT6, CT7. **Khác** (chỉ nêu cột, ô, nút):

### Sơ đồ bố cục

```text
- core-object-page navigation="anchors"
  - section "Thông tin chung" — core-grid hai cột; FormField có nhãn thật:
      - Số phiếu nhập — FormField readonly "Tự sinh khi lưu" (CT5)
      - Loại nghiệp vụ* — select[coreInput]; CHỈ "Nhập lại" · "Nhập khác" (chọn sẵn "Nhập khác")
      - Kho nhận* — Combobox, chỉ kho *Hoạt động* cùng loại hàng nông sản (KHO-BR-08); ở ĐẦU phiếu
      - Ngày nhập kho* — core-date-picker, chọn sẵn hôm nay
      - Nguồn nhập / Đối tượng giao* — select[coreInput] ba giá trị: "Thu mua từ Đại lý" · "Thu mua từ Nông hộ liên kết" · "Nhập mua từ Nhà cung cấp / Đối tác ngoài"; bắt buộc (NSNK-AC-01.3: lỗi đúng ô khi Lưu)
      - Ghi chú — textarea[coreInput] span cả hàng, bộ đếm n/500
  - section "Tệp đính kèm" — khối tệp K6; giới hạn và bộ kiểu theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1 (NSNK-AC-01.8, 01.9); lỗi dưới khối nêu tệp và lý do
  - section "Danh sách hàng" — khối dòng CT4, KHÔNG hàng lọc Danh mục · Loại, KHÔNG ô Kho (kho ở đầu phiếu); mỗi dòng:
      Sản phẩm* (NS1) · Số lô (khi `Quản lý theo lô hàng` bật; bắt buộc, gõ tự do) · Số lượng* (> 0) · Đơn vị tính* · Phân loại sản phẩm (NS2) · Mùa vụ (khi `Theo dõi kho theo mùa vụ` bật; bắt buộc) · Hạn sử dụng (NS4)
  - [coreObjectPageFooter] — [Huỷ] · [Ghi sổ…] (quyền Ghi sổ; phiếu Khởi tạo) · [Lưu] (primary, ngoài cùng phải)
```

- **Nhãn nút:** nguồn nông sản đặt **`Lưu nháp`** và **`Ghi sổ`** ở chân form (không "Lưu"): chân trang dùng **[Lưu nháp]** (thay [Lưu] của CT2) và [Ghi sổ…] — CT13 cho phép ("*Lưu nháp* thay *Lưu* nếu nguồn đặt nhãn đó"). Toast `daLuuNhap` vẫn nói tồn chưa đổi.
- **Mùa vụ ở dòng** (`NSNK-AC-01.6`, `NSNK-AC-01.7`): ô `Combobox` mùa vụ; nguồn nhắc **mùa vụ thuộc nhóm sản xuất khác kho thì có chặn hay không** (giả định `P5-Q03`) — spec **không chặn ở giao diện**, máy chủ quyết; lỗi (nếu có) gắn dưới ô Mùa vụ của dòng — *Cần chốt* 3.
- **Phiếu loại hệ thống sinh** (Nhập thu mua, Nhập thu hoạch, Nhập từ Nhóm sản xuất, Nhập điều chuyển, Nhập kiểm kê): mở được, không hành động (CT7), có tag "Hệ thống sinh"; trang xem có khối **"Chứng từ nguồn"** (liên kết tới phiếu thu mua, phiếu thu hoạch, phiếu điều chuyển, đợt kiểm kê nguồn, tuỳ loại) kèm số lượng nguồn và **số đã nhập** (`NSNK-AC-02.5`). **Chọn phiếu thu mua/thu hoạch để nhập kho** (`NSNK-US-02`) là thao tác **bắt đầu từ màn Pha 4** (nút "Nhập kho…" ở phiếu thu mua hoàn thành, tạo phiếu nhập `Khởi tạo` có dòng tự điền) — tệp này không thêm thao tác đó vào form; *Cần chốt* 4.
- **Phiếu Chờ duyệt kho nhận** (NS6): trang xem có `Alert` `info` "Phiếu đang chờ kho nhận xác nhận. Tồn kho nhận chưa tăng." (kèm tên kho nhận); chân trang **[Từ chối…]** (secondary) · **[Duyệt…]** (primary, ngoài cùng phải) — chỉ khi có quyền Duyệt kho nhận; **không** Sửa, Xoá, Ghi sổ (`NSNK-AC-03.6`). Phiếu **Từ chối**: `Alert` `warning` nêu **lý do từ chối** và liên kết "Xem chứng từ ngược" (phiếu trả hàng về kho xuất).
- **Số lượng nhập từ chứng từ nguồn** không vượt số nguồn (`NSNK-BR-03`): lỗi dưới ô Số lượng của dòng nêu **số còn nhập được** (`NSNK-TB-02`).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang thêm · sửa · xem | Thêm phiếu nhập kho · Sửa phiếu nhập kho · Phiếu nhập kho {{soPhieu}} | `nongNghiep.produceReceipts.form.titleNew` · `.titleEdit` · `.titleView` |
| Nhãn ô | Số phiếu nhập · Loại nghiệp vụ · Kho nhận · Ngày nhập kho · Nguồn nhập / Đối tượng giao · Ghi chú | `nongNghiep.produceReceipts.form.field.number` · `.type` · `.warehouse` · `.date` · `.source` · `.note` |
| Ba nguồn nhập | Thu mua từ Đại lý · Thu mua từ Nông hộ liên kết · Nhập mua từ Nhà cung cấp / Đối tác ngoài | `nongNghiep.produceReceipts.source.agent` · `.household` · `.supplier` |
| Nhãn ô dòng riêng nông sản | Sản phẩm · Phân loại sản phẩm | `nongNghiep.chung.nongSan.dong.sanPham` · `.dong.phanLoai` |
| Nút chân trang | Lưu nháp · Ghi sổ… | `nongNghiep.chung.nongSan.luuNhap` · `nongNghiep.chung.chungTu.ghiSo.nut` |
| Khối chứng từ nguồn — tên · nhãn số lượng | Chứng từ nguồn · Số lượng nguồn {{nguon}} · đã nhập {{daNhap}} | `nongNghiep.produceReceipts.view.source` · `.view.sourceQuantity` |
| Dải phiếu chờ kho nhận | Phiếu đang chờ {{kho}} xác nhận. Tồn kho nhận chưa tăng. | `nongNghiep.chung.nongSan.choDuyetKhoNhan.thongBao` |
| Dải phiếu bị từ chối — thân · liên kết | {{kho}} đã từ chối nhận hàng: {{lyDo}} · Xem chứng từ ngược | `nongNghiep.chung.nongSan.tuChoi.thongBao` · `.tuChoi.xemNguoc` |
| Hộp Duyệt — tiêu đề · mô tả · nút | Duyệt nhận phiếu {{soPhieu}}? · Tồn kho {{kho}} sẽ tăng theo {{soDong}} dòng. Phiếu được ghi sổ và bị khoá. · Duyệt nhận | `nongNghiep.chung.nongSan.duyet.tieuDe` · `.duyet.moTa` · `.duyet.xacNhan` |
| Hộp Từ chối — tiêu đề · nhãn lý do · nút xác nhận · nút đóng | Từ chối nhận phiếu {{soPhieu}}? · Lý do từ chối · Từ chối nhận hàng · Đóng | `nongNghiep.chung.nongSan.tuChoi.tieuDe` · `.tuChoi.lyDo` · `.tuChoi.xacNhan` · `chung.dong` |
| Mô tả hộp Từ chối | Hàng sẽ được trả về kho xuất bằng chứng từ ngược. Lý do được ghi lại. | `nongNghiep.chung.nongSan.tuChoi.moTa` |
| Toast duyệt · từ chối | Đã duyệt nhận phiếu {{soPhieu}}. · Đã từ chối nhận phiếu {{soPhieu}}. | `nongNghiep.chung.nongSan.toast.daDuyet` · `.toast.daTuChoi` |
| Lỗi thiếu phân loại · thiếu hạn · vượt chứng từ nguồn | Hãy chọn phân loại sản phẩm. · Hãy nhập hạn sử dụng. · Vượt số lượng của chứng từ nguồn; còn nhập được {{conLai}} {{donVi}}. | `nongNghiep.chung.nongSan.loi.thieuPhanLoai` · `.loi.thieuHan` · `nongNghiep.produceReceipts.error.sourceExceeded` |
| Lỗi tệp sai loại · quá cỡ | dùng `nongNghiep.chung.tep.loiDinhDang` · `.loiQuaCo` (giới hạn ở [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1) | — |

Mọi câu còn lại (số phiếu, ghi sổ, khoá, lỗi vượt tồn…) dùng `nongNghiep.chung.chungTu.*` của tệp 61.

### Trạng thái

Theo CT2, CT3, CT6, CT7, CT8, kèm:

- **mặc định:** Thêm — Loại "Nhập khác", ngày hôm nay, 0 dòng (chữ mời `nongNghiep.chung.dongLap.trong`); Sửa — điền sẵn; xem — `Descriptions` + bảng dòng chỉ đọc (cột có/không theo công tắc **lúc ghi sổ**, không theo công tắc hiện tại — *Cần chốt* 5).
- **đang tải:** trang Sửa/xem lần đầu — `ObjectPage` khung chờ cùng chiều cao, `aria-busy`, chưa chân; cấu hình kho đọc một lần khi mở (CT4): chưa có cấu hình thì chưa vẽ khối dòng (khung chờ), tránh vẽ ô rồi bỏ.
- **rỗng:** chưa có dòng — chữ mời; hộp *Chọn kho nhận* chưa có kho hoạt động: "Không có dữ liệu" kèm liên kết "Thêm kho" (chỉ khi có quyền) ; **không có ca tìm/lọc** ở trang phiếu.
- **lỗi:** tải hỏng `EmptyState` `error` + "Thử lại"; phiếu không còn/ngoài phạm vi "Phiếu không còn tồn tại" + nút về danh sách (CT3, `CH-TB-11`); Ghi sổ bị chặn → hộp thông báo `warning` (CT6); Duyệt/Từ chối bị chặn → hộp thông báo `warning` rồi tải lại; mất kết nối giữa Ghi sổ/Duyệt → hộp "Không xác nhận được kết quả" (C9).
- **kiểm tra dữ liệu:** lỗi dưới ô (icon cộng chữ) khi rời ô và khi bấm; bấm [Lưu nháp]/[Ghi sổ…] không hợp lệ thì không gửi, focus vào ô lỗi đầu (CT2). Bắt buộc: Loại, Kho nhận, Ngày, **Nguồn nhập** (`NSNK-AC-01.3`); dòng: Sản phẩm, Số lượng; **Số lô** khi bật lô; **Phân loại** khi bật phân loại (`NSNK-AC-01.5`); **Mùa vụ** khi bật mùa vụ; **Hạn** khi bật hạn (NS4). Hộp Từ chối: lý do trống → lỗi dưới ô.
- **không quyền:** có Thêm không có Ghi sổ → có [Lưu nháp], **không** [Ghi sổ…] (`KHO-AC-01.10`); không Duyệt kho nhận → không [Duyệt…], [Từ chối…] (`NSNK-AC-03.3`).

### Responsive

Theo CT2, K13: lưới hai cột về một cột dưới `$bp-md`; dòng hàng (tối đa bảy ô: Sản phẩm, Lô, Số lượng, ĐVT, Phân loại, Mùa vụ, Hạn) xuống nhiều hàng khi hẹp, không cuộn ngang; thanh chân giữ ba nút (xuống hai hàng, nút chính ở hàng dưới). Trang xem: bảng dòng cuộn ngang, cột Sản phẩm ghim trái. Không gì ẩn.

### Icon

`add`, `delete`, `edit`, `accept` (Ghi sổ, Duyệt), `decline` (Từ chối), `document` (tệp) ([Icons.md](../Icons.md) §5.1). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

3. **Mùa vụ khác nhóm sản xuất của kho** (`NSNK-AC-01.7`, `P5-Q03`): giao diện không chặn, máy chủ quyết. *Ai trả lời:* `ba-analyst`.
4. **Lập phiếu nhập từ phiếu thu mua/thu hoạch** (`NSNK-US-02`): thao tác **bắt đầu ở Pha 4** (nút ở màn phiếu thu mua/thu hoạch), tệp này không thiết kế; người dùng cần biết lối vào ở đâu. *Ai trả lời:* người dùng; `design-expert` Pha 4 (tệp 66–69).
5. **Cột bảng dòng của phiếu đã ghi sổ theo công tắc lúc ghi sổ hay hiện tại:** công tắc nền bị khoá khi đã có chứng từ (NS-cấu hình) nên hai thứ trùng nhau với lô, mùa vụ, phân loại; riêng **hạn sử dụng** đổi được bất cứ lúc nào. Spec hiện cột Hạn khi **có giá trị** ở bất kỳ dòng nào. *Ai trả lời:* `frontend-expert`.
6. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

### Mã lỗi → chỗ hiện

Dùng **CT11** (tệp 61) và **NS8** (tệp 70), `<TÀI_NGUYÊN>` `STOCK_DOCUMENT`; thêm cho riêng phiếu nhập:

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Thiếu Nguồn nhập / Đối tượng giao (`NSNK-AC-01.3`) | `CORE.VALIDATION.FAILED` + `fieldErrors` `REQUIRED` | Dưới ô Nguồn nhập | Có — Lưu, Ghi sổ |
| Quá số tệp / sai định dạng / quá cỡ (`NSNK-TB-01`; giới hạn ở [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1) | `CORE.FILE.TOO_LARGE`; mã định dạng và số tệp theo hợp đồng tệp | Dưới khối tệp (K6) | Có — lệnh tải tệp |
| Phân loại, hạn, lô, mùa vụ thiếu | NS8 · CT11 | Dưới ô của dòng | Có — Lưu, Ghi sổ |
| Vượt số lượng chứng từ nguồn (`NSNK-TB-02`) | NS8 `SOURCE_QUANTITY_EXCEEDED` | Dưới ô Số lượng; hộp `warning` lúc Ghi sổ | Có |
| Duyệt, Từ chối | NS8 `ALREADY_POSTED`, `RECEIVE_NOT_PENDING`, `REJECT_REASON_REQUIRED` | Hộp thông báo `warning`, tải lại; dưới ô lý do | Có |

---

## Phiếu xuất kho nông sản — danh sách (`/nong-nghiep/produce-issues`)

### Sơ đồ bố cục

Theo CT1 (K1/C1). Khác:

```text
- core-data-grid fill
  - Toolbar attached
    - nhóm trái: ô tìm "Số phiếu xuất" · Bộ lọc + chip — trường: Thời gian (core-date-range-picker, theo ngày xuất — C4) · Loại nghiệp vụ (chọn nhiều, tám loại) · Trạng thái (Khởi tạo · Đã ghi sổ)
    - nhóm phải: vạch ngăn · Button primary "Thêm phiếu xuất kho" icon `add` → /new      (không Xuất, không Nhập — nguồn không có)
  - cột: Số phiếu xuất (ghim trái) · Loại nghiệp vụ · Kho xuất · Số nông sản (căn phải) · Ngày xuất (mặc định GIẢM DẦN) · Trạng thái · hành động (`edit`, `delete` — chỉ phiếu Khởi tạo do người dùng lập)
```

- **Tám loại trong bộ lọc** (nguồn): Xuất hủy · Xuất sử dụng · Xuất trả · Xuất khác · Xuất thu mua · Xuất cho DNLK · Xuất điều chuyển · Xuất kiểm kê. **Tạo tay chỉ bốn loại đầu** (`NSXK-BR-03`); bốn loại sau hệ thống sinh (xem trang xem).
- **Số nông sản** là **số dòng hàng** của phiếu ("SL nông sản" ở nguồn; nghĩa là số mặt hàng — suy diễn như `P3-Q13`; *Cần chốt* 7).
- Hai ca rỗng, tải, lỗi, không quyền: như phiếu nhập (`first-use` có nút "Thêm phiếu xuất kho" chỉ khi có quyền Thêm; `no-results` không mời thêm).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nút · nhãn ô tìm | Phiếu xuất kho nông sản · Phiếu xuất nông sản khỏi kho: huỷ, sử dụng, trả, xuất khác. · Thêm phiếu xuất kho · Số phiếu xuất | `nongNghiep.produceIssues.title` · `.description` · `.create` · `.search` |
| Tiêu đề cột | Số phiếu xuất · Loại nghiệp vụ · Kho xuất · Số nông sản · Ngày xuất · Trạng thái | `nongNghiep.produceIssues.col.number` · `.type` · `.warehouse` · `.itemCount` · `.date` · `.status` |
| Tám loại | Xuất hủy · Xuất sử dụng · Xuất trả · Xuất khác · Xuất thu mua · Xuất cho DNLK · Xuất điều chuyển · Xuất kiểm kê | `nongNghiep.produceIssues.type.waste` · `.use` · `.return` · `.other` · `.purchase` · `.toLinked` · `.transfer` · `.stocktake` |
| Rỗng — chưa có · không ra | Chưa có phiếu xuất kho nào. Hãy lập phiếu đầu tiên. · Không có phiếu xuất nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.produceIssues.empty.firstUse` · `.noResults` |

### Trạng thái · Responsive · Icon · Ảnh màn hình

- **Trạng thái:** *mặc định · đang tải · lỗi* — K12, CT1; *rỗng* hai ca như phiếu nhập; *kiểm tra dữ liệu* không áp dụng ở danh sách; *không quyền* — như phiếu nhập (không Duyệt kho nhận ở phiếu xuất).
- **Responsive:** K13; không cột ẩn.
- **Icon:** `add`, `edit`, `delete` ([Icons.md](../Icons.md) §5.1).
- **Ảnh màn hình:** chưa có ảnh danh sách phiếu xuất nông sản — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

7. **"SL nông sản" là số dòng hay tổng số lượng:** nguồn gọi là *SL nông sản*; spec dùng **số dòng** (nhãn "Số nông sản"). *Ai trả lời:* `ba-analyst`.

---

## Trang phiếu xuất kho nông sản (`/new`, `/:id`, `/:id/edit`)

Theo CT2, CT3, CT4, CT6, CT7 (ghi sổ trừ tồn, xuất âm theo công tắc, kiểm sớm lúc Lưu — CT6). **Khác:**

### Sơ đồ bố cục

```text
- core-object-page navigation="anchors"
  - section "Thông tin chung" — core-grid hai cột:
      - Số phiếu xuất — FormField readonly "Tự sinh khi lưu" (CT5)
      - Loại nghiệp vụ* — select[coreInput]; CHỈ "Xuất hủy" (chọn sẵn, mặc định) · "Xuất sử dụng" · "Xuất trả" · "Xuất khác" (NSXK-AC-01.1)
      - Kho xuất* — Combobox, kho *Hoạt động* nông sản; ở ĐẦU phiếu; đổi kho xuất khi đã có dòng thì hỏi (đổi kho làm các dòng mất lô): hộp `warning` "Đổi kho xuất sẽ xoá số lô đã chọn ở các dòng." — hủy thì giữ kho cũ
      - Ngày xuất kho* — core-date-picker, chọn sẵn hôm nay
      - Ghi chú — textarea[coreInput] span cả hàng, bộ đếm n/500
      (KHÔNG ô "Đối tượng nhận" — nguồn nông sản không có, khác vật tư)
  - section "Tệp đính kèm" — khối tệp K6; giới hạn và bộ kiểu theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1 (NSXK-AC-01.7)
  - section "Danh sách hàng" — khối dòng CT4, KHÔNG hàng lọc, KHÔNG ô Kho; mỗi dòng theo thứ tự phụ thuộc:
      Sản phẩm* (disabled tới khi chọn Kho xuất) → Phân loại sản phẩm (NS2; khi công tắc bật) → Số lô* (khi bật lô; Combobox lô có tồn > 0 của sản phẩm và phân loại, mục "số lô · tồn · hạn")
      → [chữ phụ "Tồn khả dụng: n đv" (NS3)] · Số lượng xuất* · Đơn vị tính · Lý do hủy* (NS5; CHỈ khi Loại = Xuất hủy) · Hạn sử dụng (chỉ đọc, tự điền từ lô — NS4)
  - [coreObjectPageFooter] — [Huỷ] · [Ghi sổ…] · [Lưu nháp] (primary)
```

- **Lý do hủy** hiện/ẩn theo Loại (NS5): đổi Loại từ `Xuất hủy` sang loại khác thì cột **ẩn** và không bắt buộc (`NSXK-AC-01.3`); đổi lại thì cột hiện với giá trị đã nhập còn nguyên. Đặt Loại **trước** các dòng để người dùng thấy cột đổi; đọc lên `nongNghiep.produceIssues.form.reasonShown` / `.reasonHidden` khi đổi Loại (`aria-live="polite"`).
- **Ghi sổ:** theo CT6; hộp xác nhận nêu "{{n}} dòng, tồn kho {{kho}} giảm, phiếu bị khoá". Phiếu `Xuất hủy` **không có bước duyệt** (`NSXK-AC-01.8`, đề xuất). Xuất vượt tồn khi công tắc âm tắt: lỗi `KHO-TB-02` dưới ô Số lượng lúc Lưu, hộp `warning` lúc Ghi sổ (CT6); công tắc âm bật (**mọi** công tắc áp cho bộ chiều đều bật — `KHO-AC-02.4b`): không cảnh báo.
- **Tồn khả dụng** theo từng bộ (kho, sản phẩm, lô, phân loại, mùa vụ nếu theo dõi); lô tồn đúng bằng số xuất thì xuất hết được, lô hết tồn không còn trong ô chọn (`KHO-AC-02.6`).
- **Loại hệ thống sinh** (Xuất thu mua, Xuất cho DNLK, Xuất điều chuyển, Xuất kiểm kê, Chốt sổ năm tài chính): mở được, không hành động (CT7, `NSXK-AC-01.9`), tag "Hệ thống sinh" và dải nêu **chứng từ gốc** nếu có; **Xuất cho DNLK** chỉ ghi nhận xuất, DNLK **không** là đơn vị khác, không xuyên đơn vị (`NSXK-BR-04`).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang thêm · sửa · xem | Thêm phiếu xuất kho · Sửa phiếu xuất kho · Phiếu xuất kho {{soPhieu}} | `nongNghiep.produceIssues.form.titleNew` · `.titleEdit` · `.titleView` |
| Nhãn ô | Số phiếu xuất · Loại nghiệp vụ · Kho xuất · Ngày xuất kho · Ghi chú | `nongNghiep.produceIssues.form.field.number` · `.type` · `.warehouse` · `.date` · `.note` |
| Bốn loại tạo tay | dùng khoá `nongNghiep.produceIssues.type.waste` · `.use` · `.return` · `.other` (bảng danh sách) | — |
| Nhãn ô dòng riêng | Lý do hủy · Tồn khả dụng | `nongNghiep.chung.nongSan.dong.lyDoHuy` · `.dong.tonKhaDung` |
| Chữ phụ tồn khả dụng | Tồn khả dụng: {{ton}} {{donVi}} | `nongNghiep.chung.nongSan.dong.tonKhaDungChuThich` |
| Đổi kho xuất — tiêu đề · mô tả · nút | Đổi kho xuất? · Số lô đã chọn ở các dòng sẽ bị xoá. · Đổi kho | `nongNghiep.produceIssues.changeWarehouse.title` · `.message` · `.confirm` |
| Đọc lên khi đổi loại | Đã hiện cột lý do hủy. · Đã ẩn cột lý do hủy. | `nongNghiep.produceIssues.form.reasonShown` · `.reasonHidden` |
| Lỗi thiếu lý do hủy (`NSXK-TB-01`) | Dòng xuất hủy phải có lý do. | `nongNghiep.chung.nongSan.loi.thieuLyDoHuy` |
| Nút chân trang | Lưu nháp · Ghi sổ… | `nongNghiep.chung.nongSan.luuNhap` · `nongNghiep.chung.chungTu.ghiSo.nut` |

### Trạng thái

Theo CT2, CT3, CT6, CT7, CT8. Riêng:

- **đang tải:** như phiếu nhập; ô Lô, Tồn khả dụng của dòng tải khi chọn Sản phẩm/Phân loại: ô `aria-busy`, chữ phụ giữ chỗ cùng chiều cao, không dời dòng.
- **rỗng:** chưa có dòng — chữ mời; chọn Sản phẩm chưa có lô tồn: ô Lô "Không có dữ liệu" kèm hướng dẫn "Kho này chưa có tồn của sản phẩm." (`nongNghiep.produceIssues.form.noStock`).
- **lỗi, kiểm tra dữ liệu, không quyền:** như phiếu nhập; bắt buộc thêm **Lý do hủy** khi Loại `Xuất hủy` (`NSXK-AC-01.2`, lỗi đúng ô của dòng khi Lưu nháp) và **Phân loại** khi bật phân loại.

### Responsive

Như phiếu nhập; dòng hàng tối đa tám ô (Sản phẩm, Phân loại, Lô, Số lượng, ĐVT, Lý do hủy, Hạn, chữ phụ tồn) xuống nhiều hàng khi hẹp. Không gì ẩn.

### Icon

`add`, `delete`, `edit`, `accept` (Ghi sổ) ([Icons.md](../Icons.md) §5.1). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

8. **Xuất hủy có cần người khác duyệt** (`NSXK-AC-01.8`, `P5-Q09`): spec **không** có bước duyệt. *Ai trả lời:* người dùng.
9. **Nghĩa các loại xuất thu mua, cho DNLK, sử dụng, trả** (`P5-Q10`): spec chỉ hiện loại hệ thống sinh, không thiết kế luồng sinh; không có màn bán hàng đầu ra. *Ai trả lời:* `ba-analyst`.

### Mã lỗi → chỗ hiện

Dùng **CT11** và **NS8**; thêm: thiếu lý do hủy (`NONGNGHIEP.STOCK_DOCUMENT.WASTE_REASON_REQUIRED`) dưới ô Lý do hủy của dòng; vượt tồn (`INSUFFICIENT_STOCK`, kèm sản phẩm, lô, phân loại, tồn, số định xuất) dưới ô Số lượng (Lưu) hay hộp `warning` + lỗi dòng (Ghi sổ); đổi kho xuất làm lô không còn hợp lệ (`NONGNGHIEP.STOCK_DOCUMENT.LOT_NOT_IN_WAREHOUSE`, đề xuất) dưới ô Lô của dòng. Cờ `MAN_TU_HIEN_LOI` ở mọi lệnh Lưu, Ghi sổ.

---

## Phân quyền theo nút — phiếu nhập, phiếu xuất nông sản

Thiếu quyền thì **không vẽ** (`CH-BR-08`); tên hành động ở mục *Quyền* của hai tệp nghiệp vụ; không chép khoá ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7). Nút được vẽ khi **cả ba** đúng: có quyền, đúng trạng thái, đúng phạm vi.

| Phần tử | Cần | Trạng thái |
| --- | --- | --- |
| Menu, danh sách, trang xem | Xem | Mọi trạng thái |
| "Thêm phiếu …", `/new` | Thêm | — |
| `edit`, [Sửa…], `/:id/edit` | Sửa | Khởi tạo, không do hệ thống sinh |
| `delete`, [Xoá] | Xoá | Khởi tạo, không do hệ thống sinh |
| [Ghi sổ…] | Ghi sổ (`post`) | Khởi tạo |
| [Duyệt…], [Từ chối…] (chỉ phiếu nhập) | Duyệt kho nhận (`receive-approve`) **và là người phụ trách của kho nhận** (BA chốt 2026-11-28; tệp 70 NS6) | Chờ duyệt kho nhận |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module do dự án sở hữu, không có seam `CORE_SCREEN_EXT`.
