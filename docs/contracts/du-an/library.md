---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Thư viện danh mục mẫu, *Thêm từ hệ thống* (module `nong-nghiep`, dùng chung)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt nền pha 1, 2026-11-28). Card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Phần dùng chung (nạp tệp, trang hộp, luật sao chép, bản cha) có ở lượt nền; **bốn tài nguyên đã khai bộ ánh xạ ở lượt Danh mục nuôi trồng** (đọc mã 2026-11-28): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Species/CropSpeciesLibraryResource.cs`, chuỗi `internal sealed class CropSpeciesLibraryResource(` — cùng khuôn ở `CropGroups/CropGroupLibraryResource.cs`, `AgriProducts/AgriProductLibraryResource.cs`, `CropVarieties/CropVarietyLibraryResource.cs`; hai action `library`, `library/copy` ở bốn controller (`CropSpeciesController.cs`, chuỗi `[HttpPost("library/copy")]`); trường của tổ tiên và `…Name` của bản cha — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Library/GetLibraryItemsQuery.cs`, chuỗi `private Dictionary<string, string?> DisplayFieldsOf(`. Test project module xanh trên PostgreSQL thật (2026-11-28) | Bảy tài nguyên còn lại có nút *Thêm từ hệ thống* thêm hai action ở controller của chúng, ở lượt của tài nguyên đó; card của tài nguyên chỉ trỏ về đây. Người dùng áp script `0003` (**chưa áp**) rồi gọi thử thật |
>
> Nghiệp vụ: `CH-BR-03`, `CH-BR-04` ở [`../../../spec/nong-nghiep/README.md`](../../../spec/nong-nghiep/README.md) §4. Quyết định: [ADR-0178](../../adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md) quyết định 6–9. Envelope, khuôn card: [`../README.md`](../README.md).

Card này là **chủ** của hai endpoint dùng chung. `<tài-nguyên>` là khoá tài nguyên ở [`../../../spec/nong-nghiep/README.md`](../../../spec/nong-nghiep/README.md) §3 — mười một tài nguyên có nút *Thêm từ hệ thống*: `crop-groups`, `crop-species`, `agri-products`, `crop-varieties`, `active-ingredients`, `pesticides`, `fertilizers`, `equipment`, `diseases`, `pathogens`, `disease-locations`.

Thư viện là tệp JSON nhúng trong mã module; **sao chép, không đồng bộ ngược**. Bản sao mang `source = INHERITED` và `libraryKey` — `key` của bản mẫu — rồi **sửa được như bản tự tạo** (`CH-BR-04`). Tập bản mẫu đổi theo bản phát hành của module; chưa có danh sách bản mẫu thì tệp rỗng và hộp trả danh sách rỗng (`CH-TB-17`).

---

## 1. `GET /api/v1/nong-nghiep/<tài-nguyên>/library`

**Status:** DRAFT
**Quyền:** `nong-nghiep.<tài-nguyên>.add-from-system`

Một trang bản mẫu cho hộp *Thêm từ hệ thống*, kèm cờ đơn vị đã kế thừa hay chưa.

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `search` | — | Khớp một phần `code` hay `name`, **không phân biệt hoa thường và dấu** (`toan` khớp `Toán`). Tối đa 100 ký tự. Lọc trong bộ nhớ |
| `added` | `false` | `false` — *Dữ liệu chưa thêm*; `true` — *đã thêm*. Đơn vị đã thêm bản mẫu khi có một bản chưa xoá mang `libraryKey` đó |
| `<lọc riêng>` | — | Mỗi tài nguyên khai bộ lọc của hộp (ví dụ `cropGroupKey=crop-group.tt01.02` — khoá bản mẫu của nhóm; so đúng chữ, không phân biệt hoa thường); tên và giá trị ở card của tài nguyên. Bộ lọc `…Key` khớp cả khi khoá là của tổ tiên của bản mẫu |
| `page` · `pageSize` | `1` · `20` | `page >= 1`, `pageSize` `1..200`, theo [`../README.md`](../README.md) §8 |

Thứ tự cố định: theo `code` (so sánh văn hoá `vi-VN`), tiêu chí phụ `key`. **Không có** `sortBy`.

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "key": "crop-species.00221",
        "code": "00221",
        "name": "Tía tô",
        "fields": { "scientificName": "Perilla frutescens (L.) Britton", "cropGroupKey": "crop-group.tt01.02", "cropGroupName": "Cây rau" },
        "added": false
      }
    ],
    "page": 1,
    "pageSize": 20,
    "totalCount": 1
  },
  "error": null,
  "traceId": "4c8e0a2b6d1f4a73b5d7e9f1a3c5b7d9"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `key` | string | Khoá ổn định của bản mẫu — **không bao giờ đổi hay dùng lại**; FE gửi lại ở §2 |
