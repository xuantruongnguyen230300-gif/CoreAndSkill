---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — danh mục nông nghiệp (Nhóm nuôi trồng, Loài cây trồng, Sản phẩm nông nghiệp, Giống cây trồng) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 1 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). Bốn màn là **bốn danh mục theo một khuôn**: danh sách `DataGrid`, hộp xem chỉ đọc, hộp hay trang Thêm/Sửa, xoá, *Thêm từ hệ thống*, nhập/xuất, cột *Nguồn dữ liệu* và ô *Hoạt động* — **mọi thứ dùng chung nằm ở [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md)** (K1–K15, gọi tắt "K<n>"); tệp này chỉ nêu cột, trường form, ràng buộc, nơi dùng, quyền, tệp nhập của từng màn. Quan hệ giữa bốn danh mục: nhóm → loài → giống và sản phẩm ([`README.md`](../../../spec/nong-nghiep/README.md) ERD; P1-Q15).

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Nhóm nuôi trồng: hộp `md`, bảy ô, năm cột, ba dòng nơi dùng, có Xuất, không Nhập: `src/FE/src/app/modules/nong-nghiep/crop-groups/crop-groups.screen.ts` — `formMode: 'dialog'`; `src/FE/src/app/modules/nong-nghiep/crop-groups/crop-groups.screen.ts` — `{ param: 'DiseaseCount', key: k('inUse.byDiseases') }` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| Loài cây trồng: trang form riêng, phần thời gian ba cột, khối giai đoạn, bốn dòng nơi dùng: `src/FE/src/app/modules/nong-nghiep/crop-species/crop-species.screen.ts` — `formMode: 'page'`; `src/FE/src/app/modules/nong-nghiep/crop-species/crop-species.screen.ts` — `thirds: true`; `src/FE/src/app/modules/nong-nghiep/crop-species/crop-species.screen.ts` — `{ param: 'ProductionGroupCount', key: k('inUse.byProductionGroups') }` | — |
| Sản phẩm nông nghiệp: hộp `lg`, khối dòng lặp chỉ ở Thêm, chưa có nơi dùng: `src/FE/src/app/modules/nong-nghiep/agri-products/agri-products.screen.ts` — `dialogSize: 'lg'`; `src/FE/src/app/modules/nong-nghiep/agri-products/agri-products.screen.ts` — `uniqueField: 'code'`; `src/FE/src/app/modules/nong-nghiep/agri-products/agri-products.screen.ts` — `inUse: [],` | — |
| Giống cây trồng: hộp `md`, nơi dùng là giá ở ngân hàng giá: `src/FE/src/app/modules/nong-nghiep/crop-varieties/crop-varieties.screen.ts` — `dialogSize: 'md'`; `src/FE/src/app/modules/nong-nghiep/crop-varieties/crop-varieties.screen.ts` — `inUse: [{ param: 'PriceCount'` | — |
| **Lệch** — Giống cây trồng chưa có khối *Hình ảnh*: `src/FE/src/app/modules/nong-nghiep/crop-varieties/crop-varieties.screen.ts` — `KHÔNG có khối hình ảnh (K6)` | Spec vẽ khối *Hình ảnh* (jpg, jpeg, png, ≤ 50 MB); code chưa có vì card chưa có hợp đồng tải tệp (tệp 44, *Cần chốt chung* 6, 7). Chờ người dùng và `architect` |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn — nhóm *Danh mục nông nghiệp* (Nhóm nuôi trồng, Loài cây trồng, Sản phẩm nông nghiệp) và nhóm *Danh mục vật tư* (Giống cây trồng); bảng menu ở tệp 44
> **Quyền:** mục *Quyền* của từng tệp menu — [Nhóm nuôi trồng](../../../spec/nong-nghiep/nhom-nuoi-trong/business-rules.md), [Loài cây trồng](../../../spec/nong-nghiep/loai-cay-trong/business-rules.md), [Sản phẩm nông nghiệp](../../../spec/nong-nghiep/san-pham-nong-nghiep/business-rules.md), [Giống cây trồng](../../../spec/nong-nghiep/giong-cay-trong/business-rules.md). Bảng *Phân quyền theo nút* ở tệp 44, riêng chỗ khác ghi ở từng màn

