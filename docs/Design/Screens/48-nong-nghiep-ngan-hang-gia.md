---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Ngân hàng giá — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 1 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). Một màn danh sách theo khuôn của [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>"), **khác khuôn danh mục** ở chỗ: không *Nguồn dữ liệu*, không *Thêm từ hệ thống*, mã và tên là của **vật tư** (chọn từ năm danh mục ở [45](./45-nong-nghiep-danh-muc-nuoi-trong.md), [46](./46-nong-nghiep-danh-muc-vat-tu.md)) chứ không nhập ở đây, không "đang được dùng" (xoá dòng giá chỉ là xoá mềm). Mỗi dòng = một vật tư + một đơn giá (đồng, số nguyên, không âm).

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Ngân hàng giá: hộp `md`, không nguồn dữ liệu, hai ô Mã và Tên đồng bộ, ô chỉ đọc ở form Sửa: `src/FE/src/app/modules/nong-nghiep/price-bank/price-bank.screen.ts` — `hasSource: false`; `src/FE/src/app/modules/nong-nghiep/price-bank/price-bank.screen.ts` — `mirrorOf: 'materialId'`; `src/FE/src/app/modules/nong-nghiep/price-bank/price-bank.screen.ts` — `readonlyInEdit: true` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| Tag *Vật tư đã ngừng*, hộp xoá nêu rõ chỉ xoá dòng giá: `src/FE/public/i18n-app/vi.json` — `Vật tư đã ngừng`; `src/FE/public/i18n-app/vi.json` — `Xoá giá của {{name}}?` | — |
| **Lệch** — số cột sắp xếp được: `src/FE/src/app/modules/nong-nghiep/price-bank/price-bank.screen.ts` — `format: 'money',` | Spec (*Sơ đồ bố cục*) chỉ cho sắp xếp Mã, Tên; code đặt `sortable: true` thêm cho Nhóm, Phân loại, Đơn vị tính, Đơn giá. Chờ người dùng chọn bên |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Ngân hàng giá* ở nhóm *Danh mục khác* (tệp 44)
> **Quyền:** mục *Quyền* của [`ngan-hang-gia/business-rules.md`](../../../spec/nong-nghiep/ngan-hang-gia/business-rules.md) (Xem, Thêm, Sửa, Xoá, Nhập, Xuất). Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** [`ngan-hang-gia/business-rules.md`](../../../spec/nong-nghiep/ngan-hang-gia/business-rules.md) — NHG-US-01…04, NHG-BR-01…06, §4, §5; luật chung `CH-BR-01, 02, 08, 09, 10, 11, 12`. Giả định áp: P1-Q05, Q10, Q11, Q13, Q19 (README §7). Chưa có `ui-spec.md`.

**Phạm vi bản đầu:** chỉ phần **Nguyên vật liệu**. Thẻ **Nhân công** của nguồn chưa làm (NHG-BR-06: chưa có trường); nên màn **không có thanh `Tabs`** — khi người dùng nêu trường của Nhân công thì thêm `Tabs` hai thẻ ở đầu khối danh sách (*Cần chốt* 1). Năm nhóm vật tư chọn được: Giống cây trồng, Thuốc bảo vệ thực vật, Phân bón, Hoạt chất / thành phần, Thiết bị – dụng cụ (NHG-BR-01); sáu nhóm vật nuôi, thuỷ sản không có trong danh sách (không vẽ mục mờ).

---

## Ngân hàng giá (`/nong-nghiep/price-bank`)

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- PageHeader — tiêu đề "Ngân hàng giá" + mô tả một dòng
- khối danh sách = core-data-grid fill
  - Toolbar
    - nhóm trái: ô tìm — Mã hoặc Tên nguyên vật liệu (NHG-AC-01.4)
                 · nút "Bộ lọc" — ba trường: Nhóm nguyên vật liệu (select, năm nhóm) · Phân loại nguyên vật liệu (Combobox, phụ thuộc nhóm, K7; nhóm Giống cây trồng không có phân loại: ô disabled "Không có dữ liệu") · Trạng thái
    - nhóm phải: Nhập (icon, cần cả Nhập và Thêm) · Xuất (icon) · vạch ngăn · "Thêm mới"   — KHÔNG "…" (không có Thêm từ hệ thống)
  - cột: code "Mã nguyên vật liệu" (định danh) · name "Tên nguyên vật liệu" (grow; kèm tag `warning` "Vật tư đã ngừng" khi vật tư gốc Ngừng hoạt động hay đã xoá — NHG-AC-03.5)
         · materialGroup "Nhóm nguyên vật liệu" · materialClass "Phân loại nguyên vật liệu" · unit "Đơn vị tính" · unitPrice "Đơn giá (VND)" (căn phải, `coreMoney` `display: 'none'`) · status "Trạng thái" · hành động (show, edit, delete)
```

Không cột *Nguồn dữ liệu*. Sắp xếp được: Mã, Tên (K1). Đơn vị tính, doanh nghiệp và tên **lấy từ vật tư** nên đổi ở danh mục vật tư thì lưới đổi theo (NHG-BR-04).

**Hộp Thêm / Sửa giá** (K3), `Dialog` cỡ `md`, `core-grid` hai cột:

```text
- Dialog md — "Thêm giá nguyên vật liệu" · "Sửa giá nguyên vật liệu"
  - FormField required "Nhóm nguyên vật liệu" — select năm nhóm (NHG-BR-01); focus lúc mở
  - FormField "Phân loại nguyên vật liệu" — Combobox phụ thuộc nhóm, chỉ lọc ô Mã, Tên (không lưu)
  - FormField required "Mã nguyên vật liệu" — Combobox: vật tư Hoạt động của nhóm (và phân loại nếu đã chọn), CHƯA có dòng giá chưa xoá (NHG-BR-02); hiện "Mã — Tên"
  - FormField required "Tên nguyên vật liệu" — Combobox cùng nguồn; chọn một trong hai ô thì ô kia tự điền (NHG-AC-02.2, 02.3); chưa chọn nhóm: cả hai disabled (K7)
  - FormField "Đơn vị tính" — readonly, tự điền từ vật tư (NHG-BR-04)
  - FormField "Doanh nghiệp vật tư đầu vào" — readonly, tự điền; vật tư không có doanh nghiệp (giống, hoạt chất, thiết bị) hiện "—"
  - FormField required "Đơn giá (VND)" — coreInput inputmode numeric, mặc định 0; số nguyên ≥ 0 (NHG-BR-03, CH-BR-11)
  - FormField "Ghi chú" — textarea[coreInput] (≤ 500), span cả hàng
  - Checkbox "Hoạt động" — tick sẵn
  - chân: [Huỷ] · [Lưu và tạo mới] (chỉ hộp Thêm) · [Lưu]
```

**Form Sửa** (NHG-AC-03.2): Nhóm, Phân loại, Mã, Tên, Đơn vị tính, Doanh nghiệp **chỉ đọc** (`FormField` `readonly`, nền trong suốt viền nét đứt — [FormField.md](../Components/FormField.md)); sửa được Đơn giá, Ghi chú, Hoạt động. Dòng giá của vật tư đã ngừng hay đã xoá vẫn **sửa và xoá được**, nhưng không có dòng giá **mới** cho vật tư đó (vì ô chọn chỉ liệt kê vật tư Hoạt động). Đổi đơn giá **không** sửa chứng từ đã lập ở pha khác và không lưu lịch sử (NHG-BR-02, 05).

**Hộp xem** (K8) `md`: Nhóm · Phân loại · Mã · Tên · Đơn vị tính · Doanh nghiệp · Đơn giá (`coreMoney`) · Ghi chú (`full`, `multiline`) · Trạng thái · nhóm *Thông tin hệ thống* (không dòng Nguồn dữ liệu).

**Tệp nhập** (K11): *Nhóm nguyên vật liệu* · *Mã nguyên vật liệu* · *Đơn giá* · *Ghi chú* (NHG-AC-04.1; tên, phân loại, đơn vị tính, doanh nghiệp là suy ra từ mã nên không cột); bắt buộc: nhóm, mã, đơn giá. Dòng có mã không thuộc nhóm đã ghi hay không tồn tại là dòng lỗi. **Xoá** (K9): hộp xác nhận `danger` "Xoá giá của {{name}}?" nêu rõ chỉ xoá dòng giá, vật tư vẫn còn ở danh mục; **không** hộp "đang được dùng" (`CH-BR-07` không áp, NHG-BR).

### Câu chữ

Danh từ `{{doiTuong}}` = *giá nguyên vật liệu*. Câu mẫu K15 áp, trừ các dòng ghi đè dưới đây.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Ngân hàng giá | `nongNghiep.priceBank.title` · `menu.nong-nghiep-price-bank` |
| Mô tả (ghi đè) | Đơn giá tham khảo của nguyên vật liệu mà đơn vị dùng khi lập dự toán và nhập kho. | `nongNghiep.priceBank.description` |
| Ô tìm (ghi đè) | Tìm theo mã hoặc tên nguyên vật liệu | `nongNghiep.priceBank.search.label` |
| Tiêu đề cột | Mã nguyên vật liệu · Tên nguyên vật liệu · Nhóm nguyên vật liệu · Phân loại nguyên vật liệu · Đơn vị tính · Đơn giá (VND) | `nongNghiep.priceBank.column.code` · `.name` · `.materialGroup` · `.materialClass` · `.unit` · `.unitPrice` |
| Tag vật tư gốc đã ngừng | Vật tư đã ngừng | `nongNghiep.priceBank.materialInactive` |
| Nhãn trường lọc riêng | Nhóm nguyên vật liệu · Phân loại nguyên vật liệu | `nongNghiep.priceBank.filter.materialGroup` · `.materialClass` |
| Nhãn ô form (và mục hộp xem, cột tệp nhập) | Nhóm nguyên vật liệu · Phân loại nguyên vật liệu · Mã nguyên vật liệu · Tên nguyên vật liệu · Đơn vị tính · Doanh nghiệp vật tư đầu vào · Đơn giá (VND) · Ghi chú | `nongNghiep.priceBank.form.field.materialGroup` · `.materialClass` · `.code` · `.name` · `.unit` · `.supplier` · `.unitPrice` · `.note` |
| Năm nhóm vật tư | Giống cây trồng · Thuốc bảo vệ thực vật · Phân bón · Hoạt chất / thành phần · Thiết bị – dụng cụ | `nongNghiep.priceBank.group.variety` · `.pesticide` · `.fertilizer` · `.ingredient` · `.equipment` |
| Lỗi đơn giá | Đơn giá phải là số nguyên đồng, không âm. | `nongNghiep.priceBank.validation.unitPrice` |
| Lỗi vật tư đã có giá (nếu vẫn gửi trùng) | Vật tư này đã có giá. | `nongNghiep.priceBank.validation.materialPriced` |
| Hộp xác nhận xoá (ghi đè) — tiêu đề · mô tả | Xoá giá của {{name}}? · Chỉ xoá dòng giá; vật tư vẫn còn ở danh mục. Không thể hoàn tác. | `nongNghiep.priceBank.delete.confirmTitle` · `.confirmMessage` |
| Toast thêm · sửa · xoá (ghi đè theo `{{doiTuong}}`) | Đã thêm giá của {{name}}. · Đã lưu giá của {{name}}. · Đã xoá giá của {{name}}. | `nongNghiep.priceBank.toast.created` · `.updated` · `.deleted` |

### Trạng thái

Như K12. Riêng màn này:

- **hộp form — chọn vật tư:** chưa chọn nhóm thì hai ô Mã, Tên `disabled`; chọn nhóm thì tải vật tư của nhóm (ô `loading` "Đang tải…"); nhóm không còn vật tư chưa có giá thì danh sách thả xuống hiện "Không có dữ liệu".
- **hộp form — đổi nhóm:** xoá Mã, Tên, Đơn vị tính, Doanh nghiệp đã tự điền (K7).
- **vật tư gốc đã ngừng hay đã xoá:** dòng vẫn hiện, tag *Vật tư đã ngừng* cạnh tên; chiều cao hàng không đổi.
- **lệnh xoá:** không có hộp "đang được dùng"; mã lỗi không tìm thấy theo K14.

### Responsive

Như K13; bảy cột, cột *Đơn giá* căn phải và không cắt. Ở 749 và 390 cuộn ngang trong vùng lưới, cột *Mã* ghim trái.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `decline`, `upload` (Nhập), `download` (Xuất), `show`, `edit`, `delete`, `refresh`. Tag vật tư đã ngừng do `core-tag` tông `warning` mang icon. Menu: `money-bills`, nhóm cha `folder`. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Thẻ Nhân công:** chưa có trường (NHG-BR-06), nên bản đầu không có `Tabs`. Có trường thì thêm `Tabs` hai thẻ trên khối danh sách — nhưng `Tabs` nằm giữa `PageHeader` và khối lưới là vùng thứ bảy mà [ListScreen.md](../Templates/ListScreen.md) §2 chưa có; khi đó thêm ngoại lệ có tên. *Ai trả lời:* người dùng; `design-expert` sửa.
2. **Hai ô Mã và Tên cùng chọn một vật tư** (NHG-AC-02.2, 02.3) là hai `Combobox` đồng bộ nhau; một `ValueHelp` ("Chọn vật tư") đủ thuộc tính hơn nhưng nguồn đòi hai ô. *Ai trả lời:* người dùng.
3. **Vật tư không có doanh nghiệp** (giống, hoạt chất, thiết bị) hiện "—" ở ô Doanh nghiệp. *Ai trả lời:* `ba-analyst` (nguồn chỉ nói ô mờ, tự điền).

---

## Phân quyền theo nút

Theo bảng ở tệp 44, với ba khác biệt: không *Thêm từ hệ thống*; không `overflow`; nút Nhập vẫn cần cả `import` và `create`. Tên khoá ở mục *Quyền* của [`ngan-hang-gia/business-rules.md`](../../../spec/nong-nghiep/ngan-hang-gia/business-rules.md).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn là màn Module, không có seam `CORE_SCREEN_EXT`.
