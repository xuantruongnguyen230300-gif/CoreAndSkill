---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green (`nong-nghiep`) — khuôn màn danh mục và khung menu Pha 1 — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 1 của module `nong-nghiep` (nhánh `projects/manager-green/dev`, [ADR-0176](../../adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md)). Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**: các lựa chọn bên dưới là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi"; chỗ nào cần người dùng nhìn lại nằm ở mục *Cần chốt chung*. Bộ màu của dự án (token xanh lá) chờ người dùng duyệt ở `DESIGN.md`; tệp này chỉ dùng token ngữ nghĩa, không nêu giá trị màu.

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Nhóm menu *Danh mục vật tư*, Giống cây trồng đứng ở nhóm đó: `src/FE/public/i18n-app/vi.json` — `"nong-nghiep-input-catalog": "Danh mục vật tư"`; `src/FE/src/app/modules/nong-nghiep/crop-varieties/crop-varieties.screen.ts` — `menuGroupKey: 'menu.nong-nghiep-input-catalog'` | Icon và đường dẫn menu do máy chủ seed: chưa đối chiếu; *Cần chốt chung* 1, 2 còn mở |
| K1: một `core-data-grid` lấp chiều cao, không chế độ xem, không cột chọn: `src/FE/src/app/modules/nong-nghiep/shared/catalog/pages/catalog-list/catalog-list.page.html` — `<core-data-grid`; `src/FE/src/app/modules/nong-nghiep/shared/catalog/pages/catalog-list/catalog-list.page.ts` — `hostDirectives: [CoreFill]` | Cỡ trang 20·50·100, trạng thái lưới trên URL, focus ô tìm: chưa đối chiếu |
| K2: cột hành động `show`, `edit`, `delete`, bề rộng gán ở stylesheet của màn: `src/FE/src/app/modules/nong-nghiep/shared/catalog/pages/catalog-list/catalog-list.page.html` — `<core-icon name="show" />`; `src/FE/src/app/modules/nong-nghiep/shared/catalog/pages/catalog-list/catalog-list.page.scss` — `--core-data-grid-actions-width: 5.5rem` | Giá trị bề rộng đo lại khi dựng (*Cần chốt chung* 5): chưa đo |
| K3: hộp Thêm/Sửa, [Lưu và tạo mới] chỉ ở hộp Thêm, focus vào ô đầu: `src/FE/src/app/modules/nong-nghiep/shared/catalog/components/catalog-form-dialog/catalog-form-dialog.component.html` — `initialFocus="first-field"`; `src/FE/src/app/modules/nong-nghiep/shared/catalog/components/catalog-form-dialog/catalog-form-dialog.component.html` — `nongNghiep.chung.hanhDong.luuVaTaoMoi` | Lỗi dưới ô, `maxlength` theo cột, đọc lên qua `aria-live`: chưa đối chiếu từng ô |
| K4: trang form `ObjectPage` neo, thanh chân, chặn rời trang khi chưa lưu: `src/FE/src/app/modules/nong-nghiep/shared/catalog/pages/catalog-form/catalog-form.page.html` — `<core-object-page navigation="anchors">`; `src/FE/src/app/modules/nong-nghiep/shared/catalog/pages/catalog-form/catalog-form.page.html` — `coreObjectPageFooter`; `src/FE/src/app/modules/nong-nghiep/crop-species/crop-species.routes.ts` — `unsavedChangesGuard` | — |
| K5, K6: khối dòng lặp và khối tệp ghép ở `shared/`: `src/FE/src/app/modules/nong-nghiep/shared/components/repeat-rows/repeat-rows.component.html` — `data-role="add-row"`; `src/FE/src/app/modules/nong-nghiep/shared/components/file-attachments/file-attachments.component.html` — `data-role="choose-files"` | Hai khối chưa thành component Core (*Cần chốt chung* 6). Khối K6 chưa màn danh mục nào khai (không `*.screen.ts` nào đặt `files:`) vì chưa có hợp đồng tải tệp cho danh mục (*Cần chốt chung* 7): xem 45, 46, 47 |
| K8: hộp xem `Descriptions` hai cột, nhóm *Thông tin hệ thống*, focus vào chính hộp: `src/FE/src/app/modules/nong-nghiep/shared/catalog/components/catalog-detail/catalog-detail.component.html` — `<dl coreDescriptions [columns]="2">`; `src/FE/src/app/modules/nong-nghiep/shared/catalog/components/catalog-detail/catalog-detail.component.html` — `initialFocus="container"` | **Lệch:** hộp xem luôn `size="lg"`; K8 nói `lg` khi có bảng con, `md` khi không (45, 46, 47 ghi `md` cho nhiều màn). Chờ người dùng chọn bên |
| K9: xoá bằng hộp `danger`, "đang được dùng" qua cờ `MAN_TU_HIEN_LOI`: `src/FE/src/app/modules/nong-nghiep/shared/catalog/pages/catalog-list/catalog-list.page.html` — `severity="danger"`; `src/FE/src/app/modules/nong-nghiep/shared/catalog/state/catalog-delete.store.ts` — `inUse.message`; `src/FE/src/app/modules/nong-nghiep/shared/catalog/services/catalog-api.service.ts` — `MAN_TU_HIEN_LOI` | — |
| K10: hộp *Thêm từ hệ thống* có `Segmented` hai mục và `ValueHelp` chọn nhiều: `src/FE/src/app/modules/nong-nghiep/shared/components/library-dialog/library-dialog.component.html` — `<core-segmented`; `src/FE/src/app/modules/nong-nghiep/shared/components/library-dialog/library-dialog.component.html` — `<core-value-help` | **Lệch:** `ValueHelp` chạy `searchMode="server"`, `[debounce]="250"`, có `[total]`; K10 nói `searchMode="local"`, máy chủ trả toàn bộ, `limit` 200. Chờ người dùng chọn bên |
| K11: hộp nhập nhận `.xlsx`, `.csv`, nút Nhập chỉ khi có cả quyền Nhập và Thêm: `src/FE/src/app/modules/nong-nghiep/shared/catalog/pages/catalog-list/catalog-list.page.ts` — `const IMPORT_EXTENSIONS: readonly string[] = ['.xlsx', '.csv'];`; `src/FE/src/app/modules/nong-nghiep/shared/catalog/pages/catalog-list/catalog-list.page.ts` — `chung.thanhCongCu.nhap` | — |
| K15: câu chữ chung đã có khoá: `src/FE/public/i18n-app/vi.json` — `"luuVaTaoMoi": "Lưu và tạo mới"`; `src/FE/public/i18n-app/vi.json` — `"suaTuChiTiet": "Sửa…"` | Câu chữ của tệp đã duyệt 2026-12-04 (tiền tố chờ duyệt đã gỡ); K12 (trạng thái), K13 (responsive), K14 (mã lỗi → chỗ hiện): chưa đối chiếu trên bản chạy |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Tệp này là **chủ của mọi thứ mà các màn danh mục Pha 1 dùng chung**: khung menu, bố cục danh sách, hộp thêm/sửa, trang form dài, khối dòng lặp, khối tệp đính kèm, hộp xem chỉ đọc, xoá, *Thêm từ hệ thống*, nhập/xuất, trạng thái, responsive, mã lỗi, câu chữ mẫu, phân quyền theo nút. Các tệp theo nhóm màn chỉ nêu **khác biệt**: cột, trường form, ràng buộc, nơi dùng, quyền.

| Tệp | Gồm |
| --- | --- |
| Tệp này | Khuôn chung và khung menu |
| [45-nong-nghiep-danh-muc-nuoi-trong.md](./45-nong-nghiep-danh-muc-nuoi-trong.md) | Nhóm nuôi trồng · Loài cây trồng · Sản phẩm nông nghiệp · Giống cây trồng |
| [46-nong-nghiep-danh-muc-vat-tu.md](./46-nong-nghiep-danh-muc-vat-tu.md) | Hoạt chất / thành phần · Thuốc bảo vệ thực vật · Phân bón · Thiết bị – dụng cụ · Doanh nghiệp vật tư đầu vào |
| [47-nong-nghiep-danh-muc-dich-benh.md](./47-nong-nghiep-danh-muc-dich-benh.md) | Dịch bệnh, dịch hại · Tác nhân gây hại · Vị trí gây bệnh |
| [48-nong-nghiep-ngan-hang-gia.md](./48-nong-nghiep-ngan-hang-gia.md) | Ngân hàng giá |
| [49-nong-nghiep-nhom-san-xuat.md](./49-nong-nghiep-nhom-san-xuat.md) | Nhóm sản xuất (danh sách, chi tiết thẻ số + ba tab, form) · tab Ban quản lý · khối địa chỉ Tỉnh → Xã |
| [50-nong-nghiep-nong-ho-vuon.md](./50-nong-nghiep-nong-ho-vuon.md) | Nông hộ (danh sách, chi tiết, form, liên kết tài khoản) · Vườn · loại tài khoản và đối tượng (không có màn) |
| [51-nong-nghiep-ho-so-nong-ho-cua-toi.md](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md) | Màn của tài khoản Nông hộ: hồ sơ của mình và phạm vi dữ liệu |

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn
> **Quyền:** mục *Quyền* của từng tệp menu `spec/nong-nghiep/<menu>/business-rules.md` — cơ chế ẩn nút theo `CH-BR-08` ở [`README.md`](../../../spec/nong-nghiep/README.md) §4. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ của cả bộ:** [`spec/nong-nghiep/README.md`](../../../spec/nong-nghiep/README.md) (bản đồ menu §3, luật chung `CH-BR-01…14` và thông báo `CH-TB-01…17` §4, giả định §7, quyết định §8, bàn giao §9) và `business-rules.md` của từng menu Pha 1. Chưa menu nào có `ui-spec.md`; dữ liệu hiện và thao tác lấy thẳng từ các tệp đó, chỗ không đủ để quyết giao diện ghi ở *Cần chốt*. Ảnh màn hệ thống VNPT Green chỉ để tham khảo bố cục, không chép thương hiệu, tên màu hay hình vẽ.