**Nguồn nghiệp vụ:** `business-rules.md` của bốn menu (mục *User Story*, *Business Rule*, *Quyền*, *Dữ liệu*) và luật chung `CH-` ở [`README.md`](../../../spec/nong-nghiep/README.md) §4. Chưa menu nào có `ui-spec.md`. Giả định áp: P1-Q02, Q03, Q09, Q10, Q11, Q12, Q13, Q14, Q15 (nội dung ở README §7 — không chép lại).

Sơ đồ chung của bốn danh sách: khung K1; hộp xem K8; xoá K9; trạng thái K12; mã lỗi K14. Bảng *Câu chữ* của từng màn khai danh từ `{{doiTuong}}` và các câu **riêng**; câu mẫu K15 áp nguyên.

---

## Danh sách nhóm nuôi trồng (`/nong-nghiep/crop-groups`)

Nguồn nghiệp vụ: [`nhom-nuoi-trong/business-rules.md`](../../../spec/nong-nghiep/nhom-nuoi-trong/business-rules.md) — NNT-US-01…05, NNT-BR-01, 02, §4, §5. Màn gồm danh sách, hộp xem, hộp Thêm/Sửa, *Thêm từ hệ thống*, xuất. **Không có Nhập** (nguồn không có nút này ở màn này).

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm (Mã hoặc Tên) · nút "Bộ lọc" — panel hai trường: Nguồn dữ liệu, Trạng thái
  - nhóm phải: Xuất (icon) · "…" mang "Thêm từ hệ thống…" · vạch ngăn · "Thêm mới"
- cột (năm + hành động): code "Mã nhóm" (định danh) · name "Tên nhóm" (grow) · field "Lĩnh vực" (chữ "Trồng trọt") · source "Nguồn dữ liệu" (tag) · status "Trạng thái" (tag) · hành động (show, edit, delete — K2)
```

**Hộp Thêm / Sửa nhóm nuôi trồng** (K3), `Dialog` cỡ `md`, `core-grid` hai cột, bảy ô theo thứ tự của nguồn:

```text
- Dialog md — "Thêm nhóm nuôi trồng" · "Sửa nhóm nuôi trồng"
  - FormField required "Lĩnh vực" — select[coreInput] một mục "Trồng trọt", chọn sẵn (K7; NNT-BR-01)
  - FormField required "Mã nhóm" — coreInput text, maxlength theo §5 (≤ 50); focus lúc mở
  - FormField required "Tên nhóm" — coreInput text (≤ 200), span cả hàng
  - FormField required "Đơn vị sản lượng" — select[coreInput]: kg · tạ · tấn · yến (NNT-BR-02)
  - FormField required "Đơn vị cơ sở" — select[coreInput]: cây · công · gốc · ha · m² (NNT-BR-02)
  - FormField "Mô tả" — textarea[coreInput], bộ đếm 0/1.000, span cả hàng
  - Checkbox "Hoạt động" — tick sẵn, span cả hàng
  - chân: [Huỷ] · [Lưu và tạo mới] (chỉ hộp Thêm) · [Lưu]
