---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Khuôn danh mục nông nghiệp (module `nong-nghiep`, dùng chung)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục nuôi trồng, 2026-11-28). Card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller, handler, validator, bảng cột xuất, định nghĩa nhập của bốn tài nguyên (đọc mã 2026-11-28): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/CropGroupsController.cs`, chuỗi `private const string CropGroupsRoute = NongNghiepRoutes.V1 + "/crop-groups";` — cùng khuôn ở `CropSpeciesController.cs`, `AgriProductsController.cs`, `CropVarietiesController.cs`; lỗi nhập liệu ra `fieldErrors` — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Common/CatalogFailures.cs`, chuỗi `public static Error CodeTaken(string fieldPath, string code)`; mã trùng dùng chung — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Common/CatalogErrors.cs`, chuỗi `"NONGNGHIEP.CATALOG.CODE_TAKEN"`; tìm không dấu, lọc `source`/`isActive` — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Common/CatalogQueryFilters.cs`, chuỗi `EF.Functions.Unaccent(e.Code)`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/CropGroupEndpointsTests.cs`, chuỗi `Create_Returns201WithLocation_AndTheRecordReadsBackWithEveryField`. **824 test của project module xanh** trên PostgreSQL thật qua Docker (2026-11-28; ArchTests 829 ca xanh). Chưa gọi thử trên database dev | Người dùng áp script `database/scripts/modules/nong-nghiep/0003__nong-nghiep__them-bang-danh-muc-nuoi-trong.sql` lên database dev (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; các tài nguyên danh mục còn lại của pha 1 theo đúng khuôn này |
>
> Nghiệp vụ chung: `CH-BR-01…12` ở [`../../../spec/nong-nghiep/README.md`](../../../spec/nong-nghiep/README.md) §4. Màn: [`../../Design/Screens/44-nong-nghiep-khuon-man-danh-muc.md`](../../Design/Screens/44-nong-nghiep-khuon-man-danh-muc.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0178](../../adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md). Envelope, khuôn card, tham số danh sách: [`../README.md`](../README.md).

Card này là **chủ** của phần giống nhau mọi danh mục: năm endpoint CRUD, xuất, nhập, hình dạng bản ghi chung, tham số danh sách chung, mã lỗi chung. Card của từng tài nguyên chỉ nêu **khác biệt**: trường riêng, ràng buộc, bộ lọc riêng, mã lỗi riêng, cột xuất, cột nhập. Hai endpoint thư viện mẫu (`library`, `library/copy`) ở [`library.md`](library.md).

`<tài-nguyên>` trong đường dẫn là khoá tài nguyên, kebab, **số nhiều** (trừ `crop-species`, `equipment`): `crop-groups`, `crop-species`, `agri-products`, `crop-varieties`, `active-ingredients`, `pesticides`, `fertilizers`, `equipment`, `input-suppliers`, `diseases`, `pathogens`, `disease-locations`. Năm tài nguyên vật tư khai ở [`active-ingredients.md`](active-ingredients.md), [`pesticides.md`](pesticides.md), [`fertilizers.md`](fertilizers.md), [`equipment.md`](equipment.md), [`input-suppliers.md`](input-suppliers.md); ba tài nguyên dịch bệnh ở [`diseases.md`](diseases.md), [`pathogens.md`](pathogens.md), [`disease-locations.md`](disease-locations.md); riêng Ngân hàng giá **không** theo khuôn này — [`price-bank.md`](price-bank.md); riêng `input-suppliers` chỉ có năm endpoint §1–§5 — không `export`, `import`, `library`. Khoá quyền `nong-nghiep.<tài-nguyên>.<thao-tác>`.

| Tài nguyên | Đường dẫn | Tiền tố mã lỗi `<TN>` | Nhập tệp | Thêm từ hệ thống |
| --- | --- | --- | :---: | :---: |
| Nhóm nuôi trồng | `/api/v1/nong-nghiep/crop-groups` | `CROP_GROUP` | — | ✔ |
| Loài cây trồng | `/api/v1/nong-nghiep/crop-species` | `CROP_SPECIES` | ✔ | ✔ |
| Sản phẩm nông nghiệp | `/api/v1/nong-nghiep/agri-products` | `AGRI_PRODUCT` | ✔ | ✔ |
| Giống cây trồng | `/api/v1/nong-nghiep/crop-varieties` | `CROP_VARIETY` | ✔ | ✔ (thư viện rỗng ở bản đầu) |
| Hoạt chất / thành phần | `/api/v1/nong-nghiep/active-ingredients` | `ACTIVE_INGREDIENT` | ✔ | ✔ (thư viện rỗng ở bản đầu) |
| Thuốc bảo vệ thực vật | `/api/v1/nong-nghiep/pesticides` | `PESTICIDE` | ✔ | ✔ (thư viện rỗng ở bản đầu) |
| Phân bón | `/api/v1/nong-nghiep/fertilizers` | `FERTILIZER` | ✔ | ✔ (thư viện rỗng ở bản đầu) |
| Thiết bị – dụng cụ | `/api/v1/nong-nghiep/equipment` | `EQUIPMENT` | ✔ | ✔ (thư viện rỗng ở bản đầu) |
| Doanh nghiệp vật tư đầu vào | `/api/v1/nong-nghiep/input-suppliers` | `INPUT_SUPPLIER` | — (không xuất) | — |
| Dịch bệnh, dịch hại | `/api/v1/nong-nghiep/diseases` | `DISEASE` | ✔ | ✔ (thư viện rỗng ở bản đầu) |
| Tác nhân gây hại | `/api/v1/nong-nghiep/pathogens` | `PATHOGEN` | ✔ | ✔ (thư viện rỗng ở bản đầu) |
| Vị trí gây bệnh | `/api/v1/nong-nghiep/disease-locations` | `DISEASE_LOCATION` | ✔ | ✔ (thư viện rỗng ở bản đầu) |

---

## 0. Hình dạng bản ghi chung

Mọi bản ghi danh mục — phần tử `items` của danh sách và `data` của chi tiết — mang các field sau. Field riêng của từng tài nguyên ở card của nó, nối vào cùng object.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `code` | string | Mã, đã bỏ khoảng trắng hai đầu; **không đổi hoa thường** (`CH-BR-05`) |
| `name` | string | Tên, đã gộp khoảng trắng liên tiếp thành một dấu cách (`CH-BR-06`) |
| `isActive` | boolean | `true` — *Hoạt động*, `false` — *Ngừng hoạt động* (`CH-BR-02`) |
| `source` | string | `ENTERPRISE` — *Doanh nghiệp* (thêm tay hoặc nhập tệp); `INHERITED` — *DN kế thừa* (sao từ thư viện mẫu). Không đổi sau khi tạo |
| `libraryKey` | string \| null | `key` của bản mẫu đã sao chép; `null` với bản `ENTERPRISE` |
| `createdAt`, `updatedAt` | string \| null | ISO 8601 kèm độ lệch múi giờ |
| `createdBy`, `updatedBy` | string \| null | Tên đăng nhập người tạo, người sửa cuối (`CH-BR-12`) |
| `version` | string | Token đồng thời, **luôn** có mặt; FE gửi lại nguyên chuỗi ở `PUT` — [`../../wiki-core/be/06-concurrency-control.md`](../../wiki-core/be/06-concurrency-control.md) §6.3 |

**Ô chọn giá trị cố định** (đơn vị) trên dây là **mã ASCII**, không phải nhãn tiếng Việt — nhãn là việc của FE ([`../../wiki-core/be/16-i18n-va-ma-loi.md`](../../wiki-core/be/16-i18n-va-ma-loi.md)):

| Miền | Mã hợp lệ | Nhãn FE |
| --- | --- | --- |
| Đơn vị sản lượng, đơn vị tính (`yieldUnit`, `unit`) | `kg`, `ta`, `tan`, `yen` | kg · tạ · tấn · yến |
| Đơn vị cơ sở (`baseUnit`) | `cay`, `cong`, `goc`, `ha`, `m2` | cây · công · gốc · ha · m² |
| Lĩnh vực (`field`) | `CROP` | Trồng trọt |

Máy chủ **cũng nhận nhãn tiếng Việt** ở các field này (`tấn`, `Tấn`, `m²`…) và chuẩn hoá về mã — để cột đơn vị của tệp nhập gõ bằng chữ như nhìn thấy; response luôn trả mã. Giá trị ngoài hai bảng trên là `CORE.VALIDATION.FORMAT` ở field đó. Các ô chọn cố định riêng của vật tư (nhóm vật tư, phân loại, tình trạng kiểm soát, hình thức lưu hành, đơn vị tính 7 hay 12 giá trị, dạng đóng gói) cũng là mã ASCII và cũng nhận nhãn tiếng Việt — bảng mã ở card của từng tài nguyên.

---

## 1. `GET /api/v1/nong-nghiep/<tài-nguyên>`

**Status:** DRAFT
**Quyền:** `nong-nghiep.<tài-nguyên>.read`

Danh sách bản ghi của đơn vị hiện hành, phân trang theo khuôn chung ([`../README.md`](../README.md) §8). Bản đã xoá không có trong danh sách. Bản của đơn vị khác không bao giờ thấy được (`CH-BR-01`).

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `code` (tăng dần) | Allowlist **chung**: `code`, `name`, `source`, `isActive`; card tài nguyên nối thêm cột riêng. So đúng chữ, ngoài allowlist là 400. Cột chữ sắp theo collation `core.vi_vn`. Tiêu chí phụ `id` |
| `searchText` | — | Khớp một phần trên `code` **hoặc** `name`, không phân biệt hoa thường **và dấu** (`CH-BR-09`) — `tia` khớp `Tía tô`. `%` và `_` khớp đúng ký tự đó. Cắt khoảng trắng hai đầu; chỉ khoảng trắng thì không lọc. Tối đa 100 ký tự, đếm trước khi cắt |
| `source` | — | `ENTERPRISE` hoặc `INHERITED`, so đúng chữ. Lọc *Nguồn dữ liệu* |
| `isActive` | — | `true` hoặc `false`. Lọc *Trạng thái*. Ô chọn ở form thêm mới của tài nguyên con gửi `isActive=true` |
| bộ lọc riêng | — | Card tài nguyên khai (ví dụ `cropGroupId`). Các bộ lọc **giao** với nhau |

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
        "code": "TT01.02",
        "name": "Cây rau",
        "isActive": true,
        "source": "INHERITED",
        "libraryKey": "crop-group.tt01.02",
        "createdAt": "2026-11-28T08:20:11+00:00",
        "createdBy": "quantri",
        "updatedAt": "2026-11-28T08:20:11+00:00",
        "updatedBy": "quantri",
        "version": "51027"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "totalCount": 1
  },
  "error": null,
  "traceId": "5d1e8c3a7b2f4a90b6c4d2e0f8a7b6c5"
}
```