**Thuật ngữ.** Lĩnh vực **Trồng trọt**: gọi là **vườn**, không "vườn, ao, chuồng" (người dùng chốt 28/11/2026); menu, cột, câu chữ, khoá dịch đều nói *vườn*. Khoá tài nguyên (`plots`) và tên tệp nghiệp vụ (`vuon-ao-chuong`) giữ nguyên, không đổi theo.

**Tên không gian dịch.** Khoá màn là `nongNghiep.<tài-nguyên>.*`, đoạn tài nguyên là tiếng Anh camelCase trùng khoá tài nguyên của quyền: `cropGroups`, `cropSpecies`, `agriProducts`, `cropVarieties`, `activeIngredients`, `pesticides`, `fertilizers`, `equipment`, `diseases`, `pathogens`, `diseaseLocations`, `priceBank`, `inputSuppliers`, `productionGroups`, `managementBoards`, `households`, `plots` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §5.3; khoá của module thuộc tầng dự án, `public/i18n-app/vi.json` — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) §2.3). Câu **giống hệt ở nhiều màn** khai **một lần** ở `nongNghiep.chung.*` (ngoại lệ có chủ đích so với quy tắc mỗi tài nguyên một nhóm khoá): Nguồn dữ liệu, Trạng thái, hộp *Thêm từ hệ thống*, dòng lặp, tệp đính kèm, địa chỉ, nhóm *Thông tin hệ thống*, lỗi chung. Khoá `menu.<code>` và `permission.<code>` mang đúng dạng backend gửi; `backend-expert` đặt đúng chuỗi ở script seed.

---

## Khung menu Pha 1

Mỗi nhóm là một mục cha có icon `folder`; con xếp theo thứ tự bước ở [`README.md`](../../../spec/nong-nghiep/README.md) §3, **trừ** Giống cây trồng và Doanh nghiệp vật tư đầu vào: đứng ở nhóm *Danh mục vật tư* (`business-rules.md` ghi *Phân loại* nhóm đó), nên lệch số bước của README (4 và 13) — quyết định của `design-expert`, *Cần chốt chung* 1. Đường dẫn là `/nong-nghiep/<khoá-tài-nguyên>`; khoá nhãn `menu.nong-nghiep-<khoá-tài-nguyên>`; nhóm cha `menu.nong-nghiep-<nhóm>`. Icon lấy từ bảng icon Core ([Icons.md](../Icons.md) §5), **không thêm icon** — hình còn gượng ghi ở *Cần chốt chung* 2.

| Nhóm (khoá nhãn) | Mục menu | Đường dẫn | Icon | Khoá nhãn menu |
| --- | --- | --- | --- | --- |
| Danh mục nông nghiệp (`menu.nong-nghiep-agri-catalog`) | Nhóm nuôi trồng | `/nong-nghiep/crop-groups` | `tree` | `menu.nong-nghiep-crop-groups` |
| | Loài cây trồng | `/nong-nghiep/crop-species` | `tags` | `menu.nong-nghiep-crop-species` |
| | Sản phẩm nông nghiệp | `/nong-nghiep/agri-products` | `product` | `menu.nong-nghiep-agri-products` |
| Danh mục vật tư (`menu.nong-nghiep-input-catalog`) | Giống cây trồng | `/nong-nghiep/crop-varieties` | `tag` | `menu.nong-nghiep-crop-varieties` |
| | Hoạt chất / thành phần | `/nong-nghiep/active-ingredients` | `puzzle` | `menu.nong-nghiep-active-ingredients` |
| | Thuốc bảo vệ thực vật | `/nong-nghiep/pesticides` | `shield` | `menu.nong-nghiep-pesticides` |
| | Phân bón | `/nong-nghiep/fertilizers` | `dimension` | `menu.nong-nghiep-fertilizers` |
| | Thiết bị – dụng cụ | `/nong-nghiep/equipment` | `wrench` | `menu.nong-nghiep-equipment` |
| | Doanh nghiệp vật tư đầu vào | `/nong-nghiep/input-suppliers` | `building` | `menu.nong-nghiep-input-suppliers` |
| Danh mục dịch bệnh, dịch hại (`menu.nong-nghiep-disease-catalog`) | Dịch bệnh, dịch hại | `/nong-nghiep/diseases` | `electrocardiogram` | `menu.nong-nghiep-diseases` |
| | Tác nhân gây hại | `/nong-nghiep/pathogens` | `goal` | `menu.nong-nghiep-pathogens` |
| | Vị trí gây bệnh | `/nong-nghiep/disease-locations` | `map-fill` | `menu.nong-nghiep-disease-locations` |
| Danh mục khác (`menu.nong-nghiep-other-catalog`) | Ngân hàng giá | `/nong-nghiep/price-bank` | `money-bills` | `menu.nong-nghiep-price-bank` |
| Vận hành sản xuất (`menu.nong-nghiep-production`) | Nhóm sản xuất | `/nong-nghiep/production-groups` | `people-connected` | `menu.nong-nghiep-production-groups` |
| | Nông hộ | `/nong-nghiep/households` | `business-card` | `menu.nong-nghiep-households` |
| | Vườn | `/nong-nghiep/plots` | `map-2` | `menu.nong-nghiep-plots` |

Không có mục menu cho: *Ban quản lý* (là tab của chi tiết nhóm sản xuất, [49](./49-nong-nghiep-nhom-san-xuat.md)), *Địa chỉ hành chính* (dữ liệu trong mã module, không màn), *Loại tài khoản / đối tượng* (đã bỏ, [50](./50-nong-nghiep-nong-ho-vuon.md)). Thiếu quyền `read` của một tài nguyên thì không thấy mục menu và địa chỉ màn bị chặn (`CH-BR-08`); nhóm cha không còn con nhìn thấy thì không vẽ.

---

## Khuôn chung của các màn danh mục

### K1. Bố cục danh sách

Theo [ListScreen.md](../Templates/ListScreen.md): sáu vùng, một khối `DataGrid`, chỉ thân lưới cuộn, focus vào ô tìm lúc mở màn. Ba lựa chọn của bộ màn này, vì danh mục ít thay đổi và nghiệp vụ không đòi (ListScreen §3):

- **Không chế độ xem** ([ViewManager.md](../Components/ViewManager.md)) và **không Cài đặt bảng**: mọi cột luôn hiện.
- **Không cột chọn, không hành động hàng loạt**: nghiệp vụ chỉ xoá từng bản ghi. Nhập tệp và *Thêm từ hệ thống* (chọn nhiều) nằm ở hộp riêng, không cần cột chọn của lưới.
- **Không dải `Alert`, không dải tổng.**

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — màn danh sách lấp đúng chiều cao nên main không cuộn (ListScreen.md §4)
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút (nút chính ở Toolbar)
      - khối danh sách = core-data-grid fill — một khung chỉ bóng
        - Toolbar placement="attached"
          - nhóm trái: ô tìm (config.search, áp ngay khi gõ) · nút "Bộ lọc" + chip (mọi màn có ít nhất Nguồn dữ liệu và Trạng thái)
          - nhóm phải: Nhập (config.import, chỉ icon; chỉ màn có nhập và chỉ khi có cả quyền Nhập và Thêm) · Xuất (config.export, chỉ icon; chỉ màn có xuất)
                       · nút "…" mang liên kết phụ "Thêm từ hệ thống…" (config.links; chỉ màn có và chỉ khi có quyền, K10)
                       · vạch ngăn · nút chính Button primary "Thêm mới" icon `add`
        - vùng cuộn — thẻ <table> thật; cột Mã ghim trái (định danh), cột hành động ghim phải; hàng một dòng, chữ dài cắt "…" kèm MỘT Tooltip uỷ quyền cho cả thân; không rowClick
        - emptyTemplate — EmptyState cỡ md, hai ca (K11)
        - errorTemplate — EmptyState error cỡ md, nút "Thử lại"
        - Pagination — do DataGrid ghép: cỡ trang 20 · 50 · 100 (mặc định 20), dòng "a–b / N"
  - lớp nổi (tầng 5) — Dialog xem (K8), Dialog form (K3), Dialog xác nhận xoá và thông báo "đang được dùng" (K9), Dialog *Thêm từ hệ thống* (K10), Dialog nhập tệp (K11), Toast