```

**Hộp xem** (K8), `md`: Lĩnh vực · Mã nhóm · Tên nhóm · Đơn vị sản lượng · Đơn vị cơ sở · Mô tả (`full`, `multiline`) · Nguồn dữ liệu · Trạng thái · nhóm *Thông tin hệ thống*.

**Thêm từ hệ thống** (K10): không bộ lọc phân loại; `ValueHelp` cột **Mã · Tên**. **Nơi dùng khi xoá** (K9, NNT-BR "Đang được dùng"): loài cây trồng · sản phẩm nông nghiệp · dịch bệnh, dịch hại (nhóm mắc bệnh).

### Câu chữ

Danh từ `{{doiTuong}}` = *nhóm nuôi trồng*. Câu mẫu K15 áp nguyên; dưới đây là câu **riêng**.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Nhóm nuôi trồng | `nongNghiep.cropGroups.title` · `menu.nong-nghiep-crop-groups` |
| Tiêu đề cột | Mã nhóm · Tên nhóm · Lĩnh vực · Nguồn dữ liệu · Trạng thái | `nongNghiep.cropGroups.column.code` · `.name` · `.field` · `nongNghiep.chung.nguon.nhan` · `nongNghiep.chung.trangThai.nhan` |
| Nhãn ô form (và nhãn mục hộp xem) | Lĩnh vực · Mã nhóm · Tên nhóm · Đơn vị sản lượng · Đơn vị cơ sở · Mô tả | `nongNghiep.cropGroups.form.field.field` · `.code` · `.name` · `.yieldUnit` · `.baseUnit` · `.description` |
| Giá trị cố định của Lĩnh vực · đơn vị | Trồng trọt · kg · tạ · tấn · yến · cây · công · gốc · ha · m² | `nongNghiep.chung.linhVuc.crop` · `nongNghiep.chung.donVi.<kg|ta|tan|yen|cay|cong|goc|ha|m2>` |
| Dòng nơi dùng của hộp "đang được dùng" | {{count}} loài cây trồng · {{count}} sản phẩm nông nghiệp · {{count}} dịch bệnh, dịch hại | `nongNghiep.cropGroups.inUse.bySpecies` · `.byProducts` · `.byDiseases` |

### Trạng thái

Như K12. Riêng màn này: không ca nào thêm.

### Responsive

Như K13; năm cột, ở 1440 vừa khung.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `decline`, `download` (Xuất), `overflow` (menu `…`), `show`, `edit`, `delete`, `refresh`. Menu: `tree`, nhóm cha `folder`. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Không còn câu riêng của màn; câu chung ở *Cần chốt chung* của tệp 44.

---

## Danh sách loài cây trồng (`/nong-nghiep/crop-species`)

Nguồn nghiệp vụ: [`loai-cay-trong/business-rules.md`](../../../spec/nong-nghiep/loai-cay-trong/business-rules.md) — LCT-US-01…05, LCT-BR-01…06, §4, §5. Form **dài** (mười hai ô cộng bảng giai đoạn) nên Thêm/Sửa là **trang riêng** (K4), không hộp. Màn có đủ: danh sách, hộp xem, trang form, *Thêm từ hệ thống*, nhập, xuất. Lĩnh vực của danh mục loài là Trồng trọt nên màn gọi là **loài cây trồng** (P1-Q15 d).

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm (Mã hoặc Tên) · "Bộ lọc" — Nguồn dữ liệu, Nhóm cây trồng (Combobox, chọn nhiều), Trạng thái
  - nhóm phải: Nhập (icon) · Xuất (icon) · "…" mang "Thêm từ hệ thống…" · vạch ngăn · "Thêm mới" (đi tới /new)
- cột: code "Mã loài cây trồng" · name "Tên loài cây trồng" · scientificName "Tên khoa học" · cropGroup "Nhóm cây trồng" · source · status · hành động
```

**Trang Thêm / Sửa loài cây trồng** (K4), ba section:

```text
- ObjectPage anchors
  - section "Thông tin cơ bản" — core-grid hai cột
    - FormField required "Nhóm cây trồng" — Combobox, chỉ nhóm Hoạt động (K7; LCT-BR-01); focus lúc mở trang
    - FormField required "Mã loài cây trồng" — coreInput (≤ 50)
    - FormField required "Tên loài cây trồng" — coreInput (≤ 200), span cả hàng
    - FormField "Tên khoa học" — coreInput (≤ 200), không duy nhất (LCT-BR-02)
    - FormField required "Đơn vị sản lượng" — select[coreInput]: kg · tạ · tấn · yến
    - FormField required "Đơn vị cơ sở" — select[coreInput]: cây · công · gốc · ha · m²
    - FormField "Nguồn trích dẫn" — coreInput (≤ 500), span cả hàng
    - FormField "Mô tả" — textarea[coreInput], bộ đếm 0/1.000, span cả hàng
    - Checkbox "Hoạt động" — tick sẵn
  - section "Thời gian sinh trưởng" — core-grid ba cột (một cột khi hẹp)
    - FormField "Thời gian sinh trưởng (ngày)" · "Thời gian thu hoạch (ngày)" · "Thời gian nghỉ (ngày)" — coreInput inputmode numeric, số nguyên ≥ 0 (LCT-BR-04); hướng dẫn nói đơn vị "ngày"
  - section "Giai đoạn sinh trưởng" — khối dòng lặp K5, 0..n dòng (LCT-BR-05)
    - mỗi dòng: FormField required "Tên giai đoạn" (coreInput) · FormField "Mô tả giai đoạn" (textarea[coreInput]) · nút `delete`; nút "Thêm giai đoạn"
  - [coreObjectPageFooter] — [Huỷ] · [Lưu và tạo mới] (chỉ /new) · [Lưu]
```

