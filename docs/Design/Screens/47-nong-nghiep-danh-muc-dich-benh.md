---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — danh mục dịch bệnh, dịch hại (Dịch bệnh dịch hại, Tác nhân gây hại, Vị trí gây bệnh) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 1 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). Ba màn **theo khuôn danh mục** của [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>"); tệp này chỉ nêu cột, trường, ràng buộc, nơi dùng, tệp nhập. Quan hệ: dịch bệnh chọn **một tác nhân**, **một vị trí gây bệnh**, **nhiều loài mắc bệnh** ([`README.md`](../../../spec/nong-nghiep/README.md) ERD; P1-Q17); tác nhân và vị trí là danh mục độc lập; thuốc BVTV chọn dịch bệnh ở bảng *Đối tượng phòng trừ* ([46](./46-nong-nghiep-danh-muc-vat-tu.md)).

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Dịch bệnh, dịch hại: trang form riêng, ô loài mắc bệnh chọn nhiều, nơi dùng là thuốc: `src/FE/src/app/modules/nong-nghiep/diseases/diseases.screen.ts` — `formMode: 'page'`; `src/FE/src/app/modules/nong-nghiep/diseases/diseases.screen.ts` — `key: 'speciesIds'`; `src/FE/src/app/modules/nong-nghiep/diseases/diseases.screen.ts` — `{ param: 'PesticideCount', key: k('inUse.byPesticides') }` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| Tác nhân gây hại: trang form riêng, nơi dùng là dịch bệnh: `src/FE/src/app/modules/nong-nghiep/pathogens/pathogens.screen.ts` — `formMode: 'page'`; `src/FE/src/app/modules/nong-nghiep/pathogens/pathogens.screen.ts` — `{ param: 'DiseaseCount', key: k('inUse.byDiseases') }` | — |
| Vị trí gây bệnh: hộp `md`, Lĩnh vực chỉ là cột: `src/FE/src/app/modules/nong-nghiep/disease-locations/disease-locations.screen.ts` — `dialogSize: 'md'`; `src/FE/src/app/modules/nong-nghiep/disease-locations/disease-locations.screen.ts` — `Lĩnh vực chỉ là CỘT` | — |
| **Lệch** — ba màn chưa có khối *Hình ảnh*, *Tài liệu đính kèm*: `src/FE/src/app/modules/nong-nghiep/diseases/diseases.screen.ts` — `🚧 KHÔNG có khối *Hình ảnh*, *Tài liệu đính kèm* (K6)`; `src/FE/src/app/modules/nong-nghiep/pathogens/pathogens.screen.ts` — `🚧 KHÔNG có khối *Hình ảnh*, *Tài liệu đính kèm* (K6)`; `src/FE/src/app/modules/nong-nghiep/disease-locations/disease-locations.screen.ts` — `🚧 KHÔNG có khối *Hình ảnh*` | Spec vẽ các khối tệp (jpg, jpeg, png, pdf ≤ 50 MB); code chưa có vì chưa có hợp đồng tải tệp (tệp 44, *Cần chốt chung* 7). Chờ người dùng và `architect` |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn — nhóm *Danh mục dịch bệnh, dịch hại* (tệp 44)
> **Quyền:** mục *Quyền* của từng tệp menu — [Dịch bệnh, dịch hại](../../../spec/nong-nghiep/dich-benh-dich-hai/business-rules.md), [Tác nhân gây hại](../../../spec/nong-nghiep/tac-nhan-gay-hai/business-rules.md), [Vị trí gây bệnh](../../../spec/nong-nghiep/vi-tri-gay-benh/business-rules.md). Bảng *Phân quyền theo nút* ở tệp 44

**Nguồn nghiệp vụ:** `business-rules.md` của ba menu và luật chung `CH-` ở [`README.md`](../../../spec/nong-nghiep/README.md) §4. Chưa menu nào có `ui-spec.md`. Giả định áp: P1-Q02, Q03, Q05, Q09, Q10, Q11, Q12, Q13, Q17 (README §7).

**Danh sách cố định:** nhóm tác nhân gây bệnh — tám nhóm (*Cỏ dại*, *Côn trùng*, *Động vật gặm nhấm/ốc sên*, *Ký sinh trùng*, *Nấm*, *Nhện*, *Vi khuẩn*, *Virus và viroid*; `TNH-BR-01`); thuộc danh mục pháp lý — mười hai giá trị liệt kê ở `dich-benh-dich-hai/business-rules.md` mục *User Story* (`DBH-BR-03`). Khoá: `nongNghiep.chung.nhomTacNhan.*`, `nongNghiep.diseases.legalCategory.*`; chữ lấy đúng từ `business-rules.md`.

---

## Danh sách dịch bệnh, dịch hại (`/nong-nghiep/diseases`)

Nguồn nghiệp vụ: [`dich-benh-dich-hai/business-rules.md`](../../../spec/nong-nghiep/dich-benh-dich-hai/business-rules.md) — DBH-US-01…, DBH-BR-01…04, §4, §5. Mười bốn ô cộng ảnh và tài liệu: **trang riêng** (K4).

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm (Mã hoặc Tên) · "Bộ lọc" — Nguồn dữ liệu, Nhóm tác nhân gây bệnh, Nhóm nuôi trồng mắc bệnh, Trạng thái
  - nhóm phải: Nhập · Xuất · "…" mang "Thêm từ hệ thống…" · vạch ngăn · "Thêm mới"
- cột: code "Mã dịch bệnh, dịch hại" · name "Tên dịch bệnh, dịch hại" · scientificName "Tên khoa học" · pathogen "Tác nhân gây bệnh" · species "Loài nuôi trồng mắc bệnh" (tên các loài nối bằng dấu phẩy `coreList`, cắt "…" kèm Tooltip) · source · status · hành động
```

**Trang Thêm / Sửa** (K4), ba section:

```text
- section "Thông tin cơ bản" — core-grid hai cột
  - FormField required "Mã dịch bệnh, dịch hại" · required "Tên dịch bệnh, dịch hại"
  - FormField "Tên khoa học" · FormField required "Lĩnh vực" — select một mục "Trồng trọt", chọn sẵn (DBH-BR-01)
- section "Tác nhân và đối tượng mắc bệnh" — hai cột
  - FormField "Nhóm tác nhân gây bệnh" — select (tám nhóm); chỉ lọc ô kế bên, không lưu (suy từ tác nhân)
  - FormField "Tác nhân gây bệnh" — Combobox, tác nhân Hoạt động thuộc nhóm đã chọn (chưa chọn nhóm: mọi tác nhân); đổi nhóm làm tác nhân không còn thuộc nhóm bị xoá (K7)
  - FormField "Nhóm nuôi trồng mắc bệnh" — Combobox, chỉ lọc ô kế bên, không lưu
  - FormField "Loài nuôi trồng mắc bệnh" — Combobox multiple, loài Hoạt động thuộc nhóm đã chọn (chưa chọn nhóm: mọi loài); đổi nhóm KHÔNG xoá loài đã chọn — ngoại lệ có chủ đích của K7 vì ô là danh sách nhiều giá trị (ô nhóm chỉ để thu hẹp danh sách chọn)
  - FormField "Vị trí gây bệnh" — Combobox, vị trí Hoạt động (DBH-BR-02), span cả hàng
  - FormField "Thuộc danh mục pháp lý" — select mười hai giá trị, span cả hàng (DBH-BR-03)
- section "Thông tin bổ sung" — FormField "Nguồn trích dẫn" · FormField "Mô tả" (≤ 1.000, bộ đếm)
  - khối tệp "Hình ảnh" (K6, jpg/jpeg/png ≤ 50 MB) · khối tệp "Tài liệu đính kèm" (K6, chỉ pdf ≤ 50 MB — DBH-BR-04) · Checkbox "Hoạt động" (tick sẵn)
- [coreObjectPageFooter] — [Huỷ] · [Lưu và tạo mới] (chỉ /new) · [Lưu]
```

**Hộp xem** (K8) `md`: nhóm trường theo form — *Loài nuôi trồng mắc bệnh* (`full`, tên các loài nối bằng dấu phẩy, không cắt) · *Hình ảnh* · *Tài liệu đính kèm* (liên kết tệp) · Nguồn dữ liệu · Trạng thái · *Thông tin hệ thống*. **Thêm từ hệ thống:** bộ lọc **Nhóm tác nhân gây bệnh**; `ValueHelp` cột **Mã · Tên · Tên khoa học · Tác nhân**. **Tệp nhập:** *Mã dịch bệnh, dịch hại* · *Tên dịch bệnh, dịch hại* · *Tên khoa học* · *Mã tác nhân gây bệnh* · *Mã vị trí gây bệnh* · *Thuộc danh mục pháp lý* · *Nguồn trích dẫn* · *Mô tả* (bỏ cột Lĩnh vực — một giá trị); **không** cột loài mắc bệnh, ảnh, tài liệu (K11). **Nơi dùng khi xoá:** thuốc bảo vệ thực vật (đối tượng phòng trừ, Pha 1); nhật ký dịch bệnh, quy định xử lý dịch bệnh thêm ở Pha 2.

### Câu chữ

Danh từ `{{doiTuong}}` = *dịch bệnh, dịch hại*.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Dịch bệnh, dịch hại | `nongNghiep.diseases.title` · `menu.nong-nghiep-diseases` |
| Tiêu đề cột | Mã dịch bệnh, dịch hại · Tên dịch bệnh, dịch hại · Tên khoa học · Tác nhân gây bệnh · Loài nuôi trồng mắc bệnh | `nongNghiep.diseases.column.code` · `.name` · `.scientificName` · `.pathogen` · `.species` |
| Nhãn trường lọc riêng | Nhóm tác nhân gây bệnh · Nhóm nuôi trồng mắc bệnh | `nongNghiep.diseases.filter.pathogenGroup` · `.cropGroup` |
| Nhãn ô form | Mã dịch bệnh, dịch hại · Tên dịch bệnh, dịch hại · Tên khoa học · Lĩnh vực · Nhóm tác nhân gây bệnh · Tác nhân gây bệnh · Nhóm nuôi trồng mắc bệnh · Loài nuôi trồng mắc bệnh · Vị trí gây bệnh · Thuộc danh mục pháp lý · Nguồn trích dẫn · Mô tả · Hình ảnh · Tài liệu đính kèm | `nongNghiep.diseases.form.field.code` · `.name` · `.scientificName` · `.field` · `.pathogenGroup` · `.pathogen` · `.cropGroup` · `.species` · `.location` · `.legalCategory` · `.citation` · `.description` · `.images` · `.documents` |
| Tiêu đề section | Thông tin cơ bản · Tác nhân và đối tượng mắc bệnh · Thông tin bổ sung | `nongNghiep.diseases.form.section.basic` · `.section.target` · `.section.extra` |
| Dòng nơi dùng | {{count}} thuốc bảo vệ thực vật | `nongNghiep.diseases.inUse.byPesticides` |

### Trạng thái

Như K12 và K4. Riêng màn này: nhóm ô *Tác nhân và đối tượng mắc bệnh* không tải trước mọi loài, tác nhân; ô `Combobox` hiện "Đang tải…" (`chung.dangTai`) khi danh sách chưa về, không đẩy bố cục.

### Responsive

Như K13; hai cột trang form về một cột ở khổ hẹp.

### Icon

Như màn Thuốc BVTV ([46](./46-nong-nghiep-danh-muc-vat-tu.md)); menu: `electrocardiogram`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Nhóm tác nhân, nhóm nuôi trồng ở form chỉ là bộ lọc, không lưu** — nguồn đặt chúng "đi cùng" tác nhân, loài (DBH-BR-01); spec không thêm cột lưu. *Ai trả lời:* người dùng.
2. **Loài mắc bệnh nhập thủ công sau khi nhập tệp** (K11, *Cần chốt chung* 12). *Ai trả lời:* người dùng.
3. **Kế thừa từ thư viện mẫu** kéo theo tác nhân, vị trí, loài: sao chép luôn các bản liên quan hay để trống tham chiếu chưa có? *Ai trả lời:* `architect`, `ba-analyst` (cùng câu hỏi của Thuốc BVTV, tệp 46).

---

## Danh sách tác nhân gây hại (`/nong-nghiep/pathogens`)

Nguồn nghiệp vụ: [`tac-nhan-gay-hai/business-rules.md`](../../../spec/nong-nghiep/tac-nhan-gay-hai/business-rules.md) — TNH-US-01…, TNH-BR-01, 02, §4, §5. Mười ô cộng ảnh và tài liệu: **trang riêng** (K4).

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm (Mã hoặc Tên) · "Bộ lọc" — Nguồn dữ liệu, Nhóm tác nhân gây bệnh, Trạng thái
  - nhóm phải: Nhập · Xuất · "…" mang "Thêm từ hệ thống…" · vạch ngăn · "Thêm mới"
- cột: code "Mã tác nhân gây bệnh" · name "Tên tác nhân gây bệnh" · scientificName "Tên khoa học" · field "Lĩnh vực" ("Trồng trọt") · pathogenGroup "Nhóm tác nhân gây bệnh" · source · status · hành động
```

**Trang Thêm / Sửa** (K4), hai section:

```text
- section "Thông tin cơ bản" — hai cột
  - FormField required "Mã tác nhân gây bệnh" · required "Tên tác nhân gây bệnh"
  - FormField "Tên khoa học"
  - FormField required "Lĩnh vực" — select một mục "Trồng trọt", chọn sẵn (TNH-BR-02)
  - FormField required "Nhóm tác nhân gây bệnh" — select tám nhóm (TNH-BR-01), span cả hàng
- section "Thông tin bổ sung" — FormField "Nguồn trích dẫn" · "Mô tả" (≤ 1.000)
  - khối tệp "Hình ảnh" (K6, jpg/jpeg/png ≤ 50 MB) · khối tệp "Tài liệu đính kèm" (K6, pdf ≤ 50 MB) · Checkbox "Hoạt động"
```

**Hộp xem** (K8) `md`: như form theo thứ tự + Nguồn dữ liệu, Trạng thái, *Thông tin hệ thống*. **Thêm từ hệ thống:** bộ lọc **Nhóm tác nhân gây bệnh**; `ValueHelp` cột **Mã · Tên · Tên khoa học · Nhóm**. **Tệp nhập:** *Mã tác nhân gây bệnh* · *Tên tác nhân gây bệnh* · *Tên khoa học* · *Nhóm tác nhân gây bệnh* · *Nguồn trích dẫn* · *Mô tả* (bỏ Lĩnh vực); bắt buộc: mã, tên, nhóm. **Nơi dùng khi xoá:** dịch bệnh, dịch hại.

### Câu chữ

Danh từ `{{doiTuong}}` = *tác nhân gây hại*.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Tác nhân gây hại | `nongNghiep.pathogens.title` · `menu.nong-nghiep-pathogens` |
| Tiêu đề cột | Mã tác nhân gây bệnh · Tên tác nhân gây bệnh · Tên khoa học · Lĩnh vực · Nhóm tác nhân gây bệnh | `nongNghiep.pathogens.column.code` · `.name` · `.scientificName` · `.field` · `.pathogenGroup` |
| Nhãn trường lọc riêng | Nhóm tác nhân gây bệnh | `nongNghiep.pathogens.filter.pathogenGroup` |
| Nhãn ô form | Mã tác nhân gây bệnh · Tên tác nhân gây bệnh · Tên khoa học · Lĩnh vực · Nhóm tác nhân gây bệnh · Nguồn trích dẫn · Mô tả · Hình ảnh · Tài liệu đính kèm | `nongNghiep.pathogens.form.field.code` · `.name` · `.scientificName` · `.field` · `.pathogenGroup` · `.citation` · `.description` · `.images` · `.documents` |
| Tiêu đề section | Thông tin cơ bản · Thông tin bổ sung | `nongNghiep.pathogens.form.section.basic` · `.section.extra` |
| Dòng nơi dùng | {{count}} dịch bệnh, dịch hại | `nongNghiep.pathogens.inUse.byDiseases` |

### Trạng thái

Như K12 và K4.

### Responsive

Như K13.

### Icon

Như màn Dịch bệnh, dịch hại; menu: `goal`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Không còn câu riêng của màn.

---

## Danh sách vị trí gây bệnh (`/nong-nghiep/disease-locations`)

Nguồn nghiệp vụ: [`vi-tri-gay-benh/business-rules.md`](../../../spec/nong-nghiep/vi-tri-gay-benh/business-rules.md) — VTG-US-01…, VTG-BR-01, 02, §4, §5. Năm ô, một khối ảnh: **hộp** `md` (K3). Danh mục độc lập: bộ phận cây bị tấn công; là ô chọn ở form Dịch bệnh.

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- Toolbar
  - nhóm trái: ô tìm (Mã hoặc Tên) · "Bộ lọc" — Nguồn dữ liệu, Trạng thái
  - nhóm phải: Nhập · Xuất · "…" mang "Thêm từ hệ thống…" · vạch ngăn · "Thêm mới"
- cột: code "Mã vị trí gây bệnh" · name "Tên vị trí gây bệnh" · field "Lĩnh vực" (chữ "Trồng trọt" mặc định, không nhập ở form — VTG-BR-01) · source · status · hành động
```

**Hộp Thêm / Sửa** (K3), `md`:

```text
- Dialog md — "Thêm vị trí gây bệnh" · "Sửa vị trí gây bệnh"
  - FormField required "Mã vị trí gây bệnh" · required "Tên vị trí gây bệnh"
  - FormField "Mô tả" — textarea[coreInput], bộ đếm 0/1.000, span cả hàng
  - khối tệp "Hình ảnh" — K6, jpg/jpeg/png ≤ 50 MB, span cả hàng
  - Checkbox "Hoạt động" — tick sẵn
```

Form **không có ô Lĩnh vực** (nguồn: bảng có cột, form không có ô — VTG-BR-01). **Hộp xem** (K8) `md`: Mã · Tên · Lĩnh vực (chữ thuần "Trồng trọt") · Mô tả · Hình ảnh · Nguồn dữ liệu · Trạng thái · *Thông tin hệ thống*. **Thêm từ hệ thống:** không bộ lọc phân loại; `ValueHelp` cột **Mã · Tên**. **Tệp nhập:** *Mã vị trí gây bệnh* · *Tên vị trí gây bệnh* · *Mô tả*. **Nơi dùng khi xoá:** dịch bệnh, dịch hại (ô vị trí gây bệnh); nhật ký dịch bệnh thêm ở Pha 2.

### Câu chữ

Danh từ `{{doiTuong}}` = *vị trí gây bệnh*.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Vị trí gây bệnh | `nongNghiep.diseaseLocations.title` · `menu.nong-nghiep-disease-locations` |
| Tiêu đề cột | Mã vị trí gây bệnh · Tên vị trí gây bệnh · Lĩnh vực | `nongNghiep.diseaseLocations.column.code` · `.name` · `.field` |
| Nhãn ô form | Mã vị trí gây bệnh · Tên vị trí gây bệnh · Mô tả · Hình ảnh | `nongNghiep.diseaseLocations.form.field.code` · `.name` · `.description` · `.images` |
| Dòng nơi dùng | {{count}} dịch bệnh, dịch hại | `nongNghiep.diseaseLocations.inUse.byDiseases` |

### Trạng thái

Như K12.

### Responsive

Như K13; năm cột.

### Icon

Như màn Giống cây trồng ([45](./45-nong-nghiep-danh-muc-nuoi-trong.md)); menu: `map-fill`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Không còn câu riêng của màn.

---

## Phân quyền theo nút — ba màn

Theo bảng ở tệp 44; cả ba màn có đủ bảy hành động (Xem, Thêm, Sửa, Xoá, Nhập cùng Thêm, Xuất, Thêm từ hệ thống cùng Thêm). Tên khoá ở mục *Quyền* của từng tệp menu.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: ba màn là màn Module, không có seam `CORE_SCREEN_EXT`.
