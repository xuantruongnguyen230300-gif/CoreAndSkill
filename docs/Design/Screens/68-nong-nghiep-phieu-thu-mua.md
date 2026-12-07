---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Phiếu thu mua (danh sách hai chế độ, trang form, kiểm tra chất lượng, sản phẩm phụ, Hoàn thành) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 4 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì**; mặc định là của `design-expert` theo lời giao "không dừng hỏi" (mục *Cần chốt*). Phiếu thu mua ghi **một lần đơn vị mua sản phẩm từ một nông hộ** sau thu hoạch: số lượng, giá, tổng tiền, **số tiền còn nợ nông hộ (nhập tay)**, kiểm tra chất lượng, sản phẩm phụ. Hai bước **Lưu nháp → Hoàn thành**; Hoàn thành là một chiều (`PTM-BR-06`, giả định `P4-Q13`). **Tài khoản Nông hộ xem phiếu `Hoàn thành` của mình** (người dùng chốt 28/11/2026, `PTM-US-04`).

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Danh sách, trang form `new` · `:id/edit`, trang xem `:id`: `src/FE/src/app/modules/nong-nghiep/purchase-orders/purchase-orders.routes.ts` — `import('./pages/purchase-order-form/purchase-order-form.page')`, `import('./pages/purchase-order-detail/purchase-order-detail.page')` | Hai chế độ, cột, ô form, kiểm tra chất lượng, Hoàn thành, câu chữ: chưa đối chiếu từng câu |
| Khối tệp theo bộ chung của thẻ [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1: `src/FE/src/app/modules/nong-nghiep/shared/models/document-attachment.model.ts` — `'purchase-orders': of('nong-nghiep-purchase-order'),`; `src/FE/src/app/modules/nong-nghiep/purchase-orders/pages/purchase-order-form/purchase-order-form.page.html` — `<app-file-attachments` | Khớp — mục *Trang form* trỏ thẻ §1 (sửa 2026-12-03) |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Khác phiếu chứng từ kho ([61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md)): **phiếu thu mua không đổi tồn kho** (không nhập kho — `P4-Q09`) và không có dòng hàng nhiều dòng; nó là **một phiếu một sản phẩm chính** cộng vài dòng sản phẩm phụ. Nên dùng khuôn Pha 2 ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md): C1, C4, C6, C8, C9) và khuôn Pha 4 ([66](./66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md): P1 hai chế độ, P2 tông, P3 phạm vi); chỉ mượn của kho câu "Tự sinh khi lưu" và khối tệp.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); nhóm *Thu mua, thu hoạch*, mục *Phiếu thu mua*
> **Quyền:** mục *Quyền* của [`phieu-thu-mua`](../../../spec/nong-nghiep/phieu-thu-mua/business-rules.md): Xem, Thêm, Sửa (nháp), Xoá (nháp), **Hoàn thành** (quyền riêng), Xuất; ẩn nút theo `CH-BR-08`

**Nguồn nghiệp vụ:** `PTM-US-01…04`, `PTM-AC-01.1…15`, `02.1…4`, `03.1…6`, `04.1…5`, `PTM-BR-01…11`, `PTM-TB-01…04`. Giả định áp: `P4-Q03`, `Q06`, `Q09`…`Q17`.

---

## Danh sách phiếu thu mua (`/nong-nghiep/purchase-orders`)

### Sơ đồ bố cục

Theo C1 (52) và P1 (66): `Segmented` hai chế độ **kèm số đếm** trên khối danh sách rồi `DataGrid fill`. Không cột chọn, không dải tổng.

```text
- Khung ứng dụng
  - main — màn danh sách lấp đúng chiều cao nên main không cuộn
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề "Phiếu thu mua" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
      - dải chế độ xem — Segmented "Chế độ xem": "Thu mua theo kế hoạch (n)" · "Thu mua khác (n)"  (P1)
      - khối danh sách = core-data-grid fill
        - Toolbar placement="attached"
          - nhóm trái: ô tìm (mã/tên phiếu, sản phẩm, nhóm sản xuất, nông hộ — PTM-AC-03.3) · nút "Bộ lọc" + chip
              (+ chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi" cho tài khoản Nông hộ — P3)
          - nhóm phải: Xuất (config.export, chỉ icon; chỉ khi có quyền Xuất) · vạch ngăn · Button primary "Thêm phiếu thu mua" icon `add` → /new?mode=<chế độ đang xem>
        - cột chung: Mã phiếu (ghim trái, liên kết → /:id; sắp xếp) · Tên phiếu · Sản phẩm · Nhóm sản xuất (không vẽ với Nông hộ) · Mùa vụ
        - cột chế độ THEO KẾ HOẠCH: Kế hoạch thu mua · Đợt thu mua · Lần thu hoạch · Nông hộ (không vẽ với Nông hộ)
        - cột chế độ KHÁC: Lần thu hoạch · Nông hộ (không vẽ với Nông hộ) · Vườn
        - cột cuối chung: Tổng tiền thanh toán (VND, căn phải, coreMoney) · Ngày thu mua (sắp xếp, mặc định GIẢM DẦN) · Ngày hoàn thành · Trạng thái (core-tag, P2) · cột hành động
        - cột hành động: `edit` · `delete` — CHỈ phiếu Lưu nháp; phiếu Hoàn thành và Nông hộ: không nút
        - Pagination — DataGrid ghép
```

