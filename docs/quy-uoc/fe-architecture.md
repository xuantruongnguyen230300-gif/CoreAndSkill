---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Kiến trúc Frontend — bốn tầng và hàng rào giữ chúng

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-21, **chỉ §2.8 và §3**; 2026-10-06 thêm §2.3 `platform/loi/`; 2026-10-08 thêm dòng `navigation/` của §2.1; 2026-11-04 thêm câu hoãn trường lọc của §2.7; 2026-11-07 dòng provider hoạt ảnh của §2.6; 2026-11-09 thư mục `scripts/` của §1.1; 2026-11-10 §2.8 luật 11, 12; 2026-11-11 dòng `platform/trung-bay/` của §2.3; 2026-12-07 đoạn `modules/` của §2.4, dòng `i18n-app/` của §1.1; phần còn lại chưa ai đối chiếu):
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | `src/FE/src/app/core/list/list-state.store.ts` — `connect(`, `TEN_DUNG_CHUNG` (đối chiếu 2026-09-24). Luật 2, 3, 5, 9 phân trang số của §2.8 — ✅ **CÓ THẬT** (đối chiếu 2026-11-16): chuỗi `setPaging(change: ListPagingChange): void {`, `readonly pageSize = computed<CoTrang>(`, `readonly gridState = computed<ListGridState>(`; `src/FE/src/app/core/list/list-paging.ts`, chuỗi `export const CO_TRANG_CHO_PHEP = [20, 50, 100] as const;`; không còn `loadMore`, `canLoadMore`, `KHOA_PHAN_TRANG_CU`; test `list-state.store.spec.ts` khối `describe('luật 2, 9 — phân trang số: page, pageSize trên URL'` | — |
> | §2.8 luật 11, 12 — phần của `core/list/` và `shared/` (đối chiếu 2026-11-10): `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `applyQuery(change: ListQueryChange): void {`, `readonly defaultQuery: GridQuery = TRUY_VAN_MAC_DINH;`, `readonly isDefaultQuery = computed(`, `export interface ListConnectOptions {`; `src/FE/src/app/core/list/list-views.service.ts`, chuỗi `export class ListViewsService {`; `src/FE/src/app/shared/components/list-view/filter-state.ts`, chuỗi `readonly source?: () => Partial<T>;`, `readonly commit?: (value: T) => void;`; `src/FE/src/app/shared/components/list-view/list-view-targets.ts`, chuỗi `export function listViewTargets(`; `src/FE/src/app/shared/components/list-view/list-view-store.ts`, chuỗi `export function listViewStore(`; `src/FE/src/app/shared/components/view-manager/view-set.ts`, chuỗi `(this.options.applyDefault ?? this.options.apply)(`. Phần của màn (đối chiếu 2026-11-10): `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.ts`, `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.ts`, `src/FE/src/app/platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.page.ts` — mỗi tệp có chuỗi `listViewTargets(this.store`, `store: listViewStore(inject(ListViewsService), KHOA_DANH_SACH),` và `waitFor: this.xem.ready`; màn người dùng bọc `apply`, `applyDefault` (chuỗi `applyDefault: (s) => this.diemNoiXem.applyDefault?.(`) và dựng `FilterState` ở `src/FE/src/app/platform/quan-tri/nguoi-dung/state/loc-nguoi-dung.store.ts`, chuỗi `readonly bo = new FilterState<LocNguoiDung>(` với `commit` gọi `this.list.setFilters({`; màn vai trò, đơn vị không có panel lọc. Test của màn: `danh-sach-nguoi-dung.noi-trang-thai.spec.ts` cùng thư mục page, khối `describe('chế độ xem đã lưu — mở trang (luật 12, mục Mở trang)'` | — |
> | `src/FE/src/app/platform/he-thong/don-vi/services/don-vi.mapper.ts` — `mapDonVi` ở `services/`; `state/` có ở ba feature của `platform/`, ví dụ `src/FE/src/app/platform/he-thong/don-vi/state/tao-don-vi.store.ts` — `class TaoDonViStore` ([ADR-0049](../adr/0049-trang-thai-quy-trinh-hop-thoai-o-state-khong-o-services.md)) | — |
> | §2.6 provider hoạt ảnh (đối chiếu 2026-11-07): tệp `src/FE/src/app/core/theme/core-animations.ts` không còn; `grep -rl -e 'provideCoreAnimations' -e 'provideNoopAnimations' -e 'platform-browser/animations' -e '@angular/animations' src e2e package.json`, chạy trong `src/FE`, không in gì — [ADR-0124](../adr/0124-go-nua-provider-hoat-anh-giam-chuyen-dong-dua-vao-css-toan-cuc-va-safe-f39-het-ap-dung.md) | — |
> | §1.1, §2.5 giá trị của bản cài (đối chiếu 2026-11-18): `src/FE/src/app/core/config/khai-bao-moi-truong.ts` có `export function khaiBaoMoiTruong(moiTruong: MoiTruong): MoiTruong {`; không còn token `TENANT_CODE` — `grep -rn TENANT_CODE src/FE/src` không in dòng nào | — |
> | §2.3 `platform/trung-bay/` (đối chiếu 2026-11-11): page `src/FE/src/app/platform/trung-bay/pages/trung-bay/trung-bay.page.ts`, chuỗi `export class TrungBayPage`; model `src/FE/src/app/platform/trung-bay/models/trung-bay.model.ts`, chuỗi `export const NHOM_TRUNG_BAY`; tệp tuyến `src/FE/src/app/trung-bay.routes.ts`, chuỗi `path: 'trung-bay',`, không mang `canActivate`; `src/FE/src/app/app.routes.ts` trải `...TRUNG_BAY_ROUTES,` trước nhánh khung mang `canActivate: [authGuard` — tức ngoài khung, ngoài `authGuard`. Lệnh 2 ở quyết định 15 của [ADR-0131](../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md), chạy trong `src/FE`, in đúng `src/app/trung-bay.routes.ts`. Phần chặn khỏi production: hiện trạng ở luật F68 của [`../RULES-FE.md`](../RULES-FE.md); ca lưới, quét axe của trang: ở luật F56 cùng tệp | — |
> | §2.4 `modules/`, dòng `i18n-app/` của §1.1 — nhánh `projects/manager-green/dev` (đối chiếu 2026-12-07): `src/FE/eslint.boundaries.cjs`, chuỗi `BUSINESS_MODULES: ['nong-nghiep']`; `src/FE/src/app/app.routes.ts`, chuỗi `import('./modules/nong-nghiep/nong-nghiep.routes').then((m) => m.NONG_NGHIEP_ROUTES),`; `src/FE/src/app/app.config.ts`, chuỗi `sources: ['/i18n/', '/i18n-app/'],`; thư mục `src/FE/public/i18n-app/` có `vi.json`. Module ví dụ không còn: thư mục `src/FE/src/app/modules/sample-catalog/`, `src/FE/public/i18n-sample/` không có; `grep -rln -e 'sample-catalog' -e 'SAMPLE_CATALOG' -e 'i18n-sample' src/FE/src/app/app.routes.ts src/FE/src/app/app.config.ts src/FE/angular.json src/FE/eslint.boundaries.cjs src/FE/public`, chạy ở gốc repo, không in gì | — |
> | §2.3 `platform/loi/` (đối chiếu 2026-10-06): hai page nằm ở `src/FE/src/app/platform/loi/pages/khong-co-quyen/khong-co-quyen.page.ts` và `src/FE/src/app/platform/loi/pages/khong-tim-thay/khong-tim-thay.page.ts`; `src/FE/src/app/app.routes.ts` có `import('./platform/loi/pages/khong-co-quyen/khong-co-quyen.page')` | — |
> | §2.5 khuôn `core-i18n.ts`, phần khuôn ngày giờ — ✅ **CÓ THẬT** (đối chiếu 2026-11-09): mã khớp khuôn §2.5 — `src/FE/src/app/core/config/core-i18n.ts`, chuỗi `{ provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { dateFormat: macDinh.dateTimeFormat } },`; `src/FE/src/app/app.config.ts`, chuỗi `dateTimeFormat: 'HH:mm dd/MM/y',`. Phần `injectCoreLocale` — ✅ **CÓ THẬT** (đối chiếu 2026-11-10): `src/FE/src/app/core/config/core-i18n.ts`, chuỗi `return inject(LOCALE_ID);` | — |
> | §1.1 không có thư mục `scripts/` — khớp đĩa (đối chiếu 2026-11-09): thư mục `src/FE/scripts/` không còn; `src/FE/package.json` có `"start": "ng serve"`, không còn khoá `prestart` — [ADR-0129](../adr/0129-development-nhan-moi-cong-https-localhost-mot-ham-origin-chung-cho-cors-va-lop-1-go-kiem-cong-prestart.md) quyết định 4. Công cụ máy dev đầu tiên của FE về sau: lý do đặt chỗ ở dòng *Sinh từ lỗi thật trên máy dev* ngày 2026-11-09 của [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md), điểm (4) | — |
> | §2.1 dòng `navigation/` (đối chiếu 2026-10-08): `src/FE/src/app/core/navigation/loi-tai-phan-ma.ts` có `@Injectable({ providedIn: 'root' })` ngay trên `export class LoiTaiPhanMaService {`, không import gì từ `shared/`, `platform/`, `modules/` | — |
>
> Lý do đằng sau ranh giới Core ↔ Module (chung cho cả BE lẫn FE): [`../kien-truc-core-module.md`](../kien-truc-core-module.md).

---

## 1. Bốn tầng — và một chiều duy nhất — định nghĩa gốc

```
modules/     ← nghiệp vụ riêng từng dự án. Lazy-loaded. Mỗi module một domain.
   ↓
platform/    ← màn hình Core: đăng nhập, đổi mật khẩu, quản trị người dùng, phân quyền
   ↓
shared/      ← thứ dùng chung KHÔNG phải hạ tầng singleton: component dumb, directive, pipe, model
   ↓
core/        ← tầng đáy: interceptor, auth, guard, envelope HTTP, i18n, theme, menu, toast
```

**Chiều phụ thuộc chỉ đi xuống.** Một tầng được import mọi tầng dưới nó; không tầng nào được import lên trên. `core/` là tầng đáy — không import gì từ ba tầng còn lại.

Ngang hàng thì tuỳ tầng:

| Tầng | Import ngang hàng |
| --- | --- |
| `core/` | Được — `core/auth` dùng `core/http` là bình thường |
| `shared/` | Được |
| `platform/` | Được — màn hình Core lắp vào nhau là chuyện thường |
| `modules/` | **CẤM.** `modules/A` không import `modules/B` (luật F2) |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §1

### 1.1 Cây thư mục cấp `src/FE/` — cái gì nằm NGOÀI `src/app/`

```
src/FE/
├── public/                 # tài sản tĩnh copy nguyên trạng vào bundle, ra thẳng GỐC SITE
│   ├── favicon.ico
│   ├── fonts/              # woff2 tự host — không gọi CDN font lúc chạy
│   ├── i18n/               # bảng dịch của Core, nạp lúc chạy — v1 chỉ vi.json (wiki-core/fe/08-i18n.md §2.3)
│   └── i18n-app/           # bảng dịch của dự án, nạp sau và ghi đè được khoá Core — v1 chỉ vi.json.
│                           #   Dự án hạ nguồn tạo, và thêm '/i18n-app/' vào `sources` của CORE_I18N —
│                           #   thiếu dòng đó thì thư mục có cũng không được nạp. Repo Core không có (08-i18n.md §2.3);
│                           #   nhánh projects/manager-green/dev có — ✅ 2026-12-07 (neo ở bảng đầu tệp)
├── src/
│   ├── environments/       # cấu hình COMPILE-TIME: apiBaseUrl, tenantCode, production — bảng dưới
│   ├── styles/             # token global + style toàn cục — xem fe-ui-conventions.md
│   ├── index.html
│   ├── main.ts
│   └── app/                # bốn tầng, xem §2
├── e2e/                    # lưới giao diện Playwright — ADR-0117, luật F56
├── .nvmrc                  # phiên bản Node của môi trường build — cùng package.json là nguồn phiên bản
├── angular.json
├── eslint.boundaries.cjs   # mảng BUSINESS_MODULES — eslint.config.js và cổng F4 cùng đọc, §4.3–§4.4
├── eslint.config.js        # hàng rào ranh giới — §4
├── package.json
├── playwright.config.ts    # cấu hình lưới giao diện
└── tsconfig*.json
```

Không tạo thư mục mới ở cấp `src/FE/` khi chưa trả lời được: *"thứ này cần lúc build hay lúc chạy?"*
| | `src/environments/*.ts` | `public/*.json` |
| --- | --- | --- |
| Giá trị chốt lúc | **build** | **runtime**, fetch lúc khởi động |
| Đổi giá trị cần | build lại | thay file, không build lại |
| Dùng cho | `apiBaseUrl`, `tenantCode`, cờ `production` | bảng dịch |

**Không dựng cả hai cơ chế cho cùng một giá trị.**

**Các tệp môi trường** ([ADR-0116](../adr/0116-ma-don-vi-nghiep-vu-lay-tu-cau-hinh-ban-cai-form-hai-o-van-hanh-qua-lien-ket-rieng.md) QC4). Tệp môi trường **không** mang mã đơn vị nào — màn đăng nhập lấy danh sách đơn vị từ API ([`../contracts/auth.md`](../contracts/auth.md) §12; [ADR-0162](../adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md) quyết định 4).

| Tệp | Trong git | Được dùng bởi | Giá trị |
| --- | --- | --- | --- |
| `environment.ts` | Có | `ng test`, `ng lint`, và là kiểu của `environment` | Placeholder **không rỗng**. **Không bao giờ vào artifact sản xuất** — cấu hình `production` thay nó |
| `environment.development.ts` | Có | `ng serve`, build `development` | `apiBaseUrl` trỏ API máy dev — cặp 1 ở [`chay-may-dev.md`](chay-may-dev.md) §5 |
| `environment.ban-cai.ts` — tệp môi trường của bản cài | **Không** — `.gitignore` | Build `production`, qua `fileReplacements` | Người triển khai tạo cho từng bản cài, chép từ mẫu `environment.ban-cai.mau` cùng thư mục. Chỉ mang `apiBaseUrl` của bản cài |
| `environment.e2e.ts` | Có | Build và serve cấu hình `e2e` — lưới giao diện ([ADR-0117](../adr/0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) QC1) | Giá trị giả, khai qua `khaiBaoMoiTruong`: `apiBaseUrl` trên miền `.invalid`, khác nguồn với dev server, bị `page.route` của lưới chặn — chuỗi `api.e2e-gia.invalid`; `tenantCode` giả — chuỗi `E2E-GIA`. **Không** dùng tệp bản cài: kết quả lưới không được phụ thuộc giá trị riêng của một máy |

- **Thiếu tệp bản cài thì build `production` hỏng** — luật F54. Đó là chủ ý: không artifact nào ra được với `apiBaseUrl` placeholder.
- **Tệp bản cài khai giá trị qua hàm khai báo `khaiBaoMoiTruong` ở `core/config/`**, hàm đó ép tệp khớp kiểu `MoiTruong` — thiếu hay thừa khoá là lỗi biên dịch. Viết tay không qua hàm thì mất lớp kiểm này.
- **Mẫu không mang đuôi `.ts`**: `tsconfig.app.json` biên dịch mọi tệp `.ts` dưới `src/`, nên một mẫu `.ts` để trống làm hỏng mọi build, kể cả CI.
- **Cấu hình `e2e` trong `src/FE/angular.json`:** build tối ưu như `production` nhưng không `budgets` — bước 4b đã canh ngân sách; `serve` chạy http — chứng chỉ máy dev nằm ngoài git —, cổng cố định (chuỗi `"port": 4300`), tắt nạp lại nóng. `webServer` của `playwright.config.ts` dựng nó; `ng serve` không cấu hình vẫn là `development`, có SSL.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §1.1

---

## 2. Mỗi tầng chứa gì, cấm chứa gì

### 2.1 `core/` — hạ tầng toàn app

```
core/
├── auth/            # trạng thái phiên, đăng nhập/đăng xuất, permission signal
├── config/          # InjectionToken seam — bảng §2.5 (trừ API_BASE_URL ở http/); hàm khai báo tệp môi trường — §1.1
├── guards/          # authGuard, permissionGuard, mustChangePasswordGuard
├── http/            # envelope model, hàm CRUD dùng chung, unwrap, mapper lỗi, dịch mã lỗi (dich-loi.ts)
├── interceptors/    # thứ tự khai ở fe-api-client.md, KHÔNG tuỳ tiện
├── i18n/            # cấu hình ngx-translate, loader, service đổi ngôn ngữ
├── jobs/            # hỏi việc nền GET /core/jobs/{id} theo chu kỳ — chỗ duy nhất gọi endpoint đó (ADR-0158 quyết định 19)
├── list/            # trạng thái màn danh sách: GridQuery, ListStateStore; ListViewsService — §2.8
├── menu/            # menu động theo quyền
├── navigation/      # bắt lần điều hướng hỏng vì không tải được phần mã của tuyến — fe-routing-guard.md §8.1
├── nhap-tep/        # kiểu khuôn nhập, khai báo trường, nguồn nhập HTTP theo card exports.md §2 (ADR-0158); hộp nhập ở shared/components/
├── theme/           # ThemeService chuyển sáng/tối, hằng điểm ngắt cho TypeScript — cơ chế ở wiki-core/fe/04
├── toast/           # ToastService giữ danh sách toast đang hiện; component vẽ toast ở shared/components/toast/
└── unsaved-changes/ # hỏi-và-chặn khi rời màn còn thay đổi chưa lưu (fe-routing-guard.md §4.1); hộp thoại ở platform/shell/
```

| Được chứa | **Cấm** chứa |
| --- | --- |
| Service `providedIn: 'root'`, sống suốt vòng đời app | Component có template người dùng nhìn thấy |
| Interceptor, guard, resolver | Bất cứ import nào từ `shared/`, `platform/`, `modules/` |
| Kiểu và hàm thuần dùng bởi hạ tầng | Tên sản phẩm, đường dẫn route cụ thể, bảng màu của một dự án — chúng vào qua **seam** (§2.5) |
| `InjectionToken` khai seam cấu hình | Logic riêng của đúng một feature |

**Phép thử `core/` vs `shared/services/`:** *bỏ hết màn hình đi thì service này còn nghĩa gì không?* Còn → `core/`. Không → `shared/services/`.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §2.1

### 2.2 `shared/` — dùng chung nhưng không phải hạ tầng

```
shared/
├── components/   # dumb UI tái dùng > 1 feature, tự dựng trên token CSS ba tầng và Angular CDK. Không biết nghiệp vụ, không biết API.
├── forms/        # hạ tầng form dùng chung: gắn fieldErrors vào control, hiển thị lỗi, banner lỗi chung, focus ô sai (chủ: fe-ui-conventions.md §6.2)
├── directives/   # directive dùng chung: coreHasPermission
├── pipes/        # pipe thuần
├── models/       # kiểu dùng chung giữa nhiều feature — KHÔNG phải DTO
└── services/     # service TRẠNG THÁI UI: không gọi HTTP, không giữ phiên
```

`shared/` có **một** tầng component, `components/`: ranh giới, cột "Nền" và chỗ của thư viện chuyên dụng ở [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §2, §3.

**Component dùng chung được ghép component dùng chung khác; nội dung do màn quyết thì vào qua slot.** Khối rỗng, khối lỗi của bảng là input `TemplateRef` do màn cấp — khuôn slot: [`../Design/Components/Table.md`](../Design/Components/Table.md), mục *Slot nội dung trạng thái*; phần template ghép slot ở [`ly-do/fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §2.8.

> ⚠️ **Thư mục vắng mặt trong sơ đồ này là thư mục không cổng nào canh.** Thêm thư mục con vào `shared/` thì thêm dòng ở đây trước.

| Được chứa | **Cấm** chứa |
| --- | --- |
| Component chỉ nhận `input()` và phát `output()` | Component tự inject service lấy dữ liệu (luật F11 — token được tha: [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.8) |
| Component bọc thư viện chuyên dụng — mỗi ca một ADR, [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §2 | Gọi `HttpClient` |
| Kiểu dùng chung giữa nhiều feature | DTO — DTO thuộc feature, xem [`fe-api-client.md`](fe-api-client.md) |
| | Import từ `platform/` hoặc `modules/` — luật F35 (§4.7) |

> `shared/` là một phần của **CoreBase**, đi theo khi mang nền tảng sang dự án khác: nó không được biết tên sản phẩm, bảng màu cụ thể hay route nghiệp vụ nào.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §2.2

### 2.3 `platform/` — Màn hình Core — định nghĩa gốc

Màn hình có nghĩa với **mọi** sản phẩm dựng trên nền tảng: đăng nhập, đổi mật khẩu bắt buộc, hồ sơ cá nhân, quản trị người dùng, quản trị vai trò, phân quyền, quản trị đơn vị (khu hệ thống).

**Trang chủ** cũng thuộc `platform/`, nhưng Core chỉ cấp **trang chào tối giản** — tên đơn vị, lời chào, lối tắt tới các màn người dùng có quyền; không gọi endpoint riêng, chỉ dùng lại thông tin phiên và menu.

Trang chủ đi qua seam `CORE_HOME` (§2.5): dự án cấp **hàm nạp lười** component của mình, **không** sửa route và không sửa khung shell. Route trang chủ của Core đọc token ngay trong `loadComponent` (khuôn ở §2.5); không khai thì trang chào của Core. Component biểu đồ thuộc Core ([`../adr/0019-ba-component-nang-thuoc-core.md`](../adr/0019-ba-component-nang-thuoc-core.md)) nhưng hôm nay chưa có spec sống: hình thức do `docs/Design/` quyết khi dựng ([`../Design/COMPONENTS.md`](../Design/COMPONENTS.md)). **Thư viện** biểu đồ thuộc nhóm thêm-khi-cần, nạp theo yêu cầu ([`../wiki-core/fe/01-core-components.md`](../wiki-core/fe/01-core-components.md) §3, ADR-0019 ràng buộc 1).

Mỗi màn ở trên có một card trong [`../contracts/`](../contracts/). **Quản trị menu KHÔNG nằm trong danh sách**: ở v1 menu là dữ liệu seed ([`../contracts/meta-menu.md`](../contracts/meta-menu.md) §2).

Cấu trúc con giống hệt `modules/` (§3); khác biệt duy nhất là **ý nghĩa**.

`platform/` giữ thêm các thư mục không phải feature:

| Thư mục | Chứa gì |
| --- | --- |
| `platform/loi/` | Hai trang lỗi trong khung, `khong-co-quyen` và `khong-tim-thay` — không `*.routes.ts`, không service. Page vẫn nằm ở `loi/pages/<ten-page>/` như §3, để F10 quét tới |
| `platform/shell/` | **Khung ứng dụng — smart.** Inject phiên và menu, rồi truyền dữ liệu xuống khung `core-app-shell` cùng `core-sidenav`, `core-topbar` của nó qua `input()`. Ba component đó **dumb**, ở `shared/components/app-shell/` — hình thức và hành vi theo [`../Design/Components/AppShell.md`](../Design/Components/AppShell.md) — luật F11 áp cho chúng như mọi component khác, không ngoại lệ; `shell.component.html` không viết tay `<nav>`, `<header>`, `<main>` (luật F27) |
| `platform/config/` | Seam `CORE_SCREEN_EXT` (§2.7). Đặt ở đây vì kiểu dòng của nó là model của màn `platform/`, mà `core/` không được import `platform/` (luật F1) |
| `platform/trung-bay/` | ✅ **CÓ THẬT** (đối chiếu 2026-11-11) — vị trí, tuyến, chỗ đứng ngoài khung và ngoài `authGuard`; neo ở bảng đầu tệp, dòng *§2.3 `platform/trung-bay/`*. Chưa đối chiếu: vế *mọi trạng thái spec khai, sáng và tối* — người dùng duyệt ở mốc 1. Ca lưới, quét axe của trang: hiện trạng ở luật F56. **Trang trưng bày, chỉ bản dev**: tuyến `/trung-bay`, ngoài khung ứng dụng và ngoài `authGuard`; hiện mỗi component dùng chung ở mọi trạng thái spec khai, sáng và tối, làm đích quét axe cho component chưa màn nào dùng. Tuyến khai ở một tệp tuyến riêng cạnh `app.routes.ts` — tệp duy nhất trỏ vào thư mục này; cấu hình `production` thay tệp đó bằng mảng rỗng (luật F68; [`../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md`](../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 15). Không phải màn: không spec màn, không card — ngoại lệ có tên của F56 |

Phân vân `platform/` hay `modules/`, hỏi: *"màn này có ý nghĩa với sản phẩm tiếp theo dựng trên nền tảng này không?"* Có → `platform/`. Không → `modules/`.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §2.3

### 2.4 `modules/` — nghiệp vụ riêng dự án

```
modules/
├── <ten-module-a>/
└── <ten-module-b>/
```

Mỗi thư mục con là **một domain nghiệp vụ**, lazy-loaded, tên trùng với tên khai trong mảng `BUSINESS_MODULES` của `eslint.boundaries.cjs` (§4.3–§4.4).

Tương ứng phía BE là một `Modules.<X>.*`; ranh giới khi nào tách module mới ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.3.

**Nhánh dự án `projects/manager-green/dev`** — ✅ **CÓ THẬT** (đối chiếu 2026-12-07; neo ở bảng đầu tệp, dòng *§2.4 `modules/`*). `modules/` có module `nong-nghiep` của [ADR-0176](../adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) quyết định 2 — khuôn FE của [ADR-0167](../adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 7 —, vào `app.routes.ts` bằng một tuyến lười; định danh tiếng Anh là ngoại lệ có tên của nó ([`fe-routing-guard.md`](fe-routing-guard.md) §1.1). Module ví dụ `sample-catalog` của [ADR-0155](../adr/0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md) không còn trên nhánh — gỡ theo [`repo-artifact.md`](repo-artifact.md) §15.6, mục *Gỡ module ví dụ*.

### 2.5 Seam — `core/` giữ CƠ CHẾ, app cấp DỮ LIỆU

`core/` và `shared/` mang đi được sang dự án khác, nên **mọi dữ liệu riêng của một dự án** phải đi vào chúng qua seam, không được khai cứng bên trong.

| Seam | Cấp gì cho `core/` | Chi tiết ở |
| --- | --- | --- |
| `CORE_ROUTES` | Đường dẫn mà guard chuyển hướng tới | [`fe-routing-guard.md`](fe-routing-guard.md) |
| `CORE_BRANDING` | Tên sản phẩm, chữ tắt, ảnh logo tuỳ chọn | mục này |
| `CORE_HOME` | **Hàm nạp lười** component trang chủ; không khai ⇒ trang chào của Core | §2.3, khuôn ngay dưới |
| `CORE_I18N` | Danh sách ngôn ngữ, ngôn ngữ mặc định, và các nguồn tệp dịch theo thứ tự nạp | [`../wiki-core/fe/08-i18n.md`](../wiki-core/fe/08-i18n.md) §2.3 |
| `API_BASE_URL` | Base URL của API, cấp từ `environment.apiBaseUrl` | [`fe-api-client.md`](fe-api-client.md) §2.1 |
| Bảng màu | **Chưa có seam — ngoại lệ ghi tên của bảng này.** Giá trị token ở bảng máy đọc của [`../Design/DESIGN.md`](../Design/DESIGN.md); thư mục `src/FE/src/styles/` thuộc khối `core-paths` nên thuộc vùng Core, và dự án hạ nguồn **không** sửa nó. Dự án cần màu riêng thì dùng một tệp CSS ghi đè đặt ngoài mọi đường dẫn của khối `core-paths`, nạp sau CSS của Core, chỉ gán token công khai ([ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 5); thư mục và cách nạp do `frontend-expert` đặt, kích hoạt khi dự án đầu tiên cần ([ADR-0125](../adr/0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) quyết định 3). | [`../wiki-core/fe/04-design-token-system.md`](../wiki-core/fe/04-design-token-system.md) §7 |
| `CORE_SCREEN_EXT` | **Cột dự án thêm vào màn danh sách Core.** Token nằm ở `platform/config/`, **không** ở `core/` | §2.7 |

Khuôn bắt buộc, không phát minh khuôn thứ hai:

```typescript
// core/config/core-branding.ts — hợp đồng, KHÔNG có giá trị mặc định; khối import ở ly-do §2.5
export interface CoreBranding {
  readonly name: string;      // tên đầy đủ: hậu tố <title>, dòng chữ ở sidebar
  readonly shortName: string; // chữ tắt trong ô vuông thương hiệu
  readonly logoUrl?: string;  // ảnh logo (SVG, PNG) thay ô chữ ở thanh trên; không khai thì ô mang chữ tắt
}

export const CORE_BRANDING = new InjectionToken<CoreBranding>('CORE_BRANDING');

export function provideCoreBranding(branding: CoreBranding): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: CORE_BRANDING, useValue: branding }]);
}

// core/config/core-i18n.ts — cùng khuôn; nguồn tệp dịch theo thứ tự nạp: wiki-core/fe/08-i18n.md §2.3
/** Khai ở core vì CORE_I18N cấp nó (F1) — fe-ui-conventions.md §9. */
export interface LanguageOption {
  readonly code: string;        // mã BCP 47
  readonly nativeName: string;  // tên viết bằng CHÍNH ngôn ngữ đó
  readonly localeData: unknown; // import tĩnh '@angular/common/locales/<mã>' ở composition root — ADR-0063
  readonly dateTimeFormat: string; // khuôn ngày giờ của pipe `date`, bắt buộc — fe-ui-conventions.md §5.5
}

export interface CoreI18n {
  readonly languages: ReadonlyArray<LanguageOption>;
  readonly defaultLanguage: string;                  // MÃ — phải là `code` của một mục trong languages
  readonly sources: readonly string[];               // đường dẫn thư mục tệp dịch, tầng sau ghi đè tầng trước
}

export const CORE_I18N = new InjectionToken<CoreI18n>('CORE_I18N');

/** Đường đọc mã ngôn ngữ cho code ngoài seam — code đó không nêu LOCALE_ID (F36). Gọi trong ngữ cảnh inject. */
export function injectCoreLocale(): string {
  return inject(LOCALE_ID);
}

/** Luật F36: LOCALE_ID, registerLocaleData và DATE_PIPE_DEFAULT_OPTIONS CHỈ ở đây — fe-ui-conventions.md §5.5. */
export function provideCoreI18n(i18n: CoreI18n): EnvironmentProviders {
  const macDinh = i18n.languages.find((n) => n.code === i18n.defaultLanguage);
  if (!macDinh) throw new Error(`CORE_I18N: defaultLanguage '${i18n.defaultLanguage}' không có trong languages`);
  for (const ngonNgu of i18n.languages) {
    registerLocaleData(ngonNgu.localeData, ngonNgu.code); // MỌI ngôn ngữ khai, không riêng mặc định
  }
  return makeEnvironmentProviders([
    { provide: CORE_I18N, useValue: i18n },
    { provide: LOCALE_ID, useValue: i18n.defaultLanguage },
    // Không khai `timezone`: giờ hiện theo trình duyệt — wiki-core/fe/08-i18n.md §6.1
    { provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { dateFormat: macDinh.dateTimeFormat } },
  ]);
}

// core/config/core-home.ts — cùng khuôn; hàm nạp lười, không phải Type (ADR-0057)
export type CoreHomeLoader = () => Promise<Type<unknown>>;

export const CORE_HOME = new InjectionToken<CoreHomeLoader>('CORE_HOME');

export function provideCoreHome(load: CoreHomeLoader): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: CORE_HOME, useValue: load }]);
}

// platform/trang-chu/trang-chu.routes.ts — `loadComponent` chạy trong ngữ cảnh tiêm
const TRANG_CHAO_CORE: CoreHomeLoader = () =>
  import('./pages/trang-chu/trang-chu.page').then((m) => m.TrangChuPage);

export const TRANG_CHU_ROUTES: Routes = [
  {
    path: '',
    title: 'trangChu.tieuDe',
    loadComponent: () => (inject(CORE_HOME, { optional: true }) ?? TRANG_CHAO_CORE)(),
  },
];
```

**Token cố ý không có `factory` mặc định.** `CORE_HOME` cũng vậy nhưng đọc bằng `{ optional: true }` (ly-do §2.5). Route trang chủ phải có test chạy `loadComponent` thật.

Phép thử cho seam mới: *"giá trị này có đổi khi dựng sản phẩm khác trên cùng nền tảng không?"* Có → seam. Không → để trong `core/`.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §2.5

### 2.6 Composition root — nơi mọi seam được nối lại

Composition root phía FE (tương ứng "host mỏng" ở `be-architecture.md` §3) là **file cấu hình app**, nơi khai toàn bộ provider gốc.

**Luật:** `useExisting` khi hai token phải trỏ về **cùng một** thể hiện; `useClass` chỉ khi thật sự cần thể hiện thứ hai. Mặc định là `useExisting`.

**Luật:** mỗi bước khởi tạo chạy trước khi app dựng phải khai rõ **nó phụ thuộc bước nào**. Hai bước độc lập chạy song song được.

**Không provider hoạt ảnh nào của Angular.** Composition root không khai provider hoạt ảnh, và `src/FE/package.json` không khai `@angular/animations`: component dùng chung chạy chuyển động bằng CSS đọc token, không bằng bộ chạy đó. Giảm chuyển động không đi qua provider nào — một khối CSS toàn cục, luật F63. Vì sao, và vì sao F39 hết áp dụng: [`../adr/0124-go-nua-provider-hoat-anh-giam-chuyen-dong-dua-vao-css-toan-cuc-va-safe-f39-het-ap-dung.md`](../adr/0124-go-nua-provider-hoat-anh-giam-chuyen-dong-dua-vao-css-toan-cuc-va-safe-f39-het-ap-dung.md). Không import bộ chạy trở lại — luật F64; máy chặn tới đâu, phần nào còn hở: ô *Ép bằng gì* của F64 ở [`../RULES-FE.md`](../RULES-FE.md). Vì sao gỡ khỏi `package.json` chưa đủ, phải gỡ cả mục của gói trong lock: [`../adr/0128-tai-nhap-bo-chay-hoat-anh-khong-bi-lock-chan-luat-f64-review-canh-chua-dung-cong.md`](../adr/0128-tai-nhap-bo-chay-hoat-anh-khong-bi-lock-chan-luat-f64-review-canh-chua-dung-cong.md).

> 📖 Danh sách interceptor và thứ tự: [`fe-api-client.md`](fe-api-client.md) — file này không chép lại.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §2.6

---

### 2.7 Seam cho MÀN Core — định nghĩa gốc

Hợp đồng `CORE_SCREEN_EXT`:

```typescript
// platform/config/core-screen-ext.ts — hợp đồng, KHÔNG có giá trị mặc định; khối import ở ly-do §2.7
/** Một cột dự án THÊM vào màn danh sách Core. Khai ở composition root — không có view, nên không TemplateRef. */
export interface ScreenExtColumn<T> {
  readonly key: string;                   // duy nhất trong màn, không trùng khoá cột của Core
  readonly headerKey: string;             // KHOÁ i18n — màn Core dịch khi dựng cột; không phải chuỗi đã dịch
  readonly value: (row: T) => string;     // chuỗi ĐÃ định dạng; đọc signal thì ô tự cập nhật
  readonly width?: string;
  readonly align?: 'start' | 'end';
  readonly hideBelow?: 'xs' | 'sm' | 'md' | 'lg';
  readonly priority?: 'high' | 'low';
}                                         // không `sortable`: sortBy chỉ nhận allowlist của endpoint Core

/** Phần một dự án được phép THÊM vào một màn Core. Không có gì cho phép BỚT. */
export interface ScreenExtension<T> {
  readonly columns?: ReadonlyArray<ScreenExtColumn<T>>; // nối vào SAU cột của Core
}

/** Khoá là mã MÀN DANH SÁCH Core, kiểu dòng theo từng màn — khoá gõ sai là lỗi biên dịch. */
export interface CoreScreenExtensions {
  readonly users?: ScreenExtension<NguoiDung>;
  readonly roles?: ScreenExtension<VaiTro>;
  readonly tenants?: ScreenExtension<DonVi>;
  readonly auditLogs?: ScreenExtension<NhatKyHoatDong>;
}

export const CORE_SCREEN_EXT = new InjectionToken<CoreScreenExtensions>('CORE_SCREEN_EXT');

/** `factory` chạy trong ngữ cảnh tiêm — `value(row)` đọc được service của dự án. */
export function provideCoreScreenExt(factory: () => CoreScreenExtensions): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: CORE_SCREEN_EXT, useFactory: factory }]);
}
```

Màn Core đổi mỗi `ScreenExtColumn` thành một `DataGridColumn` (`labelKey` là `headerKey` của cột; ô vẽ bằng một mẫu `coreDataGridCell` đọc `value(row)`) ([`fe-ui-conventions.md`](fe-ui-conventions.md) §9).

Hành động dòng, trường lọc và nút riêng trên hàng công cụ **chưa** có điểm mở rộng: nút và hành động cần một dạng callback chưa ai dùng thật để đối chiếu. Trường lọc chờ cả hai phía. Phía FE, `Filter` nhận trường bằng chiếu nội dung, không có mảng cấu hình trường — ✅ CÓ THẬT (đối chiếu 2026-11-10): `src/FE/src/app/shared/components/filter/filter.component.ts`, chuỗi `Không mảng cấu hình trường` — nên seam chưa có dạng nào để đưa một trường dự án vào panel. Phía BE, truy vấn danh sách của Core nhận một tập tiêu chí đóng (như `src/BE/Core/CoreAndSkill.Core.Application/Users/GetUsersListQuery.cs`, chuỗi `public sealed record GetUsersListQuery(`), nên trường lọc dự án thêm cần cả một điểm mở rộng tiêu chí ở BE. Thêm một loại mở rộng vào `ScreenExtension` là đổi hợp đồng seam — viết ADR mới khi dự án hạ nguồn đầu tiên cần ([`../adr/README.md`](../adr/README.md) §2; hoãn ở [`../adr/0057-seam-fe-chi-mang-gia-tri-dung-duoc-o-composition-root.md`](../adr/0057-seam-fe-chi-mang-gia-tri-dung-duoc-o-composition-root.md)).

Luật của seam này:

1. **Chỉ THÊM, không BỚT.** Không có `hiddenColumns`, không có `removeActions`.
2. **Cột thêm nối vào SAU cột dữ liệu của Core, không chen giữa.** Ngoại lệ có tên: *cột hành động* vẫn đứng cuối ([`../Design/Components/Table.md`](../Design/Components/Table.md), mục *Cột hành động*), cột dự án ngay trước nó.
3. **Khoá là mã màn, không phải đường dẫn route.**
4. **Token không có `factory` mặc định** (cùng lý do với `CORE_BRANDING` ở §2.5), nhưng dự án **không** bắt buộc khai seam này. Màn Core đọc bằng `inject(CORE_SCREEN_EXT, { optional: true })?.<mã màn>`, không ép kiểu; kết quả `null` hoặc không có khoá của mình ⇒ chạy đúng bản gốc, không lỗi.
5. **Mọi màn danh sách Core trong `platform/` tự đọc token và tự nối phần mở rộng** theo mã màn của mình. Phạm vi seam là màn danh sách; màn hồ sơ và các màn form không có khoá. Cổng: F25 ở [`../RULES.md`](../RULES.md) §7.
6. **Khoá cột trùng là lỗi cấu hình — màn ném `Error` khi khởi tạo**, ở dev lẫn production: cột dự án trùng khoá cột Core, hoặc hai cột dự án trùng nhau. Thông báo nêu mã màn và khoá. Không bỏ qua cột, không đè cột Core. Phép kiểm ở **một** chỗ cho mọi màn: `platform/config/cot-mo-rong.ts` — [ADR-0084](../adr/0084-khoa-cot-mo-rong-trung-thi-man-core-nem-loi-khi-khoi-tao.md).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §2.7

### 2.8 Trạng thái màn danh sách — định nghĩa gốc

[`../wiki-core/fe/11-grid-and-metadata.md`](../wiki-core/fe/11-grid-and-metadata.md) §3–§4 mô tả **cái gì** phải làm; mục này chốt **ai** làm và **làm thế nào**: đúng **một** mẫu, `ListStateStore` ở `core/list/`. Mọi màn danh sách — `platform/` lẫn `modules/` — dùng mẫu này; không màn nào tự viết lại vòng *đọc URL → gọi API → đổi trạng thái*.

**Ngoại lệ có tên duy nhất — danh sách thông báo.** Trang `/thong-bao` và panel của chuông dùng chung một store riêng, không `ListStateStore` ([`../Design/Screens/78-nong-nghiep-khu-thong-bao-trong-ung-dung.md`](../Design/Screens/78-nong-nghiep-khu-thong-bao-trong-ung-dung.md)). ✅ **CÓ THẬT** (đối chiếu 2026-12-02): `src/FE/src/app/platform/notifications/state/notification-list.store.ts`, chuỗi `export class NotificationListStore`; panel cấp nó ở `src/FE/src/app/platform/notifications/pages/notification-bell/notification-bell.page.ts`, chuỗi `providers: [NotificationListStore]`. Ba lý do cùng lúc: danh sách không phải `DataGrid` — không cột, không sắp xếp, không tìm, không chế độ xem —; cùng một store phục vụ panel, nơi không có URL; đánh dấu đã đọc lạc quan sửa từng dòng tại chỗ, `ListStateStore` không có API cho việc đó. Ngoại lệ chỉ miễn hai điều: *dùng `ListStateStore`*, và §2.7 luật 5 — seam cột gắn với `DataGrid`. Trang vẫn theo luật 1, 2, 3, 5, 6, 7 dưới đây, luật 4 trừ vế chờ ngừng gõ — không có ô tìm; lệch có tên duy nhất: bộ lọc trên URL mang tên `chuaDoc` theo spec màn, trên dây là `unreadOnly`. Màn danh sách khác không viện dẫn ngoại lệ này: màn thứ hai không dùng lưới thì xét mở rộng `ListStateStore` cho cả hai, hoặc ghi một ngoại lệ có tên riêng (dòng *Danh sách thông báo giữ store riêng* ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)).

Hiện thực nằm ở tệp nguồn, tài liệu không giữ bản sao: `src/FE/src/app/core/list/grid-query.ts` — `export interface GridQuery extends PageQuery` (bộ lọc riêng của endpoint ở `filters`, mỗi khoá một tham số rời); `src/FE/src/app/core/list/list-state.store.ts` — `export class ListStateStore<T>`, hằng số `NGUNG_GO_MS` kèm lý do ngay cạnh; `src/FE/src/app/core/list/list-paging.ts` — `CO_TRANG_CHO_PHEP`, `CO_TRANG_MAC_DINH`, `kepCoTrang`, `gridStateOf`. Store phát `query` (bản đọc của URL), `state` (`idle` · `loading` · `error` · `empty` · `empty-filtered` — cái cuối khi đang có từ khoá hoặc bộ lọc), `rows`, `totalCount`, `errorCode` (mã lỗi của lần tải cuối — luật 10); màn đổi truy vấn qua `setSort`, `setSearchText`, `setFilters`, `applyQuery`, `reload`, và đổi trang qua `setPage`, `setPageSize`, `setPaging` (luật 9); `page`, `pageSize`, `sortBy`, `sortDescending`, `gridState` là bản đọc cho `DataGrid`. `connect()` gọi đúng một lần mỗi màn — gọi lại thì ném lỗi. Giá trị mặc định không nằm trên URL. Lỗi tải đổi `state` sang `error` và đặt `errorCode`; câu lỗi là việc của `errorInterceptor`. `rows` rỗng không có nghĩa *không có dữ liệu* — `state` mới mang nghĩa đó.

Màn danh sách dùng mẫu này — phần `.ts` dưới đây; phần template (bind `DataGrid`, bộ lọc và hai slot trạng thái) ở [`ly-do/fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §2.8:

```typescript
// platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.ts — trích: tệp thật còn PageHeader,
// cột, bộ lọc, chế độ xem, nút xuất, CORE_SCREEN_EXT và các hộp thoại. Khối import ở ly-do §2.8
@Component({
  selector: 'app-danh-sach-nguoi-dung',
  standalone: true,
  imports: [TranslatePipe, CoreDataGrid, CoreDataGridCell, CoreEmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore], // luật 7 — một thực thể cho MỘT màn
  templateUrl: './danh-sach-nguoi-dung.page.html',
})
export class DanhSachNguoiDungPage {
  private readonly service = inject(NguoiDungService);

  protected readonly list = inject<ListStateStore<NguoiDung>>(ListStateStore)
    .connect((q) => this.service.danhSach(q)); // rowKey mặc định 'id' — luật 9
}
```

Luồng tải qua `connect()`: page **không** `catchError`, `subscribe`, `try/catch` — [`fe-api-client.md`](fe-api-client.md) §3; tra cứu phụ: §6.1.

**Danh sách phân trang số phía máy chủ.** Lưới hiện thanh phân trang — trước, sau, số trang rút gọn, chọn cỡ trang, dòng *a–b / N*; cỡ trang mặc định `20`, `page` và `pageSize` lên URL, chế độ xem đã lưu mang lại `pageSize` ([ADR-0145](../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 3–5; hợp đồng dây: [`../contracts/README.md`](../contracts/README.md) §8). Hình thức do spec `DataGrid`, `Pagination` ở `docs/Design/` giữ. Luật 2, 3, 5, 9 dưới viết theo phân trang số.

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** ([ADR-0145](../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 3–5; [ADR-0152](../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) quyết định 4):
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | ✅ Store phân trang số (đối chiếu 2026-11-16) — `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `setPaging(change: ListPagingChange): void {`; `loadMore`, `canLoadMore`, `KHOA_PHAN_TRANG_CU` đã rời store; test `list-state.store.spec.ts` khối `describe('luật 2, 9 — phân trang số: page, pageSize trên URL'` | — |
> | ✅ Ba màn danh sách trên `DataGrid`, nối `page`, `pageSize`, `gridState` của store (đối chiếu 2026-11-16) — `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`, chuỗi `<core-data-grid`, chuỗi `[state]="list.gridState()"`, chuỗi `[page]="list.page()"`; cùng ba chuỗi ở `danh-sach-vai-tro.page.html`, `danh-sach-don-vi.page.html` | — |

Luật của tầng này:

1. **Truy vấn sống trên URL, và URL là nguồn sự thật.** Mọi thay đổi đi qua setter rồi lên URL; không set thẳng vào signal, và không ghi lại URL sau khi tải xong (bẫy vòng lặp ở [`../wiki-core/fe/11-grid-and-metadata.md`](../wiki-core/fe/11-grid-and-metadata.md) §3.3).
2. **Tên trên URL = tên trên dây = tên trong `GridQuery`.** Query param đọc từ URL được kiểm: sai dạng thì bỏ; đúng dạng mà vượt khoảng của hợp đồng thì BE trả 400 và màn vào `error` — không vá âm thầm ([`../contracts/README.md`](../contracts/README.md) §8). **URL mang `page`, `pageSize`:** link, Back, tải lại giữ đúng trang đang xem; giá trị mặc định không lên URL ([ADR-0145](../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 4). Trang vượt trang cuối — dữ liệu co lại giữa hai lần xem — thì store tải trang cuối có dữ liệu một lần và ghi URL bằng `replaceUrl`.
3. **Đổi truy vấn — từ khoá, bộ lọc, sắp xếp, cỡ trang, chế độ xem — hay tạo mới một dòng thì về trang 1. Thao tác ghi trên một dòng đang có và nút Thử lại giữ trang đang xem** (luật 9; người dùng chốt 2026-11-16, dòng *Tải lại sau thao tác ghi* ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)).
4. **Ba cơ chế chống gọi dồn dập, cả ba ở store.** Chờ ngừng gõ (`setSearchText`), bỏ qua truy vấn trùng, và **huỷ kết quả của request cũ khi request mới đã đi**. Màn nối `valueChange` của `Search` (`app-search`, `shared/components/search/`) thẳng vào `setSearchText` và để input `debounce` của nó ở mặc định `0`: ô tìm phát ở mọi lần gõ, không chờ bên trong, không ghi URL — store chờ ngừng gõ rồi mới ghi ([`../Design/Components/Search.md`](../Design/Components/Search.md), bảng API, dòng `debounce`). **Ngưỡng chờ là hằng số `NGUNG_GO_MS` của store**, lý do ghi ngay cạnh hằng số — không phải input `debounce` của `Search`, không phải tham số của `connect()`.
5. **`replaceUrl` cho thay đổi liên tục, không cho thay đổi rời rạc.** Gõ vào ô tìm thay URL tại chỗ; sắp xếp, bộ lọc, đổi trang, đổi cỡ trang thì thêm một bước lịch sử.
6. **`state` là một biến, không phải bốn cờ** (lý do ở [`../Design/Components/Table.md`](../Design/Components/Table.md), mục *API dự kiến*, dòng `state`).
7. **Một thực thể cho một màn, cấp ở cấp route — trong `providers` của chính page mà route trỏ tới.**
8. **`tab` là tên dùng chung, không phải bộ lọc.** Store bỏ qua nó (`TEN_DUNG_CHUNG`), không gửi lên API; `queryParamsHandling: 'merge'` giữ nó khi store ghi URL. Trang cha tự ghi và đọc `tab` qua `Router` / `queryParamMap` của route; màn không có store cũng đọc thẳng `queryParamMap` — không cấp `ListStateStore` chỉ để có `tab` ([`../Design/Components/Tabs.md`](../Design/Components/Tabs.md)).
9. **Phân trang số phía máy chủ.** Trang đầu `page = 1`, cỡ trang mặc định `20` trên dây, chọn trong `20`, `50`, `100` ([ADR-0145](../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 3). `setPage` đổi trang; `setPageSize` đổi cỡ trang và về trang 1. Mỗi lần tải thay trọn `rows` bằng trang nhận được, không nối. `totalCount` lấy theo phản hồi mới nhất; số trang do FE tự tính từ `totalCount` và `pageSize` ([`../wiki-core/fe/11-grid-and-metadata.md`](../wiki-core/fe/11-grid-and-metadata.md) §2.2). Khoá dòng truyền vào store qua `connect(load, { rowKey })`, mặc định `'id'` — dùng cho chọn dòng giữ qua trang (quyết định 7 của ADR-0145). Lượt tải trang hỏng: `state` sang `error`, `errorCode` theo luật 10. `gridState` là `state` đã ánh xạ cho thân lưới: `idle` → `ready`, `loading` khi chưa có dòng → `loading-first`. `reload()` về trang 1 — chỉ sau thao tác tạo mới một dòng (luật 3); `reload({ keepPage: true })` giữ trang đang xem — sau mọi thao tác ghi trên một dòng đang có (sửa, đổi tên, đổi trạng thái, xoá, đặt lại mật khẩu, gán vai trò, tạo việc con cho dòng đó như tạo quản trị cho đơn vị) và sau nút Thử lại. Dòng vừa xoá là dòng cuối của trang cuối thì luật 2 đưa về trang cuối có dữ liệu.
10. **`errorCode` là mã lỗi của lần tải cuối — để màn chọn hành động, không để dựng câu.** Kiểu `Signal<BusinessCode | null>`, chỉ đọc. Mỗi lượt tải đặt nó về `null` cùng lúc `state` sang `loading`; lượt hỏng đặt nó bằng `body.error.code` của `ApiFailureError`, và bằng `null` khi lỗi không mang envelope hay không phải `ApiFailureError`. Không lấy `ApiFailureError.message`: với thân không envelope, trường đó mang một mã phía client chứ không phải mã máy chủ trả. `null` chỉ có nghĩa khi đọc cùng `state` — `error` kèm `null` là hỏng mà không có mã. Màn đọc `errorCode` để chọn nút hay hành động của khối lỗi theo spec màn; câu lỗi vẫn chỉ hiện ở chỗ hiện của `errorInterceptor` — toast hay hộp, theo *Kênh hiện lỗi* ở [`fe-api-client.md`](fe-api-client.md) §2.2 — một lỗi, một chỗ hiện câu — nên màn không dịch `errorCode`, và store không giữ câu hay đối tượng lỗi. Test đơn vị của store khoá ca này (`list-state.store.spec.ts` khối `describe('luật 10`); màn danh sách người dùng khoá ca đầu tiên (`danh-sach-nguoi-dung.page.spec.ts` khối `describe('DanhSachNguoiDungPage — khối lỗi tải`). Chốt 2026-09-29, code về 2026-09-30 — mã F44 ở [`../RULES-FE.md`](../RULES-FE.md) §7.

11. **Một lượt đổi nhiều phần của truy vấn là một lần ghi URL và một lần tải.** ✅ **CÓ THẬT** (đối chiếu 2026-11-10): `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `applyQuery(change: ListQueryChange): void {` và `export interface ListConnectOptions {`; test đơn vị của store khoá luật này (`list-state.store.spec.ts` khối `describe('luật 11`). Áp một chế độ xem bằng `setSearchText`, `setFilters`, `setSort` là tới ba lần ghi URL và ba request — vì vậy có `applyQuery`.

    | Thành viên | Chữ ký | Hành vi |
    | --- | --- | --- |
    | `applyQuery` | `(change: ListQueryChange) => void` | Một lần `router.navigate`, thêm một bước lịch sử — áp một chế độ xem là thay đổi rời rạc (luật 5); về trang 1 (luật 3); `tab` giữ (luật 8). Huỷ lần ghi từ khoá đang chờ ngừng gõ, để chữ cũ không ghi đè sau `NGUNG_GO_MS` |
    | `ListQueryChange` | `{ searchText?: string; filters?: Readonly<Record<string, string>>; sort?: { sortBy: string \| null; sortDescending: boolean }; page?: number; pageSize?: number }` | Phần **vắng** giữ như URL đang có. `filters` có mặt thì **thay cả tập**: khoá đang trên URL mà vắng trong `filters` bị gỡ. Khai cạnh `ListStateStore`. `page` vắng — đổi truy vấn về trang 1 (luật 3); `pageSize` có mặt thì kẹp về {20, 50, 100} |
    | `defaultQuery` | `GridQuery`, chỉ đọc | Truy vấn của URL không mang tham số danh sách nào: trang đầu (`page = 1`, `CO_TRANG_MAC_DINH`), không tìm, không lọc, không sắp xếp |
    | `isDefaultQuery` | `Signal<boolean>` | `query()` trùng `defaultQuery`. Đọc từ truy vấn đã kiểm (luật 2): tham số sai dạng và `tab` không tính là có truy vấn |
    | `connect(load, options?)` | `options?: { waitFor?: PromiseLike<unknown>; rowKey?: string }` (`ListConnectOptions`) | Có `waitFor` thì `state` sang `loading` ngay, và lần tải đầu chạy khi `waitFor` đã xong — resolve hay reject đều tính — **và** lần ghi URL gần nhất của chính store đã xong. Không `waitFor` thì tải ngay. `rowKey` là khoá dòng của luật 9, mặc định `'id'` |

    **Các lần ghi trong cùng một lượt đồng bộ gộp thành một `router.navigate`** — lần sau đè khoá của lần trước. DataGrid phát `sortBy` rồi `sortDescending` liền nhau, thanh phân trang phát cỡ trang rồi trang: không gộp thì lần `navigate` thứ hai tính `merge` trên URL cũ và làm mất phần của lần đầu. Test: `list-state.store.spec.ts`, ca *lưới phát sortBy rồi sortDescending liền nhau*.

    **Giá trị rỗng không lên URL** — áp cho `setFilters` lẫn `applyQuery`: bộ lọc mang `''` gỡ khoá như `null`, `searchText` `''` gỡ, `sortDescending: false` không ghi; `page`, `pageSize` ở giá trị mặc định không lên URL (luật 2). Đây là câu *giá trị mặc định không nằm trên URL* ở trên, áp cho bộ lọc: `''` là giá trị "không lọc" của tiêu chí chuỗi ([`../Design/Components/Filter.md`](../Design/Components/Filter.md) mục `FilterState`).
12. **`Filter` và `ViewManager` nối vào store; không cái nào thành nguồn thứ hai.** ✅ **CÓ THẬT** (đối chiếu 2026-11-10): `FilterState` (option `source`, `commit`), `listViewTargets`, `listViewStore`, `ListViewsService` có thật, và ba màn danh sách dưới `platform/` nối theo luật này — neo ở bảng đầu tệp, dòng *§2.8 luật 11, 12*. Test: `src/FE/src/app/shared/components/list-view/filter-state.spec.ts` khối `describe('option commit`; `src/FE/src/app/shared/components/list-view/list-view-targets.spec.ts` khối `describe('cả chuỗi: ViewSet.ready`.
    - **Bộ lọc của panel.** Màn dựng `FilterState` với hai option `source`, `commit` ([`../Design/Components/Filter.md`](../Design/Components/Filter.md) mục `FilterState`): `source` đọc `query().filters`, `commit` gọi `setFilters`. "Áp dụng", "Xoá hết", gỡ chip đều đi qua `commit` — mỗi việc một lần ghi URL. Khoá của `FilterState` là tên trên dây (luật 2); bộ lọc trên URL không thuộc panel đứng ngoài `FilterState` và không bị `commit` gỡ.
    - **Chế độ xem.** Màn dựng `ViewSet` bằng `listViewTargets(store, columns?)` ([`../Design/Components/ViewManager.md`](../Design/Components/ViewManager.md) mục *Nối với `ListStateStore`*), không tự viết `current`, `apply`. Hàm đó nằm ở `shared/components/list-view/`, không ở `core/list/`: nó cần `ViewSet`, `SortState`, `ColumnsState` của `shared/`, mà `core/` không import `shared/` (F1). Nó import `ListStateStore` bằng `import type` và không inject gì (F11). Chế độ xem mang `pageSize` (kẹp về {20, 50, 100}; cỡ lạ về 20, không lỗi), không mang `page`; tham số `columns` là `ListViewColumns` — màn `DataGrid` nối signal `columnLayout` bằng `columnLayoutSource` (`list-view-columns.ts`), bộ chuyển `{ order, hidden }` ↔ `{ key, visible }`.
    - **Mở trang.** Màn truyền `views.ready` vào `connect(load, { waitFor })`. URL không mang truy vấn (`isDefaultQuery()`): chế độ xem mặc định áp trọn qua `applyQuery`, rồi mới tải — một lần ghi URL, một lần tải. URL mang truy vấn — Back từ chi tiết, liên kết có sẵn điều kiện: URL thắng, chỉ phần `columns` của chế độ xem mặc định áp; không ghi URL, không tải thêm.
    - **Lọc bớt điều kiện khi áp** — chẳng hạn bỏ một tiêu chí khi thiếu quyền: màn bọc `apply`, `applyDefault` mà `listViewTargets` trả về, không sửa hàm chung.
    - **Nơi lưu.** `ListViewsService` ở `core/list/` gọi hai endpoint của [`../contracts/list-views.md`](../contracts/list-views.md): `load(listKey): Observable<unknown | null>` trả `document`, `save(listKey, document: unknown): Observable<void>`; cả hai mang `MAN_TU_HIEN_LOI` theo [`fe-api-client.md`](fe-api-client.md) §2.2 — câu lỗi do `ViewManager` báo ở vùng `role="status"`. Nó không biết hình dạng tài liệu. Hàm `listViewStore(api, listKey)` ở `shared/components/list-view/` bọc nó thành `ViewStore` và đọc tài liệu lạ thành rỗng ([ADR-0134](../adr/0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md), *Hệ quả tiêu cực*). Màn nhận service bằng `inject()` rồi truyền vào; khoá danh sách đặt ở màn.

🛑 **`ListStateStore` KHÔNG inject `HttpClient` và không biết endpoint của danh sách.** Màn truyền hàm tải của service mình qua `connect()`; mapper DTO → model vẫn nằm ở service ([`fe-api-client.md`](fe-api-client.md) §4). `ListViewsService` cùng thư mục gọi endpoint chế độ xem — endpoint của Core, không của danh sách nào — và không chạm `ListStateStore`.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §2.8

## 3. Cấu trúc một feature

Áp cho **cả** `platform/<feature>/` lẫn `modules/<feature>/`.

```
<platform|modules>/<feature>/
├── <feature>.routes.ts             # lazy route riêng của feature
├── pages/<ten-page>/               # SMART — route target
│   ├── <ten-page>.page.ts
│   ├── <ten-page>.page.html
│   └── <ten-page>.page.scss
├── components/<ten-component>/     # DUMB — chỉ input()/output()
├── services/
│   ├── <feature>.service.ts        # gọi API
│   ├── <feature>.service.spec.ts   # luật F12: mọi service có spec cạnh nó
│   └── <feature>.mapper.ts         # DTO ↔ model
├── models/
│   ├── <feature>.model.ts          # model của màn hình
│   └── <feature>.dto.ts            # hình dạng trên dây — chỉ services/ được import
└── state/ (tuỳ chọn)               # signal store khi state đủ phức tạp
```

### 3.1 Bảng trách nhiệm — quy tắc cứng

| Thư mục | Được phép | Cấm |
| --- | --- | --- |
| `pages/*` | inject service/store, giữ signal của màn hình, điều hướng, đọc query param | gọi `HttpClient` trực tiếp; import DTO (luật F10) |
| `components/*` | nhận `input()`, phát `output()`, render | inject service lấy dữ liệu (luật F11); biết HTTP; import DTO; import/nhận store (F33) |
| `services/*` | chỉ `*.service.ts`, `*.mapper.ts`: gọi API, map DTO ↔ model, hủy/retry | giữ trạng thái UI (mở/đóng dialog, tab đang chọn); tệp khác đuôi (F31) |
| `state/*.store.ts` | `signal`/`computed`, điều phối service, quy trình hộp thoại ([ADR-0049](../adr/0049-trang-thai-quy-trinh-hop-thoai-o-state-khong-o-services.md)); có `*.store.spec.ts` (F32) | render, đụng DOM |
| `models/*` | type, interface, hằng số của miền | logic, gọi hàm, mapper |

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §3.1

### 3.2 Khi nào cần `state/`

**Không** tạo store mặc định cho mọi feature. Chỉ thêm khi có ít nhất một trong:

- Nhiều page/component trong cùng feature cần đọc-ghi chung một state.
- State phải derive qua nhiều bước `computed()` lồng nhau.
- Cần giữ cache giữa các lần điều hướng qua lại.

Feature một page, state cục bộ → khai `signal()` thẳng trong page.

> 📖 Store viết tay bằng `signal()`, chưa dùng NgRx ở v1; ngưỡng cân nhắc thư viện; khuôn store: [`../wiki-core/fe/03-state-management.md`](../wiki-core/fe/03-state-management.md) §2–§4 (file chủ).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §3.2

---

## 4. Ranh giới ép bằng ESLint — mục quan trọng nhất của file này

### 4.1 Vì sao mục này dài hơn mọi mục khác

> 📖 Lý do, bẫy, ví dụ mở rộng — gồm bảng "bốn luật đi thành một bộ, thiếu một thì mất hiệu lực": [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §4.1

### 4.2 Zone `coreLayerZones` — `core/` là tầng đáy

```typescript
// eslint.config.js
// Luật F1 — core/ là tầng đáy, không import ngược lên ba tầng trên.
const coreLayerZones = [
  {
    target: './src/app/core',
    from: './src/app/shared',
    message:
      'core/ không được import shared/ — core/ là tầng đáy. Hạ tầng dùng chung cho cả ' +
      'core/ lẫn shared/ thì đưa THẲNG vào core/, không đặt ở shared/ rồi import ngược.',
  },
  {
    target: './src/app/core',
    from: './src/app/platform',
    message: 'core/ không được import platform/ — core/ là tầng đáy.',
  },
  {
    target: './src/app/core',
    from: './src/app/modules',
    message: 'core/ không được import modules/ — core/ là tầng đáy.',
  },
];
```

Nối vào config cho file trong `core/`:

```typescript
{
  files: ['src/app/core/**/*.ts'],
  plugins: { import: importPlugin },
  settings: {
    // Phải khai `.ts` — thiếu thì rule không phân giải được import và im lặng không chặn gì.
    'import/resolver': { node: { extensions: ['.ts', '.js'] } },
  },
  rules: {
    'import/no-restricted-paths': ['error', { zones: coreLayerZones }],
  },
}
```

**Canary bắt buộc khi thi công:** viết một file vi phạm cố ý (import từ `platform/` vào `core/`), xác nhận lint đỏ đúng thông điệp, rồi hoàn nguyên (luật T1, [`../RULES.md`](../RULES.md) §8).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §4.2

### 4.3 Zone `moduleBoundaryZones` — module không import chéo

```javascript
// eslint.boundaries.cjs — nơi DUY NHẤT khai tên module nghiệp vụ; eslint.config.js và cổng F4 cùng đọc (§4.4).
// Thêm module mới → thêm ĐÚNG tên thư mục vào mảng này.
module.exports = { BUSINESS_MODULES: [] };
```

```typescript
// eslint.config.js — không viết tay một zone mới; zone sinh ra từ mảng.
const { BUSINESS_MODULES } = require('./eslint.boundaries.cjs');

const moduleBoundaryZones = BUSINESS_MODULES.map((moduleName) => ({
  target: `./src/app/modules/${moduleName}`,
  from: './src/app/modules',
  except: [`./${moduleName}`],
  message:
    `modules/${moduleName}/ không được import nội bộ một module nghiệp vụ khác. ` +
    `Chỉ được import từ core/, shared/, platform/. Cần dùng chung logic thì nâng lên ` +
    `shared/ (dumb UI, service tái dùng) hoặc core/ (hạ tầng toàn app).`,
}));
```

Khối rule phải **bị bỏ hẳn** khi mảng rỗng:

```typescript
// 🛑 `zones` phải có TỐI THIỂU một phần tử — mảng rỗng làm ESLint chết lúc nạp config ("Invalid Options").
...(moduleBoundaryZones.length > 0
  ? [
      {
        files: ['src/app/modules/**/*.ts'],
        plugins: { import: importPlugin },
        settings: {
          'import/resolver': { node: { extensions: ['.ts', '.js'] } },
        },
        rules: {
          'import/no-restricted-paths': ['error', { zones: moduleBoundaryZones }],
        },
      },
    ]
  : []),
```

Zone chỉ áp cho `src/app/modules/**` — **không** áp cho `platform/`: màn hình Core được phép lắp vào nhau (chủ đích).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §4.3

### 4.4 Quy trình thêm một module mới — bốn bước, không bỏ bước nào

1. Tạo `src/app/modules/<ten-module>/` theo cấu trúc §3.
2. **Thêm tên module vào mảng `BUSINESS_MODULES` trong `eslint.boundaries.cjs`.**
3. Đăng ký lazy route trong `app.routes.ts` — xem [`fe-routing-guard.md`](fe-routing-guard.md).
4. Chạy cổng FE và xác nhận zone thật sự chặn: tạm viết một import chéo, thấy lint đỏ, rồi xoá.

Bước 2 hay bị quên; cổng phải bắt:

```bash
# Luật F4 — BUSINESS_MODULES khớp thư mục modules/ thật. PASS khi hai TẬP tên giống hệt nhau; rỗng khớp rỗng là PASS
# (ADR-0036). Kiểm exit code của `node -p` TRƯỚC khi diff — cấu hình hỏng không được lẫn với tập rỗng.
[ -f src/FE/eslint.boundaries.cjs ] || { echo "F4: không có src/FE/eslint.boundaries.cjs"; exit 1; }
if [ -d src/FE/src/app/modules ]; then FOLDERS=$(ls -1 src/FE/src/app/modules | sort); else FOLDERS=""; fi
CONFIG_RAW=$(node -p "require(require('path').resolve(process.argv[1])).BUSINESS_MODULES.join('\n')" \
  src/FE/eslint.boundaries.cjs 2>&1)
[ $? -eq 0 ] || { echo "F4: eslint.boundaries.cjs lỗi khi đọc BUSINESS_MODULES:"; printf '%s\n' "$CONFIG_RAW"; exit 1; }
CONFIG=$(printf '%s\n' "$CONFIG_RAW" | sort)
diff <(printf '%s\n' "$FOLDERS") <(printf '%s\n' "$CONFIG")
```

> 📖 Vì sao tập rỗng là PASS và là ngoại lệ có tên của riêng F4: [`../adr/0036-f4-rong-khop-rong-la-hop-le.md`](../adr/0036-f4-rong-khop-rong-la-hop-le.md).

> **Không được** chép danh sách module vào script cổng ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §5).

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §4.4

### 4.5 Cấm `eslint-disable` cho rule ranh giới — luật F3

#### Danh sách rule cấm tắt — định nghĩa gốc

Bảng này là **Danh sách rule cấm tắt — định nghĩa gốc**, nguồn duy nhất của tập rule mà `eslint-disable` không được chạm tới. `scripts/fe-gate.sh` đọc bảng lúc chạy, không giữ mảng thứ hai — lệnh ở [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.1; tài liệu khác **không** chép lại bảng, chỉ trỏ về mục này ([`../OWNERSHIP.md`](../OWNERSHIP.md) §2).

| Rule | Canh luật |
| --- | --- |
| `import/no-restricted-paths` | F1, F2, F35 |
| `@angular-eslint/template/prefer-control-flow` | F9 (lớp hai) — bật mức `error` trong khối `files: ['**/*.html']` của `src/FE/eslint.config.js`; bắt cả `<ng-template [ngIf]>` mà mẫu grep của F9 không thấy. Canary `scripts/tests/fe-lint-f9.test.sh`, đối chiếu 2026-09-23 |
| `@angular-eslint/template/alt-text` | F17 |
| `@angular-eslint/template/click-events-have-key-events` | F17 |
| `@angular-eslint/template/elements-content` | F17 |
| `@angular-eslint/template/interactive-supports-focus` | F17 |
| `@angular-eslint/template/label-has-associated-control` | F17 |
| `@angular-eslint/template/mouse-events-have-key-events` | F17 |
| `@angular-eslint/template/no-autofocus` | F17 |
| `@angular-eslint/template/no-distracting-elements` | F17 |
| `@angular-eslint/template/role-has-required-aria` | F17 |
| `@angular-eslint/template/table-scope` | F17 |
| `@angular-eslint/template/valid-aria` | F17 |
| Rule ranh giới bổ sung khi có | — |

**Các dòng F17 liệt kê theo bộ rule tiếp cận cho template của angular-eslint** ([`../wiki-core/fe/15-accessibility.md`](../wiki-core/fe/15-accessibility.md) §6, [`fe-ui-conventions.md`](fe-ui-conventions.md) §8). **Tên chốt khi F0 theo phiên bản angular-eslint cài thật** — đối chiếu bảng với bộ rule của phiên bản đó, cùng lượt dựng cấu hình lint.

**F13 không có dòng ở bảng này** — `ng build` ép nó.

> ⚠️ **Ánh xạ rule → luật phải đúng tên rule, không đúng "trông có vẻ liên quan".**

> 📖 Lệnh quét dạng tắt **theo tên rule**: [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.1 — mục này **không** giữ bản lệnh thứ hai

Dạng tắt **không kèm tên rule** — cả ba từ khoá, ở cả ba kiểu comment `//`, `/* */`, `<!-- -->` — không có chuỗi để đọc từ bảng, nên cần mẫu riêng:

```bash
# Luật F3 — dạng tắt KHÔNG kèm tên rule; cũng cấm, vì nó tắt mọi rule, kể cả rule ranh giới.
# Sau từ khoá chỉ còn khoảng trắng rồi hết dòng, `*/`, `-->` hoặc phần mô tả `-- ...`.
# PASS khi không in ra dòng nào.
[ -d src/FE/src ] || { echo "F3: không có src/FE/src để quét"; exit 1; }
grep -rnE 'eslint-disable(-next-line|-line)?[[:space:]]*($|\*/|-->|--[[:space:]])' \
  src/FE/src --include='*.ts' --include='*.html'
```

Hai mẫu theo dòng — mẫu trên và mẫu theo tên rule ở [`05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.1 — đều mù trước hai dạng tắt khác mà ESLint vẫn nhận. Một là **cấu hình nội tuyến**: `/* eslint import/no-restricted-paths: "off" */` trong `.ts`, `<!-- eslint … -->` trong `.html` và trong template nội tuyến của `.ts`. Hai là `eslint-disable` dạng khối **trải nhiều dòng**, tên rule cấm nằm ở dòng sau. Thử bằng `npx eslint --stdin` thì cả hai đều thoát 0 dù có import vi phạm ranh giới. Mẫu riêng cho chúng đọc **cả comment**, không đọc theo dòng:

```bash
# Luật F3 — comment mang nhãn `eslint` hoặc `eslint-disable…` nhắc tên một rule cấm tắt ở BẤT KỲ
# dòng nào của nó: `/* */`, `<!-- -->` (kể cả trong .ts) và `//`. $RULES là tập đọc từ bảng trên
# bằng lệnh ở 05-gate.md §8.1. PASS khi không in ra dòng nào.
[ -n "$RULES" ] || { echo "F3: RULES rỗng — chạy lệnh đọc bảng trước"; exit 1; }
[ -d src/FE/src ] || { echo "F3: không có src/FE/src để quét"; exit 1; }
find src/FE/src \( -name '*.ts' -o -name '*.html' \) -print0 \
  | F3_RULES="$RULES" xargs -0 -r perl -0777 -ne '
      my $cam = join "|", map { quotemeta } split /\|/, $ENV{F3_RULES};
      for my $mau (qr{/\*\s*eslint(?:-disable(?:-next-line|-line)?)?(?=\s|\*/)(.*?)(?:\*/|\z)}s,
                   qr{<!--\s*eslint(?:-disable(?:-next-line|-line)?)?(?=\s|-->)(.*?)(?:-->|\z)}s,
                   qr{//[ \t]*eslint(?:-disable(?:-next-line|-line)?)?(?=\s)([^\n]*)}) {
        while (/$mau/g) {
          my ($than, $vt) = ($1, $-[0]);
          next unless $than =~ /$cam/;
          my $dong = 1 + (substr($_, 0, $vt) =~ tr/\n//);
          my ($txt) = substr($_, $vt) =~ /\A([^\r\n]*)/;
          print "$ARGV:$dong:$txt\n";
        }
      }'
```

Ba điểm phải giữ khi thi công cổng:

1. **Quét cả ba dạng** `eslint-disable`, `eslint-disable-next-line`, `eslint-disable-line` — **và** dạng cấu hình nội tuyến `eslint <rule>: …`.
2. **Quét cả dạng tắt toàn file.**
3. **Cổng phải có test của chính nó.** Viết một file canary chứa đúng dòng bị cấm, chạy cổng, xác nhận đỏ, rồi xoá. Bộ canary giữ lại: `scripts/tests/fe-gate-f3.test.sh`.

**Khi thật sự cần một ngoại lệ:** không tắt rule — sửa thiết kế (nâng thứ dùng chung lên `shared/` hoặc `core/`, hoặc cho hai module nói chuyện qua tầng dưới). Nếu ranh giới sai chứ không phải code sai thì **sửa ADR**, không sửa comment: mở [`../adr/0007-fe-giu-cau-truc-thu-muc.md`](../adr/0007-fe-giu-cau-truc-thu-muc.md), ghi lý do, chốt lại luật, rồi sửa cấu hình cho khớp.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §4.5

### 4.6 Zone `sharedUiZones` — hết áp dụng

Số mục này giữ để số các mục sau không đổi; luật F24 *Hết áp dụng* ở [`../RULES-FE.md`](../RULES-FE.md). Đối chiếu 2026-11-10: mảng `sharedUiZones` còn trong `src/FE/eslint.config.js` tới khi `frontend-expert` gỡ — §4.7.

### 4.7 Zone `sharedLayerZones` và `platformLayerZones` — hai tầng giữa chỉ nhìn xuống — luật F35

`shared/` không import `platform/` hay `modules/`; `platform/` không import `modules/` (§1, §2.2). Cùng rule với §4.2:

```typescript
// eslint.config.js — luật F35
const sharedLayerZones = ['platform', 'modules'].map((tang) => ({
  target: './src/app/shared',
  from: `./src/app/${tang}`,
  message: `shared/ không được import ${tang}/ (fe-architecture.md §4.7).`,
}));

const platformLayerZones = [
  {
    target: './src/app/platform',
    from: './src/app/modules',
    message: 'platform/ không được import modules/ (fe-architecture.md §4.7).',
  },
];
```

Hai khối: `files: ['src/app/shared/**/*.ts']` với `zones: sharedLayerZones`, và `files: ['src/app/platform/**/*.ts']` với `platformLayerZones`. Đối chiếu 2026-11-10: khối `shared/**` của `src/FE/eslint.config.js` còn nối thêm `sharedUiZones` của F24 đã hết áp dụng — `frontend-expert` gỡ cùng lô.

> ⚠️ **Khối mới không được chồng `files` lên khối của F1, F2 hay F35.** Cần canh thêm một chiều cho cây đã có khối thì nối zone vào mảng của khối đó — bẫy *khối sau thay khối trước* ở ly-do §4.7.

**Canary:** chiều `shared/` bằng `npx eslint --stdin`; chiều `platform/` → `modules/` bằng fixture tạm theo khuôn `scripts/tests/` — ly-do §4.7.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §4.7

---

## 5. Ngưỡng kích thước file

| Loại file | Ngưỡng mềm | Ngưỡng cứng | Tách thế nào khi vượt |
| --- | --- | --- | --- |
| `*.page.ts` (smart) | 250 | **400** | Tách khối UI ra `components/` con; đẩy logic gọi API xuống `services/`; state phức tạp thì lên `state/` |
| `*.component.ts` (dumb) | 150 | **250** | Component dumb vượt ngưỡng gần như luôn là hai component bị dính; tách theo trục "phần nào tái dùng riêng được" |
| `*.service.ts` | 200 | **300** | Tách mapper ra file riêng; tách theo nhóm endpoint nếu service phục vụ nhiều thực thể |
| `*.html` | 150 | **250** | Template dài là triệu chứng, không phải bệnh — cắt cùng lúc với file `.ts` của nó |
| `*.scss` (component) | 100 | **200** | Style component vượt ngưỡng nghĩa là đang tự vẽ lại thứ đã có trong `shared/`, hoặc đang override thư viện — xem [`fe-ui-conventions.md`](fe-ui-conventions.md) |
| `styles/*.scss` (global) | 200 | **300** | Tách theo nhóm: token màu · typography · spacing · override thư viện |

**Ngưỡng mềm** là lúc dừng lại tự hỏi; **ngưỡng cứng** là lúc cổng đỏ.

**Cả hai cột ngưỡng đo bằng số DÒNG MÃ** ([`../adr/0081-nguong-kich-thuoc-fe-do-bang-dong-ma-dong-tho-chi-note.md`](../adr/0081-nguong-kich-thuoc-fe-do-bang-dong-ma-dong-tho-chi-note.md)). Cổng F22 đếm hai số cho mỗi tệp: **dòng mã** vượt ngưỡng cứng là **FAIL**; **dòng thô** — mọi dòng của tệp — vượt ngưỡng cứng mà dòng mã không vượt thì chỉ in `NOTE`.

**Phân loại một dòng — định nghĩa gốc.** Bộ bóc của cổng dựng theo đúng đoạn này:

- **Dòng trống:** chỉ chứa khoảng trắng, kể cả `\r`.
- **Dòng chú thích:** không trống, và sau khi bỏ khoảng trắng hai đầu thì **hoặc** bắt đầu bằng dấu chú thích dòng, **hoặc** thuộc một chú thích khối mà **dòng mở của khối bắt đầu bằng dấu mở khối**. Khối kéo dài tới dòng đầu tiên chứa dấu đóng. Dòng mở và dòng đóng chỉ là dòng chú thích khi ngoài phần chú thích không còn ký tự nào khác khoảng trắng — `/* a */ f();` là dòng mã.
- **Dòng mã:** mọi dòng không trống còn lại — kể cả `f(); // x`, và kể cả dòng nằm trong một khối mở **giữa dòng** sau mã: bộ bóc không theo dõi khối đó.
- **Cú pháp theo đuôi tệp:** `*.ts` — dòng `//`, khối `/*` … `*/` (gồm `/**`). `*.scss` — dòng `//`, khối `/*` … `*/`. `*.html` — không có chú thích dòng, khối `<!--` … `-->`. Đuôi nào có ở cột *Loại file* mà chưa có ở đây thì cổng **đỏ**, không đoán.

Mọi chỗ mơ hồ nghiêng về đếm là **mã**: dấu chú thích chỉ có hiệu lực khi đứng đầu dòng, nên dấu nằm trong chuỗi ký tự giữa dòng không mở được chú thích. Điểm mù đã biết theo chiều ngược lại: một dòng của chuỗi nhiều dòng bắt đầu bằng dấu mở chú thích bị đếm là chú thích.

**Bảng này là đầu vào của cổng F22** ([`../RULES.md`](../RULES.md) §7). Cổng đọc cả danh sách loại tệp lẫn cột *Ngưỡng cứng* từ đây lúc chạy, nên sửa một ô là đổi cổng, và không nơi nào khác giữ con số. Hai cột *Loại file* và *Ngưỡng cứng* được tìm theo **tên**: đổi tên cột, bỏ dạng `**N**` của ô ngưỡng, hay thêm một dòng mà mẫu tên không dịch được thành `*.ext` hoặc `thư-mục/*.ext` đều làm cổng đỏ chứ không bị bỏ qua.

```bash
# Luật F22 — PASS khi section F22 in OK.
bash scripts/fe-gate.sh
```

Ba điều ngưỡng này **không** làm:

- Không khuyến khích tách file bằng cách cắt đôi giữa chừng rồi import lại.
- Không áp cho `*.spec.ts`.
- Không bao giờ chấp nhận bản `-v2` song song một component hay service. Sửa tại chỗ; lịch sử nằm trong git.

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §5

---

## 6. So sánh với phương án đã loại

> 📖 Lý do, bẫy, ví dụ mở rộng: [`fe-architecture.md`](../wiki-core/fe/ly-do/fe-architecture.md) §6

---

## 7. Checklist thêm một feature mới

- [ ] Chọn đúng tầng: `platform/` nếu có nghĩa với mọi sản phẩm, `modules/` nếu không. Phân vân → `modules/`.
- [ ] Nếu là module mới: thêm tên vào `BUSINESS_MODULES` (§4.4) và xác nhận zone thật sự chặn.
- [ ] Tạo cấu trúc con đủ `pages/`, `components/`, `services/`, `models/` (§3).
- [ ] `<feature>.routes.ts` export hằng route; `app.routes.ts` chỉ `loadChildren` — [`fe-routing-guard.md`](fe-routing-guard.md).
- [ ] Guard đặt trong route của feature, không rải ở `app.routes.ts`.
- [ ] DTO chỉ nằm trong `models/` và chỉ `services/` import — [`fe-api-client.md`](fe-api-client.md).
- [ ] Mỗi service có `.spec.ts` cạnh nó (luật F12).
- [ ] Không chuỗi tiếng Việt nào trong template (luật F8).
- [ ] Style chỉ đọc token: không màu literal, không `px` khác `0`, `1` (luật F71).
- [ ] Chạy cổng FE, xanh mới coi là xong.

---

## 8. Đối chiếu — luật nào ở đâu

> 📖 Bảng đầy đủ mọi luật kèm cột "ép bằng gì": [`../RULES.md`](../RULES.md) §7.
