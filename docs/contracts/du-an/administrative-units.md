---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Đơn vị hành chính Tỉnh → Xã và hình dạng địa chỉ (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt nền pha 1, 2026-11-28). Card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Chưa có mã — card viết trước theo [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md) quyết định 4.2 | Hai action ở `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/AdministrativeUnitsController.cs`; cuối pha đối chiếu card với mã (ADR-0177 quyết định 4.6) |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/dia-chi-hanh-chinh/business-rules.md`](../../../spec/nong-nghiep/dia-chi-hanh-chinh/business-rules.md) (`DCH-`). Quyết định: [ADR-0178](../../adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md) quyết định 1–5. Envelope, khuôn card, tham số danh sách: [`../README.md`](../README.md).

Dữ liệu là **một tệp JSON nhúng trong mã module**, dùng chung mọi đơn vị, chỉ đọc, không phân trang. Hai endpoint dưới **không có khoá quyền**: mọi người dùng đã xác thực đọc được (`[AuthenticatedOnly]`, ngoại lệ có tên của ADR-0178 quyết định 3 so với luật mức đó ở [`../../quy-uoc/be-api-controller.md`](../../quy-uoc/be-api-controller.md) §4.2) — mọi màn có địa chỉ cần nó mà nhiều khoá quyền là phép *và*.

---

## 1. `GET /api/v1/nong-nghiep/administrative-units/provinces`

**Status:** DRAFT
**Quyền:** không có khoá — mọi người dùng **đã xác thực** (`[AuthenticatedOnly]`); chưa đăng nhập thì 401

Toàn bộ tỉnh, thành phố, **sắp theo tên bằng so sánh văn hoá `vi-VN`** rồi theo `code`.

### Request

Không có tham số.

### Response 200

```json
{
  "success": true,
  "data": [
    { "code": "01", "name": "Thành phố Hà Nội" },
    { "code": "80", "name": "Tỉnh Tây Ninh" }
  ],
  "error": null,
  "traceId": "2b7e9c1d4a6f4e08b3d5a7c9e1f20a4b"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `code` | string | Mã đơn vị hành chính của danh mục nguồn, **giữ số 0 đầu** — luôn xử lý như chuỗi |
| `name` | string | Tên đầy đủ có cấp — `Tỉnh Tây Ninh`, không `Tây Ninh` |

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |

---

## 2. `GET /api/v1/nong-nghiep/administrative-units/provinces/{provinceCode}/wards`

**Status:** DRAFT
**Quyền:** không có khoá — mọi người dùng **đã xác thực** (`[AuthenticatedOnly]`)

Xã, phường, đặc khu của một tỉnh, sắp như §1.

### Request

`{provinceCode}` là mã tỉnh ở §1, **chuỗi** (không ràng buộc `guid`).

### Response 200

`data` là mảng `{ "code": "28165", "name": "Xã Phước Lý" }` — cùng hai field như §1, `code` mã xã giữ số 0 đầu. Tỉnh có trong danh mục nhưng không có xã nào thì mảng rỗng, không phải lỗi.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `NONGNGHIEP.ADMINISTRATIVE_UNIT.PROVINCE_NOT_FOUND` | `NotFound` | 404 | `{provinceCode}` không có trong danh mục; `messageParams.ProvinceCode` |

**Mã dùng chung:**

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |

---

## 3. Hình dạng địa chỉ trên bản ghi (mọi card có địa chỉ dẫn về đây)

Chủ của hình dạng này là card này; card của nhóm sản xuất, nông hộ, vườn, kho chỉ trỏ tới (ADR-0178 quyết định 4).

### Ghi — chỉ mang mã

```json
{ "provinceCode": "80", "wardCode": "28165", "addressDetail": "Ấp Trong" }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `provinceCode` | Theo card của tài nguyên | Mã tỉnh, chuỗi |
| `wardCode` | Theo card của tài nguyên | Mã xã, chuỗi. Phải thuộc tỉnh đã chọn |
| `addressDetail` | Không | Chữ tự do, tối đa 200 ký tự (`DCH-BR-03`); cắt khoảng trắng hai đầu, rỗng thì lưu `null` |

Máy chủ điền **tên** tỉnh, xã từ danh mục lúc lưu (`DCH-BR-04`); client **không** gửi tên.

**Khi sửa** mà cặp (`provinceCode`, `wardCode`) trùng đúng cặp đã lưu thì máy chủ **bỏ qua phép kiểm danh mục và giữ nguyên tên đã lưu** — bản ghi có xã đã bị bỏ khỏi danh mục vẫn sửa được ô khác (`DCH-AC-02.2`).

### Đọc

```json
{
  "address": {
    "provinceCode": "80",
    "provinceName": "Tỉnh Tây Ninh",
    "wardCode": "28165",
    "wardName": "Xã Phước Lý",
    "detail": "Ấp Trong",
    "inCatalog": true
  }
}
```

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `provinceName`, `wardName` | string | Tên **đã lưu lúc ghi**, không phải tên hiện hành của danh mục |
| `detail` | string \| null | |
| `inCatalog` | boolean | **Tính lúc đọc:** cặp (tỉnh, xã) còn trong danh mục hiện hành. `false` thì FE hiện tên đã lưu kèm dấu *không còn trong danh mục* (`DCH-AC-02.1`) |

### Lỗi của phép kiểm địa chỉ

Trả ở endpoint ghi của tài nguyên có địa chỉ (thêm, và sửa khi cặp mã đổi). Đều `BusinessRule` **422**, kèm `fieldErrors` — khoá PascalCase theo [`../README.md`](../README.md) §4 luật 4:

| `code` | `fieldErrors` | Khi nào |
| --- | --- | --- |
| `NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND` | `ProvinceCode` | Mã tỉnh không có trong danh mục |
| `NONGNGHIEP.ADDRESS.WARD_NOT_IN_PROVINCE` | `WardCode` | Mã xã không có, hoặc không thuộc tỉnh đã chọn (`DCH-AC-01.7`, `DCH-TB-01`) |

Thiếu `provinceCode`, `wardCode` ở nơi bắt buộc là `CORE.VALIDATION.FAILED` với mã `CORE.VALIDATION.REQUIRED` ở `ProvinceCode` / `WardCode`.

---

## Ghi chú cho FE

- Danh sách tỉnh, xã **đổi theo bản phát hành của module**, không theo thời gian chạy: tải một lần mỗi phiên là đủ.
- Tệp dữ liệu hiện có lấy từ nguồn bên thứ ba và **chưa đối chiếu với danh mục chính thức** — tên tệp nằm ở `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/ReferenceData/administrative-units.json`, trường `source`.