- **Bộ lọc** (`PTM-AC-03.1`, `03.2`): **Mùa vụ**, **Kế hoạch thu mua** và **Đợt thu mua** (chỉ chế độ *theo kế hoạch*; phụ thuộc nhau — C5: Kế hoạch → Đợt), **Lần thu hoạch**, **Trạng thái** (Lưu nháp · Hoàn thành; **không vẽ** với Nông hộ — luôn Hoàn thành), **Ngày thu mua** và **Ngày hoàn thành** (hai `FormField` có `core-date-range-picker`, C4; phiếu nháp không có ngày hoàn thành nên **không hiện** khi lọc theo ngày đó). Chip cho mọi điều kiện.
- **Số đếm** của `Segmented`: số phiếu khớp bộ lọc và ô tìm, do máy chủ tính (P1). Nút "Thêm phiếu thu mua" mở form với **hình thức chọn sẵn theo chế độ đang xem**.
- **Tổng tiền thanh toán** `coreMoney` (đồng, số nguyên, không âm — `PTM-BR-03`); cột tên chứa đơn vị "VND" nên `display: 'none'`.
- **Tài khoản Nông hộ** (`PTM-AC-04.1`, `04.3`, `04.5`): chỉ thấy phiếu **Hoàn thành của hộ mình**, không nút Thêm; không cột và ô lọc *Nông hộ*, *Trạng thái*, không cột hành động.
- Đổi chế độ: về trang 1, giữ từ khoá và bộ lọc chung, bỏ bộ lọc Kế hoạch, Đợt (P1).

### Câu chữ

Khoá `nongNghiep.purchaseOrders.*`.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Phiếu thu mua · Phiếu mua sản phẩm từ nông hộ: số lượng, giá, tổng tiền và số tiền còn nợ. | `nongNghiep.purchaseOrders.title` · `.description` · `menu.nong-nghiep-purchase-orders` |
| Hai chế độ (kèm số) | Thu mua theo kế hoạch ({{count}}) · Thu mua khác ({{count}}) | `nongNghiep.purchaseOrders.mode.plan` · `.mode.other` |
| Nút chính · ô tìm | Thêm phiếu thu mua · Tìm theo mã, tên phiếu, sản phẩm, nhóm sản xuất hoặc nông hộ | `nongNghiep.purchaseOrders.action.add` · `.search.label` |
| Cột | Mã phiếu · Tên phiếu · Sản phẩm · Nhóm sản xuất · Mùa vụ · Kế hoạch thu mua · Đợt thu mua · Lần thu hoạch · Nông hộ · Vườn · Tổng tiền thanh toán (VND) · Ngày thu mua · Ngày hoàn thành · Trạng thái | `nongNghiep.purchaseOrders.column.code` · `.name` · `.product` · `.group` · `.season` · `.plan` · `.batch` · `.harvestRound` · `.household` · `.plot` · `.total` · `.purchaseDate` · `.completedDate` · `.status` |
| Trường lọc | Mùa vụ · Kế hoạch thu mua · Đợt thu mua · Lần thu hoạch · Trạng thái · Ngày thu mua · Ngày hoàn thành | `nongNghiep.purchaseOrders.filter.season` · `.plan` · `.batch` · `.harvestRound` · `.status` · `.purchaseDate` · `.completedDate` |
| Hai trạng thái | Lưu nháp · Hoàn thành | `nongNghiep.purchaseOrders.status.draft` · `.status.done` |
| `aria-label` nút sửa · xoá | Sửa phiếu {{name}} · Xoá phiếu {{name}} | `nongNghiep.purchaseOrders.row.editLabel` · `.row.deleteLabel` |
| Rỗng — chưa có (cán bộ · nông hộ) | Chưa có phiếu thu mua. · Bạn chưa có phiếu thu mua nào. | `nongNghiep.purchaseOrders.empty.title` · `.empty.householdTitle` |
| Rỗng — không có kết quả | Không có phiếu thu mua phù hợp. · Đổi từ khoá hoặc bộ lọc để xem lại danh sách. · Xoá tìm kiếm và bộ lọc | `nongNghiep.purchaseOrders.noResults.title` · `.noResults.description` · `.noResults.clear` |
| Lỗi tải danh sách | Không tải được danh sách phiếu thu mua | `nongNghiep.purchaseOrders.error.loadFailed` |
| Nhóm `Segmented` · chip phạm vi | dùng `nongNghiep.chung.cheDoXem.nhom` · `.phamVi.nongHoCuaToi` (66, 51) | — |

### Trạng thái