```

**Cột chung.** Theo thứ tự: **Mã** (định danh, ghim trái, sắp xếp được) · **Tên** (`grow`, sắp xếp được) · các cột riêng của màn (chữ thuần, không sắp xếp) · **Nguồn dữ liệu** (`core-tag`; chỉ màn có nguồn) · **Trạng thái** (`core-tag`) · cột hành động (K2). Không cột **STT**: số thứ tự theo trang đổi theo sắp xếp và không mang thông tin; tệp nghiệp vụ liệt kê STT trong `AC-01.1` — *Cần chốt chung* 3. Tông `core-tag` ([Tag.md](../Components/Tag.md)): Trạng thái *Hoạt động* `success`, *Ngừng hoạt động* `none`; Nguồn *Doanh nghiệp* `none`, *DN kế thừa* `info` (phân biệt bằng chữ lẫn tông, không chỉ màu). Ô trống hiện "—" (`coreText`, [Format.md](../Components/Format.md)); ngày `coreDate`; tiền `coreMoney` với `display: 'none'` khi đơn vị đã ở tiêu đề cột; số có đơn vị `coreUnit`.

**Bộ lọc.** Panel `core-filter` ([Filter.md](../Components/Filter.md)): mọi trường là `FormField` có nhãn thật; điều kiện áp bằng nút *Áp dụng*, ô tìm áp ngay (ListScreen §3 điều 6). Màn nào có Nguồn dữ liệu thì có trường **Nguồn dữ liệu** (hai giá trị, chọn nhiều, HOẶC) và **Trạng thái** (hai giá trị); trường riêng khai ở tệp màn. Chip cho mọi điều kiện đang bật; không chip đơn vị (ListScreen §3 điều 2). Màn không có trường lọc ngoài Trạng thái vẫn có nút Bộ lọc vì từ 1 trường lọc là bắt buộc.

**Tìm.** Một ô, tìm theo Mã **hoặc** Tên (`CH-BR-09`), khớp một phần, không phân biệt hoa thường và dấu; màn nào khớp thêm cột khác thì khai ở tệp màn. Máy chủ so khớp.

**Mặc định và URL.** Sắp xếp **Mã tăng dần** (*Cần chốt chung* 4), cỡ trang 20, không bộ lọc bật sẵn. Trạng thái lưới trên URL do `ListStateStore` giữ như màn Core: `page`, `pageSize`, `sortBy`, `sortDescending`, `searchText`; tham số lọc mang tên dây của card hợp đồng endpoint danh sách (chưa có — việc của `backend-expert`, [`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7); giá trị mặc định không lên URL; đổi tìm, lọc, sắp xếp hay cỡ trang thì về trang 1.

### K2. Cột hành động

Cột ghim phải, **luôn hiện**, ba nút chỉ-icon `ghost` ([Button.md](../Components/Button.md)) xếp trái sang phải, mỗi nút có `aria-label` nói hành động kèm tên dòng và `coreTooltip`:

- `show` (hình mắt) — mở hộp xem chỉ đọc (K8);
- `edit` — mở form Sửa (hộp, K3; hoặc trang riêng, K4 — tệp màn nói dùng loại nào);
- `delete` — mở hộp xác nhận xoá (K9). Ở **nông hộ và vườn**, nút thứ ba là `overflow` (menu `…`) vì có thêm hành động (ngừng hoạt động, loại bỏ khỏi nhóm — [50](./50-nong-nghiep-nong-ho-vuon.md)).

