---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0155 — Repo Core chứa đúng một module ví dụ, `sample-catalog`, ở `modules/` thuộc vùng dự án: chỉ FE, chỉ bản dev, không bao giờ có BE trong repo Core, dự án thật phải xoá nó; lắp vào app qua một tệp lắp ráp chỉ-dev mà `production` và `e2e` thay bằng bản rỗng; menu *Danh mục › Học sinh* thêm bằng lớp con `MenuService` trong tệp đó; khoá dịch ở nguồn riêng chỉ-dev; dữ liệu trong bộ nhớ sau chữ ký service như màn thật; không kiểm quyền; định danh tiếng Anh; Core không đổi dòng nào ngoài một tên trong `BUSINESS_MODULES`

> **Trạng thái:** Đã chấp nhận (2026-11-17) · Sửa một phần bởi ADR-0159 (2026-11-18) · Sửa một phần bởi [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) (2026-11-21)
>
> Sửa một phần bởi ADR-0167, chỉ trên nhánh dự án `projects/trung-tam-day-them/dev`: quyết định 2 vế *định danh tiếng Anh chỉ cho module ví dụ* — module thật của nhánh cũng dùng định danh tiếng Anh; câu hỏi mở 3 đóng theo hướng đó cho nhánh. Trên `main` ADR này giữ nguyên.
>
> Sửa một phần bởi [`0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md`](0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md): quyết định 3, 10 — module ví dụ có khoá quyền `sample-catalog.students.*` vào database bằng một script SQL ở vùng dự án, và kiểm quyền ở tuyến, nút, menu; vẫn không có BE.

> **Sửa tại chỗ cùng ngày, trước khi có dòng mã nào:** người dùng trả lời hai câu hỏi mở, đổi mọi định danh của module sang tiếng Anh, và thu nghiệp vụ về chỉ thông tin của học sinh — quyết định 14 theo đó. Tên tiếng Việt của bản đầu và lý do sửa tại chỗ thay vì viết ADR mới: dòng 2026-11-17 *Module ví dụ của ADR-0155* ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).

## Bối cảnh

### Người dùng yêu cầu ngày 2026-11-17

> "Tôi cần 1 danh mục mẫu, Danh mục học sinh (nằm trong menu lớn 'Danh mục'), chưa cần BE, chỉ cần hiển thị giao diện để tôi kiểm tra các component."

Và chốt: *"triển khai ngoài Core, nằm ở Modules chẳng hạn, kế thừa các component chung của Core để code thật clean và có khả năng mở rộng"*.

### Người dùng trả lời cùng ngày

- Câu hỏi mở 1: *"Module là dự án riêng, tôi chỉ muốn ví dụ nếu bộ core này được phát triển thôi, không nằm trong core, nhưng vẫn nằm ở Repo này; nếu sau này phát triển thì dev phải chủ động xoá đi."* — phương án (a).
- Câu hỏi mở 2: không lưới giao diện, miễn như trang trưng bày — phương án (a).
- Đặt tên: *"modules/danh-muc-mau/ => đặt tên bằng tiếng Anh"*.

### Va chạm với ADR-0032

[ADR-0032](0032-module-mau-o-du-an-ha-nguon.md) quyết: *"Repo Core không chứa module mẫu nào."* Phương án bị loại của nó — module mẫu nằm trong repo Core — chính là điều người dùng yêu cầu hôm nay. Ba lý do loại của nó vẫn đúng và là cái giá của ADR này (mục *Tiêu cực*):

1. Clone mang module mẫu vào mọi dự án.
2. Một module không có nghiệp vụ không có nhu cầu thật — skill sao chép từ nó chép đúng phần dễ.
3. Core chứa một module là Core biết một module.

Hai điều đã đổi so với ngày ADR-0032:

- **Mục đích khác.** ADR-0032 nói về module mẫu **làm bản gốc cho skill scaffold**. Yêu cầu hôm nay là một **ví dụ** cách dựng một module FE trên Core, để người dùng xem component Core ghép trong màn nghiệp vụ, trong khung và menu. Lý do 2 không áp cho mục đích này; lý do 1 và 3 áp nguyên.
- **Điều kiện xét lại 1 của ADR-0032 gần đạt:** *"B4 và F3 đóng mà chưa có dự án hạ nguồn nào khởi động"*. F3 đã đóng (`docs/wiki-core/fe/trien-khai/00-lo-trinh-tong-the.md:19`); mã của pha B4 có trên đĩa — thư mục `Files`, `Export`, `Import`, `Notifications`, `Outbox` dưới `src/BE/Core/CoreAndSkill.Core.Application/` — nhưng chưa ai đối chiếu đóng pha; chưa dự án hạ nguồn nào khởi động.

### Hiện trạng đọc ngày 2026-11-17