**Hộp xem** (K8), `lg`: nhóm trường — Nhóm cây trồng · Mã · Tên · Tên khoa học · Đơn vị sản lượng · Đơn vị cơ sở · ba mục thời gian (`coreUnit` với đơn vị ngày; trống "—") · Nguồn trích dẫn (`full`) · Mô tả (`full`, `multiline`) · Nguồn dữ liệu · Trạng thái; nhóm *Thông tin hệ thống*; khối bảng **Giai đoạn sinh trưởng** (tiêu đề kèm số lượng, ví dụ "Giai đoạn sinh trưởng (0)") — `<table>` các cột *Số thứ tự* (theo thứ tự thêm) · *Tên giai đoạn* · *Mô tả giai đoạn*; 0 dòng hiện "Không có dữ liệu".

**Thêm từ hệ thống** (K10): bộ lọc **Nhóm cây trồng**; `ValueHelp` cột **Mã · Tên · Tên khoa học · Nhóm cây trồng**. **Tệp nhập** (K11), cột theo thứ tự form: *Nhóm cây trồng* (mã nhóm) · *Mã loài cây trồng* · *Tên loài cây trồng* · *Tên khoa học* · *Đơn vị sản lượng* · *Đơn vị cơ sở* · *Thời gian sinh trưởng (ngày)* · *Thời gian thu hoạch (ngày)* · *Thời gian nghỉ (ngày)* · *Nguồn trích dẫn* · *Mô tả*; bắt buộc: nhóm, mã, tên, hai đơn vị; **không cột Giai đoạn sinh trưởng** (K11). **Nơi dùng khi xoá:** giống cây trồng · sản phẩm nông nghiệp · nhóm sản xuất · dịch bệnh, dịch hại (loài mắc bệnh); Pha 2 thêm quy trình, mùa vụ khi BA Pha 2 khai.

### Câu chữ

Danh từ `{{doiTuong}}` = *loài cây trồng*.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Loài cây trồng | `nongNghiep.cropSpecies.title` · `menu.nong-nghiep-crop-species` |
| Tiêu đề cột | Mã loài cây trồng · Tên loài cây trồng · Tên khoa học · Nhóm cây trồng | `nongNghiep.cropSpecies.column.code` · `.name` · `.scientificName` · `.cropGroup` |
| Nhãn trường lọc riêng | Nhóm cây trồng | `nongNghiep.cropSpecies.filter.cropGroup` |
| Nhãn ô form (và mục hộp xem, cột tệp nhập) | Nhóm cây trồng · Mã loài cây trồng · Tên loài cây trồng · Tên khoa học · Đơn vị sản lượng · Đơn vị cơ sở · Thời gian sinh trưởng (ngày) · Thời gian thu hoạch (ngày) · Thời gian nghỉ (ngày) · Nguồn trích dẫn · Mô tả | `nongNghiep.cropSpecies.form.field.cropGroup` · `.code` · `.name` · `.scientificName` · `.yieldUnit` · `.baseUnit` · `.growthDays` · `.harvestDays` · `.restDays` · `.citation` · `.description` |
| Tiêu đề section · khối giai đoạn · nút thêm · nhãn ô trong dòng | Thông tin cơ bản · Thời gian sinh trưởng · Giai đoạn sinh trưởng · Thêm giai đoạn · Tên giai đoạn · Mô tả giai đoạn | `nongNghiep.cropSpecies.form.section.basic` · `.section.time` · `.section.stages` · `.stage.add` · `.stage.name` · `.stage.description` |
| Cột bảng giai đoạn ở hộp xem · số thứ tự | Số thứ tự · Tên giai đoạn · Mô tả giai đoạn | `nongNghiep.cropSpecies.detail.stageIndex` · `.stageName` · `.stageDescription` |
| Lỗi số ngày | Số ngày phải là số nguyên từ 0 trở lên. | `nongNghiep.cropSpecies.validation.days` |
| Dòng nơi dùng | {{count}} giống cây trồng · {{count}} sản phẩm nông nghiệp · {{count}} nhóm sản xuất · {{count}} dịch bệnh, dịch hại | `nongNghiep.cropSpecies.inUse.byVarieties` · `.byProducts` · `.byProductionGroups` · `.byDiseases` |

### Trạng thái

Như K12 và K4. Riêng màn này: trang `/new` và `/:id/edit` mở với danh sách nhóm đã tải; nhóm đang chọn ở form Sửa mà đã *Ngừng hoạt động* thì ô vẫn hiện nhóm đó kèm tag (K7).