Thiếu quyền của nút nào thì **không vẽ** nút đó. Nút `show` cần quyền Xem — đúng quyền để vào màn — nên cột hành động luôn có. Không nút tràn thêm, không `rowClick`. Bề rộng cột đủ cho ba nút: token `--core-data-grid-actions-width` mặc định thấp hơn mức cần (đã đo ở một màn danh mục khác của repo, người dùng chốt gán lại token ở stylesheet **của màn**, không đổi token chung — [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §3.7); bộ màn này làm cùng cách, giá trị đo lại khi dựng — *Cần chốt chung* 5. Ngừng hoạt động của danh mục làm bằng ô **Hoạt động** trong form Sửa (`CH-BR-02`), không có nút riêng.

### K3. Hộp thêm / sửa (form ngắn)

Dùng khi form **dưới chín ô nhập** và **không có bảng con nhiều cột** ([Dialog.md](../Components/Dialog.md): form dài sang trang riêng). `Dialog` cỡ `md` (`lg` khi có khối dòng lặp ba cột trở xuống, K5), thân bọc `<form>`; nút chính `type="submit"` gắn `form` nên Enter trong ô một dòng gửi form. Thân dùng `core-grid` hai cột theo bề rộng của chính nó, về một cột khi hộp hẹp ([Layout.md](../Components/Layout.md)); ô một dòng dùng `FormField` có nhãn thật, ô nhiều dòng là `textarea[coreInput]` kèm bộ đếm.

- **Chân** dồn phải: [Huỷ] (`secondary`) rồi [Lưu] (`primary`, ngoài cùng phải); form Thêm có thêm **[Lưu và tạo mới]** (`secondary`, đứng giữa) — chỉ ở hộp Thêm (`NNT-AC-02.11`: lưu rồi mở form trống). Nhãn `chung.huy`, `chung.luu`; [Lưu và tạo mới] khai ở `nongNghiep.chung.hanhDong.luuVaTaoMoi`.
- **Focus lúc mở:** ô nhập đầu tiên; khi đóng, focus về nút đã mở hộp (Thêm mới ở Toolbar, hay nút `edit` của dòng).
- **Đóng:** `Esc` và [Huỷ]; bấm nền không đóng. Form chưa đổi thì đóng ngay; đã đổi (`dirty`) thì hộp ở lại và màn mở hộp xác nhận mức `ask` với chữ chung `chung.roiBieuMau.*` — "ở lại hay bỏ" của `CH-TB-08`.
- **Đang lưu:** [Lưu] `loading`, [Huỷ] `disabled`, `loadingBlocksClose` bật; bấm lặp chỉ gửi một lần.
- **Kiểm tra dữ liệu:** lỗi dưới từng ô (icon cộng chữ, không chỉ viền đỏ) khi rời ô đã chạm và khi bấm [Lưu]; bấm [Lưu] không hợp lệ thì không gửi và focus về ô lỗi đầu. Lỗi từ máy chủ (mã trùng, ràng buộc) gắn vào đúng ô và biến mất khi người dùng sửa ô đó. Ô chữ đặt `maxlength` bằng độ dài cột ở mục *Dữ liệu* của tệp menu (khởi điểm, chốt khi thi công — P1-Q12).
- **Lưu xong:** hộp đóng, toast `success`, danh sách tải lại — thêm thì về trang 1, sửa thì giữ trang đang xem. Với [Lưu và tạo mới]: danh sách tải lại, hộp **không đóng** mà đổi về form Thêm trống (giữ giá trị ô phân loại chính, không giữ ô nào khác), focus vào ô đầu.
- **Ô Hoạt động:** `Checkbox` có nhãn "Hoạt động", **tick sẵn** ở form Thêm (`CH-BR-02`), đứng ô cuối trước chân. Dùng `Checkbox`, không `Switch`: hiệu lực sau khi Lưu ([Checkbox.md](../Components/Checkbox.md), [Switch.md](../Components/Switch.md)).
- **Bản ghi *DN kế thừa* sửa như bản tự tạo** (`CH-BR-04`): không ô nào bị khoá vì nguồn; Nguồn dữ liệu không là ô của form.

### K4. Trang form riêng (form dài)

Dùng khi form từ **chín ô nhập** trở lên **hoặc** có bảng con nhiều cột ([ListScreen.md](../Templates/ListScreen.md) §2: form dài sang trang riêng, không ngăn kéo). `ObjectPage` ở chế độ sửa/tạo ([ObjectPage.md](../Components/ObjectPage.md)), `navigation="anchors"`, kèm thanh chân `[coreObjectPageFooter]`:

```text
- Khung ứng dụng
  - main — cuộn theo nội dung (không phải màn danh sách)
    - PageHeader — đường dẫn "<Danh mục> / Thêm mới" hay "<Danh mục> / <Tên>" (đường dẫn quay về danh sách giữ nguyên bộ lọc), tiêu đề "Thêm <đối tượng>" · "Sửa <đối tượng>"
    - core-object-page navigation="anchors" — không header tóm tắt; mỗi nhóm trường là một core-object-page-section có tiêu đề
      - section "Thông tin cơ bản" — core-grid hai cột (một cột khi hẹp); FormField có nhãn thật
      - section … — theo tệp màn (bảng con K5, tệp đính kèm K6, địa chỉ [49])
      - [coreObjectPageFooter] — [Huỷ] (secondary) · [Lưu] (primary, ngoài cùng phải); form Thêm thêm [Lưu và tạo mới]
```

Đóng trang khi còn thay đổi chưa lưu: `unsavedChangesGuard` như màn Hồ sơ cá nhân và Chi tiết người dùng của Core (mở hộp xác nhận `chung.roiBieuMau.*`). Lưu xong về **danh sách** (giữ trạng thái lưới trên URL) và hiện toast; [Lưu và tạo mới] ở lại trang, làm trắng form. Lỗi máy chủ gắn vào ô; lỗi cả form (xung đột `CORE.CONCURRENCY.CONFLICT`) hiện `Alert` `warning` ở đầu trang. Đường dẫn: `/nong-nghiep/<tài-nguyên>/new` và `/nong-nghiep/<tài-nguyên>/:id/edit`. Mở `:id/edit` của bản ghi đã xoá hay ngoài phạm vi thì như bản ghi không tồn tại (K12).

### K5. Khối dòng lặp (bảng con trong form)

Dùng cho các bảng con của form: giai đoạn sinh trưởng (Loài), dòng sản phẩm (Sản phẩm, khi Thêm), hoạt chất và đối tượng phòng trừ (Thuốc), thành phần (Phân bón). **Không có component lưới sửa tại chỗ** (component lưới sửa tại chỗ `EditableGrid` đã rút khỏi danh sách component), nên khối này là **một bố cục ghép của màn** từ component có sẵn, không component mới — *Cần chốt chung* 6 hỏi có nên nâng thành component Core.

- Khung: `<fieldset>` (`role="group"`, tên là `legend` của khối) chứa danh sách `<ul>`; mỗi dòng là một `<li>` `role="group"` có `aria-label` "<tên khối> <n>" (`nongNghiep.chung.dongLap.nhanDong`).
- Mỗi dòng: `core-grid` các `FormField` **có nhãn thật nhìn thấy** (nhãn lặp ở mỗi dòng — không nhãn ẩn, không tiêu đề cột dùng chung, vì ô là trường form thật chứ không là ô bảng) và một nút cuối dòng **`Button` chỉ icon `delete`** (ghost, `aria-label` "Xoá dòng {{n}}"). Khe giữa các dòng `--core-space-gap-lg`.
- Dưới danh sách: `Button` `secondary` có icon `add` "Thêm dòng" (nhãn riêng của khối nếu cần, ví dụ "Thêm giai đoạn"). **Thêm dòng** đặt focus vào ô đầu của dòng mới; **xoá dòng** đưa focus vào ô đầu của dòng kế (không còn dòng nào thì về nút "Thêm dòng") và đọc lên "Đã xoá dòng {{n}}" qua vùng `aria-live="polite"`.
- Khối **không bắt buộc có dòng** trừ khi tệp màn nói khác; 0 dòng hiện chữ phụ `nongNghiep.chung.dongLap.trong` ("Chưa có dòng nào.") thay danh sách, không `EmptyState`.
- Dòng sai chỉ hiện lỗi dưới ô sai **của dòng đó** (`CH-TB-04 chỉ dòng`); bấm [Lưu] có dòng sai thì focus vào ô sai đầu tiên theo thứ tự dòng.
- Thứ tự dòng là thứ tự thêm (`LCT-BR-05`); không kéo thả ở bản đầu.
- Ô chọn trong dòng (Hoạt chất, Loài…) là `Combobox` ([K7](#k7-ô-chọn)); một giá trị không lặp hai dòng thì ô chọn **loại bỏ giá trị đã chọn ở dòng khác** khỏi danh sách, chứ không báo lỗi sau.

### K6. Khối tệp đính kèm (hình ảnh, tài liệu)

Component chọn tệp `FileUpload` đã rút khỏi danh sách component nên **chưa có component chọn nhiều tệp**; khối này ghép từ `Button`, `Icon`, `FormField` và `<input type="file">` thật, theo cùng luật truy cập mà hộp nhập tệp của Core đã dùng ([ImportDialog.md](../Components/ImportDialog.md) mục *Ô chọn tệp*): `<input type="file" multiple>` ẩn về hình nhưng **không** `display: none`, `tabindex="-1"`; điểm dừng là `<button type="button">` **"Chọn tệp…"** (mở hộp chọn tệp của hệ điều hành; nhãn có `…` vì mở việc cần nhập thêm). Đây cũng là *Cần chốt chung* 6.

- Khối nằm trong `FormField` (nhãn "Hình ảnh" hay "Tài liệu đính kèm", hướng dẫn nêu **định dạng và cỡ tối đa**: ảnh `jpg`, `jpeg`, `png`; tài liệu `pdf`; mỗi tệp tối đa 50 MB — `GCT-BR-03`, `DBH-BR-04`; hướng dẫn là `hint` của field, ở lại khi có lỗi).
- Dưới nút: danh sách tệp đã chọn, mỗi hàng một tệp — biểu tượng `document`, **tên tệp**, dung lượng (`coreFileSize`), nút `Button` chỉ icon `delete` "Gỡ {{tên}}". Không xem trước ảnh ở bản đầu (hàng chữ thuần).
- Chọn tệp sai định dạng hay quá cỡ: **tệp đó** bị từ chối, hiện lỗi dưới khối nêu tên tệp và lý do (`nongNghiep.chung.tep.loi*`); các tệp hợp lệ khác vẫn nhận.
- Tệp **bắt buộc** (nhóm sản xuất: ≥ 1 ảnh) thì `required` kèm dấu; thiếu thì `CH-TB-04` đúng khối.
- Form Sửa hiện tệp đã có (tên, dung lượng, nút Gỡ); gỡ rồi Lưu mới xoá thật. Với chứng từ kho và phiếu thu mua, tệp **chỉ tải lên lúc bấm Lưu** theo thẻ [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §2 — *Cần chốt chung* 7; màn danh mục dùng K6 chưa có thẻ.
- Hộp xem (K8) hiện tệp là **liên kết** (`<a target="_blank" rel="noopener">`) với tên tệp và dung lượng; không có trình xem ảnh ở bản đầu.

### K7. Ô chọn

- **Danh sách cố định ngắn (đến mười lăm giá trị)** — đơn vị tính, phân loại, hình thức lưu hành, tình trạng kiểm soát, nhóm tác nhân, danh mục pháp lý, giới tính: `select[coreInput]` trong `FormField` ([FormField.md](../Components/FormField.md)). Giá trị là hằng số của module, nhãn tiếng Việt do khoá dịch (`P1-Q13`, `P1-Q14`).
- **Danh sách theo dữ liệu hoặc dài** — nhóm, loài, doanh nghiệp, hoạt chất, dịch bệnh, nông hộ, người dùng, tỉnh, xã, tiêu chuẩn, nước xuất xứ, phân loại thuốc (mười ba giá trị nhưng nhiều chữ dài, nên dùng gõ để lọc): `Combobox` ([Combobox.md](../Components/Combobox.md)), gõ để lọc không phân biệt dấu, `clearable` khi ô không bắt buộc. Không `valueHelp` ở bản đầu (danh sách vài trăm mục trở xuống).
- **Ô phụ thuộc** (loài theo nhóm, xã theo tỉnh, phân loại theo nhóm vật tư): ô con `disabled` khi chưa chọn ô cha, kèm hướng dẫn `nongNghiep.chung.chon.chonTruoc` ("Chọn {{truongCha}} trước."); **đổi ô cha thì xoá giá trị ô con** và đọc lên qua `aria-live` "Đã xoá {{truongCon}} vì đổi {{truongCha}}". Ô con chưa chọn cha mà mở thì chữ "Không có dữ liệu" (`chung.khongCoDuLieu`).
- **Chỉ liệt kê bản ghi *Hoạt động*** (`CH-BR-02`): ô chọn ở form thêm mới không hiện bản ghi Ngừng hoạt động. Form **Sửa** một bản ghi đang trỏ tới bản ghi đã ngừng thì ô vẫn hiện giá trị cũ (chữ kèm tag "Ngừng hoạt động", `nongNghiep.chung.trangThai.inactive`) để người dùng thấy và đổi được, nhưng danh sách thả xuống không có bản ngừng khác.
- **Ô chỉ có một giá trị chọn được** (Lĩnh vực `Trồng trọt`): vẫn là `select` có đúng một mục, **chọn sẵn** và không `disabled` (nghiệp vụ gọi là ô chọn; hai giá trị còn lại chừa cho chăn nuôi, thuỷ sản — P1-Q05). *Cần chốt chung* 8.

### K8. Hộp xem chỉ đọc

Mở từ nút `show` (K2). Màn đọc **một** bản ghi bằng endpoint chi tiết sẵn có (card hợp đồng của `backend-expert`), trong lúc chờ nút `show` của dòng đó `loading`; có dữ liệu mới mở hộp; bản ghi đã xoá thì **không mở** hộp, lỗi không tìm thấy đi đường chung của interceptor và danh sách tải lại (`CH-TB-11`).

- `Dialog` cỡ `lg` (có bảng con) hay `md` (không có), thân là `Descriptions` ([Descriptions.md](../Components/Descriptions.md)) `columns="2"`, **không** phải `FormField` `readonly`: nhãn đứng trên giá trị, chữ chọn được để chép. Thứ tự mục và nhãn mục theo các ô của form Sửa (`form.field.*`, không khoá nhãn thứ hai); ô span cả hàng của form thì mục `full`; mô tả, ghi chú dài `full` + `multiline`.
- **Mục luôn hiện, đứng cuối nhóm trường:** Nguồn dữ liệu (`core-tag` như lưới) và Trạng thái (`core-tag`). Rồi nhóm **Thông tin hệ thống** (tiêu đề nhóm kiểu `--core-typography-heading-sm-*`, khe giữa hai nhóm `--core-space-gap-lg`): Ngày tạo, Người tạo, Ngày sửa cuối, Người sửa cuối (`CH-BR-12`; ngày bằng `coreDate { time: true }`; trống → "—").
- **Bảng con** (giai đoạn, hoạt chất, đối tượng phòng trừ, thành phần): một khối riêng dưới nhóm trường, tiêu đề khối + `<table>` gốc cùng lớp `coreTable` ([Table.md](../Components/Table.md)) có `<caption>` ẩn thị giác; 0 dòng hiện "Không có dữ liệu" (`chung.khongCoDuLieu`). **Tệp đính kèm**: liên kết (K6).
- Giá trị trống là "—", không bao giờ `null`, `undefined`, `0` trần (riêng số lượng thật bằng 0 hiện 0).
- **Chân:** [Đóng] (`secondary`, `chung.dong`) rồi [Sửa…] (`primary`, ngoài cùng phải) — **chỉ vẽ khi có quyền Sửa**; thiếu thì chân chỉ có [Đóng]. Không [Lưu]. [Sửa…] **đóng hộp xem rồi mở form Sửa** của màn (hộp K3 hay trang K4), không đổi nội dung tại chỗ: hai hộp khác cỡ và form trang riêng không chung khung — khác cách một màn danh mục khác của repo chuyển Xem → Sửa trong cùng hộp, vì ở đây một phần form là trang riêng. Huỷ ở form Sửa đóng hẳn, focus về nút `edit` của dòng.
- **Accessibility:** `role="dialog"`, tên là tiêu đề hộp; focus lúc mở vào **chính hộp** (`initialFocus="container"`, `tabindex="-1"`) vì thân không có ô nhập; Tab: bảng con (nếu cuộn được) → liên kết tệp → [Đóng] → [Sửa…]; nhãn là `dt`, giá trị là `dd` (Descriptions mục *Accessibility*); tag đọc bằng chữ. `Esc` và [Đóng] đóng hộp, không hỏi bỏ thay đổi; bấm nền không đóng; focus về nút `show` của dòng.
- **Trạng thái:** `loading` nằm ở nút `show` trước khi hộp mở; không trạng thái tải trong hộp. `error`: bản ghi không còn thì hộp không mở. `empty`: một giá trị trống là "—", không phải trạng thái hộp. Hộp là lớp nổi nên không đổi kích thước hay vị trí khối danh sách.

### K9. Xoá, "đang được dùng"

**Hộp xác nhận xoá** (`CH-TB-05`) — `DialogService.confirm` mức `danger`: tiêu đề nêu đối tượng và tên, mô tả nêu hậu quả; chân [Huỷ] rồi [Xoá] (`danger`, nền đặc); focus lúc mở vào Huỷ; `Esc` = Huỷ; bấm nền không đóng. Đang xoá: [Xoá] `loading`, [Huỷ] `disabled`. Xoá xong: toast `success`, danh sách tải lại giữ trang; trang vượt trang cuối thì lùi về trang cuối còn dòng. Xoá là xoá mềm (`CH-BR-07`).

**Không xoá được vì đang được dùng** (`CH-TB-06`): máy chủ từ chối, màn mở **hộp thông báo** mức `warning` (`DialogService.notify`), một nút "Đã hiểu" (`chung.daHieu`). Lý do chọn hộp thay toast: câu phải nêu dùng ở đâu và gợi ý cách thay thế, người dùng cần đọc hết. Request xoá mang cờ `MAN_TU_HIEN_LOI` ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §1). Hộp gồm tiêu đề, một câu nêu tên, các dòng *nơi dùng* (mỗi nơi một dòng, **bỏ dòng có số 0**), một câu gợi ý "chuyển sang Ngừng hoạt động" (`nongNghiep.chung.inUse.hint`). Nơi dùng của từng màn nằm ở tệp màn; **nơi dùng của pha sau** (mùa vụ, kho, phiếu…) do tệp màn thêm dòng khi BA pha đó khai — Pha 1 chỉ vẽ nơi dùng đã có thật.

**Ngừng hoạt động** (`CH-BR-02`) làm bằng ô *Hoạt động* của form Sửa; không hộp riêng, không xác nhận. Với **nông hộ và vườn** có menu `…` (có hộp xác nhận mức `warning` vì ảnh hưởng số liệu nhóm — [50](./50-nong-nghiep-nong-ho-vuon.md)).

### K10. Thêm từ hệ thống (chọn nhiều)

Chỉ màn có *Thêm từ hệ thống* (tệp màn nói) và **chỉ khi người dùng có cả `create` và `add-from-system`** (`CH-BR-08`). `Toolbar` chưa có nút phụ có nhãn ngoài Nhập và Xuất, nên lối vào là **liên kết phụ** `config.links` trong menu `…` ([Toolbar.md](../Components/Toolbar.md) mục *Menu `…` và liên kết phụ*): mục **"Thêm từ hệ thống…"** (`…` vì mở hộp cần chọn) trỏ tới tuyến con `/nong-nghiep/<tài-nguyên>/from-system`; tuyến con **mở hộp trên danh sách** và đóng hộp thì quay về tuyến danh sách giữ nguyên trạng thái lưới. Đường dẫn chia sẻ được, Back của trình duyệt đóng hộp. Trạng thái rỗng lần đầu (K11) có thêm nút `secondary` cùng nhãn — lối vào dễ thấy khi danh sách chưa có gì (`CH-TB-09`). Đề xuất mở rộng `Toolbar` để nút này hiện ngoài menu là *Cần chốt chung* 9.

```text
- Dialog lg — tiêu đề "Thêm {{đối tượng}} từ hệ thống"; thân là cột, khe --core-space-gap-lg
  - hàng lọc (core-inline, xuống dòng khi hẹp):
    - Segmented "Dữ liệu chưa thêm" · "Dữ liệu đã thêm" — mặc định chưa thêm (CH-BR-03)
    - Combobox lọc phân loại chính của màn (nhóm, phân loại…; chỉ màn có — tệp màn nói) clearable
  - ValueHelp multiple searchMode="local" — ô tìm theo mọi cột, cột Mã · Tên · (cột phụ ≤ hai) ; ô đánh dấu từng hàng; ô tiêu đề "Chọn tất cả kết quả đang hiện"; dòng "Đã chọn n"; nút "Bỏ chọn tất cả"
  - chân: [Huỷ] (secondary) · [Thêm] (primary, ngoài cùng phải) — vô hiệu khi chọn 0, có aria-describedby trỏ dòng "Đã chọn 0"
```

- **Dữ liệu** là thư viện danh mục mẫu trong mã module (`CH-BR-03`), máy chủ trả toàn bộ mục chưa/đã thêm của đơn vị; màn truyền cho `ValueHelp` sau khi áp hai bộ lọc. `ValueHelp` hiện tối đa `limit` hàng (mặc định 200) và nhắc gõ thêm để thu hẹp khi nhiều hơn ([ValueHelp.md](../Components/ValueHelp.md) mục API) — thư viện 446 loài chung đủ thu hẹp bằng bộ lọc và ô tìm. Khác nguồn: bỏ phân trang 10–100 dòng vì `ValueHelp` không lật trang (*Cần chốt chung* 10).
- **Đã thêm**: chọn bản ghi đã kế thừa — hàng hiện nhưng **không chọn được** (ô đánh dấu `disabled` kèm chữ phụ "Đã có trong đơn vị"); chế độ này để xem, [Thêm] luôn vô hiệu. Không có mục `disabled` mở rộng trong `ValueHelp` ("mục không chọn được thì lọc ra ở nguồn") nên ca *đã thêm* hiện bằng **bảng chỉ đọc** (không ô đánh dấu) — suy diễn, *Cần chốt chung* 10.
- **Lưu** = [Thêm]: gửi các khoá đã chọn, máy chủ sao chép vào đơn vị, nguồn *DN kế thừa*, trạng thái *Hoạt động* (`NNT-AC-04.1`). Đang gửi: [Thêm] `loading`, hộp không đóng được. Xong: đóng hộp, toast `success` "Đã thêm {{n}} {{đối tượng}} từ hệ thống.", danh sách tải lại về trang 1.
- **Trùng mã với bản tự thêm** (`CH-TB-12`): máy chủ trả lỗi theo mã; hộp ở lại, `Alert` `danger` đầu thân nêu mã trùng; các bản không trùng đã được thêm hay không là việc của hợp đồng (giao dịch tất cả hoặc không) — *Cần chốt chung* 11.
- **Hết bản để thêm** (`CH-TB-17`): bộ lọc *chưa thêm* không còn dòng → `EmptyState` cỡ gọn trong vùng của `ValueHelp` "Đơn vị đã có đủ {{đối tượng}} của hệ thống." (không nút).
- **Accessibility:** theo `ValueHelp` và `Dialog`; focus lúc mở vào ô tìm; `Segmented` là nhóm `radio` gốc; đóng thì focus về mục menu `…` đã mở (hay nút trạng thái rỗng).

### K11. Nhập và xuất

**Nhập** (`CH-BR-10`) theo luồng nhập dùng chung của Core ([ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md)): chọn tệp rồi bấm Nhập là **nhập ngay**; dòng đúng được ghi, dòng lỗi (kể cả **trùng mã**) không ghi và trả về tệp `.xlsx` có cột *Lỗi*; không bước kiểm trước. Màn chỉ khai cấu hình; nút, hộp, toast do [Toolbar.md](../Components/Toolbar.md) và [ImportDialog.md](../Components/ImportDialog.md) làm chủ.

- **Nút Nhập:** `config.import`, `display` mặc định `'icon'` (icon `upload`), nhóm phải, trước Xuất; dưới 980px gộp vào menu `…`. **Chỉ khi có cả `import` và `create`** (`CH-BR-08`); thiếu một thì không vẽ nút lẫn mục "Nhập…".
- **Hộp nhập** `ImportDialog` cỡ `md`, tiêu đề riêng của màn (`.import.title`), đuôi nhận `.xlsx`, `.csv`, không khai `limits` (mặc định của Core).
- **Cột tệp mẫu = các ô nhập của form Thêm** (trừ nguồn và trạng thái), theo thứ tự form; tiêu đề cột là nhãn ô của form (`form.field.*`, không khoá nhãn thứ hai) vào `presentation.labels`. **Chỉ ô vô hướng**: bảng con (K5) và tệp đính kèm (K6) **không có cột**, nhập xong người dùng sửa từng bản ghi — *Cần chốt chung* 12. Ô chọn theo dữ liệu (nhóm, loài, doanh nghiệp…) ghi bằng **mã** của bản ghi được chọn, vì tên không duy nhất; ô chọn danh sách cố định ghi bằng nhãn tiếng Việt. Cột của từng màn ở bảng *Tệp nhập* trong tệp màn.
- **Kết quả — câu của Core, màn không khai lại:** mọi dòng hợp lệ → toast `chung.nhapTep.daThem`; có dòng lỗi → toast cảnh báo `chung.nhapTep.ketQua` kèm nút `chung.nhapTep.taiDongLoi`; cột lạ → `chung.nhapTep.cotBoQua`; lỗi cả tệp (`CH-TB-16`) → dưới ô Tệp, hộp ở lại. Toast tự tắt sau mười giây; lưới tải lại giữ trang đang xem (như Core).

**Xuất** (`CH-BR-10`): `config.export`, icon `download`, chỉ icon, ẩn khi thiếu quyền Xuất, vô hiệu khi 0 dòng (lý do là câu chung của Toolbar). Xuất **đúng cái đang xem**: tìm, lọc, sắp xếp, mọi trang; cột = cột của bảng, nhãn tiếng Việt, ngày `dd/MM/yyyy` ([ListScreen.md](../Templates/ListScreen.md) §3 điều 5). Không `formats` (một định dạng mặc định), không `bySelection`. Việc của `backend-expert`: card hợp đồng endpoint xuất của từng tài nguyên.

### K12. Trạng thái chung

`DataGrid` giữ trạng thái trong biến `state`; không ca nào đổi kích thước hay vị trí khung lưới, Toolbar, Pagination.

- **mặc định** (`ready`): tối đa 20 dòng, Pagination báo tổng và số trang.
- **đang tải:** *lần đầu* — thân lưới trống cùng chiều cao vùng cuộn, tiêu đề cột giữ, `aria-busy`, hàng giữ chỗ chỉ hiện sau khoảng trễ LW14 ([Skeleton.md](../Components/Skeleton.md) mục *Thời gian*); không bao giờ hiện câu "chưa có" lúc này. *Các lần sau* — giữ dòng cũ, mờ, nút Pagination `aria-disabled`.
- **rỗng — chưa có bản ghi nào** (`CH-TB-09`): `EmptyState` `first-use` cỡ md; nút `primary` "Thêm mới" **và**, nếu màn có và người xem có quyền, nút `secondary` "Thêm từ hệ thống…" — chỉ khi có quyền; không quyền Thêm thì không nút nào.
- **rỗng — tìm hay lọc không ra** (`CH-TB-10`): `EmptyState` `no-results`, câu khác hẳn, chip và ô tìm vẫn hiện, nút `secondary` "Xoá tìm kiếm và bộ lọc". **Không** mời thêm mới.
- **lỗi:** `errorTemplate` — `EmptyState` `error` cỡ md, nút "Thử lại" (giữ trang đang xem), tiêu đề cột giữ, Pagination giữ khung và vô hiệu. 403, 429 theo đường chung của interceptor ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2).
- **kiểm tra dữ liệu:** ở danh sách không áp dụng — ô tìm nhận mọi ký tự; kiểm tra thuộc hộp form (K3) và trang form (K4).
- **sửa, xem bản ghi đã bị xoá hay ngoài phạm vi** (`CH-TB-11`): bản ghi không còn tồn tại; hộp xem không mở, hộp Sửa đóng sau khi người dùng đọc, trang `:id/edit` hiện `EmptyState` `error` "Bản ghi không còn tồn tại" kèm nút về danh sách; danh sách tải lại.

### K13. Responsive chung

Toolbar và Pagination tự gộp theo truy vấn **vùng chứa** của chúng ([Toolbar.md](../Components/Toolbar.md), [Pagination.md](../Components/Pagination.md) mục *Responsive*); cột *Hành vi* là suy diễn từ ngưỡng đó cộng bề rộng vùng nội dung của khung, chưa đo trên bản chạy.

| Khung nhìn | Hành vi |
| --- | --- |
| 1440 | Dải điều hướng mở đủ. Toolbar một hàng đủ nhóm. Mọi cột hiện vừa khung; cột Tên lấp phần dư |
| 1024 | Dải điều hướng tự thu hẹp dưới `$bp-nav` ([DESIGN.md](../DESIGN.md) §6.3). Nhập và Xuất gộp vào menu `…` (mục "Nhập…"), chung menu với liên kết "Thêm từ hệ thống…"; ô tìm, Bộ lọc, "Thêm mới" ở lại. Cột vượt khung thì cuộn ngang trong vùng lưới |
| 749 | Dưới `$bp-md`. "Thêm mới" chỉ còn icon `add`, giữ tên truy cập đầy đủ; ô tìm co lại; chip tràn thì "+n". Cột Mã ghim trái, cột hành động ghim phải, cột còn lại cuộn ngang. Hộp form hẹp hơn cỡ thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`, lưới form về một cột; khối dòng lặp xếp ô của một dòng thành một cột. Trang form (K4): thanh neo của `ObjectPage` cuộn ngang, thanh chân giữ hai nút |
| 390 | Dải điều hướng thành ngăn kéo ([AppShell.md](../Components/AppShell.md)). Pagination bỏ ô cỡ trang (hành vi của Core). Không phần tử Toolbar nào chồng nhau. Hộp *Thêm từ hệ thống*: hàng lọc xếp dọc, `Segmented` giữ nguyên hai mục |

🛑 **"Ẩn" đi đâu:** không cột nào bị ẩn khi màn hẹp; mọi cột cuộn ngang trong vùng lưới nên thông tin không mất đi đâu.

### K14. Mã lỗi → chỗ hiện

Màn gọi API nên có bảng này ([Screen.md](../Templates/Screen.md) §4). **Card hợp đồng của module chưa có** (`docs/contracts/du-an/` chưa có tệp `nong-nghiep`): mã dưới đây là **đề xuất dạng** cho `backend-expert`, `<TÀI_NGUYÊN>` là khoá tài nguyên viết hoa; khoá dịch `loi.<mã>`. Cột *Cờ* = request có mang `MAN_TU_HIEN_LOI` không.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, sai kiểu (`CH-TB-04`, `CH-TB-07`) | `CORE.VALIDATION.FAILED` kèm `fieldErrors` | Dưới ô tương ứng (hộp hay trang form; dòng lặp gắn vào ô của dòng) | Có — lệnh Thêm, Sửa |
| Mã trùng (`CH-TB-12`) | `NONGNGHIEP.<TÀI_NGUYÊN>.CODE_DUPLICATE` | Dưới ô Mã | Có — lệnh Thêm, Sửa, Thêm từ hệ thống (ca này ở `Alert` đầu hộp) |
| Xoá vì đang được dùng (`CH-TB-06`) | `NONGNGHIEP.<TÀI_NGUYÊN>.IN_USE` | Hộp thông báo `warning` (K9) | Có — lệnh Xoá |
| Mở bản ghi đã bị xoá hay ngoài phạm vi (`CH-TB-11`) | `NONGNGHIEP.<TÀI_NGUYÊN>.NOT_FOUND` | Đường chung của interceptor; hộp xem không mở, danh sách tải lại | Không — lệnh đọc một bản ghi |
| Nhập tệp: lỗi cả tệp (`CH-TB-16`) | `CORE.FILE.TOO_LARGE` · `CORE.IMPORT.TOO_MANY_ROWS` · `CORE.IMPORT.COLUMNS_MISMATCH` · `CORE.VALIDATION.FAILED` trên `File` | Dưới ô Tệp của hộp nhập, hộp ở lại — do `ImportDialog` xử lý, màn không khai | Luồng nhập dùng chung đã mang cờ |
| Nhập tệp: lỗi từng dòng | Không có mã ở FE — chữ nằm trong cột Lỗi của tệp dòng lỗi | Tệp dòng lỗi, qua nút *Tải dòng lỗi* của toast | — |
| Tệp đính kèm sai định dạng hay quá cỡ | `CORE.FILE.TOO_LARGE`, mã định dạng do hợp đồng tệp khai | Dưới khối tệp (K6) | Có — lệnh tải tệp |
| 403 `CORE.AUTH.FORBIDDEN` | như Core | Đường chung ([`../../quy-uoc/fe-routing-guard.md`](../../quy-uoc/fe-routing-guard.md) §8) | Không |
| 409 `CORE.CONCURRENCY.CONFLICT`, 429 | như Core | Toast cảnh báo của interceptor; trang form còn `Alert` `warning` đầu trang (K4) | Không |
| Lỗi tải danh sách | như Core | `errorTemplate` trong thân lưới | Không |

### K15. Câu chữ mẫu

Câu **giống nhau ở mọi màn danh mục**; mỗi màn thay `{{doiTuong}}` bằng danh từ ở bảng *Câu chữ* của tệp màn (viết thường giữa câu, viết hoa chữ đầu khi đứng đầu câu). Khoá `<tn>` = đoạn tài nguyên (§ *Tên không gian dịch*). Khoá `chung.*` (không tiền tố) là câu của Core, màn không khai lại ([`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md)): `chung.luu`, `chung.huy`, `chung.dong`, `chung.thuLai`, `chung.daHieu`, `chung.khongCoDuLieu`, `chung.roiBieuMau.*`, `chung.luoi.*`, `chung.phanTrang.*`, `chung.thanhCongCu.*`, `chung.nhapTep.*`.

