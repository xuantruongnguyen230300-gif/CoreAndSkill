---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — danh mục vật tư (Hoạt chất / thành phần, Thuốc bảo vệ thực vật, Phân bón, Thiết bị – dụng cụ, Doanh nghiệp vật tư đầu vào) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 1 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). Năm màn **theo khuôn danh mục** của [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>"); tệp này chỉ nêu cột, trường, ràng buộc, nơi dùng, tệp nhập của từng màn. Quan hệ: hoạt chất / thành phần là ô chọn của thuốc (bảng *Hoạt chất*) và của phân bón (bảng *Thành phần*); thuốc và phân bón chọn một doanh nghiệp vật tư đầu vào; cả năm là vật tư của ngân hàng giá ([48](./48-nong-nghiep-ngan-hang-gia.md)).

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Hoạt chất: trang form riêng, nơi dùng gồm thuốc, phân bón, giá: `src/FE/src/app/modules/nong-nghiep/active-ingredients/active-ingredients.screen.ts` — `formMode: 'page'`; `src/FE/src/app/modules/nong-nghiep/active-ingredients/active-ingredients.screen.ts` — `{ param: 'FertilizerCount', key: k('inUse.byFertilizers') }` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| Thuốc BVTV: trang form riêng, năm danh mục tra cứu, bảng đối tượng phòng trừ có trần số dòng: `src/FE/src/app/modules/nong-nghiep/pesticides/pesticides.screen.ts` — `lookups: ['inputSuppliers', 'activeIngredients', 'cropGroups', 'cropSpecies', 'diseases']`; `src/FE/src/app/modules/nong-nghiep/pesticides/pesticides.screen.ts` — `max: PESTICIDE_TARGETS_MAX` | — |
| Phân bón: trang form riêng, bảng thành phần ở hộp xem: `src/FE/src/app/modules/nong-nghiep/fertilizers/fertilizers.screen.ts` — `formMode: 'page'`; `src/FE/src/app/modules/nong-nghiep/fertilizers/fertilizers.screen.ts` — `detailTables: [ingredientDetailTable(k)]` | — |
| Thiết bị – dụng cụ: hộp `md`; Doanh nghiệp vật tư: khuôn rút gọn, không nguồn dữ liệu, không Xuất: `src/FE/src/app/modules/nong-nghiep/equipment/equipment.screen.ts` — `dialogSize: 'md'`; `src/FE/src/app/modules/nong-nghiep/input-suppliers/input-suppliers.screen.ts` — `hasSource: false`; `src/FE/src/app/modules/nong-nghiep/input-suppliers/input-suppliers.screen.ts` — `exportable: false` | — |
| **Lệch** — Thuốc BVTV, Phân bón, Thiết bị chưa có khối *Hình ảnh*: `src/FE/src/app/modules/nong-nghiep/pesticides/pesticides.screen.ts` — `🚧 KHÔNG có khối`; `src/FE/src/app/modules/nong-nghiep/fertilizers/fertilizers.screen.ts` — `🚧 KHÔNG có khối *Hình ảnh* (K6)`; `src/FE/src/app/modules/nong-nghiep/equipment/equipment.screen.ts` — `🚧 KHÔNG có khối *Hình ảnh* (K6)` | Spec vẽ khối *Hình ảnh* ở ba màn; code chưa có vì chưa có hợp đồng tải tệp (tệp 44, *Cần chốt chung* 7). Chờ người dùng và `architect` |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn — nhóm *Danh mục vật tư* (tệp 44)
> **Quyền:** mục *Quyền* của từng tệp menu — [Hoạt chất](../../../spec/nong-nghiep/hoat-chat/business-rules.md), [Thuốc BVTV](../../../spec/nong-nghiep/thuoc-bvtv/business-rules.md), [Phân bón](../../../spec/nong-nghiep/phan-bon/business-rules.md), [Thiết bị – dụng cụ](../../../spec/nong-nghiep/thiet-bi-dung-cu/business-rules.md), [Doanh nghiệp vật tư đầu vào](../../../spec/nong-nghiep/doanh-nghiep-vat-tu/business-rules.md). Bảng *Phân quyền theo nút* ở tệp 44

**Nguồn nghiệp vụ:** `business-rules.md` của năm menu và luật chung `CH-` ở [`README.md`](../../../spec/nong-nghiep/README.md) §4. Chưa menu nào có `ui-spec.md`. Giả định áp: P1-Q02, Q03, Q09, Q10, Q11, Q12, Q13, Q14, Q16, Q18 (README §7).

**Danh sách giá trị cố định** (hằng số của module, nhãn do khoá dịch — P1-Q13, Q14): đơn vị tính của thuốc, phân bón — yến · tạ · ml · lít · m³ · kg · tấn; của thiết bị — mười hai giá trị (yến · tạ · kg · tấn · ml · lít · m³ · bao · thùng · chai · lọ · ống); dạng đóng gói — bao · thùng · chai · lọ · ống; hình thức lưu hành — *Công bố lưu hành* · *Tự sản xuất dùng nội bộ*; nhóm vật tư — *Thuốc bảo vệ thực vật* · *Phân bón*; tình trạng kiểm soát — *Cấm* · *Hạn chế*; phân loại thuốc — mười ba loại (`TBV-BR-01`); phân loại phân bón — năm loại (`PB-BR-01`). Khoá: `nongNghiep.chung.donVi.*`, `nongNghiep.chung.hinhThucLuuHanh.*`, `nongNghiep.chung.nhomVatTu.*`, `nongNghiep.chung.tinhTrangKiemSoat.*`, `nongNghiep.pesticides.class.*`, `nongNghiep.fertilizers.class.*`; chữ của từng giá trị lấy đúng từ `business-rules.md`, không viết lại ở đây.

---

## Danh sách hoạt chất / thành phần (`/nong-nghiep/active-ingredients`)

Nguồn nghiệp vụ: [`hoat-chat/business-rules.md`](../../../spec/nong-nghiep/hoat-chat/business-rules.md) — HC-US-01…, HC-BR-01…04, §4, §5. Chín ô nhập nên Thêm/Sửa là **trang riêng** (K4).

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm · "Bộ lọc" — Nguồn dữ liệu, Nhóm vật tư, Phân loại vật tư (phụ thuộc nhóm, K7), Trạng thái
  - nhóm phải: Nhập · Xuất · "…" mang "Thêm từ hệ thống…" · vạch ngăn · "Thêm mới"
- cột: code "Mã hoạt chất / thành phần" · name "Tên hoạt chất / thành phần" · materialGroup "Nhóm vật tư" · materialClass "Phân loại vật tư" · controlStatus "Tình trạng kiểm soát" (tag: Cấm `danger`, Hạn chế `warning`; trống "—") · source · status · hành động
```

**Trang Thêm / Sửa** (K4), một section "Thông tin cơ bản" hai cột:

```text
- FormField required "Mã hoạt chất / thành phần" · FormField required "Tên hoạt chất / thành phần" (span cả hàng)
- FormField "Lĩnh vực" — select một mục "Trồng trọt", chọn sẵn (HC-BR-04)
- FormField "Nhóm vật tư" — select: Thuốc bảo vệ thực vật · Phân bón (tuỳ chọn, HC-BR-01)
- FormField "Phân loại vật tư" — Combobox phụ thuộc nhóm vật tư (13 loại thuốc / 5 loại phân bón); chưa chọn nhóm: disabled, "Không có dữ liệu"; đổi nhóm thì xoá phân loại (K7; HC-BR-02)
- FormField "Nguồn trích dẫn" — coreInput (≤ 500)
- FormField "Tình trạng kiểm soát" — select: Cấm · Hạn chế (tuỳ chọn, HC-BR-03)
- FormField "Mô tả" — textarea[coreInput], bộ đếm 0/1.000, span cả hàng · Checkbox "Hoạt động" (tick sẵn)
```

**Hộp xem** (K8) `md`: các mục như form, theo thứ tự, cộng Nguồn dữ liệu, Trạng thái, nhóm *Thông tin hệ thống*; Tình trạng kiểm soát hiện bằng tag cùng tông ở lưới. **Thêm từ hệ thống:** bộ lọc **Nhóm vật tư**; `ValueHelp` cột **Mã · Tên · Nhóm vật tư · Phân loại**. **Tệp nhập:** *Mã hoạt chất / thành phần* · *Tên hoạt chất / thành phần* · *Nhóm vật tư* · *Phân loại vật tư* · *Nguồn trích dẫn* · *Tình trạng kiểm soát* · *Mô tả* (bỏ cột Lĩnh vực — một giá trị); bắt buộc: mã, tên. **Nơi dùng khi xoá:** thuốc bảo vệ thực vật · phân bón (thành phần) · dòng giá ở ngân hàng giá.

### Câu chữ

Danh từ `{{doiTuong}}` = *hoạt chất / thành phần*.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Hoạt chất / thành phần | `nongNghiep.activeIngredients.title` · `menu.nong-nghiep-active-ingredients` |
| Tiêu đề cột | Mã hoạt chất / thành phần · Tên hoạt chất / thành phần · Nhóm vật tư · Phân loại vật tư · Tình trạng kiểm soát | `nongNghiep.activeIngredients.column.code` · `.name` · `.materialGroup` · `.materialClass` · `.controlStatus` |
| Nhãn trường lọc riêng | Nhóm vật tư · Phân loại vật tư | `nongNghiep.activeIngredients.filter.materialGroup` · `.materialClass` |
| Nhãn ô form | Mã hoạt chất / thành phần · Tên hoạt chất / thành phần · Lĩnh vực · Nhóm vật tư · Phân loại vật tư · Nguồn trích dẫn · Tình trạng kiểm soát · Mô tả | `nongNghiep.activeIngredients.form.field.code` · `.name` · `.field` · `.materialGroup` · `.materialClass` · `.citation` · `.controlStatus` · `.description` |
| Dòng nơi dùng | {{count}} thuốc bảo vệ thực vật · {{count}} phân bón · {{count}} dòng giá ở ngân hàng giá | `nongNghiep.activeIngredients.inUse.byPesticides` · `.byFertilizers` · `.byPrices` |

### Trạng thái

Như K12 và K4.

### Responsive

Như K13; hai cột của trang form về một cột ở khổ hẹp.

### Icon

Như màn Loài cây trồng ([45](./45-nong-nghiep-danh-muc-nuoi-trong.md)); menu: `puzzle`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Trang riêng cho chín ô:** đúng ngưỡng K4, nhưng nhiều ô chỉ có một lựa chọn; nếu người dùng muốn hộp thì đổi ngưỡng ở tệp 44 K3. *Ai trả lời:* người dùng.
2. **Hoạt chất / thành phần dùng chung giữa thuốc và phân bón** — hộp *Thêm từ hệ thống* không tách hai nhóm (chỉ bộ lọc *Nhóm vật tư*). *Ai trả lời:* người dùng.

---

## Danh sách thuốc bảo vệ thực vật (`/nong-nghiep/pesticides`)

Nguồn nghiệp vụ: [`thuoc-bvtv/business-rules.md`](../../../spec/nong-nghiep/thuoc-bvtv/business-rules.md) — TBV-US-01…, TBV-BR-01…06, §4, §5. Hai bảng con nhiều cột (hoạt chất, đối tượng phòng trừ), ảnh, mười ba ô: **trang riêng** (K4).

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm — Mã, Tên hoặc tên hoạt chất (TBV-BR-06) · "Bộ lọc" — Nguồn dữ liệu, Phân loại thuốc, Doanh nghiệp vật tư đầu vào (Combobox), Hình thức lưu hành, Trạng thái
  - nhóm phải: Nhập · Xuất · "…" mang "Thêm từ hệ thống…" · vạch ngăn · "Thêm mới"
- cột: code "Mã thuốc" · name "Tên thuốc" · class "Phân loại thuốc" · ingredients "Hoạt chất" (tên các hoạt chất nối bằng dấu phẩy `coreList`, cắt "…" kèm Tooltip) · supplier "Doanh nghiệp vật tư đầu vào" · distributionForm "Hình thức lưu hành" · source · status · hành động
```

**Trang Thêm / Sửa thuốc** (K4), bốn section:

```text
- section "Thông tin cơ bản" — core-grid hai cột
  - FormField required "Mã thuốc" · required "Tên thuốc"
  - FormField required "Phân loại thuốc" — Combobox, 13 giá trị cố định (TBV-BR-01)
  - FormField required "Đơn vị tính" — select: yến · tạ · ml · lít · m³ · kg · tấn
  - FormField "Dạng thuốc" — coreInput (≤ 100) · FormField "Dạng đóng gói" — select: bao · thùng · chai · lọ · ống
  - FormField required "Hình thức lưu hành" — select: Công bố lưu hành · Tự sản xuất dùng nội bộ
  - FormField required "Xuất xứ" — Combobox nước (Việt Nam, Trung Quốc, Nhật Bản, Hàn Quốc, … Ấn Độ; danh sách do module khai)
  - FormField required "Doanh nghiệp vật tư đầu vào" — Combobox, doanh nghiệp Hoạt động (TBV-BR-02), span cả hàng
- section "Hoạt chất" — khối dòng lặp K5, 0..n dòng (TBV-BR-03)
  - mỗi dòng: Combobox required "Hoạt chất" (loại bỏ hoạt chất đã chọn ở dòng khác) · FormField "Hàm lượng" (số ≥ 0) · FormField required "Đơn vị" (coreInput ≤ 20) · Checkbox "Chất chính" · nút `delete`; nút "Thêm hoạt chất"
- section "Đối tượng phòng trừ" — khối dòng lặp K5, 0..n dòng (TBV-BR-04)
  - mỗi dòng: Combobox "Nhóm cây trồng" · Combobox "Loài cây trồng" (phụ thuộc nhóm) · Combobox required "Dịch bệnh, dịch hại" · FormField "Thời gian cách ly (ngày)" · FormField "Thời gian tái nhập (ngày)" (số nguyên ≥ 0) · nút `delete`; nút "Thêm đối tượng phòng trừ"
- section "Thông tin bổ sung" — FormField "Nguồn trích dẫn" · "Mô tả" (≤ 1.000, bộ đếm) · khối tệp "Hình ảnh" (K6, jpg/jpeg/png ≤ 50 MB) · Checkbox "Hoạt động"
```

**Hộp xem** (K8) `lg`: nhóm trường theo form; khối bảng **Hoạt chất** (cột *Hoạt chất* · *Hàm lượng* · *Đơn vị* · *Chất chính* — "Có" hay "—") và khối bảng **Đối tượng phòng trừ** (cột *Nhóm cây trồng* · *Loài cây trồng* · *Dịch bệnh, dịch hại* · *Thời gian cách ly (ngày)* · *Thời gian tái nhập (ngày)*), mỗi bảng 0 dòng "Không có dữ liệu"; *Hình ảnh* liên kết tệp; Nguồn dữ liệu, Trạng thái; *Thông tin hệ thống*. **Thêm từ hệ thống:** bộ lọc **Phân loại thuốc**; `ValueHelp` cột **Mã · Tên · Phân loại · Hoạt chất**. **Tệp nhập:** *Mã thuốc* · *Tên thuốc* · *Phân loại thuốc* · *Đơn vị tính* · *Dạng thuốc* · *Dạng đóng gói* · *Hình thức lưu hành* · *Xuất xứ* · *Mã doanh nghiệp vật tư đầu vào* · *Nguồn trích dẫn* · *Mô tả*; **không** cột hoạt chất, đối tượng phòng trừ, ảnh (K11). **Nơi dùng khi xoá:** dòng giá ở ngân hàng giá (Pha 1); phiếu kho, công việc, quy trình, quy định xử lý dịch bệnh thêm ở Pha 2–3.

### Câu chữ

Danh từ `{{doiTuong}}` = *thuốc bảo vệ thực vật*.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Thuốc bảo vệ thực vật | `nongNghiep.pesticides.title` · `menu.nong-nghiep-pesticides` |
| Ô tìm (ghi đè câu mẫu) | Tìm theo mã, tên hoặc hoạt chất | `nongNghiep.pesticides.search.label` |
| Tiêu đề cột | Mã thuốc · Tên thuốc · Phân loại thuốc · Hoạt chất · Doanh nghiệp vật tư đầu vào · Hình thức lưu hành | `nongNghiep.pesticides.column.code` · `.name` · `.class` · `.ingredients` · `.supplier` · `.distributionForm` |
| Nhãn trường lọc riêng | Phân loại thuốc · Doanh nghiệp vật tư đầu vào · Hình thức lưu hành | `nongNghiep.pesticides.filter.class` · `.supplier` · `.distributionForm` |
| Nhãn ô form | Mã thuốc · Tên thuốc · Phân loại thuốc · Đơn vị tính · Dạng thuốc · Dạng đóng gói · Hình thức lưu hành · Xuất xứ · Doanh nghiệp vật tư đầu vào · Nguồn trích dẫn · Mô tả · Hình ảnh | `nongNghiep.pesticides.form.field.code` · `.name` · `.class` · `.unit` · `.dosageForm` · `.packageForm` · `.distributionForm` · `.originCountry` · `.supplier` · `.citation` · `.description` · `.images` |
| Tiêu đề section | Thông tin cơ bản · Hoạt chất · Đối tượng phòng trừ · Thông tin bổ sung | `nongNghiep.pesticides.form.section.basic` · `.section.ingredients` · `.section.targets` · `.section.extra` |
| Nhãn ô trong dòng hoạt chất · nút thêm | Hoạt chất · Hàm lượng · Đơn vị · Chất chính · Thêm hoạt chất | `nongNghiep.pesticides.ingredient.name` · `.content` · `.unit` · `.isMain` · `.add` |
| Nhãn ô trong dòng đối tượng · nút thêm | Nhóm cây trồng · Loài cây trồng · Dịch bệnh, dịch hại · Thời gian cách ly (ngày) · Thời gian tái nhập (ngày) · Thêm đối tượng phòng trừ | `nongNghiep.pesticides.target.cropGroup` · `.cropSpecies` · `.disease` · `.preHarvestDays` · `.reentryDays` · `.add` |
| Lỗi hoạt chất lặp (nếu vẫn gửi trùng) | Hoạt chất này đã có trong danh sách. | `nongNghiep.pesticides.validation.ingredientRepeated` |
| Dòng nơi dùng (Pha 1) | {{count}} dòng giá ở ngân hàng giá | `nongNghiep.pesticides.inUse.byPrices` |

### Trạng thái

Như K12 và K4. Riêng màn này: hai khối dòng lặp 0 dòng hiện chữ phụ "Chưa có dòng nào."; cột *Hoạt chất* của lưới "—" khi thuốc chưa có hoạt chất.

### Responsive

Như K13. Trang form: mỗi dòng đối tượng phòng trừ (năm ô) xuống hai rồi một cột khi hẹp; thanh neo của `ObjectPage` có bốn neo, cuộn ngang khi hẹp.

### Icon

Như màn Loài cây trồng, thêm `document` (hàng tệp). Menu: `shield`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Ô bắt buộc trong hai bảng con:** nguồn không cho thấy dấu \* ở từng cột (P1-Q12); spec lấy hoạt chất và đơn vị bắt buộc (theo thành phần của phân bón), đối tượng phòng trừ chỉ *Dịch bệnh, dịch hại* bắt buộc. *Ai trả lời:* `ba-analyst`.
2. **Danh sách đơn vị của hàm lượng:** chưa có; tạm ô chữ tự do ≤ 20 ký tự cho tới khi biết giá trị. *Ai trả lời:* người dùng.
3. **Danh sách nước xuất xứ:** nguồn chỉ cho vài giá trị đầu và cuối; `ba-analyst` liệt kê đủ.
4. **Kế thừa thuốc từ thư viện mẫu:** bản mẫu tham chiếu hoạt chất và doanh nghiệp; doanh nghiệp là ô bắt buộc của form. Sao chép kéo theo hoạt chất, doanh nghiệp tương ứng hay để trống doanh nghiệp (khi đó form Sửa buộc điền)? *Ai trả lời:* `architect`, `ba-analyst`.

---

## Danh sách phân bón (`/nong-nghiep/fertilizers`)

Nguồn nghiệp vụ: [`phan-bon/business-rules.md`](../../../spec/nong-nghiep/phan-bon/business-rules.md) — PB-US-01…, PB-BR-01…03, §4, §5. Một bảng con (thành phần), ảnh, mười ba ô: **trang riêng** (K4).

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm (Mã hoặc Tên) · "Bộ lọc" — Nguồn dữ liệu, Phân loại phân bón, Doanh nghiệp vật tư đầu vào, Trạng thái
  - nhóm phải: Nhập · Xuất · "…" mang "Thêm từ hệ thống…" · vạch ngăn · "Thêm mới"
- cột: code "Mã phân bón" · name "Tên phân bón" · class "Phân loại phân bón" · supplier "Doanh nghiệp vật tư đầu vào" · source · status · hành động
```

**Trang Thêm / Sửa phân bón** (K4), ba section:

```text
- section "Thông tin cơ bản" — hai cột
  - FormField required "Mã phân bón" · required "Tên phân bón"
  - FormField required "Phân loại phân bón" — select: Phân bón vô cơ · hữu cơ · sinh học · vi sinh · lá (PB-BR-01)
  - FormField required "Đơn vị tính" — select: yến · tạ · ml · lít · m³ · kg · tấn
  - FormField "Dạng phân bón" — coreInput (≤ 100) · FormField "Màu sắc" — coreInput (≤ 50)
  - FormField required "Hình thức lưu hành" — select · required "Xuất xứ" — Combobox nước
  - FormField required "Doanh nghiệp vật tư đầu vào" — Combobox, span cả hàng
- section "Thành phần" — khối dòng lặp K5, 0..n dòng (PB-BR-03)
  - mỗi dòng: Combobox required "Thành phần" (hoạt chất / thành phần Hoạt động, loại bỏ giá trị đã chọn ở dòng khác) · FormField "Hàm lượng" (số ≥ 0) · FormField required "Đơn vị" (coreInput ≤ 20) · Checkbox "Chất chính" · nút `delete`; nút "Thêm thành phần"
- section "Thông tin bổ sung" — FormField "Nguồn trích dẫn" · "Mô tả" (≤ 1.000) · khối tệp "Hình ảnh" (K6, jpg/jpeg/png ≤ 50 MB) · Checkbox "Hoạt động"
```

**Hộp xem** (K8) `lg`: nhóm trường theo form; khối bảng **Thành phần** (cột *Thành phần* · *Hàm lượng* · *Đơn vị* · *Chất chính*); *Hình ảnh*; Nguồn dữ liệu, Trạng thái; *Thông tin hệ thống*. **Thêm từ hệ thống:** bộ lọc **Phân loại phân bón**; `ValueHelp` cột **Mã · Tên · Phân loại**. **Tệp nhập:** *Mã phân bón* · *Tên phân bón* · *Phân loại phân bón* · *Đơn vị tính* · *Dạng phân bón* · *Màu sắc* · *Hình thức lưu hành* · *Xuất xứ* · *Mã doanh nghiệp vật tư đầu vào* · *Nguồn trích dẫn* · *Mô tả*; không cột thành phần, ảnh. **Nơi dùng khi xoá:** dòng giá ở ngân hàng giá (Pha 1); phiếu kho, công việc thêm ở Pha 2–3.

### Câu chữ

Danh từ `{{doiTuong}}` = *phân bón*.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Phân bón | `nongNghiep.fertilizers.title` · `menu.nong-nghiep-fertilizers` |
| Tiêu đề cột | Mã phân bón · Tên phân bón · Phân loại phân bón · Doanh nghiệp vật tư đầu vào | `nongNghiep.fertilizers.column.code` · `.name` · `.class` · `.supplier` |
| Nhãn trường lọc riêng | Phân loại phân bón · Doanh nghiệp vật tư đầu vào | `nongNghiep.fertilizers.filter.class` · `.supplier` |
| Nhãn ô form | Mã phân bón · Tên phân bón · Phân loại phân bón · Đơn vị tính · Dạng phân bón · Màu sắc · Hình thức lưu hành · Xuất xứ · Doanh nghiệp vật tư đầu vào · Nguồn trích dẫn · Mô tả · Hình ảnh | `nongNghiep.fertilizers.form.field.code` · `.name` · `.class` · `.unit` · `.dosageForm` · `.color` · `.distributionForm` · `.originCountry` · `.supplier` · `.citation` · `.description` · `.images` |
| Tiêu đề section · nhãn ô trong dòng · nút thêm | Thông tin cơ bản · Thành phần · Thông tin bổ sung · Thành phần · Hàm lượng · Đơn vị · Chất chính · Thêm thành phần | `nongNghiep.fertilizers.form.section.basic` · `.section.ingredients` · `.section.extra` · `.ingredient.name` · `.ingredient.content` · `.ingredient.unit` · `.ingredient.isMain` · `.ingredient.add` |
| Dòng nơi dùng (Pha 1) | {{count}} dòng giá ở ngân hàng giá | `nongNghiep.fertilizers.inUse.byPrices` |

### Trạng thái

Như K12 và K4.

### Responsive

Như K13; dòng thành phần (bốn ô) xuống hai rồi một cột khi hẹp.

### Icon

Như màn Thuốc BVTV; menu: `dimension`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Cùng điểm 1, 2, 3, 4 của màn Thuốc BVTV** (ô bắt buộc trong bảng con — ở đây nguồn đã cho: thành phần và đơn vị bắt buộc; đơn vị hàm lượng; nước xuất xứ; kế thừa từ thư viện mẫu). *Ai trả lời:* như đã ghi ở màn Thuốc BVTV.

---

## Danh sách thiết bị – dụng cụ (`/nong-nghiep/equipment`)

Nguồn nghiệp vụ: [`thiet-bi-dung-cu/business-rules.md`](../../../spec/nong-nghiep/thiet-bi-dung-cu/business-rules.md) — TDC-US-01…, TDC-BR-01, 02, §4, §5. Bảy ô, một khối ảnh: **hộp** `md` (K3).

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm (Mã hoặc Tên) · "Bộ lọc" — Nguồn dữ liệu, Trạng thái
  - nhóm phải: Nhập · Xuất · "…" mang "Thêm từ hệ thống…" · vạch ngăn · "Thêm mới"
- cột: code "Mã thiết bị - dụng cụ" · name "Tên thiết bị - dụng cụ" · unit "Đơn vị tính" · source · status · hành động
```

**Hộp Thêm / Sửa** (K3), `md`:

```text
- Dialog md — "Thêm thiết bị - dụng cụ" · "Sửa thiết bị - dụng cụ"
  - FormField required "Mã thiết bị - dụng cụ" · required "Tên thiết bị - dụng cụ"
  - FormField required "Phân loại thiết bị - dụng cụ" — select một mục "Thiết bị, công cụ", chọn sẵn (TDC-BR-01)
  - FormField required "Đơn vị tính" — select, mười hai giá trị (TDC-BR-02)
  - FormField "Mô tả" — textarea[coreInput], bộ đếm 0/1.000, span cả hàng
  - khối tệp "Hình ảnh" — K6, jpg/jpeg/png ≤ 50 MB, span cả hàng
  - Checkbox "Hoạt động" — tick sẵn
```

**Hộp xem** (K8) `md`: Mã · Tên · Phân loại · Đơn vị tính · Mô tả · Hình ảnh · Nguồn dữ liệu · Trạng thái · *Thông tin hệ thống*. **Thêm từ hệ thống:** không bộ lọc phân loại (chỉ một phân loại); `ValueHelp` cột **Mã · Tên · Đơn vị tính**. **Tệp nhập:** *Mã thiết bị - dụng cụ* · *Tên thiết bị - dụng cụ* · *Phân loại thiết bị - dụng cụ* · *Đơn vị tính* · *Mô tả*; không cột ảnh. **Nơi dùng khi xoá:** dòng giá ở ngân hàng giá (Pha 1); phiếu kho (Pha 3).

### Câu chữ

Danh từ `{{doiTuong}}` = *thiết bị - dụng cụ*.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Thiết bị – dụng cụ | `nongNghiep.equipment.title` · `menu.nong-nghiep-equipment` |
| Tiêu đề cột | Mã thiết bị - dụng cụ · Tên thiết bị - dụng cụ · Đơn vị tính | `nongNghiep.equipment.column.code` · `.name` · `.unit` |
| Nhãn ô form | Mã thiết bị - dụng cụ · Tên thiết bị - dụng cụ · Phân loại thiết bị - dụng cụ · Đơn vị tính · Mô tả · Hình ảnh | `nongNghiep.equipment.form.field.code` · `.name` · `.equipmentClass` · `.unit` · `.description` · `.images` |
| Giá trị phân loại | Thiết bị, công cụ | `nongNghiep.equipment.class.tool` |
| Dòng nơi dùng (Pha 1) | {{count}} dòng giá ở ngân hàng giá | `nongNghiep.equipment.inUse.byPrices` |

### Trạng thái

Như K12.

### Responsive

Như K13.

### Icon

Như màn Giống cây trồng ([45](./45-nong-nghiep-danh-muc-nuoi-trong.md)); menu: `wrench`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Không còn câu riêng của màn.

---

## Danh sách doanh nghiệp vật tư đầu vào (`/nong-nghiep/input-suppliers`)

Nguồn nghiệp vụ: [`doanh-nghiep-vat-tu/business-rules.md`](../../../spec/nong-nghiep/doanh-nghiep-vat-tu/business-rules.md) — DNV-US-01…, DNV-BR-01…03, §4, §5. Nhà cung cấp vật tư, **khác** đơn vị của Core; không có tài khoản đăng nhập. **Khuôn rút gọn:** không *Nguồn dữ liệu*, không *Thêm từ hệ thống*, không Nhập/Xuất (nguồn không có menu này; đề xuất P1-Q18). Sáu ô: **hộp** `md`.

### Sơ đồ bố cục

Khung K1, bỏ cột Nguồn dữ liệu, bỏ mọi nút Nhập, Xuất, "…". Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm (Mã hoặc Tên) · "Bộ lọc" — một trường: Trạng thái
  - nhóm phải: vạch ngăn không vẽ (không còn mục nào ở nhóm phải ngoài nút chính) · "Thêm mới"
- cột: code "Mã" · name "Tên" · address "Địa chỉ" · phone "Điện thoại" · status · hành động
```

**Hộp Thêm / Sửa** (K3), `md`:

```text
- Dialog md — "Thêm doanh nghiệp vật tư đầu vào" · "Sửa doanh nghiệp vật tư đầu vào"
  - FormField required "Mã" · required "Tên"
  - FormField "Địa chỉ" — coreInput (≤ 300), span cả hàng
  - FormField "Điện thoại" — coreInput inputmode tel (≤ 20) · FormField "Mã số thuế" — coreInput (≤ 20, không kiểm dạng số — DNV-BR-01)
  - Checkbox "Hoạt động" — tick sẵn
```

**Hộp xem** (K8) `md`: Mã · Tên · Địa chỉ · Điện thoại · Mã số thuế · Trạng thái · *Thông tin hệ thống* (không dòng Nguồn dữ liệu). **Nơi dùng khi xoá** (DNV-BR-02): thuốc bảo vệ thực vật · phân bón · dòng giá ở ngân hàng giá (Pha 1); phiếu nhập kho (Pha 3).

### Câu chữ

Danh từ `{{doiTuong}}` = *doanh nghiệp vật tư đầu vào*.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Doanh nghiệp vật tư đầu vào | `nongNghiep.inputSuppliers.title` · `menu.nong-nghiep-input-suppliers` |
| Mô tả (ghi đè câu mẫu) | Nhà cung cấp vật tư của đơn vị: tìm, lọc, thêm và cập nhật. | `nongNghiep.inputSuppliers.description` |
| Tiêu đề cột | Mã · Tên · Địa chỉ · Điện thoại | `nongNghiep.inputSuppliers.column.code` · `.name` · `.address` · `.phone` |
| Nhãn ô form | Mã · Tên · Địa chỉ · Điện thoại · Mã số thuế | `nongNghiep.inputSuppliers.form.field.code` · `.name` · `.address` · `.phone` · `.taxCode` |
| Dòng nơi dùng | {{count}} thuốc bảo vệ thực vật · {{count}} phân bón · {{count}} dòng giá ở ngân hàng giá | `nongNghiep.inputSuppliers.inUse.byPesticides` · `.byFertilizers` · `.byPrices` |

### Trạng thái

Như K12; ca rỗng lần đầu chỉ có nút "Thêm mới" (không *Thêm từ hệ thống*).

### Responsive

Như K13; năm cột.

### Icon

Như màn Nhóm nuôi trồng ([45](./45-nong-nghiep-danh-muc-nuoi-trong.md)) trừ `download`, `overflow`. Menu: `building`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Ô chọn nhanh ("tạo ngay trong ô chọn") không có** — hết doanh nghiệp thì người dùng sang màn này tạo, rồi về form thuốc/phân bón (P1-Q18). Màn Thuốc/Phân bón là trang riêng nên mất form đang nhập khi đi chỗ khác; người dùng mở màn này ở tab trình duyệt khác. *Ai trả lời:* người dùng.

---

## Phân quyền theo nút — năm màn

Theo bảng ở tệp 44. Khác biệt: Doanh nghiệp vật tư đầu vào chỉ có Xem, Thêm, Sửa, Xoá (không Nhập, Xuất, Thêm từ hệ thống); bốn màn còn lại có đủ bảy hành động. Tên khoá ở mục *Quyền* của từng tệp menu.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: năm màn là màn Module, không có seam `CORE_SCREEN_EXT`.