Ví dụ là phác thảo, chưa phải response thật; `items[]` còn mang field riêng của tài nguyên.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `page < 1`, `pageSize` ngoài `1..200`, `sortBy` hay `source` ngoài allowlist, bộ lọc sai kiểu (`isActive=abc`, `cropGroupId` không phải uuid) — `CORE.VALIDATION.FORMAT`; `searchText` quá 100 ký tự — `CORE.VALIDATION.MAX_LENGTH`, `messageParams.MaxLength`. `fieldErrors` mang khoá `Page` / `PageSize` / `SortBy` / `Source` / `IsActive` / `SearchText` / khoá bộ lọc riêng |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu `nong-nghiep.<tài-nguyên>.read` |

### Ghi chú

- **Danh sách rỗng** có hai nghĩa khác nhau (`CH-TB-09` chưa có gì; `CH-TB-10` lọc không ra) — FE phân biệt bằng việc có đang gửi `searchText`/bộ lọc hay không, `totalCount = 0` chung.
- **Ô chọn của form tài nguyên con** (nhóm cho form loài, loài cho form sản phẩm/giống) đọc danh mục cha qua chính endpoint này với `isActive=true&pageSize=200`, nên người dùng form con cần cả quyền `read` của tài nguyên cha. Form **Sửa** mà bản ghi đang trỏ tới cha *Ngừng hoạt động* thì FE đọc tên và cờ hoạt động của cha từ chính bản ghi (`cropGroupName`, `cropGroupIsActive`, `cropSpeciesName`, `cropSpeciesIsActive` — card tài nguyên) để hiện tag, không cần cha có trong ô chọn.