### Responsive

Như K13. Trang form: ba ô thời gian về một cột ở khổ hẹp; mỗi dòng giai đoạn xếp hai ô thành một cột.

### Icon

Bảng [Icons.md](../Icons.md) §5: như màn Nhóm nuôi trồng, thêm `upload` (Nhập), `document` (hàng tệp — không có ở màn này). Menu: `tags`. Trong khối dòng lặp: `add`, `delete`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Trang riêng thay hộp cho form loài:** mười hai ô cộng bảng giai đoạn vượt ngưỡng "form dài" (K3, K4); nguồn dùng hộp *Thêm mới / Cập nhật*. *Ai trả lời:* người dùng.
2. **Tên giai đoạn lặp trong một loài** — không có luật (P1-Q12), spec không chặn. *Ai trả lời:* `ba-analyst`.

---

## Danh sách sản phẩm nông nghiệp (`/nong-nghiep/agri-products`)

Nguồn nghiệp vụ: [`san-pham-nong-nghiep/business-rules.md`](../../../spec/nong-nghiep/san-pham-nong-nghiep/business-rules.md) — SPN-US-01…, SPN-BR-01…03, §4, §5. Nhóm, loài là **ô lọc của dòng sản phẩm**, không phải trường lưu riêng (SPN-BR-01): lưu `loài`, nhóm suy từ loài. Form **Thêm** nhập nhiều sản phẩm một lần (K5); form **Sửa** một sản phẩm.

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm · "Bộ lọc" — Nguồn dữ liệu, Nhóm nuôi trồng, Loài nuôi trồng (phụ thuộc: chỉ loài của nhóm đã chọn, K7), Trạng thái
  - nhóm phải: Nhập · Xuất · "…" mang "Thêm từ hệ thống…" · vạch ngăn · "Thêm mới"
- cột: code "Mã sản phẩm nông nghiệp" · name "Tên sản phẩm" · unit "Đơn vị tính" · cropSpecies "Loài nuôi trồng" · cropGroup "Nhóm nuôi trồng" · field "Lĩnh vực" · source · status · hành động
```

**Hộp Thêm sản phẩm nông nghiệp** (K3 + K5), `Dialog` cỡ `lg`:

```text
- Dialog lg — "Thêm sản phẩm nông nghiệp"
  - FormField required "Nhóm nuôi trồng" — Combobox, nhóm Hoạt động; focus lúc mở
  - FormField required "Loài nuôi trồng" — Combobox phụ thuộc nhóm (K7), loài Hoạt động
  - khối dòng lặp (K5) "Thông tin sản phẩm nông nghiệp" — BẮT BUỘC ≥ 1 dòng (SPN-BR-03)
    - mỗi dòng: FormField required "Mã sản phẩm" (coreInput) · FormField required "Tên sản phẩm" (coreInput) · FormField required "Đơn vị tính" (select: kg · tạ · tấn · yến) · nút `delete`
    - nút "Thêm sản phẩm"
  - chân: [Huỷ] · [Lưu và tạo mới] · [Lưu]