- **mặc định:** `DataGrid` có dữ liệu theo chế độ, Pagination "a–b / N", số đếm ở `Segmented`.
- **đang tải:** K12 — thân lưới trống cùng chiều cao, hàng giữ chỗ sau khung trễ LW14; số đếm giữ số cũ tới khi số mới về; chip phạm vi hiện ngay.
- **rỗng (chưa có):** `EmptyState` `first-use` cỡ md, nút `primary` "Thêm phiếu thu mua" (có quyền Thêm); nông hộ — câu riêng, không nút.
- **rỗng (lọc không ra):** `no-results`, "Xoá tìm kiếm và bộ lọc" (`PTM-AC-03.4`), không gỡ chip phạm vi.
- **lỗi:** `errorTemplate` + "Thử lại"; 403 đường chung.
- **kiểm tra dữ liệu:** không áp dụng ở danh sách.

### Responsive

Như K13 và C1: cột *Mã phiếu* ghim trái, hành động ghim phải, còn lại (tới mười hai cột) **cuộn ngang** trong vùng lưới — không cột nào ẩn, không thông tin nào mất; `Segmented` giữ một hàng, dưới `$bp-md` nhãn xuống dòng trong mục; "Thêm phiếu thu mua" chỉ còn icon `add` giữ tên truy cập đầy đủ.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `edit`, `delete`, `download` (Xuất), `money-bills` (menu). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Danh sách mười hai–mười ba cột** (nguồn có mười ba): cuộn ngang; muốn gọn thì bỏ *Tên phiếu* hay *Ngày hoàn thành*. *Ai trả lời:* người dùng.
2. **Số đếm ở `Segmented` theo bộ lọc hiện tại** (nguồn: `Thu mua theo kế hoạch (0)`, `Thu mua khác (0)` — không nói có theo bộ lọc). *Ai trả lời:* `ba-analyst`.
3. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Trang form Thêm / Sửa phiếu thu mua (`/new`, `/:id/edit`)

Nguồn nghiệp vụ: `PTM-US-01`, `PTM-US-02`, `PTM-AC-01.1…15`, `02.1…4`, `PTM-BR-01…10`, `PTM-TB-01…04`. Nguồn dùng trang riêng với ba khối; spec giữ (K4). `ObjectPage` `navigation="anchors"`, thanh chân.

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — cuộn theo nội dung
    - PageHeader — breadcrumb "Phiếu thu mua / Thêm mới" · "… / {mã}"; tiêu đề "Thêm phiếu thu mua" · "Sửa phiếu thu mua"
      - [corePageMeta] — core-tag trạng thái (Lưu nháp khi thêm)
    - Alert tone="warning" (chỉ khi xung đột đồng thời) — C9
    - core-object-page navigation="anchors"
      - section "Thông tin chung" — core-grid hai cột (ba cột khi rộng); FormField có nhãn thật:
          - Hình thức thu mua* — RadioGroup "Theo kế hoạch" · "Khác"; chọn sẵn theo chế độ đang xem; đổi thì ẩn/hiện ô của hình thức kia, xoá giá trị ô bị ẩn và đọc lên (K7)
          - Mã phiếu thu mua — FormField readonly "Tự sinh khi lưu" (PTM-BR-07; 61 CT5)
          - Tên phiếu thu mua* — coreInput (≤ 200, khởi điểm)
          - Nhóm sản xuất* — Combobox (nhóm Hoạt động); đổi nhóm thì xoá Mùa vụ, Nông hộ, Kế hoạch, Đợt, Lần thu hoạch, Vườn (K7)
          - Mùa vụ* — Combobox; chỉ mùa vụ của nhóm (PTM-AC-01.1); disabled tới khi chọn nhóm
          - Nông hộ* — Combobox; chỉ nông hộ của nhóm (PTM-BR-08); disabled tới khi chọn nhóm
          - [hình thức THEO KẾ HOẠCH]
              - Kế hoạch thu mua — FormField readonly (nét đứt): kế hoạch ĐANG TIẾN HÀNH của mùa vụ, tự hiện (PTM-AC-01.2, 01.15); không có thì "—"
              - Đợt thu mua* — Combobox; đợt của kế hoạch đó; disabled tới khi có kế hoạch
          - Lần thu hoạch* — Combobox; lần thu hoạch của mùa vụ (67); disabled tới khi chọn mùa vụ
          - [hình thức KHÁC] Vườn — Combobox clearable; vườn của nông hộ trong mùa vụ; không bắt buộc (PTM-BR-09, P4-Q12)
          - Ghi chú — textarea[coreInput] span cả hàng, bộ đếm n/3000
      - section "Thông tin sản phẩm"
          - Sản phẩm (chữ, sản phẩm chính của mùa vụ) · Đơn vị tính (chữ "kg", P4-Q06) — Descriptions chỉ đọc
          - core-grid: Số lượng* (kg) · Giá thu mua (VND)* · Tổng tiền (VND) (readonly) · Số tiền còn nợ (VND)* · Hạn sử dụng* (core-date-picker)
          - hàng kết quả — chữ phụ "Đã trả: {{daTra}}" (= tổng − còn nợ, tính ở trình duyệt, chỉ đọc)
          - khối "Kiểm tra chất lượng" — Button secondary "Kiểm tra chất lượng sản phẩm…" (mở hộp nhỏ, mục dưới) · sau khi lưu hộp: core-tag "Đạt yêu cầu {{tiLe}}%" kèm nút `edit` "Sửa kết quả kiểm tra"
          - khối "Sản phẩm phụ" — K5: fieldset; mỗi dòng core-grid: Sản phẩm phụ* (Combobox) → [sau khi chọn] Số lượng* · Giá (VND)* · nút `delete`; dưới: Button secondary `add` "Thêm sản phẩm phụ"
      - section "Bên mua và bên bán"
          - Bên bán — Descriptions chỉ đọc: Mã nông hộ · Tên nông hộ · Số điện thoại · Email · Địa chỉ (tự điền khi chọn nông hộ — PTM-AC-01.3); chưa chọn: "—"
          - Bên mua — Descriptions chỉ đọc (tự điền từ nhóm sản xuất, P4-Q16); chưa chọn nhóm: "—"
          - Tệp đính kèm — khối tệp K6; giới hạn và bộ kiểu theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1
      - [coreObjectPageFooter] — [Huỷ] (secondary) · [Hoàn thành…] (secondary, icon `accept`; quyền Hoàn thành) · [Lưu nháp] (primary, ngoài cùng phải)