| Đo gì | Kết quả |
| --- | --- |
| Tầng `modules/` phía FE | Định nghĩa có: bốn tầng, chiều phụ thuộc, cấu trúc feature, quy trình thêm module — [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §1, §2.4, §3, §4.4; vị trí trong một app Angular, không Nx — [ADR-0007](0007-fe-giu-cau-truc-thu-muc.md). Trên đĩa: thư mục `src/FE/src/app/modules/` không có; `src/FE/eslint.boundaries.cjs`, chuỗi `module.exports = { BUSINESS_MODULES: [] };` |
| Menu | Chỉ từ máy chủ: `src/FE/src/app/core/menu/menu.service.ts`, chuỗi `'/core/meta/menu'` và chuỗi `layMenu(): Observable<readonly MenuNode[]> {`. Máy chủ lọc mục của module chưa lắp: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Menu/MenuQueryService.cs`, chuỗi `installedModuleKeys.Contains(m.ModuleKey)`. Module đóng góp menu qua `ITenantSeedSource` — [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.6, §2 |
| Hợp đồng tải của màn danh sách | `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `load: (query: GridQuery) => Observable<PagedList<T>>,` — store nhận `PagedList` đã bóc envelope; service Core có cùng hình chữ ký, ví dụ chuỗi `danhSach(q: PageQuery): Observable<PagedList<NguoiDung>> {` ở `src/FE/src/app/platform/quan-tri/nguoi-dung/services/` |
| Tệp dịch | `src/FE/src/app/app.config.ts`, chuỗi `sources: ['/i18n/'],`; thư mục `src/FE/public/` có `i18n/`, không có `i18n-app/` — đúng câu *Repo Core không có* ở `docs/quy-uoc/fe-architecture.md:63` |
| Khuôn chặn khỏi production đã có | Trang trưng bày: `src/FE/angular.json`, chuỗi `"with": "src/app/trung-bay.routes.production.ts"`, chỉ trong cấu hình `production` — luật F68 |
| Component chưa màn thật nào dùng | Lệnh dưới, chạy ở gốc repo: mọi component trong vòng lặp chỉ in tệp dưới `platform/trung-bay/` — trang ngoài khung, ngoài `authGuard`. Hành động hàng loạt của `Toolbar` chưa màn Core nào khai: `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`, chuỗi `toolbarConfig không khai bulk`; [ADR-0154](0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) mở hàng loạt cho màn người dùng, mã chưa về |
| Ô tải tệp | Có spec `docs/Design/Components/FileUpload.md`; không có thư mục `src/FE/src/app/shared/components/file-upload/` |
| Sàn coverage theo tầng | `src/FE/vitest.config.ts`, chuỗi `const SAN_NHANH = { core: 87, shared: 75, platform: 75 };` — tầng `modules/` không có sàn |
| Đặt tên ở màn Core | Đoạn URL tiếng Việt không dấu, khớp tên thư mục feature — [`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §1.1; thư mục `platform/` theo đó, ví dụ `src/FE/src/app/platform/quan-tri/nguoi-dung/` |

```bash
for c in value-help radio-group switch date-picker timeline; do
  echo "== $c"; grep -rl "shared/components/$c/" src/FE/src/app/platform --include='*.ts'
done
```

## Quyết định

### Vị trí, tên và ranh giới

1. **Người dùng chốt: repo Core chứa đúng một module ví dụ, `sample-catalog`, ở `src/FE/src/app/modules/sample-catalog/`, cấu trúc theo [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §3.**
   - Nó là **ví dụ** cách dựng một module FE trên Core, **không** phải phần của Core. Dự án thật phải xoá nó (quyết định 18).
   - Vị trí đã do ADR-0007 và §2.4 quyết — không thư mục ngang `src/FE/modules/`, không thư viện Nx.
   - Module có đúng một feature: `students`. Thêm feature ví dụ thứ hai hay module ví dụ thứ hai là một ADR mới.
2. **Mọi định danh của module ví dụ là tiếng Anh; chữ hiển thị là tiếng Việt qua tệp dịch.** Người dùng chốt. Đây là ngoại lệ có tên của quy ước đoạn URL tiếng Việt ở [`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §1.1, chỉ cho module ví dụ; quy ước cho module thật không đổi — *Câu hỏi mở* 3. Bảng tên, nguồn duy nhất trong ADR này:

   | Thứ | Tên |
   | --- | --- |
   | Thư mục module; tên trong `BUSINESS_MODULES` | `src/FE/src/app/modules/sample-catalog/`; `sample-catalog` |
   | Feature, tệp tuyến | Thư mục `students/` dưới module; tệp tuyến của khu `sample-catalog.routes.ts` ở gốc module, tệp tuyến của feature `students.routes.ts` |
   | Tuyến | `/sample-catalog` — chuyển về `/trang-chu`; `/sample-catalog/students` — danh sách; `/sample-catalog/students/:id` — chi tiết |
   | Tệp lắp ráp, bản rỗng | `src/FE/src/app/sample-catalog.assembly.ts`; `src/FE/src/app/sample-catalog.assembly.empty.ts` |
   | Ba hằng của tệp lắp ráp | `SAMPLE_CATALOG_ROUTES`, `SAMPLE_CATALOG_PROVIDERS`, `SAMPLE_CATALOG_I18N_SOURCES` |
   | Service dữ liệu, model | `StudentsService`, `Student`; phương thức tiếng Anh — `list`, `get`, `create`, `update`, `delete`, hàng loạt, xuất theo spec |
   | Lớp con menu | `SampleCatalogMenuService` |
   | Mã mục menu | `sample-catalog` — nút cha; `sample-catalog-students` — nút con |
   | Tệp dịch, nguồn | `src/FE/public/i18n-sample/vi.json`; nguồn `'/i18n-sample/'` |
   | Khoá dịch | Màn: `sampleCatalog.students.*` — đoạn đầu là không gian tên của module, camelCase mỗi đoạn ([`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §5.3). Menu: `menu.sample-catalog`, `menu.sample-catalog-students` — khuôn `menu.<mã mục>` của mục menu Core ([`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.2). Lỗi: `loi.<mã>` (§5.3) |
   | Khoá danh sách của chế độ xem | `sample-catalog.students` |
   | Spec nghiệp vụ | Thư mục feature `sample-catalog` dưới `spec/` |
   | Spec màn | Dưới `docs/Design/Screens/`, tên tệp tiếng Anh, số do `design-expert` chọn |
   | Chữ hiển thị | *Danh mục*, *Học sinh* và mọi câu khác — tiếng Việt, ở tệp dịch |

   Tên trang, component, tệp con khác do `frontend-expert` đặt, tiếng Anh, theo §3.
3. **Module ví dụ chỉ có FE và không bao giờ có BE trong repo Core.** Không `src/BE/Modules/`, không schema, không khoá quyền, không card dưới `docs/contracts/`. Học sinh thật — có BE — làm ở dự án hạ nguồn, theo phần còn hiệu lực của ADR-0032.
4. **Module ví dụ chỉ có ở bản `development` và khi chạy test đơn vị; không vào bản `production`, không vào bản `e2e`.**
   - Không vào `production`: dữ liệu trong bộ nhớ (quyết định 12) hiện ra như dữ liệu thật, và bản production của repo Core là khuôn cho mọi dự án.
   - Không vào `e2e`: lớp con menu (quyết định 9) đổi cây menu giả mà mọi ca lưới của khung đang đo; người dùng chốt không ca lưới cho module ví dụ.
5. **Mọi tệp của module ví dụ thuộc vùng dự án** ([`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.5), như host ở repo Core ([ADR-0100](0100-host-thuoc-vung-du-an-ba-vung-so-huu-tep.md)): thư mục module, tệp lắp ráp và bản rỗng, `src/FE/public/i18n-sample/`, spec nghiệp vụ và spec màn — cả hai `scope: du-an`. Không đường dẫn nào của khối `core-paths` mang chuỗi của module ví dụ, trừ một dòng tên trong `BUSINESS_MODULES` của `src/FE/eslint.boundaries.cjs`: F4 đòi dòng đó.
6. **Không thêm luật ESLint ranh giới nào.** F1 (`core/` → `modules/`), F35 (`shared/`, `platform/` → `modules/`) đã chặn; F2 (module ↔ module) sinh từ `BUSINESS_MODULES` ([`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §4.2–§4.7). Thêm tên vào mảng bật khối `moduleBoundaryZones` lần đầu, nên lượt dựng chạy hai canary tay rồi hoàn nguyên:
   - F2 — §4.4 bước 4: tạm một thư mục module thứ hai, một import chéo từ module ví dụ, `ng lint` đỏ đúng thông điệp.
   - F1 — `npx eslint --stdin --stdin-filename` cho một tệp dưới `src/app/core/` import `modules/sample-catalog/`, đỏ đúng thông điệp.

   Module import `core/` và `shared/` như mọi module (§1); component dùng chung lấy qua `public-api.ts` của thư mục component, như màn `platform/`. Module ví dụ không cần gì của `platform/`; ADR này không đổi luật §1 cho phép điều đó.

### Lắp vào app — tệp lắp ráp chỉ-dev

7. **Tệp lắp ráp `sample-catalog.assembly.ts` là tệp duy nhất ngoài thư mục module trỏ vào `modules/sample-catalog/`.**
   - Nó xuất ba hằng ở bảng tên: tuyến, provider, nguồn tệp dịch. Bản rỗng `sample-catalog.assembly.empty.ts` xuất ba hằng cùng tên, đều rỗng.
   - Cấu hình `production` và `e2e` của `src/FE/angular.json` mỗi cấu hình thêm một dòng `fileReplacements` thay tệp lắp ráp bằng bản rỗng.
   - Cùng khuôn với tuyến trang trưng bày (F68). Khác ở chỗ module nằm **trong** khung, sau `authGuard`.
   - **Tuyến.** `app.routes.ts` trải `SAMPLE_CATALOG_ROUTES` vào `children` của nhánh khung, trước trang lỗi và `'**'`. Mảng gồm dòng chuyển hướng khu `sample-catalog` về `/trang-chu` ([`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §2.1) và một `loadChildren` tới tệp tuyến của khu. Tuyến form chỉ có khi spec màn chọn trang thay hộp thoại. `title` là khoá dịch. F20 không chạm: `app.routes.ts` import tệp lắp ráp, không import dưới `./modules/`.
8. **Provider và nguồn dịch.** `app.config.ts` trải `SAMPLE_CATALOG_PROVIDERS` vào `providers`. `APP_I18N.sources` thành: `'/i18n/'` của Core, rồi `SAMPLE_CATALOG_I18N_SOURCES`, rồi tầng dự án `'/i18n-app/'` nếu một dự án hạ nguồn khai nó — dự án ghi đè được câu ví dụ.

### Menu

9. **Mục *Danh mục › Học sinh* chỉ có ở bản dev, thêm bằng `SampleCatalogMenuService` — lớp con của `MenuService` — khai trong `SAMPLE_CATALOG_PROVIDERS`** bằng `{ provide: MenuService, useClass: SampleCatalogMenuService }`.
   - Lớp con nằm trong thư mục module. Nó gọi `super.layMenu()` rồi nối nút cha *Danh mục* cùng nút con *Học sinh* vào cây `MenuNode` đã dựng.
   - Core không đổi dòng nào. Hợp đồng `meta-menu` không đổi. Bản `production`, `e2e` không có lớp con (quyết định 7).
   - Icon chọn trong bảng icon Core đang có — thêm icon là đổi Core ([ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 6). Vị trí trong cây do spec màn quyết.
   - **Đây không phải đường của module thật.** Module thật đóng góp menu qua `ITenantSeedSource` ở BE, được lọc quyền như mọi mục. Lớp con chỉ tồn tại vì module ví dụ không có BE.

### Quyền

10. **Module ví dụ không kiểm quyền và không giả quyền.**
    - Tuyến chỉ đi sau `authGuard`, `mustChangePasswordGuard` của nhánh khung; không `permissionGuard`, không `coreHasPermission` trên nút.
    - Giả quyền không làm được mà không thay thêm một lớp Core: `permissionGuard` đọc tập quyền hiệu lực của phiên do máy chủ trả, khoá giả không bao giờ có trong đó; cho qua thì phải thay `AuthService`.
    - `business-rules.md` của spec nghiệp vụ, §6, ghi *không kiểm quyền — module ví dụ chỉ bản dev, ADR-0155*. Module thật không chép phần này.

### Tệp dịch

11. **Khoá của module ví dụ ở tệp riêng `src/FE/public/i18n-sample/vi.json`, nạp qua `SAMPLE_CATALOG_I18N_SOURCES` — chỉ bản dev.**
    - Không đụng `public/i18n/vi.json` (vùng Core). Không tạo `public/i18n-app/` — repo Core vẫn không có tầng dự án.
    - Khuôn khoá ở bảng tên, quyết định 2.
    - Vế 2 của F8 đọc mọi `public/i18n*/vi.json` nên phủ tệp này.
    - Nguồn này **không** phải tầng thứ ba của [`../wiki-core/fe/08-i18n.md`](../wiki-core/fe/08-i18n.md) §2.3: nó chỉ có ở bản dev và chết cùng module ví dụ.

### Dữ liệu giả

12. **`StudentsService` trong thư mục module, chữ ký cùng hình service HTTP của màn Core, thân đọc ghi trong bộ nhớ.**
    - `list(q: PageQuery): Observable<PagedList<Student>>` — đúng kiểu `ListStateStore.connect()` nhận —, cùng các phương thức ở bảng tên. Màn danh sách dùng `ListStateStore` và `DataGrid` y như màn thật.
    - Tìm, lọc, sắp xếp, phân trang chạy trên tập trong bộ nhớ theo ngữ nghĩa hợp đồng list ([`../contracts/README.md`](../contracts/README.md) §8): `page` từ 1, cỡ trang trong 20, 50, 100, `totalCount`, trang vượt trang cuối.
    - Mỗi lời gọi trả `Observable` bất đồng bộ qua một độ trễ hằng số khai trong service, để trạng thái tải hiện ra.
    - Tập dữ liệu sinh tất định lúc service dựng; thay đổi sống tới khi tải lại trang.
    - Từ chối nghiệp vụ mà spec khai — ví dụ mã trùng — trả cùng hình lỗi form nhận từ dây: `ApiFailureError` của `core/http/` mang `fieldErrors`. Không kiểu lỗi mới.
    - Service cấp ở `providers` của tuyến gốc trong tệp tuyến của feature: một thể hiện cho danh sách lẫn chi tiết.
    - Chế độ xem dùng `ListViewsService` thật của Core với khoá ở bảng tên — tài liệu chế độ xem lưu vào database dev.
13. **Không token trừu tượng, không hai hiện thực song song.** Chữ ký phương thức là chỗ nối. Một module thật — ở dự án hạ nguồn — thay sang HTTP bằng cách viết lại thân service với `danhSachTrang` cùng DTO, mapper ([`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §4); trang, store, component không đổi. Repo Core không làm bước đó (quyết định 3).

### Phạm vi màn — chỉ ghép component Core

14. **Ba màn.** Spec màn chốt chi tiết; đây là sàn phủ component:

    | Màn | Phải dùng |
    | --- | --- |
    | Danh sách `/sample-catalog/students` | `PageHeader`; dải thông báo *dữ liệu ví dụ*; `Toolbar` — *Thêm* (nút chính), *Xuất*, hàng loạt *Xoá* (nguy hiểm) và *Chuyển nghỉ học* (thường); `Search`; `Filter` mở bằng phễu, tiêu chí đủ loại ô; `ViewManager`; cài đặt cột; `DataGrid` có cột chọn, sắp xếp, đổi cỡ cột, ô `Tag` trạng thái, `Avatar`, liên kết ở mã, hành động dòng qua `Menu`; `Pagination`; `EmptyState` cho `empty` và `empty-filtered`; hộp xác nhận trước *Xoá*, *Chuyển nghỉ học*; toast thành công |
    | Thêm, Sửa — hộp thoại hay trang do spec màn chọn | `FormField` với ô chữ một dòng, ô nhiều dòng; `DatePicker`; `Combobox`; `RadioGroup`; `Switch`; `Checkbox`; lỗi kiểm phía client và lỗi trả từ service hiện qua `shared/forms/` |
    | Chi tiết `/sample-catalog/students/:id` | `ObjectPage` — đầu trang có `Avatar`, `Tag`, hành động —; `Tabs`; `Descriptions` ở tab thông tin; `Timeline` ở tab nhật ký sửa |

    Nghiệp vụ chỉ là thông tin của học sinh (người dùng chốt 2026-11-17); trường và hành động theo spec nghiệp vụ. `ValueHelp`, ô số không có trong ví dụ. Hành động hàng loạt theo spec `Toolbar`, `DataGrid`. Màn ví dụ khai hành động mà service bộ nhớ làm được, không làm hết hoãn [ADR-0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md), [ADR-0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) cho màn Core.
15. **Không component nào thay component Core; Core thiếu thì dừng và báo.**
    - `components/` của feature chỉ chứa component dumb ghép từ component Core — ví dụ khối form học sinh.
    - Thứ Core chưa có không dựng trong module. Ô tải tệp có spec nhưng chưa có mã, nên module ví dụ không có ô tải tệp. Dựng nó là việc component Core: `design-expert` rồi `frontend-expert`, ngoài ADR này.
    - Không CSS ghi đè bên trong component Core; style của module chỉ đọc token (F71).
    - Spec màn hay lượt dựng gặp một kiểu ô, một trạng thái component mà Core thiếu: ghi vào báo cáo, không vá trong module.

### Spec và thứ tự

16. **Hai tệp mô tả, theo [`../OWNERSHIP.md`](../OWNERSHIP.md) §7 và luật D47.**
    - `ba-analyst`: `business-rules.md`, `ui-spec.md` của spec nghiệp vụ (bảng tên), chép từ khuôn `spec/_template/`. Trường của học sinh chọn sao cho mỗi loại ô ở quyết định 14 có ít nhất một trường; thao tác; quy tắc kiểm; thông báo `TB-NN`; §6 theo quyết định 10.
    - `design-expert`: spec màn dưới `docs/Design/Screens/` — chỗ ngoại lệ nghiệp vụ của [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §1.
    - Không card hợp đồng: không có endpoint. Tên tham số lọc trên URL do mã của module đặt, theo luật 2 của §2.8 ở `fe-architecture.md`.
    - Thứ tự: `ba-analyst` → `design-expert` → `frontend-expert`. Luật và câu tài liệu đã ghi trước lượt mã (bảng chuyển tiếp).

### Kiểm

17. **Ba lệnh, chạy trong `src/FE`.** Lệnh 1 chạy sau khi build `production` bằng tệp bản cài giả như bước 4b của cổng FE ([`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §5).

    ```bash
    grep -rl -e 'sample-catalog' -e 'sampleCatalog' -e 'i18n-sample' dist --include='*.js'   # PASS: không in gì
    grep -rl 'modules/sample-catalog/' src --include='*.ts' | grep -v '^src/app/modules/sample-catalog/'   # PASS: in đúng một dòng — tệp lắp ráp
    grep -rl -e 'sample-catalog' -e 'sampleCatalog' -e 'SampleCatalog' -e 'Student' -e 'i18n-sample' \
      src/app/core src/app/shared src/app/platform src/styles src/index.html public/i18n e2e \
      eslint.config.js vitest.config.ts playwright.config.ts ../../scripts           # PASS: không in gì
    ```

    Lệnh 3 cố ý không quét `eslint.boundaries.cjs` — quyết định 5.

### Dự án thật xoá module ví dụ

18. **Dự án dựng trên Core xoá module ví dụ, lúc dựng hoặc khi bắt đầu phát triển.** Danh sách bước có **một** nguồn: [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6, mục *Gỡ module ví dụ*. Thư mục module có một `README.md` chỉ một câu: đây là ví dụ, dự án thật xoá, các bước ở mục đó. Lần kéo bản vá sau mà repo Core có sửa module ví dụ thì gặp xung đột *sửa–xoá* trên tệp đã gỡ; giải bằng giữ việc xoá.

### Luật sinh ra

- **F68 mở rộng**, không cấp mã mới: module ví dụ không vào bản `production` lẫn `e2e`; ngoài thư mục module chỉ tệp lắp ráp trỏ vào nó; ép bằng ba lệnh ở quyết định 17, review canh — `🕳️`. Không thêm dòng: bộ luật luôn đọc của `core-reviewer` sát ngưỡng `check-docs.sh` §23.
- **F56:** ngoại lệ có tên thứ hai — module ví dụ có spec màn, không ca lưới.
- **F2, F4:** ô trạng thái sửa khi mã về và canary ở quyết định 6 đã chạy.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ ADR-0032: không module; thêm khu *màn mẫu* vào trang trưng bày

**Được:** không đổi ADR nào. Trang đã chỉ-dev sẵn (F68), không tệp lắp ráp, không lớp con menu, không gì cần gỡ ở dự án hạ nguồn. Đây là phương án đơn giản nhất.

**Mất:** trang nằm ngoài khung và ngoài `authGuard` — không menu, không khung ứng dụng. `ViewManager` gọi endpoint chế độ xem cần phiên ([`../contracts/list-views.md`](../contracts/list-views.md) §1), nên không chạy được ở đó. Không thử được định tuyến module; F2, F4 vẫn không có đầu vào.

**Vì sao loại:** không đáp ứng hai điều người dùng nêu — mục trong menu *Danh mục*, và vị trí ở Modules. Người dùng chọn (a), không chọn phương án này.

### Phương án B — Module ví dụ ở một repo phụ bám tag Core (phương án B của ADR-0032)

**Được:** bản clone của Core sạch.

**Vì sao loại:** thêm một repo phải đồng bộ tag và giữ cho chạy được; người dùng chạy một app thứ hai để xem component; vòng sửa component dài thêm một lần kéo về. Người dùng chốt module *vẫn nằm ở repo này*.

### Phương án C — Module ví dụ vào cả bản production

**Vì sao loại:** dữ liệu trong bộ nhớ hiện ra như dữ liệu thật cho người dùng thật; repo Core phát hành một màn nghiệp vụ; bundle production mang mã không ai dùng.

### Phương án D — Module có BE tối giản: nguồn danh mục quyền và nguồn seed menu, không endpoint

**Được:** menu và quyền đi đúng đường của module thật.

**Mất:** BE nghiệp vụ trong repo Core — lý do 3 của ADR-0032 ở mức nặng nhất. Đơn vị đã có cần lệnh `core seed-tenant-defaults`, chưa thi công ([`../contracts/meta-menu.md`](../contracts/meta-menu.md) §2), hoặc script bù dữ liệu.

**Vì sao loại:** người dùng nói chưa cần BE; giá vượt hẳn lợi.

### Phương án E — Seam menu ở Core: `provideCoreMenuItems(…)` nối mục tĩnh vào menu máy chủ

**Được:** không thay lớp Core nào.

**Mất:** mã mới vào `core/` cho không module thật nào — dưới ngưỡng [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2. Thêm một nguồn menu thứ hai không qua lọc quyền, phá câu *menu là dữ liệu máy chủ đã lọc theo quyền* ([`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.4). Dự án hạ nguồn sẽ dùng seam đó cho module thật thay vì seed.

**Vì sao loại:** ba lý do trên, mỗi lý do đủ đứng một mình.

### Phương án F — Script database dev chèn mục menu

**Vì sao loại:**

- Mục mang `module_key` của module chưa lắp bị lọc lúc chạy (chuỗi `installedModuleKeys.Contains(m.ModuleKey)` ở `MenuQueryService.cs`).
- Mang `NULL` thì mục tự nhận là mục Core.
- Dữ liệu sống trong database, không theo cấu hình build.
- Lệnh chạm database là việc người dùng chạy.

### Phương án G — Token trừu tượng cho service cùng hai hiện thực, bộ nhớ và HTTP

**Vì sao loại:** hiện thực HTTP không bao giờ có trong repo Core (quyết định 3). Token chỉ thêm một lớp gián tiếp mà không ai cần hai hiện thực cùng lúc. Test đơn vị vẫn thay service bằng `useValue` được.

### Phương án H — Giả ở tầng HTTP: interceptor thứ tư, bọc `HttpBackend`, hay thư viện giả lập máy chủ

**Được:** chạy cả envelope, mapper DTO, ba interceptor — đúng đường của module thật.

**Mất:**

- Chuỗi interceptor chốt đúng ba cái ([`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §2).
- Bọc `HttpBackend` chạm cả bộ nạp tệp dịch, vốn đi thẳng bằng `HttpBackend`, và mọi request của Core.
- Thư viện giả lập là một phụ thuộc ngoài mới.

**Vì sao loại:** mỗi đường đổi hạ tầng HTTP mà Core dùng, cho một màn chỉ-dev. Phần mất ghi ở *Tiêu cực*.

### Phương án I — Khoá dịch ở `public/i18n-app/vi.json`

**Được:** đúng đường của module thật; F23 phủ tầng đó.

**Mất:** nguồn `/i18n-app/` nạp ở mọi bản, nên bản production tải câu ví dụ. Repo Core thành chủ tệp của tầng dự án; dự án hạ nguồn xung đột trên chính tệp dịch của mình mỗi lần Core sửa câu ví dụ.

**Vì sao loại:** hai cái mất trên.

## Hệ quả

### Tích cực

- Người dùng xem component Core ghép trong màn nghiệp vụ, trong khung, có menu. Gồm cả những component hôm nay chỉ có ở trang trưng bày — lệnh ở *Bối cảnh*.
- F2, F4 lần đầu có đầu vào thật — cái giá ở dòng đầu bảng *Tiêu cực* của ADR-0032, và ở *Bối cảnh* của ADR-0007.
- Module ví dụ là nơi tiêu thụ đầu tiên ngoài Core của API component: một đổi phá vỡ lộ ra ở build trong repo Core, trước dự án hạ nguồn.
- Core không đổi dòng nào ngoài một tên trong `BUSINESS_MODULES`. Bản production không đổi.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Repo Core mang một module nghiệp vụ, và clone mang theo** | Lý do 1 của ADR-0032. Mỗi dự án hạ nguồn làm bước gỡ ở §15.6 của `repo-artifact.md`, rồi gặp xung đột *sửa–xoá* mỗi lần Core sửa module ví dụ |
| **Một tệp `core-paths` mang tên module ví dụ** | `src/FE/eslint.boundaries.cjs`. Dự án gỡ module ví dụ là sửa một tệp vùng Core. Mâu thuẫn này có sẵn — khối `core-paths` gồm tệp đó, trong khi bước 2 của §4.4 ở `fe-architecture.md` bảo mọi dự án thêm tên module vào nó — module ví dụ chỉ là lần đầu nó lộ ra |
| **Ví dụ lệch quy ước đặt tên** | Định danh tiếng Anh, trong khi đoạn URL và thư mục feature của màn Core là tiếng Việt không dấu. Người chép ví dụ sang module thật mang theo khuôn tên khác quy ước — *Câu hỏi mở* 3 |
| **Mỗi đổi phá vỡ API component Core phải sửa thêm module ví dụ cùng lượt** | Build dev hỏng nếu quên. Là cái giá của lợi ích *phát hiện sớm*, không lấy lại được |
| **Thay một lớp Core không phải seam** | `MenuService` đổi chữ ký thì bản dev hỏng build — ồn, không im lặng. Khuôn này chép sang module thật ở production là menu mất lọc quyền: F68 chặn bản production của module ví dụ, còn việc chép thì không cổng nào chặn — review canh |
| **Dữ liệu giả bỏ qua tầng HTTP** | Màn ví dụ không thử envelope, mapper DTO, ba interceptor, hết giờ, lỗi xuyên suốt. Trạng thái lỗi tải của danh sách không tái hiện được trên màn ví dụ. Màn trông *xong* trong khi module thật còn nguyên phần dây |
| **Không kiểm quyền** | Màn ví dụ không dạy phân quyền. Module thật chép nguyên là thiếu `permissionGuard` |
| **Không lưới giao diện** | Người dùng chốt. Hồi quy trên màn ví dụ không cổng nào bắt; người dùng kiểm tay |
| **Nguồn dịch chỉ-dev** | F23 chỉ quét `public/i18n/` và `public/i18n-app/`, không quét `public/i18n-sample/` — hôm nay một ngôn ngữ nên chưa lệch. Bản production vẫn chép `i18n-sample/vi.json` vào thư mục build như tài sản tĩnh, không mã nào tải |
| **Dữ liệu dev còn lại sau khi gỡ** | Tài liệu chế độ xem dưới khoá `sample-catalog.students` nằm lại trong database dev |

### Dấu hiệu quyết định này bắt đầu sai

- Có đề xuất thêm BE cho học sinh trong repo Core — quyết định 3 đang bị đẩy; dừng và hỏi người dùng.
- Module ví dụ cần một thay đổi trong `core/`, `shared/` hay `platform/` *để chạy* — một seam *cho module ví dụ* là Core phình dưới ngưỡng.
- Lệnh 1 hay lệnh 3 ở quyết định 17 in ra một dòng.
- Có yêu cầu module ví dụ thứ hai, hay module ví dụ phình thành một sản phẩm — xét lại phương án B.
- Một module thật chép lớp con `MenuService`, hay chép việc bỏ `permissionGuard`.
- Một đổi phá vỡ của component Core bị hoãn vì *phải sửa module ví dụ*.

### Rút lui nếu sai

1. Làm đúng bước gỡ ở §15.6 của `repo-artifact.md` ngay trong repo Core.
2. ADR mới thay ADR này; câu của ADR-0032 bị sửa có hiệu lực trở lại; F68, F56 bỏ phần của module ví dụ; câu tài liệu sửa ở lượt 2026-11-17 về như trước.

Không bước nào chạm BE, schema hay dữ liệu production. Tài liệu chế độ xem dưới khoá của module ví dụ trong database dev: để lại, không ảnh hưởng gì, hoặc người dùng tự xoá.

## Câu hỏi mở

1. **Đã chốt 2026-11-17 — (a).** Repo Core chứa module ví dụ, sửa một phần ADR-0032: chỉ FE, chỉ bản dev, không bao giờ có BE trong repo Core; dự án thật xoá. Hai phương án không chọn: (b) có cả trong bản production — phương án C; (c) giữ ADR-0032, khu màn mẫu ở trang trưng bày — phương án A.
2. **Đã chốt 2026-11-17 — (a).** Ngoại lệ có tên thứ hai của F56: không ca lưới, module không có trong bản `e2e`. Hai phương án không chọn: (b) ca lưới dưới `src/FE/e2e/man/` — từ vựng nghiệp vụ vào vùng Core; (c) quyết chỗ ca lưới cho mọi module ngoài `core-paths` — hoãn tới module thật đầu tiên.
3. **Mặc định theo đề xuất (a) — chỉ module ví dụ dùng tiếng Anh; chờ module thật đầu tiên để quyết lại.** Định danh tiếng Anh có thành quy ước cho module thật không? Hôm nay chỉ module ví dụ dùng tiếng Anh (quyết định 2); [`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §1.1 vẫn đòi đoạn URL tiếng Việt không dấu khớp tên thư mục feature.
   - (a) Không — ngoại lệ chỉ cho module ví dụ; module thật theo §1.1.
   - (b) Có — ADR mới đổi §1.1 và khuôn tên thư mục, khoá dịch cho module thật; màn Core giữ tên đang có hay đổi theo là câu hỏi riêng.
   - **Đề xuất: (a) tới khi module thật đầu tiên bắt đầu** — lúc đó quyết theo đội làm dự án đó.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Đo bằng lệnh ở *Bối cảnh*: những component trong lệnh chưa màn thật nào dùng, chỉ trang trưng bày ngoài khung; hàng loạt chưa màn Core nào khai. Người dùng muốn xem chúng trong màn nghiệp vụ có menu. **Chưa đo** gì về hiệu năng — không cần cho quyết định này |
| 2 | Phương án đơn giản hơn, vì sao không đủ | Phương án A — khu màn mẫu ở trang trưng bày: không menu, không khung, `ViewManager` không chạy ngoài phiên; người dùng không chọn |
| 3 | Chi phí vận hành thêm | Một module phải build theo mọi đổi API component Core; một tệp lắp ráp và bản rỗng; hai dòng `fileReplacements`; một nguồn dịch; ba lệnh kiểm mỗi lượt chạm module ví dụ; một bước gỡ ở mỗi dự án hạ nguồn. Không hạ tầng, không phụ thuộc mới, không thêm gì ở production |
| 4 | Ai bảo trì | `frontend-expert`: mã; ai đổi API một component Core thì sửa module ví dụ trong cùng lượt. `design-expert`: spec màn. `ba-analyst`: spec nghiệp vụ. Kiến trúc sư: F56, F68, câu tài liệu |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai*: bước gỡ ở §15.6 cộng một ADR mới; không chạm BE, schema, dữ liệu production |
| 6 | Có buộc Core biết nghiệp vụ không | Không ở mã Core: `core/`, `shared/`, `platform/`, tệp dịch Core, style, lưới, cổng không mang chuỗi nào của module ví dụ — lệnh 3 ở quyết định 17. Một ngoại lệ có tên: dòng tên trong `BUSINESS_MODULES`, tệp đó tồn tại để giữ tên module |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết hiệu lực | Còn áp dụng hôm nay |
| --- | --- | --- | --- |
| [0032](0032-module-mau-o-du-an-ha-nguon.md) | Sửa một phần | Câu *"Repo Core không chứa module mẫu nào"* — nay repo Core chứa đúng module ví dụ của ADR này. Ba lý do loại phương án A của ADR-0032 vẫn đúng; chúng là cái giá ở *Tiêu cực* | Quyết định 1, 2: module mẫu làm bản gốc cho skill scaffold là module thật đầu tiên của dự án hạ nguồn. Skill không viết từ module ví dụ — nó không có BE, quyền, schema |
| [0007](0007-fe-giu-cau-truc-thu-muc.md) | Không đổi | — | Toàn bộ |
| [0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 15 | Không đổi | — | Toàn bộ; tệp lắp ráp mượn khuôn của nó |
| [0152](0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) quyết định 6, 7 | Không đổi | — | Áp cho màn Core. Màn ví dụ khai hành động mà service bộ nhớ làm được |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0032. **Lượt sửa cùng ngày sau câu trả lời của người dùng sửa:** tệp này, dòng mục lục, F56 và F68 ở [`../RULES-FE.md`](../RULES-FE.md), các câu tài liệu ở bảng dưới, một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Spec nghiệp vụ: `business-rules.md`, `ui-spec.md` của feature `sample-catalog` dưới `spec/` có trên đĩa (đọc 2026-11-17, lượt `ba-analyst` song song) — chưa ai đối chiếu với ADR này | Khớp quyết định 2, 10, 14, 16 | Trước `design-expert` | `ba-analyst` |
| Không có spec màn của module ví dụ dưới `docs/Design/Screens/` | Spec màn danh sách, form, chi tiết — quyết định 14, 15 | Sau `ba-analyst` | `design-expert` |
| F56, F68 ở `docs/RULES-FE.md` có phần của module ví dụ | — | Xong 2026-11-17 | Kiến trúc sư |
| Câu *module mẫu không ở repo Core* ở lộ trình FE; dòng *chưa có `modules/`* ở `docs/README.md`; phân vùng và mục *Gỡ module ví dụ* ở `repo-artifact.md` §15.5, §15.6; cây `public/` và đoạn module ví dụ ở `fe-architecture.md` §1.1, §2.4; câu nguồn chỉ-dev ở `08-i18n.md` §2.3 | — | Xong 2026-11-17 | Kiến trúc sư |
| `src/FE/eslint.boundaries.cjs`, chuỗi `module.exports = { BUSINESS_MODULES: [] };`; thư mục `src/FE/src/app/modules/` không có | Mảng có `'sample-catalog'`; thư mục module cùng `README.md` một câu — quyết định 18; canary ở quyết định 6 | Lượt mã | `frontend-expert` — chạm `core-paths`, qua `core-reviewer` |
| `src/FE/src/app/app.config.ts`, chuỗi `sources: ['/i18n/'],`; `src/FE/angular.json` không thay tệp nào khác ngoài môi trường ở cấu hình `e2e` | Tệp lắp ráp, bản rỗng, hai dòng `fileReplacements`, dòng trải ở `app.routes.ts`, `app.config.ts` — quyết định 7, 8 | Lượt mã | `frontend-expert` |
| `src/FE/src/app/core/menu/menu.service.ts`, chuỗi `layMenu(): Observable<readonly MenuNode[]> {` | Không đổi; bản dev thay bằng `SampleCatalogMenuService` — quyết định 9 | Lượt mã | `frontend-expert` |
| Ô trạng thái F2 (`📐`), F4 (`✅⌀`) ở `docs/RULES-FE.md` | Theo canary và section F4 trên cây có module | Khi mã về | Kiến trúc sư |

## Liên quan

- [ADR-0032](0032-module-mau-o-du-an-ha-nguon.md) — module mẫu của skill scaffold ở dự án hạ nguồn; phần bị sửa ghi ở bảng trên.
- [ADR-0007](0007-fe-giu-cau-truc-thu-muc.md), [ADR-0036](0036-f4-rong-khop-rong-la-hop-le.md) — tầng `modules/`, F2, F4.
- [ADR-0100](0100-host-thuoc-vung-du-an-ba-vung-so-huu-tep.md) — vùng dự án giữ tệp mẫu trong repo Core.
- [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 15 — khuôn chặn khỏi production bằng thay tệp.
- [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2, §10 — ngưỡng hai module, khối `core-paths`.
- [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §1, §2.4, §2.8, §3, §4; [`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §1.1; [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.2, §1.4, §1.6, §2; [`../OWNERSHIP.md`](../OWNERSHIP.md) §7; [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.6.
