---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Danh mục Phân loại sản phẩm hai cấp (module `nong-nghiep`, pha 5)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho nông sản — pha 5, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Chiều `grade_id` đã có ở sổ kho (`src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Stock/StockBalance.cs`, chuỗi `public Guid? GradeId`) nhưng **chưa có bảng danh mục** (đọc mã 2026-11-29) | Thực thể `ProductClassification` (bảng `product_classification`, script `0027`) và controller `ProductClassificationsController` ở `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ProduceControllers.cs`; người dùng áp `0026`, `0027` lên database dev, gọi thử thật rồi lật `Status:` |

Nghiệp vụ: [`../../../spec/nong-nghiep/nong-san-cau-hinh-kho/business-rules.md`](../../../spec/nong-nghiep/nong-san-cau-hinh-kho/business-rules.md) `NSCH-US-04`, `NSCH-BR-07`; [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md) `KHO-BR-22`.

Đường dẫn `/api/v1/nong-nghiep/product-classifications`; quyền `nong-nghiep.classification.{read,create,update,delete}` (khoá `classification`, **không** `produce-`). Khai ở tab *Phân loại sản phẩm* của màn cấu hình kho nông sản; các màn phiếu, tồn đầu kỳ, kiểm kê chỉ đọc cây. **Lệch với bản vẽ màn** ([`70-…`](../../Design/Screens/70-nong-nghiep-pha5-khung-menu-kho-nong-san-cau-hinh-kho.md) nói cây lưu cùng nút Lưu chung của cấu hình): spec nghiệp vụ (`NSCH-AC-04.11`) cấp quyền riêng `classification.*`, nên cây có endpoint **từng nút** với quyền riêng, không gộp vào `PUT` cấu hình — FE lưu cây bằng các lệnh nút khi bấm Lưu (hoặc lưu từng thao tác).

## 0. Mô hình

- **Hai cấp** (`NSCH-BR-07`, `NSCH-AC-04.5`): nút gốc (cấp 1, `parentId = null`) và nút con (cấp 2); thêm cấp 3 là `NONGNGHIEP.PRODUCT_CLASSIFICATION.TOO_DEEP`.
- **Tên** ≤ 200, bắt buộc, **không trùng trong cùng cấp** (cùng `parentId`), không phân biệt hoa/thường (`NSCH-AC-04.3`); trùng tên khác cấp cha được (`04.4`).
- **Mục lá** = nút không có con (đã xoá thì không tính). Chỉ mục lá hoạt động chọn được ở dòng chứng từ (`NSCH-AC-04.10`); nút gốc không con là lá.
- **Đã dùng thì không xoá** (`NSCH-AC-04.7`): nút (hay nút con) được dòng tồn, dòng chứng từ, dòng kiểm kê, dòng tồn đầu kỳ trỏ tới → `NONGNGHIEP.PRODUCT_CLASSIFICATION.IN_USE`, đặt `isActive = false` thay thế (`04.8`: không có trong ô chọn mới, phiếu cũ giữ). Xoá nút gốc xoá luôn các nút con nếu cả cây con chưa dùng. Đổi tên, đổi thứ tự khi đã dùng được (tồn gắn id, không gắn tên).
- **Thứ tự** `sortOrder` (int, nhỏ trước) trong cùng cấp; nút mới đứng cuối cấp (`max + 10`). Đổi thứ tự = `PUT` với `sortOrder` mới.
- Dữ liệu thuộc đơn vị; đơn vị khác không thấy.

## 1. Hình dạng một nút — `items[]` của §2

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `parentId` | string \| null | |
| `parentName` | string \| null | Tên nút cha — FE ghép "Loại 1 › Hạng A" |
| `level` | int | `1` gốc, `2` con |
| `name` | string | |
| `isActive` | bool | |
| `sortOrder` | int | |
| `isLeaf` | bool | Không có con |
| `inUse` | bool | Đã dùng ở tồn / chứng từ — FE ẩn nút xoá |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |

## 2. `GET /api/v1/nong-nghiep/product-classifications`

**Status:** DRAFT
**Quyền:** `nong-nghiep.classification.read`

Không phân trang (cây nhỏ, tối đa 500 nút). Tham số: `activeOnly` (mặc định `false`), `leafOnly` (mặc định `false`; ô chọn của phiếu gọi `activeOnly=true&leafOnly=true`). `data` = `{ items }`, sắp theo cấp 1 rồi cấp 2 dưới từng cha, trong cấp theo `sortOrder`, tên.

Ô chọn của phiếu cần người dùng có `classification.read` — vai trò thủ kho cấp thêm khoá này (như `material-warehouses.read` ở ADR-0180 quyết định 8).

## 3. `POST /api/v1/nong-nghiep/product-classifications` — Thêm nút

**Status:** DRAFT
**Quyền:** `nong-nghiep.classification.create`

```json
{ "parentId": null, "name": "Loại 1", "isActive": true }
```

**201** `{ "id": "…" }` kèm `Location`. Lỗi:

| Khoá `fieldErrors` | `code` | Khi nào |
| --- | --- | --- |
| `Name` | `CORE.VALIDATION.REQUIRED` · `…MAX_LENGTH` | Trống / quá 200 |
| `Name` | `NONGNGHIEP.PRODUCT_CLASSIFICATION.NAME_DUPLICATE` | Trùng cùng cấp; `messageParams.Name` (`NSCH-TB-03`) |
| `ParentId` | `NONGNGHIEP.PRODUCT_CLASSIFICATION.PARENT_NOT_FOUND` | Cha không có |
| `ParentId` | `NONGNGHIEP.PRODUCT_CLASSIFICATION.TOO_DEEP` | Cha đã là cấp 2 |

## 4. `PUT /api/v1/nong-nghiep/product-classifications/{id}` — Sửa nút

**Status:** DRAFT
**Quyền:** `nong-nghiep.classification.update`

Thân `{ "name": "…", "isActive": true, "sortOrder": 20, "version": "…" }` (`sortOrder` vắng = giữ). Không đổi `parentId`. **200** `data: null`. Lỗi: `Name` như §3; `404 NONGNGHIEP.PRODUCT_CLASSIFICATION.NOT_FOUND`; `409 CORE.CONCURRENCY.CONFLICT`.

## 5. `DELETE /api/v1/nong-nghiep/product-classifications/{id}` — Xoá nút

**Status:** DRAFT
**Quyền:** `nong-nghiep.classification.delete`

Xoá mềm nút và nút con. **200** `data: null`. Lỗi: `404 …NOT_FOUND`; `422 NONGNGHIEP.PRODUCT_CLASSIFICATION.IN_USE` (`messageParams.Name`, `BalanceCount`, `DocumentLineCount`; `NSCH-TB-04`).