```

- **Tổng tiền** (`PTM-AC-01.4`, `PTM-BR-02`) = Số lượng × Giá thu mua, cộng **số lượng × giá của từng sản phẩm phụ** (`PTM-AC-02.2`, `P4-Q15`); ô readonly, **tự cập nhật** khi gõ, **không** `aria-live` (không đọc lên mỗi ký tự; người dùng thấy giá trị khi rời ô). Là số nguyên đồng: số lẻ do nhân được **làm tròn ở máy chủ** — *Cần chốt* 3.
- **Giá thu mua** điền sẵn bằng **đơn giá kế hoạch của đợt** khi chọn đợt, **sửa được**, không chặn lệch (`PTM-BR-05`, `P4-Q03`); hướng dẫn dưới ô `nongNghiep.purchaseOrders.form.hint.price`. Đợt chưa có đơn giá thì ô trống, người dùng nhập.
- **Số tiền còn nợ** (`PTM-AC-01.6…01.8`, `PTM-BR-04`, `P4-Q10`): ô **nhập tay bắt buộc**, `0 ≤ còn nợ ≤ tổng`; hướng dẫn "Phần chưa trả nông hộ. Nhập 0 nếu đã trả đủ." Lớn hơn tổng → lỗi dưới ô nêu tổng và mức tối đa (`PTM-TB-01`); chữ phụ "Đã trả: …" cho người dùng thấy suy ra. Đổi Số lượng/Giá làm còn nợ vượt tổng mới → ô **hiện lỗi** (không tự sửa giá trị).
- **Hạn sử dụng*** bắt buộc khi Hoàn thành (`PTM-AC-01.9`, `PTM-BR-01`); **Giá*** bắt buộc.
- **Kiểm tra chất lượng sản phẩm…** → **hộp** `Dialog` `sm` thân `<form>` (K3): một ô **Tỉ lệ đạt yêu cầu (%)*** (`coreInput` `inputmode="decimal"`, 0–100, số lẻ cho phép khởi điểm — `P4-Q14`), chân [Huỷ] rồi [Lưu] (`primary`); trống → lỗi dưới ô (`PTM-AC-02.1a`); ngoài 0–100 hay chữ → `PTM-TB-04` dưới ô (`PTM-AC-02.1b`). [Lưu] **đưa kết quả vào form của màn**, không gọi máy chủ; lưu cùng [Lưu nháp]. Tỉ lệ chỉ **ghi nhận**, không đổi số lượng, giá, tổng (`PTM-AC-02.1c`). Focus lúc mở vào ô; đóng thì về nút đã mở.
- **Sản phẩm phụ** (K5; `PTM-AC-02.2…02.4`): **chọn sản phẩm trước**, các ô Số lượng, Giá chỉ hiện sau khi chọn (nguồn); `Combobox` sản phẩm **loại bỏ sản phẩm chính và sản phẩm đã chọn ở dòng khác** (`PTM-TB-02` ngăn từ gốc); Số lượng > 0, Giá ≥ 0. Không bắt buộc có dòng.
- **Ô phụ thuộc** theo K7 và C5: Mùa vụ, Nông hộ `disabled` kèm "Chọn nhóm sản xuất trước."; Kế hoạch/Đợt/Lần thu hoạch phụ thuộc Mùa vụ. Kế hoạch **Hoàn thành** không chọn được — danh sách đợt chỉ lấy kế hoạch *Đang tiến hành* (`PTM-AC-01.15`).
- **Lưu nháp** (`PTM-AC-01.10`): kiểm đủ ô như Hoàn thành (giả định, như `KHO-BR-01`); số lượng ≤ 0 → lỗi dưới ô (`PTM-AC-01.5`). Xong → đi tới `/:id` kèm toast "Đã lưu nháp phiếu {{code}}."; Sửa → về `/:id`. Phiếu **Hoàn thành** mở `:id/edit` thì chuyển về `/:id` kèm `Alert` `info` "Phiếu đã hoàn thành, chỉ xem." (`PTM-AC-01.11`).
- **[Hoàn thành…]:** kiểm đủ ô, rồi hộp xác nhận mức `warning` (C6): tiêu đề "Hoàn thành phiếu {{code}}?", mô tả **hậu quả cụ thể**: "Tổng tiền {{tong}}, còn nợ {{no}} (đã trả {{daTra}}). Công nợ của {{nongHo}} tăng {{no}}. Phiếu bị khoá, không sửa và không xoá." (`PTM-AC-01.8`). Thành công: toast, đi tới `/:id` ở **Hoàn thành**, focus vào tiêu đề. Người khác vừa hoàn thành: hộp thông báo `warning` "Phiếu đã được hoàn thành." (`PTM-AC-01.13`, `PTM-TB-03`), trang tải lại. Mất kết nối giữa lúc hoàn thành: C9. Chưa gửi được lệnh "lưu rồi hoàn thành" thì **một lệnh** máy chủ làm trọn hoặc không gì — *Cần chốt* 4.
- **Đóng trang khi còn đổi:** `unsavedChangesGuard`, hỏi bỏ (`PTM-AC-01.14`, `CH-TB-08`).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang · đường dẫn | Thêm phiếu thu mua · Sửa phiếu thu mua · Phiếu thu mua / {{code}} | `nongNghiep.purchaseOrders.form.titleCreate` · `.titleEdit` · `.breadcrumb` |
| Dải phiếu đã hoàn thành | Phiếu đã hoàn thành, chỉ xem. | `nongNghiep.purchaseOrders.form.doneNotice` |
| Ba khối | Thông tin chung · Thông tin sản phẩm · Bên mua và bên bán | `nongNghiep.purchaseOrders.form.section.general` · `.section.product` · `.section.parties` |
| Hình thức — nhãn · hai giá trị | Hình thức thu mua · Theo kế hoạch · Khác | `nongNghiep.purchaseOrders.form.field.kind` · `.kind.plan` · `.kind.other` |
| Nhãn ô chung | Mã phiếu thu mua · Tên phiếu thu mua · Nhóm sản xuất · Mùa vụ · Nông hộ · Kế hoạch thu mua · Đợt thu mua · Lần thu hoạch · Vườn · Ghi chú | `nongNghiep.purchaseOrders.form.field.code` · `.name` · `.group` · `.season` · `.household` · `.plan` · `.batch` · `.harvestRound` · `.plot` · `.note` |
| Chữ ô mã · ô kế hoạch tự hiện | Tự sinh khi lưu · Hệ thống hiển thị kế hoạch thu mua theo mùa vụ đã chọn. | `nongNghiep.chung.chungTu.soPhieu.tuSinh` · `nongNghiep.purchaseOrders.form.hint.plan` |
| Nhãn ô sản phẩm | Sản phẩm · Đơn vị tính · Số lượng (kg) · Giá thu mua (VND) · Tổng tiền (VND) · Số tiền còn nợ (VND) · Hạn sử dụng | `nongNghiep.purchaseOrders.form.field.product` · `.unit` · `.quantity` · `.price` · `.total` · `.debt` · `.expiry` |
| Hướng dẫn giá · tổng · nợ · đã trả | Điền sẵn từ đơn giá kế hoạch của đợt, có thể sửa. · Tự tính theo số lượng và giá thu mua. · Phần chưa trả nông hộ. Nhập 0 nếu đã trả đủ. · Đã trả: {{amount}} | `nongNghiep.purchaseOrders.form.hint.price` · `.hint.total` · `.hint.debt` · `.paid` |
| Kiểm tra chất lượng — nút · tiêu đề hộp · nhãn ô · tag kết quả · nút sửa | Kiểm tra chất lượng sản phẩm… · Kiểm tra chất lượng sản phẩm · Tỉ lệ đạt yêu cầu (%) · Đạt yêu cầu {{rate}}% · Sửa kết quả kiểm tra | `nongNghiep.purchaseOrders.form.quality.action` · `.quality.title` · `.quality.rate` · `.quality.result` · `.quality.edit` |
| Sản phẩm phụ — tên khối · nút thêm · nhãn ô · gỡ | Sản phẩm phụ · Thêm sản phẩm phụ · Sản phẩm phụ · Số lượng · Giá (VND) · Gỡ sản phẩm phụ {{n}} | `nongNghiep.purchaseOrders.form.byproduct.title` · `.byproduct.add` · `.byproduct.product` · `.byproduct.quantity` · `.byproduct.price` · `.byproduct.remove` |
| Bên bán — nhãn mục | Bên bán · Mã nông hộ · Tên nông hộ · Số điện thoại · Email · Địa chỉ | `nongNghiep.purchaseOrders.form.seller.title` · `.seller.code` · `.seller.name` · `.seller.phone` · `.seller.email` · `.seller.address` |
| Bên mua | Bên mua | `nongNghiep.purchaseOrders.form.buyer.title` |
| Nút hoàn thành · hộp — tiêu đề · mô tả · nút | Hoàn thành… · Hoàn thành phiếu {{code}}? · Tổng tiền {{total}}, còn nợ {{debt}} (đã trả {{paid}}). Công nợ của {{household}} tăng {{debt}}. Phiếu bị khoá, không sửa và không xoá. · Hoàn thành | `nongNghiep.purchaseOrders.form.action.complete` · `.complete.title` · `.complete.message` · `.complete.confirm` |
| Nút lưu nháp | Lưu nháp | `nongNghiep.purchaseOrders.form.action.saveDraft` |
| Toast lưu nháp · hoàn thành · xoá | Đã lưu nháp phiếu {{code}}. · Đã hoàn thành phiếu {{code}}. · Đã xoá phiếu {{code}}. | `nongNghiep.purchaseOrders.toast.draftSaved` · `.toast.completed` · `.toast.deleted` |
| Lỗi còn nợ lớn hơn tổng · số lượng · tỉ lệ | Số tiền còn nợ không được lớn hơn tổng tiền ({{total}}). · Số lượng phải lớn hơn 0. · Tỉ lệ phải là số từ 0 đến 100. | `nongNghiep.purchaseOrders.validation.debtOverTotal` · `.validation.quantity` · `.validation.rateRange` |
| Hộp: phiếu đã hoàn thành | Phiếu này vừa được người khác hoàn thành. | `nongNghiep.purchaseOrders.error.alreadyCompleted` |
| Hộp xoá nháp — tiêu đề · mô tả | Xoá phiếu {{code}}? · Phiếu nháp sẽ bị xoá. Không thể hoàn tác. | `nongNghiep.purchaseOrders.delete.confirmTitle` · `.delete.confirmMessage` |

### Trạng thái

- **mặc định:** form theo mục trên; thêm mới — ô trống, ô tự điền hiện chữ hướng dẫn hay "—", ô phụ thuộc `disabled` kèm hướng dẫn.
- **đang tải** (mở `:id`, `:id/edit`): `PageHeader` `loading`, section giữ chỗ bằng `Skeleton`; nút chân `disabled`.
- **rỗng:** không áp dụng cho trang form; khối sản phẩm phụ 0 dòng hiện chữ phụ "Chưa có sản phẩm phụ." (không `EmptyState`); khối bên bán/bên mua chưa chọn: "—".
- **lỗi:** tải hỏng — `EmptyState` `error` cỡ md, "Thử lại"; phiếu không còn — "Phiếu không còn tồn tại" nút về danh sách (`CH-TB-11`); xung đột — `Alert` `warning`, tải lại (C9).
- **kiểm tra dữ liệu:** lỗi dưới ô khi rời và khi bấm Lưu nháp/Hoàn thành (icon cộng chữ), focus ô lỗi đầu; lỗi dòng sản phẩm phụ dưới ô của dòng; lỗi tệp dưới khối tệp; lỗi máy chủ mất khi sửa ô đó.
- **đang lưu / đang hoàn thành:** nút đang chạy `loading`, nút khác `disabled`; bấm lặp chỉ gửi một lần.

### Responsive

Như K13: dưới `$bp-md` lưới về một cột, ô của một dòng sản phẩm phụ xếp dọc, thanh neo cuộn ngang, thanh chân giữ ba nút — [Hoàn thành…] chỉ còn icon `accept` giữ tên truy cập đầy đủ. `Descriptions` bên mua/bán về một cột. Hộp kiểm tra chất lượng rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`. Không dữ liệu nào bị ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `edit`, `delete`, `accept`, `calendar` (ô ngày), `document` (tệp). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Một form cho hai hình thức** bằng `RadioGroup` chọn sẵn theo chế độ đang xem (nguồn: một nút Thêm mới, form dùng chung). Vườn **không bắt buộc** ở hình thức *Khác*, Lần thu hoạch bắt buộc ở cả hai (BA đã chốt `PTM-AC-01.16`, `01.17`). *Ai trả lời:* đã chốt.
2. **Số tiền còn nợ nhập tay** (`P4-Q10`): nguồn không có ô "đã thanh toán"; spec hiện "Đã trả" = tổng − còn nợ (BA đã chốt `PTM-BR-14`). Trả nợ sau không nằm trong bản đầu (`P4-Q11`). *Ai trả lời:* đã chốt.
3. **Làm tròn tiền** do máy chủ, đến đồng, nửa lên (BA đã chốt `PTM-BR-14`). *Ai trả lời:* đã chốt.
4. **"Lưu rồi Hoàn thành" một lệnh hay hai** — hợp đồng của `backend-expert` (như [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) *Cần chốt chung* 5). *Ai trả lời:* `backend-expert`.
5. **Bên mua tự điền từ nhóm sản xuất** (`P4-Q16`: nguồn không nói bên mua là ai). *Ai trả lời:* `ba-analyst`.
6. **Tỉ lệ đạt yêu cầu: khoảng 0–100, số lẻ** (`P4-Q14`). *Ai trả lời:* `ba-analyst`.
7. **Hộp kiểm tra chất lượng là hộp riêng** (nguồn mở hộp); muốn ô tỉ lệ nằm ngay trong form thì bỏ hộp. *Ai trả lời:* người dùng.