| `code`, `name` | string | |
| `fields` | object | Các cột hiển thị riêng của hộp — tên và nghĩa ở card của tài nguyên; mọi giá trị là chuỗi hoặc `null`. Mỗi trường `…Key` trỏ tới bản cha (ví dụ `cropGroupKey`) đi kèm trường `…Name` — **tên của bản cha mẫu** (`cropGroupName`); trường `…Key` của một **tổ tiên** (nhóm của sản phẩm, qua loài mẫu) cũng có, nên hộp hiện được nhóm mà bản mẫu sản phẩm không mang khoá nhóm |
| `added` | boolean | Đơn vị đã kế thừa bản mẫu này |

### Lỗi

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `page < 1`, `pageSize` ngoài `1..200` — mã `CORE.VALIDATION.FORMAT`; `search` quá 100 ký tự — `CORE.VALIDATION.MAX_LENGTH`, `messageParams.MaxLength`. Khoá `Page` / `PageSize` / `Search` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu `nong-nghiep.<tài-nguyên>.add-from-system` |

---

## 2. `POST /api/v1/nong-nghiep/<tài-nguyên>/library/copy`

**Status:** DRAFT
**Quyền:** `nong-nghiep.<tài-nguyên>.add-from-system` **và** `nong-nghiep.<tài-nguyên>.create` — cả hai (`CH-BR-08`)

Sao chép các bản mẫu đã chọn thành bản ghi của đơn vị — **một giao dịch, trọn hoặc không**.

### Request

```json
{ "keys": ["crop-species.00221", "crop-species.00072"] }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `keys` | ✔ | 1–100 khoá `key` ở §1, không lặp |

### Response 200

```json
{
  "success": true,
  "data": {
    "addedCount": 3,
    "items": [
      { "key": "crop-species.00221", "id": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01" },
      { "key": "crop-species.00072", "id": "0193a4d0-1c2c-7e40-8a11-6f2e3d4c5b02" }
    ]
  },
  "error": null,
  "traceId": "6a0c2e4f8b1d4a95c7e9f1b3d5a7c9e1"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `addedCount` | integer | Số bản **mới được thêm**, gồm cả bản cha được sao kèm. **Không** tính khoá bỏ qua |
| `items[]` | array | Bản mới thêm, mỗi phần tử `key` bản mẫu và `id` bản ghi vừa tạo; gồm cả bản cha sao kèm |

Luật sao chép:

- **Khoá đơn vị đã kế thừa** — một bản chưa xoá mang `libraryKey` đó — bị **bỏ qua**, không lỗi, không tính vào `addedCount` (hai người cùng bấm trên hai trình duyệt). Gửi toàn khoá đã kế thừa vẫn là 200 với `addedCount = 0`.
- **Bản mẫu có bản cha** (trường `…Key` của bản mẫu): dùng bản của đơn vị đã mang `libraryKey` của cha; chưa có thì **sao luôn bản cha** trong cùng giao dịch, và cha cũng qua luật mã trùng.
- Bản sao: `source = INHERITED`, `libraryKey = key`, trạng thái *Hoạt động*, mọi trường còn lại lấy từ bản mẫu; mỗi bản qua đúng bộ kiểm của lệnh *Thêm* trước khi ghi.
- Ghi **một dòng** Nhật ký hoạt động cho cả lần sao chép, mang số bản đã thêm (`CH-BR-12`).

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND` | `BusinessRule` | 422 | Một khoá trong `keys` không có trong tệp thư viện của tài nguyên; `messageParams.Keys` — mọi khoá lạ, cách nhau bởi dấu phẩy. Không thêm gì |
| `NONGNGHIEP.LIBRARY.CODE_TAKEN` | `BusinessRule` | 422 | `code` của một bản sẽ được thêm trùng một bản **chưa xoá** của đơn vị theo luật `CH-BR-05` (không phân biệt hoa thường, bỏ khoảng trắng hai đầu); `messageParams.Codes` — mọi mã trùng, cách nhau bởi dấu phẩy. **Không thêm gì** (`LCT-AC-04.3`) |
| `NONGNGHIEP.LIBRARY.ALREADY_ADDED` | `Conflict` | 409 | Hai lượt đồng thời cùng một khoá, lượt sau thua chỉ mục duy nhất `(tenant_id, library_key)`. Tải lại danh sách rồi chọn lại |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `keys` rỗng — `CORE.VALIDATION.REQUIRED`; quá 100 phần tử — `CORE.VALIDATION.MAX_ITEMS`, `messageParams.MaxItems`; có khoá lặp — `CORE.VALIDATION.DUPLICATE_ITEMS`; khoá rỗng hoặc dài quá 100 ký tự — `CORE.VALIDATION.FORMAT`. Khoá `Keys` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu **một trong hai** quyền ở đầu mục |

---

## Ghi chú cho FE

- **Xoá mềm bản kế thừa thì bản mẫu hiện lại ở *chưa thêm*** và thêm lại được — `libraryKey` của bản đã xoá không còn giữ chỗ.
- Hộp chọn nhiều giữ **`key`**, không giữ `code`: `code` của bản mẫu có thể đổi ở bản phát hành sau, `key` thì không.
- Tài nguyên không khai nút *Thêm từ hệ thống* (ngân hàng giá, doanh nghiệp vật tư đầu vào, nhóm sản xuất, nông hộ, vườn) **không có** hai endpoint này.