```

Một dòng sai (thiếu mã, tên; mã trùng trong đơn vị hay trùng giữa hai dòng) thì **không lưu dòng nào** (SPN-BR-03); lỗi hiện ở đúng ô của dòng sai. Form Thêm **không có ô Hoạt động** (bản mới luôn Hoạt động, `CH-BR-02`); dòng ra khỏi quy tắc K3 vì ô áp cho nhiều bản ghi một lúc.

**Hộp Sửa sản phẩm nông nghiệp** (K3), cỡ `md`: *Nhóm nuôi trồng* · *Loài nuôi trồng* · *Mã sản phẩm* · *Tên sản phẩm* · *Đơn vị tính* · Checkbox *Hoạt động* — một bản ghi, không dòng lặp. **Hộp xem** (K8) `md`: *Mã sản phẩm* · *Tên sản phẩm* · *Đơn vị tính* · *Loài nuôi trồng* · *Nhóm nuôi trồng* · *Lĩnh vực* · Nguồn dữ liệu · Trạng thái · nhóm *Thông tin hệ thống*.

**Thêm từ hệ thống:** bộ lọc **Nhóm nuôi trồng**; `ValueHelp` cột **Mã · Tên · Đơn vị tính · Loài**. **Tệp nhập:** *Mã loài nuôi trồng* · *Mã sản phẩm* · *Tên sản phẩm* · *Đơn vị tính* (mỗi dòng một sản phẩm; nhóm suy từ loài nên không cột). **Nơi dùng khi xoá:** Pha 1 chưa có nơi dùng nào (kế hoạch thu mua, phiếu thu mua, phiếu kho nông sản thuộc Pha 3–5) — máy chủ chưa trả `IN_USE`; dòng nơi dùng thêm khi BA các pha đó khai.

### Câu chữ

Danh từ `{{doiTuong}}` = *sản phẩm nông nghiệp*.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Sản phẩm nông nghiệp | `nongNghiep.agriProducts.title` · `menu.nong-nghiep-agri-products` |
| Tiêu đề cột | Mã sản phẩm nông nghiệp · Tên sản phẩm · Đơn vị tính · Loài nuôi trồng · Nhóm nuôi trồng · Lĩnh vực | `nongNghiep.agriProducts.column.code` · `.name` · `.unit` · `.cropSpecies` · `.cropGroup` · `.field` |
| Nhãn trường lọc riêng | Nhóm nuôi trồng · Loài nuôi trồng | `nongNghiep.agriProducts.filter.cropGroup` · `.cropSpecies` |
| Nhãn ô form | Nhóm nuôi trồng · Loài nuôi trồng · Mã sản phẩm · Tên sản phẩm · Đơn vị tính | `nongNghiep.agriProducts.form.field.cropGroup` · `.cropSpecies` · `.code` · `.name` · `.unit` |
| Khối dòng lặp · nút thêm · nhãn dòng | Thông tin sản phẩm nông nghiệp · Thêm sản phẩm · Sản phẩm | `nongNghiep.agriProducts.form.rows.title` · `.rows.add` · `.rows.rowLabel` |
| Lỗi chưa có dòng nào | Vui lòng thêm ít nhất một sản phẩm. | `nongNghiep.agriProducts.validation.rowsRequired` |
| Lỗi mã trùng giữa hai dòng | Mã {{code}} bị lặp trong danh sách đang nhập. | `nongNghiep.agriProducts.validation.codeRepeatedInForm` |

### Trạng thái

Như K12. Riêng màn này: **hộp Thêm** đổi chiều cao khi thêm hay xoá dòng — hộp căn giữa, thân cuộn riêng, không đẩy phần tử ngoài hộp (K3). Lưu lỗi một dòng: hộp ở lại, focus vào ô sai đầu tiên.

### Responsive

Như K13. Hộp `lg` hẹp hơn thì rộng bằng khung nhìn trừ hai lề; ba ô của một dòng xếp thành một cột.

### Icon

Như màn Loài cây trồng. Menu: `product`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Ô của một dòng sản phẩm:** nguồn chỉ cho thấy khối trống; spec lấy Mã, Tên, Đơn vị tính theo P1-Q15 (c). Danh sách đơn vị tính của sản phẩm: lấy `kg`, `tạ`, `tấn`, `yến` như loài (nguồn dữ liệu mẫu đều `kg`). *Ai trả lời:* người dùng.
2. **Đổi loài ở form Sửa:** cho phép (sản phẩm chưa dùng ở đâu trong Pha 1); chưa có luật cấm khi Pha 3–5 đã dùng. *Ai trả lời:* `ba-analyst`.

---

## Danh sách giống cây trồng (`/nong-nghiep/crop-varieties`)

Nguồn nghiệp vụ: [`giong-cay-trong/business-rules.md`](../../../spec/nong-nghiep/giong-cay-trong/business-rules.md) — GCT-US-01…, GCT-BR-01…03, §4, §5. Đứng ở nhóm menu *Danh mục vật tư* (tệp 44, *Cần chốt chung* 1). Form tám ô, một khối ảnh: **hộp** `md` (dưới ngưỡng chín ô, K3).

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm · "Bộ lọc" — Nguồn dữ liệu, Nhóm cây trồng, Loài cây trồng (phụ thuộc, K7), Trạng thái
  - nhóm phải: Nhập · Xuất · "…" mang "Thêm từ hệ thống…" · vạch ngăn · "Thêm mới"
- cột: code "Mã giống cây trồng" · name "Tên giống cây trồng" · cropSpecies "Loài cây trồng" · cropGroup "Nhóm cây trồng" · source · status · hành động
```