---

## Trang xem phiếu thu mua và Xoá (`/:id`)

Nguồn nghiệp vụ: `PTM-AC-01.11`, `01.12`, `PTM-AC-04.2`, `PTM-BR-06`, `PTM-BR-11`.

### Sơ đồ bố cục

```text
- PageHeader — breadcrumb "Phiếu thu mua / {mã}"; tiêu đề "Phiếu thu mua {mã}"
  - [corePageMeta] — core-tag trạng thái (P2)
- Alert tone="info" (chỉ khi Hoàn thành) — "Phiếu đã hoàn thành, chỉ xem."
- core-object-page navigation="anchors" — CHỈ ĐỌC
  - section "Thông tin chung" — Descriptions columns="2": Hình thức · Mã · Tên phiếu · Nhóm sản xuất (không vẽ với Nông hộ) · Mùa vụ · Nông hộ (không vẽ với Nông hộ) · Kế hoạch thu mua · Đợt thu mua · Lần thu hoạch · Vườn · Ghi chú (full)
  - section "Thông tin sản phẩm" — Descriptions: Sản phẩm · Đơn vị tính · Số lượng (coreUnit) · Giá thu mua (coreMoney) · Tổng tiền (coreMoney) · Số tiền còn nợ (coreMoney) · Đã trả · Hạn sử dụng · Ngày thu mua · Ngày hoàn thành · Kết quả kiểm tra chất lượng (tag "Đạt yêu cầu {{tiLe}}%" hay "—")
      + bảng "Sản phẩm phụ" — <table> thật cùng lớp coreTable, <caption> ẩn: Sản phẩm phụ · Số lượng · Giá · Thành tiền
  - section "Bên mua và bên bán" — Descriptions (như form) · tệp đính kèm (liên kết, K6/K8)
  - section "Thông tin hệ thống" — Ngày tạo · Người tạo · Ngày sửa cuối · Người sửa cuối
  - [coreObjectPageFooter] — CHỈ phiếu Lưu nháp: [Xoá] · [Sửa…] · [Hoàn thành…] (primary); phiếu Hoàn thành và Nông hộ: KHÔNG thanh chân
```