| Phần tử | Câu mẫu | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, tab trình duyệt | tên menu (bảng đầu tệp màn) | `nongNghiep.<tn>.title` · `menu.nong-nghiep-<tn-kebab>` |
| Mô tả dưới tiêu đề | Danh mục {{doiTuong}} của đơn vị: tìm, lọc, thêm và cập nhật. | `nongNghiep.<tn>.description` |
| Nút chính | Thêm mới | `nongNghiep.<tn>.action.add` |
| Ô tìm — một khoá cho placeholder và tên truy cập | Tìm theo mã hoặc tên | `nongNghiep.<tn>.search.label` |
| Tiêu đề panel lọc | Lọc {{doiTuong}} | `nongNghiep.<tn>.filter.title` |
| Nhãn trường lọc chung · giá trị | Nguồn dữ liệu · Doanh nghiệp · DN kế thừa · Trạng thái · Hoạt động · Ngừng hoạt động | `nongNghiep.chung.nguon.nhan` · `.enterprise` · `.inherited` · `nongNghiep.chung.trangThai.nhan` · `.active` · `.inactive` |
| Nhãn trường lọc riêng | theo bảng cột của tệp màn | `nongNghiep.<tn>.filter.<trường>` |
| Tiêu đề cột | theo bảng cột của tệp màn | `nongNghiep.<tn>.column.<trường>` |
| `caption` của bảng (ẩn thị giác) | Danh sách {{doiTuong}} | `nongNghiep.<tn>.table.caption` |
| `aria-label` nút xem · sửa · xoá của dòng | Xem chi tiết {{doiTuong}} {{name}} · Sửa {{doiTuong}} {{name}} · Xoá {{doiTuong}} {{name}} | `nongNghiep.<tn>.row.viewLabel` · `.editLabel` · `.deleteLabel` |
| Tooltip ba nút (không `…` ở "Xem chi tiết": hộp không xin nhập gì) | Xem chi tiết · Sửa… · Xoá | `nongNghiep.chung.hanhDong.xem` · `.sua` · `.xoa` |
| Tiêu đề hộp hay trang Thêm · Sửa | Thêm {{doiTuong}} · Sửa {{doiTuong}} | `nongNghiep.<tn>.form.titleCreate` · `.titleEdit` |
| Nhãn ô của form — cũng là nhãn mục hộp xem và tiêu đề cột tệp nhập (K8, K11) | theo bảng trường của tệp màn | `nongNghiep.<tn>.form.field.<trường>` |
| Nút phụ ở chân hộp Thêm | Lưu và tạo mới | `nongNghiep.chung.hanhDong.luuVaTaoMoi` |
| Lỗi ô bắt buộc (nhập · chọn) | Vui lòng nhập {{tenTruong}}. · Vui lòng chọn {{tenTruong}}. | `nongNghiep.chung.validation.required` · `.requiredSelect` |
| Lỗi mã trùng | Mã {{code}} đã có trong đơn vị. | `nongNghiep.chung.validation.codeDuplicate` |
| Lỗi quá dài · số không hợp lệ | Tối đa {{max}} ký tự. · Giá trị phải là số không âm. | `nongNghiep.chung.validation.maxLength` · `.nonNegative` |
| Toast thêm · sửa · xoá | Đã thêm {{doiTuong}} {{name}}. · Đã lưu thay đổi của {{doiTuong}} {{name}}. · Đã xoá {{doiTuong}} {{name}}. | `nongNghiep.<tn>.toast.created` · `.updated` · `.deleted` |
| Hộp xác nhận xoá — tiêu đề · mô tả | Xoá {{doiTuong}} {{name}}? · {{doiTuong}} sẽ biến khỏi danh sách và các ô chọn. Không thể hoàn tác. | `nongNghiep.<tn>.delete.confirmTitle` · `.confirmMessage` |
| Hộp "đang được dùng" — tiêu đề · câu nêu tên · dòng nơi dùng · gợi ý | Không xoá được {{doiTuong}} · {{name}} đang được dùng nên không thể xoá. · {{count}} {{noiDung}} · Hãy chuyển sang Ngừng hoạt động. | `nongNghiep.<tn>.inUse.title` · `.message` · `.by<NơiDùng>` · `nongNghiep.chung.inUse.hint` |
| Rỗng — chưa có: tiêu đề · mô tả | Chưa có {{doiTuong}}. · Danh sách {{doiTuong}} đang trống. | `nongNghiep.<tn>.empty.title` · `.description` |
| Rỗng — không có kết quả: tiêu đề · mô tả · nút | Không có {{doiTuong}} phù hợp. · Đổi từ khoá hoặc bộ lọc để xem lại danh sách. · Xoá tìm kiếm và bộ lọc | `nongNghiep.<tn>.noResults.title` · `.description` · `.clear` |
| Khối lỗi tải danh sách — tiêu đề (nút là `chung.thuLai`) | Không tải được danh sách {{doiTuong}} | `nongNghiep.<tn>.error.loadFailed` |
| Tiêu đề hộp xem | Chi tiết {{doiTuong}} | `nongNghiep.<tn>.detail.title` |
| Nhóm cuối hộp xem · nhãn mục · nút chuyển sang Sửa | Thông tin hệ thống · Ngày tạo · Người tạo · Ngày sửa cuối · Người sửa cuối · Sửa… | `nongNghiep.chung.heThong.tieuDe` · `.ngayTao` · `.nguoiTao` · `.ngaySua` · `.nguoiSua` · `nongNghiep.chung.hanhDong.suaTuChiTiet` |
| Tiêu đề hộp nhập tệp (phần còn lại của hộp là của Core) | Nhập {{doiTuong}} từ tệp | `nongNghiep.<tn>.import.title` |
| Liên kết "Thêm từ hệ thống" · nút ở trạng thái rỗng | Thêm từ hệ thống… | `nongNghiep.chung.tuHeThong.lienKet` |
| Hộp *Thêm từ hệ thống* — tiêu đề · hai mục `Segmented` · nhãn nhóm `Segmented` | Thêm {{doiTuong}} từ hệ thống · Dữ liệu chưa thêm · Dữ liệu đã thêm · Trạng thái dữ liệu | `nongNghiep.<tn>.fromSystem.title` · `nongNghiep.chung.tuHeThong.chuaThem` · `.daThem` · `.nhom` |
| Hộp *Thêm từ hệ thống* — nút · chữ phụ hàng đã thêm · hết bản để thêm · toast | Thêm · Đã có trong đơn vị · Đơn vị đã có đủ {{doiTuong}} của hệ thống. · Đã thêm {{count}} {{doiTuong}} từ hệ thống. | `nongNghiep.chung.tuHeThong.them` · `.daCo` · `nongNghiep.<tn>.fromSystem.hetBan` · `.toast` |
| Dòng lặp — nhãn dòng · nút thêm dòng · 0 dòng · đọc lên khi xoá | {{ten}} {{n}} · Thêm dòng · Chưa có dòng nào. · Đã xoá dòng {{n}} | `nongNghiep.chung.dongLap.nhanDong` · `.them` · `.trong` · `.daXoa` |
| Tệp đính kèm — nút · hướng dẫn ảnh · hướng dẫn pdf · gỡ · lỗi định dạng · lỗi quá cỡ · lỗi quá số tệp | Chọn tệp… · Ảnh JPG hoặc PNG, mỗi tệp tối đa 50 MB. · Tệp PDF, mỗi tệp tối đa 50 MB. · Gỡ {{tenTep}} · Tệp {{tenTep}} không đúng định dạng cho phép. · Tệp {{tenTep}} vượt quá 50 MB. · Tệp {{tenTep}} chưa được thêm: chỉ đính kèm tối đa {{soTep}} tệp. | `nongNghiep.chung.tep.chon` · `.huongDanAnh` · `.huongDanPdf` · `.go` · `.loiDinhDang` · `.loiQuaCo` · `.loiQuaSoTep` |
| Ô chọn phụ thuộc — chọn trước · đọc lên khi xoá | Chọn {{truongCha}} trước. · Đã xoá {{truongCon}} vì đổi {{truongCha}}. | `nongNghiep.chung.chon.chonTruoc` · `.daXoaCon` |