**Hộp Thêm / Sửa giống cây trồng** (K3), `md`, hai cột:

```text
- Dialog md — "Thêm giống cây trồng" · "Sửa giống cây trồng"
  - FormField required "Nhóm cây trồng" — Combobox; focus lúc mở
  - FormField required "Loài cây trồng" — Combobox phụ thuộc nhóm; chưa chọn nhóm: ô disabled "Chọn nhóm cây trồng trước." (K7)
  - FormField required "Mã giống cây trồng" — coreInput (≤ 50)
  - FormField required "Tên giống cây trồng" — coreInput (≤ 200)
  - FormField required "Đơn vị tính" — select[coreInput]: kg · tạ · tấn · yến (GCT-BR-02)
  - FormField "Mô tả" — textarea[coreInput], bộ đếm 0/1.000, span cả hàng
  - khối tệp "Hình ảnh" — K6, nhiều tệp jpg/jpeg/png, mỗi tệp ≤ 50 MB (GCT-BR-03), span cả hàng
  - Checkbox "Hoạt động" — tick sẵn
  - chân: [Huỷ] · [Lưu và tạo mới] (chỉ hộp Thêm) · [Lưu]
```

**Hộp xem** (K8) `md`: Nhóm · Loài · Mã · Tên · Đơn vị tính · Mô tả (`full`, `multiline`) · Hình ảnh (`full`, liên kết tệp) · Nguồn dữ liệu · Trạng thái · nhóm *Thông tin hệ thống*. **Thêm từ hệ thống:** bộ lọc **Nhóm cây trồng**; `ValueHelp` cột **Mã · Tên · Loài**. **Tệp nhập:** *Mã loài cây trồng* · *Mã giống cây trồng* · *Tên giống cây trồng* · *Đơn vị tính* · *Mô tả*; không cột ảnh. **Nơi dùng khi xoá:** giá ở ngân hàng giá (Pha 1); Pha 2–3 thêm quy trình, mùa vụ, phiếu kho.

### Câu chữ

Danh từ `{{doiTuong}}` = *giống cây trồng*.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Giống cây trồng | `nongNghiep.cropVarieties.title` · `menu.nong-nghiep-crop-varieties` |
| Tiêu đề cột | Mã giống cây trồng · Tên giống cây trồng · Loài cây trồng · Nhóm cây trồng | `nongNghiep.cropVarieties.column.code` · `.name` · `.cropSpecies` · `.cropGroup` |
| Nhãn trường lọc riêng | Nhóm cây trồng · Loài cây trồng | `nongNghiep.cropVarieties.filter.cropGroup` · `.cropSpecies` |
| Nhãn ô form | Nhóm cây trồng · Loài cây trồng · Mã giống cây trồng · Tên giống cây trồng · Đơn vị tính · Mô tả · Hình ảnh | `nongNghiep.cropVarieties.form.field.cropGroup` · `.cropSpecies` · `.code` · `.name` · `.unit` · `.description` · `.images` |
| Dòng nơi dùng (Pha 1) | {{count}} dòng giá ở ngân hàng giá | `nongNghiep.cropVarieties.inUse.byPrices` |

### Trạng thái

Như K12. Riêng màn này: hộp Thêm có khối tệp (K6), lỗi tệp hiện dưới khối; ô Loài `disabled` tới khi chọn nhóm.

### Responsive

Như K13.

### Icon

Như màn Loài cây trồng, thêm `document` ở hàng tệp, `delete` gỡ tệp. Menu: `tag`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Khối ảnh là khối ghép chưa phải component Core** — tệp 44, *Cần chốt chung* 6; giống cây trồng là màn đầu tiên cần nó, nên là lý do để người dùng chốt K6 trước khi dựng màn này. *Ai trả lời:* người dùng.

---

## Phân quyền theo nút — bốn màn

Theo bảng ở tệp 44. Khác biệt: Nhóm nuôi trồng **không có Nhập** (không vẽ nút dù có quyền `import`, vì tài nguyên không khai hành động này); Sản phẩm nông nghiệp, Loài cây trồng, Giống cây trồng có đủ Thêm, Sửa, Xoá, Nhập (cùng Thêm), Xuất, Thêm từ hệ thống (cùng Thêm). Tên khoá ở mục *Quyền* của từng tệp menu, không chép sang đây.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: bốn màn là màn Module, không có seam `CORE_SCREEN_EXT`.