- **Tài khoản Nông hộ** (`PTM-AC-04.2`): thấy số lượng, giá, **tổng tiền**, **số tiền còn nợ**, ngày thu mua; **không** Sửa, Xoá, Hoàn thành; chỉ phiếu `Hoàn thành` của hộ mình; phiếu nháp hay của hộ khác theo địa chỉ như **không tồn tại** (`PTM-AC-04.3`, `04.4`, C8).
- **Xoá phiếu nháp** (`PTM-AC-01.12`): hộp xác nhận mức `danger` (K9); phiếu `Hoàn thành` không xoá được (`PTM-BR-06`) — nút không vẽ; gọi thẳng → hộp thông báo `warning`.
- **Hoàn thành…** từ trang xem: cùng hộp xác nhận như ở form.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang xem | Phiếu thu mua {{code}} | `nongNghiep.purchaseOrders.detail.title` |
| Nhãn mục thêm | Đã trả · Ngày thu mua · Ngày hoàn thành · Kết quả kiểm tra chất lượng · Thành tiền | `nongNghiep.purchaseOrders.detail.paid` · `.purchaseDate` · `.completedDate` · `.quality` · `.byproductAmount` |
| Phiếu không còn tồn tại | Phiếu không còn tồn tại | `nongNghiep.purchaseOrders.notFound.title` |
| Các nhãn mục còn lại | dùng `nongNghiep.purchaseOrders.form.field.*` (không khoá nhãn thứ hai) | — |