---

## Phân quyền theo nút — mọi màn danh mục

Thiếu quyền thì **không vẽ** phần tử, không vẽ nút mờ ([ListScreen.md](../Templates/ListScreen.md) §2, `CH-BR-08`). Hành động gọi đúng tên ở mục *Quyền* của từng tệp menu; khoá không chép sang đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).

| Phần tử | Hành động (mục *Quyền* của tệp menu) |
| --- | --- |
| Mục menu, tuyến của màn | Xem |
| Nút `show` ở cột hành động và hộp xem | Xem |
| Nút chính "Thêm mới" (Toolbar, trạng thái rỗng lần đầu) và tuyến `new` | Thêm |
| Nút `edit` ở cột hành động; nút [Sửa…] trong hộp xem; tuyến `:id/edit`; ô Hoạt động | Sửa |
| Nút `delete` ở cột hành động | Xoá |
| Nút Xuất | Xuất ra tệp |
| Nút Nhập (và mục "Nhập…" ở menu gộp) — cần **cả hai** | Nhập từ tệp **và** Thêm |
| Liên kết "Thêm từ hệ thống…" và nút ở trạng thái rỗng, tuyến `from-system` — cần **cả hai** | Thêm từ hệ thống **và** Thêm |

Người có quyền Xem luôn thấy nút `show`, nên cột hành động luôn có; thiếu Sửa thì không [Sửa…] ở hộp xem; thiếu Thêm thì Toolbar không có nút chính, không có "Thêm từ hệ thống…" và trạng thái rỗng không có nút nào; thiếu một trong hai quyền của Nhập thì không nút Nhập. Ngoài quyền, vô hiệu chỉ theo trạng thái dữ liệu: Xuất khi 0 dòng; nút `show` khi đang tải bản ghi; [Lưu] khi đang lưu; [Xoá] khi đang xoá; [Thêm] của hộp *Thêm từ hệ thống* khi chọn 0.