---

## 2. `GET /api/v1/nong-nghiep/<tài-nguyên>/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.<tài-nguyên>.read`

Một bản ghi — nạp hộp xem và form Sửa.

### Response 200

`data` là **một phần tử `items` của §1, cùng shape** — trừ [`crop-species.md`](crop-species.md), nơi chi tiết mang thêm `stages` (danh sách chỉ mang `stageCount`).

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `NONGNGHIEP.<TN>.NOT_FOUND` | `NotFound` | 404 | Không có bản ghi đó trong đơn vị này — kể cả khi `{id}` thuộc đơn vị khác hay đã xoá (`CH-TB-11`) |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu `nong-nghiep.<tài-nguyên>.read` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid (route `{id:guid}`). Bug của FE, không hiển thị như *không tìm thấy* |

---

## 3. `POST /api/v1/nong-nghiep/<tài-nguyên>`

**Status:** DRAFT
**Quyền:** `nong-nghiep.<tài-nguyên>.create`

Thêm một bản ghi `ENTERPRISE`, `isActive` theo request (mặc định `true`). Riêng `agri-products` nhận **nhiều dòng một lần** — [`agri-products.md`](agri-products.md) §3.

### Request

Thân gồm các field của lệnh *Thêm* — `code`, `name`, `isActive` và field riêng ở card tài nguyên. Ví dụ nhóm nuôi trồng:

```json
{
  "field": "CROP",
  "code": "ZZ-001",
  "name": "Bản mới",
  "yieldUnit": "tan",
  "baseUnit": "ha",
  "description": null,
  "isActive": true
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `code` | ✔ | Tối đa 50 ký tự, đếm trên chuỗi gửi lên **trước** khi cắt khoảng trắng. **Duy nhất trong đơn vị trên các bản chưa xoá, KHÔNG phân biệt hoa thường** (`CH-BR-05`): `tt01.02` trùng `TT01.02`. Xoá mềm không giữ mã (`NNT-AC-02.6`). Đơn vị khác dùng cùng mã được (`NNT-AC-02.4`) |
| `name` | ✔ | Tối đa 200 ký tự. **Được trùng** (`CH-BR-06`) |
| `isActive` | | Mặc định `true` |

`source` và `libraryKey` **không** nhận từ request: bản thêm tay luôn `ENTERPRISE`, `libraryKey = null`.

### Response 201

```json
{ "success": true, "data": { "id": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01" }, "error": null, "traceId": "8e4a2c6d0b1f4e73a5c9d1b3f7e2a4c6" }
```

Kèm header `Location: /api/v1/nong-nghiep/<tài-nguyên>/{id}`. `data` chỉ mang `id`; FE cần dòng đầy đủ thì gọi §2.

### Lỗi

Mọi lỗi dữ liệu nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED` (400) — một mã duy nhất cho ô nào lỗi, FE đặt thông báo dưới đúng ô:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Code` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ khoảng trắng (`CH-TB-04`) |
| `Code` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"50"` | Quá 50 ký tự |
| `Code` | `NONGNGHIEP.CATALOG.CODE_TAKEN` | `Code` — mã đã gửi (đã cắt khoảng trắng) | Mã trùng một bản chưa xoá của đơn vị, không phân biệt hoa thường (`CH-TB-12`). Mã dùng chung mọi danh mục, không mang `<TN>` |
| `Name` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.MAX_LENGTH` (`MaxLength`: `"200"`) | | Như `Code`, trần 200 |
| field riêng | | | Card tài nguyên |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được — JSON hỏng, thân rỗng — cũng ra mã này nhưng **không** kèm `fieldErrors` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `nong-nghiep.<tài-nguyên>.create` |

### Ghi chú

- **Hai người thêm cùng một mã cùng lúc:** chỉ mục duy nhất của database chặn; người thứ hai có thể nhận 500 thay vì `CODE_TAKEN` (kiểm trùng đọc trước khi ghi, không bắt vi phạm chỉ mục). Không gặp ở dùng thường.

---

## 4. `PUT /api/v1/nong-nghiep/<tài-nguyên>/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.<tài-nguyên>.update`

Sửa toàn bộ trường của bản ghi, cả `isActive` (ngừng hoạt động làm bằng đây — không endpoint riêng). **Bản `INHERITED` sửa y như bản `ENTERPRISE`**, mọi ô (`CH-BR-04`); `source` và `libraryKey` không đổi.

### Request

Thân = thân §3 cộng `version`. Mọi field của §3 là bắt buộc gửi lại (PUT thay toàn bộ); `isActive` vắng là `true`.

```json
{ "field": "CROP", "code": "ZZ-001", "name": "Bản mới 2", "yieldUnit": "tan", "baseUnit": "ha", "description": null, "isActive": false, "version": "51027" }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `version` | ✔ | Token nhận từ `GET` gần nhất (§1, §2) |

Mã trùng chỉ so với **bản khác** của đơn vị — giữ nguyên mã của chính bản này không bị coi là trùng.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "c3f7a1e9d5b24860a2c4e6f8b0d1a3c5" }
```

`data` là `null`: FE gọi lại §2 để lấy `version` mới trước lần ghi kế tiếp.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `NONGNGHIEP.<TN>.NOT_FOUND` | `NotFound` | 404 | Không có bản ghi trong đơn vị này, hay đã xoá |

Lỗi dữ liệu trong `fieldErrors` của `CORE.VALIDATION.FAILED`: như §3.

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Như §3 |
| `CORE.AUTH.NOT_AUTHENTICATED` · `CORE.AUTH.CSRF_REJECTED` · `CORE.AUTH.ORIGIN_REJECTED` | Như §3 |
| `CORE.AUTH.FORBIDDEN` | Thiếu `nong-nghiep.<tài-nguyên>.update` |
| `CORE.CONCURRENCY.CONFLICT` | `version` vắng, không đọc được, hay lệch — người khác vừa ghi bản này; kể cả khi thân trùng hệt bản đang lưu. Không ghi gì |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid |

Thứ tự kiểm: thân sai → 400; không có bản ghi → 404; `version` vắng hay không đọc được → 409; trùng mã → 400; `version` lệch → 409 lúc ghi.

---

## 5. `DELETE /api/v1/nong-nghiep/<tài-nguyên>/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.<tài-nguyên>.delete`

Xoá **mềm** một bản ghi (`CH-BR-07`). Sau đó §1 không liệt kê, §2 trả 404, mã và `libraryKey` được giải phóng — bản mẫu đã kế thừa hiện lại ở *chưa thêm* của hộp thư viện ([`library.md`](library.md)). Không nhận `version`, không có body.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "f1a3c5e7b9d24680a1c3e5f7b9d2a4c6" }
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `NONGNGHIEP.<TN>.NOT_FOUND` | `NotFound` | 404 | Không có bản ghi trong đơn vị này, hay đã xoá |
| `NONGNGHIEP.<TN>.IN_USE` | `BusinessRule` | 422 | Có bản ghi khác **chưa xoá** trỏ tới (`CH-TB-06`). **Chỉ** các tài nguyên có nơi dùng đã thi công: `crop-groups`, `crop-species`, `agri-products`, `active-ingredients`, `input-suppliers`, `crop-varieties`, `pesticides`, `fertilizers`, `equipment` (dòng giá ở [`price-bank.md`](price-bank.md)), `diseases`, `pathogens`, `disease-locations`. `messageParams`: `Name` — tên bản ghi; mỗi nơi dùng một `…Count` — chuỗi, **luôn** có mặt kể cả `"0"`, FE bỏ dòng có số 0 (tên số đếm ở card tài nguyên) |

`agri-products` trả `IN_USE` từ lượt Tổ chức sản xuất (nhóm sản xuất trỏ tới sản phẩm chính — [`agri-products.md`](agri-products.md) §5); Pha 2–5 thêm `messageParams` khi bảng tham chiếu có mặt. Ngân hàng giá ([`price-bank.md`](price-bank.md)) **không** theo khuôn này (không `code`, `name`, `source`).

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` · `CORE.AUTH.CSRF_REJECTED` · `CORE.AUTH.ORIGIN_REJECTED` | Như §3 |
| `CORE.AUTH.FORBIDDEN` | Thiếu `nong-nghiep.<tài-nguyên>.delete` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid |

```json
{
  "code": "NONGNGHIEP.CROP_GROUP.IN_USE",
  "type": "BusinessRule",
  "message": "Nhóm nuôi trồng Cây rau đang được dùng nên không xoá được.",
  "messageParams": { "Name": "Cây rau", "SpeciesCount": "12", "ProductCount": "3" },
  "fieldErrors": null
}
```

### Ghi chú

**Gỡ chỗ dùng rồi xoá lại.** Xoá hay chuyển các bản ghi con sang bản khác thì bản này hết bị đếm. *Ngừng hoạt động* (§4, `isActive=false`) là cách thay thế khi không xoá được: bản con giữ nguyên, bản ngừng chỉ biến khỏi ô chọn của form thêm mới.

---

## 6. `GET /api/v1/nong-nghiep/<tài-nguyên>/export`

**Status:** DRAFT
**Quyền:** `nong-nghiep.<tài-nguyên>.export`

Xuất danh sách theo **đúng bộ lọc đang xem**. Khuôn chung — `format` (`csv` mặc định, `xlsx`), `columns`, `[RequireAntiforgery]` / header `X-XSRF-TOKEN`, trần số dòng, dòng nhật ký, mã lỗi chung: [`../exports.md`](../exports.md) §1. Mục này chỉ ghi phần riêng.

**Tham số** = tham số lọc và sắp xếp của §1 (`sortBy`, `sortDescending`, `searchText`, `source`, `isActive` và bộ lọc riêng), **trừ** `page`, `pageSize`. **Không có `ids`**: màn không chọn dòng để xuất.

**Tệp bằng tiếng Việt, cả tiêu đề lẫn giá trị** — ngoại lệ đã chốt cho module dự án ([`README.md`](README.md) mục lục): tiêu đề là nhãn cột của màn; ngày `dd/MM/yyyy`; `source` — `Doanh nghiệp` · `DN kế thừa`; `isActive` — `Hoạt động` · `Ngừng hoạt động`; đơn vị — nhãn (`tấn`, `ha`, `m²`); `field` — `Trồng trọt`. Khoá `columns` trên dây vẫn là khoá kỹ thuật. Cột của mỗi tài nguyên ở card của nó; thứ tự mặc định là thứ tự cột của lưới, trừ cột hành động.

Tên tệp: `<tiền tố>-<yyyyMMddTHHmmssZ>.<format>` — tiền tố ở card tài nguyên.

**Nhật ký:** một dòng `nong-nghiep.<tài-nguyên-số-ít>.export` (bộ lọc đã chọn, cột, `rowCount`).

---

## 7. `POST /api/v1/nong-nghiep/<tài-nguyên>/import/template` và `POST …/import`

**Status:** DRAFT
**Quyền:** `nong-nghiep.<tài-nguyên>.import` **và** `nong-nghiep.<tài-nguyên>.create` — đòi cả hai (`CH-BR-08`)

Chỉ tài nguyên có nút *Nhập dữ liệu* — **không** có ở `crop-groups`. Khuôn chung — tệp mẫu một dòng tiêu đề, nhập qua việc nền, `jobId`, tệp dòng lỗi có cột **Lỗi**, `ignoredColumns`, trần 50.000 dòng / 20 MB, lỗi cả tệp: [`../exports.md`](../exports.md) §2. Mục này chỉ ghi phần riêng của danh mục.

- **Cột = trường phẳng của lệnh *Thêm* của tài nguyên**, trừ `isActive` (bản nhập vào luôn *Hoạt động*) và mọi bảng con (`CH-BR-10`). Khoá cột là tên trường trên dây; thứ tự = thứ tự trường của form. Card tài nguyên liệt kê.
- **Cột tra cứu: ô chọn theo dữ liệu ghi bằng MÃ của bản ghi cha**, không bằng id hay tên (`CH-BR-10`) — khoá cột `cropGroupCode` / `cropSpeciesCode`; máy chủ đổi sang id, tra không phân biệt hoa thường, chỉ bản chưa xoá. Mã không có: lỗi của dòng ở cột đó (`NONGNGHIEP.<TN>.…_NOT_FOUND`); cha *Ngừng hoạt động*: `…_INACTIVE`.
- **Ô chọn giá trị cố định (đơn vị) ghi bằng nhãn tiếng Việt hay mã** — §0.
- **Khoá nhận diện trùng:** `code` — không phân biệt hoa thường, bỏ khoảng trắng hai đầu; chỉ so với bản chưa xoá của đơn vị và với các dòng đã đúng trước đó trong cùng tệp. Dòng trùng là dòng lỗi `CORE.IMPORT.DUPLICATE_ROW` (`CH-TB-16`), bản có sẵn **không đổi**. Dòng nhập chỉ thêm mới, không cập nhật.
- **Mỗi dòng áp đúng luật của §3**: cùng bộ kiểm, cùng mã lỗi, nguồn `ENTERPRISE`. Người tạo là người khởi tạo việc.
- **Nhật ký:** một dòng `nong-nghiep.<tài-nguyên-số-ít>.import` khi khởi tạo việc.

Tên tệp mẫu: `<tiền-tố>-mau-nhap.xlsx`; tiền tố trùng tiền tố tệp xuất.

---

## 8. Thư viện mẫu — *Thêm từ hệ thống*

Hai endpoint `GET …/library` và `POST …/library/copy` của mọi tài nguyên có nút này: [`library.md`](library.md). Card tài nguyên khai bộ lọc riêng và các cột `fields` của hộp.

---

## Ghi chú cho FE

- **Mọi lỗi nhập liệu dưới đúng ô:** `CORE.VALIDATION.FAILED` + `fieldErrors` — kể cả mã trùng (`NONGNGHIEP.CATALOG.CODE_TAKEN` ở khoá `Code`) và cha không hợp lệ. Mã trùng khi *Thêm từ hệ thống* là lỗi gốc `NONGNGHIEP.LIBRARY.CODE_TAKEN` ([`library.md`](library.md)) — ca này ở `Alert` đầu hộp.
- **`IN_USE`** → hộp thông báo `warning`; mỗi `…Count` ≠ `"0"` một dòng.
- **Đổi mã của bản ghi cha** không ảnh hưởng bản con (trỏ bằng id); tên cha hiện ở bản con luôn là tên **hiện hành** (đọc ghép lúc truy vấn).
- **`version`** luôn lấy từ lần `GET` ngay trước `PUT`; hết hạn thì 409.