### Trạng thái

- **mặc định:** theo sơ đồ.
- **đang tải:** `PageHeader` `loading`, section giữ chỗ bằng `Skeleton`; không thanh chân tới khi có dữ liệu.
- **rỗng:** giá trị trống "—"; sản phẩm phụ 0 dòng "Không có dữ liệu".
- **lỗi:** tải hỏng — `EmptyState` `error` + "Thử lại"; phiếu không còn / của hộ khác / nháp với Nông hộ — "Phiếu không còn tồn tại" + "Về danh sách" (C8); lỗi hoàn thành, xoá — hộp thông báo `warning`.
- **kiểm tra dữ liệu:** không áp dụng (trang chỉ đọc).

### Responsive

Như K8/K13: dưới `$bp-md` `Descriptions` một cột; bảng sản phẩm phụ cuộn ngang trong khung; thanh chân giữ ba nút, hẹp quá thì nút phụ chỉ còn icon.

### Icon

Bảng [Icons.md](../Icons.md) §5: `edit`, `delete`, `accept`, `document`. Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Hộ chỉ thấy phiếu `Hoàn thành`** (`PTM-AC-04.3`, `P4-Q13`): nháp là việc nội bộ của đơn vị. *Ai trả lời:* người dùng.
2. **Hiện "Đã trả"** ở trang xem cho cả cán bộ và hộ — suy ra từ tổng − còn nợ, nguồn không có trường. *Ai trả lời:* `ba-analyst`.