**Tài khoản liên kết nông hộ** (`CH-BR-13`): quyền theo vai trò như mọi người, thêm phạm vi dữ liệu theo dòng — chỉ ảnh hưởng nhóm sản xuất, nông hộ, vườn; danh mục không có chủ thể nông hộ nên đọc theo quyền vai trò. Giao diện của ca này ở [51](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md).

## Ngoại lệ so với khuôn danh sách của Core

Không thêm component và không đổi khuôn sáu vùng. Các chỗ bỏ bớt (chế độ xem, Cài đặt bảng, cột chọn) là chỗ khuôn đã cho phép bỏ ([ListScreen.md](../Templates/ListScreen.md) §3). **Hai ngoại lệ có tên:**

| # | Chỗ | Khuôn danh sách của Core | Bộ màn này | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Lối vào xem chi tiết | Vùng 4 của [ListScreen.md](../Templates/ListScreen.md) §2: liên kết ở ô định danh; không nút "xem" | Nút `show` ở cột hành động, đứng trước `edit`; ô Mã là chữ thuần | `nghiep-vu` | Nghiệp vụ đòi hộp chỉ đọc cho mọi danh mục (`NNT-AC-03.9`…) và người chỉ có quyền Xem phải vào được chi tiết; chi tiết là hộp thoại, không có đường dẫn để liên kết. Cùng ngoại lệ đã có ở màn danh mục khác của repo |
| 2 | Số nút hành động trên một dòng | Tối đa hai nút, phần dư vào nút tràn | Ba nút chỉ-icon (`show`, `edit`, `delete` hay `overflow`) | `nghiep-vu` | Xoá là thao tác thường xuyên của danh mục, không giấu sau một lần bấm nữa; bề rộng cột gán lại ở stylesheet của màn (K2) |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: các màn là màn Module do dự án sở hữu, không là màn Core, nên không có seam `CORE_SCREEN_EXT`.