---

## Mã lỗi → chỗ hiện (phiếu thu mua)

**Chưa có card hợp đồng Pha 4**: mã là **đề xuất dạng** cho `backend-expert` (`<TÀI_NGUYÊN>` = `PURCHASE_ORDER`); mã dùng chung theo K14, C10.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, số lượng ≤ 0, thiếu hạn / giá (`CH-TB-04`, `PTM-AC-01.9`) | `CORE.VALIDATION.FAILED` kèm `fieldErrors` (khoá có chỉ số dòng sản phẩm phụ) | Dưới ô tương ứng | Có — Lưu nháp, Hoàn thành |
| Còn nợ lớn hơn tổng (`PTM-TB-01`; kèm tổng) | `NONGNGHIEP.PURCHASE_ORDER.DEBT_OVER_TOTAL` | Dưới ô Số tiền còn nợ | Có — Lưu nháp, Hoàn thành |
| Sản phẩm phụ trùng sản phẩm chính (`PTM-TB-02`) | `NONGNGHIEP.PURCHASE_ORDER.DUPLICATE_BYPRODUCT` | Dưới ô Sản phẩm phụ của dòng | Có — Lưu nháp |
| Phiếu đã hoàn thành bởi người khác (`PTM-TB-03`) | `NONGNGHIEP.PURCHASE_ORDER.ALREADY_COMPLETED` | Hộp thông báo `warning`, trang tải lại | Có — Hoàn thành |
| Tỉ lệ đạt yêu cầu ngoài 0–100 (`PTM-TB-04`) | `CORE.VALIDATION.FAILED` (`OUT_OF_RANGE`) | Dưới ô Tỉ lệ ở hộp | Có — Lưu nháp |
| Sửa/xoá phiếu đã hoàn thành | `NONGNGHIEP.PURCHASE_ORDER.LOCKED` | Hộp thông báo `warning`, trang tải lại | Có — Sửa, Xoá |
| Kế hoạch, đợt, lần thu hoạch không còn hợp lệ (kế hoạch đã Hoàn thành) | `NONGNGHIEP.PURCHASE_ORDER.PLAN_NOT_ACTIVE` | Dưới ô Đợt thu mua | Có — Lưu nháp, Hoàn thành |
| Mở phiếu đã xoá, của hộ khác, nháp với Nông hộ (`PTM-AC-04.4`) | `NONGNGHIEP.PURCHASE_ORDER.NOT_FOUND` | `EmptyState` `error` + nút về danh sách | Không — lệnh đọc |
| 409 `CORE.CONCURRENCY.CONFLICT` | như Core | Toast cảnh báo + tải lại; `Alert` `warning` đầu trang (C9) | Không |

## Phân quyền theo nút

Một nút được vẽ khi **cả ba** đúng: có quyền, đúng **trạng thái của phiếu**, đúng **phạm vi** (P3 của [66](./66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md)). Khoá ở mục *Quyền* của [`phieu-thu-mua`](../../../spec/nong-nghiep/phieu-thu-mua/business-rules.md), không chép sang đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).

| Phần tử | Hành động | Điều kiện trạng thái |
| --- | --- | --- |
| Mục menu, danh sách, trang xem | Xem | Nông hộ: chỉ phiếu Hoàn thành của hộ mình |
| "Thêm phiếu thu mua", tuyến `new`, [Lưu nháp] | Thêm | — |
| `edit`, [Sửa…], tuyến `:id/edit` | Sửa (nháp) | Lưu nháp |
| `delete`, [Xoá] | Xoá (nháp) | Lưu nháp |
| [Hoàn thành…] | **Hoàn thành** (quyền riêng) | Lưu nháp |
| Nút Xuất | Xuất | — |

## Ngoại lệ so với khuôn danh sách của Core

Một ngoại lệ có tên — dải chế độ xem `Segmented` có số đếm (ngoại lệ 1 ở [66](./66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md) cuối tệp), lý do `nghiep-vu`. Không ngoại lệ khác.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.