## Cần chốt chung

Người dùng **chưa duyệt** điểm nào; mặc định của `design-expert` dùng được để dựng, đổi thì sửa tệp này. Người dùng nhìn lại trước, theo thứ tự quan trọng: 6, 7, 3, 9, 1, 2; 4, 5, 8, 10–12 chỉ ảnh hưởng chỗ dựng.

1. **Nhóm của Giống cây trồng và Doanh nghiệp vật tư đầu vào:** đặt ở nhóm *Danh mục vật tư* theo `business-rules.md` (*Phân loại*), lệch thứ tự bước README §3 (Giống = 4, Doanh nghiệp = 13). Đổi lại theo README thì Giống về nhóm *Danh mục nông nghiệp* sau Sản phẩm. *Ai trả lời:* người dùng.
2. **Icon menu:** Core chưa có icon nông nghiệp (lá, mầm, bình thuốc, côn trùng); bảng trên mượn icon có sẵn nên có chỗ gượng — `dimension` cho Phân bón, `shield` cho Thuốc BVTV, `goal` cho Tác nhân, `electrocardiogram` cho Dịch bệnh. Lucide có `sprout`, `leaf`, `flask-conical`, `bug`, `wheat`; thêm icon theo [Icons.md](../Icons.md) §6 (tên ổn định là chính tên Lucide) và đổi bảng menu. *Ai trả lời:* người dùng chọn có thêm icon không; `design-expert` sửa [Icons.md](../Icons.md) khi người dùng đồng ý.
3. **Cột STT:** tệp nghiệp vụ liệt kê *STT* ở mọi `AC-01.1`; spec không vẽ (K1). Cần STT thì thêm cột tính theo trang trong `DataGrid` — chưa là tính năng của `DataGrid`. *Ai trả lời:* người dùng; `ba-analyst` đồng bộ `AC-01.1`.
4. **Sắp xếp mặc định theo Mã tăng dần** (collation `core.vi_vn`), cột sắp xếp được: Mã và Tên. *Ai trả lời:* người dùng, nếu muốn Tên.
5. **Bề rộng cột hành động ba nút:** gán `--core-data-grid-actions-width` ở stylesheet của màn như đã làm ở một danh mục khác của repo; giá trị đo khi dựng. *Ai trả lời:* `frontend-expert`, `test-engineer`.
6. **Hai khối ghép chưa phải component Core — dòng lặp (K5) và tệp đính kèm (K6).** Mỗi khối dùng ở nhiều màn (K5: Loài, Sản phẩm, Thuốc, Phân bón; K6: Giống, Thuốc, Phân bón, Thiết bị, Dịch bệnh, Tác nhân, Vị trí, Nhóm sản xuất). Quy tắc "một component, một định nghĩa" ([COMPONENTS.md](../COMPONENTS.md) §1) nghiêng về component Core; `design-expert` **chưa** viết spec component và **chưa** thêm hàng nào vào [COMPONENTS.md](../COMPONENTS.md) vì lời giao chỉ cho thêm khi thật cần. Đề xuất: người dùng duyệt nâng K6 thành component `FileField` (đa tệp, ảnh/pdf, gỡ, lỗi theo tệp) **trước** khi dựng màn đầu tiên có ảnh (Giống cây trồng), K5 thành `RowList` sau lần dựng đầu nếu hai màn trở lên khớp nhau. *Ai trả lời:* người dùng; `frontend-expert` báo khi bắt đầu dựng.
7. **Tải tệp lên — đã chốt cho chứng từ kho và phiếu thu mua** ([ADR-0183](../../adr/0183-nhanh-du-an-tep-dinh-kem-chung-tu-kho-va-thu-mua-qua-core-files-purpose-checker-cot-id-tep-tren-ban-ghi-chu-khong-cham-core.md), thẻ [`document-attachments.md`](../../contracts/du-an/document-attachments.md)): FE tải từng tệp lên `POST /api/v1/core/files` **lúc bấm Lưu** (§2 thẻ), rồi gửi `attachmentIds` trong `POST`/`PUT` của chứng từ (§3); mỗi tệp ≤ 50 MB, tối đa 5 tệp mỗi chứng từ, kiểu xét theo nội dung nên `.jpg` và `.jpeg` đều nhận (§1); lỗi tải lên là mã của Core (`CORE.FILE.TOO_LARGE`, `CORE.FILE.TYPE_NOT_ALLOWED`). Kiểu nhận từng loại chứng từ ở CT12 của [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md). **Còn mở:** các màn danh mục dùng K6 (ảnh, pdf của Giống, Thuốc, Phân bón…) chưa có thẻ; câu hỏi nghiệp vụ mở của thẻ nằm ở *Cần chốt* của 61, 63, 64, 72, 73. *Ai trả lời:* `architect` và `backend-expert` cho phần danh mục.
8. **Ô Lĩnh vực:** `select` một mục chọn sẵn (K7); bộ lọc *Lĩnh vực* không có ở danh sách vì chỉ có một giá trị (nguồn có ba giá trị ở bộ lọc, chỉ một chọn được ở form). *Ai trả lời:* người dùng, khi làm chăn nuôi, thuỷ sản.
9. **Nút "Thêm từ hệ thống…" ngoài menu `…`:** `Toolbar` chưa có nút phụ có nhãn; lối vào hiện qua `config.links` (suy diễn, trỏ tuyến con mở hộp). Muốn nút nhìn thấy cạnh "Thêm mới" thì mở rộng `Toolbar` bằng một `secondary` — việc của chủ [Toolbar.md](../Components/Toolbar.md). *Ai trả lời:* người dùng.
10. **Hộp *Thêm từ hệ thống*:** dùng `ValueHelp` chọn nhiều (không phân trang, `limit` 200) thay lưới phân trang của nguồn; ca *đã thêm* là bảng chỉ đọc. Chưa đo DOM ở `limit` 200 ([ValueHelp.md](../Components/ValueHelp.md) *Cần chốt* 7). *Ai trả lời:* `test-engineer` khi dựng.
11. **Thêm từ hệ thống khi có bản trùng mã:** tất cả hoặc không (hộp ở lại, nêu mã trùng) — suy diễn; hợp đồng có thể chọn bỏ qua bản trùng. *Ai trả lời:* `backend-expert`.
12. **Tệp nhập không có cột cho bảng con và tệp đính kèm** (K11); ô chọn dùng mã. `ba-analyst` đồng bộ `CH-BR-10` ("cột tệp = trường form Thêm"). *Ai trả lời:* `ba-analyst`, người dùng.
13. **Câu chữ:** đã duyệt (người dùng 2026-12-04) — bảng K15 và bảng *Câu chữ* của từng màn.
14. **Mã lỗi, card hợp đồng, quyền:** chưa có card hợp đồng của module; mã ở K14 chỉ là dạng đề xuất, khoá quyền là gợi ý của spec nghiệp vụ. *Ai trả lời:* `backend-expert`.
15. **Bộ màu:** chờ người dùng duyệt `DESIGN.md` §2, §12 (ADR-0176); mọi màn dùng token ngữ nghĩa, nên đổi bảng màu không sửa tệp nào ở đây.

### Ảnh màn hình

Chưa có ảnh nào — repo chưa có mã module `nong-nghiep` để chụp và khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).
