---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Doanh nghiệp vật tư đầu vào (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục vật tư, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Mã doanh nghiệp vật tư đầu vào (đọc mã 2026-11-28): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/InputSuppliersController.cs`, chuỗi `private const string InputSuppliersRoute = NongNghiepRoutes.V1 + "/input-suppliers";`; chặn xoá khi thuốc, phân bón dùng — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/InputSupplierEndpointsTests.cs`, chuỗi `Delete_IsSoft_AndLeavesAnAuditRow_ButIsRefusedWhileAPesticideOrFertilizerUsesIt_DNV_AC_02_5`; không xuất, nhập, thư viện — cùng tệp test, chuỗi `ThereIsNoExportNorLibraryEndpoint_ForSuppliers`; bảng mã cố định dùng chung — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Common/MaterialChoices.cs`, chuỗi `public static readonly FixedChoices PesticideClasses = new(`; script bảng — `database/scripts/modules/nong-nghiep/0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql`, chuỗi `CREATE TABLE nong_nghiep.pesticide (`. **824 test của project module xanh** trên PostgreSQL thật qua Docker (2026-11-28; ArchTests 829 ca xanh). Chưa gọi thử trên database dev | Người dùng áp script `database/scripts/modules/nong-nghiep/0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql` lên database dev (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/doanh-nghiep-vat-tu/business-rules.md`](../../../spec/nong-nghiep/doanh-nghiep-vat-tu/business-rules.md) (mọi thứ ⏳ P1-Q18 — nguồn không có màn này). Màn: [`../../Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md`](../../Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md).

**Card này chỉ nêu phần khác khuôn.** Danh sách, chi tiết, thêm, sửa, xoá, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md) §0–§5. **Không có** xuất, nhập, thư viện mẫu (không có thư viện doanh nghiệp, DNV §1) nên **không có** endpoint `export`, `import`, `import/template`, `library`, `library/copy`. Đường dẫn `/api/v1/nong-nghiep/input-suppliers`, quyền `nong-nghiep.input-suppliers.{read,create,update,delete}` — bốn khoá, đúng khoá đã seed (spec ghi `input-suppliers`; không dùng tên `input-companies`). Tiền tố mã lỗi `INPUT_SUPPLIER`. Doanh nghiệp vật tư đầu vào **không** là đơn vị của Core và **không** có tài khoản đăng nhập (DNV-BR-03).

## 1. Field riêng

| Field | Kiểu | Bắt buộc ở `POST`/`PUT` | Ghi chú |
| --- | --- | :---: | --- |
| `address` | string \| null | | Chữ tự do, tối đa 300 ký tự |
| `phone` | string \| null | | Tối đa 20 ký tự, **chỉ gồm chữ số, dấu `+` và khoảng trắng** (DNV-AC-02.8) |
| `taxCode` | string \| null | | Mã số thuế, tối đa 20 ký tự, **không kiểm số học** |

Mọi bản ghi là `source = ENTERPRISE`, `libraryKey = null` — hai field vẫn có mặt cho đồng dạng với [`catalog.md`](catalog.md) §0; màn không hiện. Bộ lọc `source` của §1 catalog vẫn hợp lệ nhưng vô ích.

Ví dụ một phần tử `items` / `data` (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-1c31-7e40-8a11-6f2e3d4c5b08",
  "code": "DN-001",
  "name": "Công ty TNHH Nông nghiệp Hùng Cường",
  "address": "Cần Thơ",
  "phone": "+84 292 123456",
  "taxCode": null,
  "isActive": true,
  "source": "ENTERPRISE",
  "libraryKey": null,
  "createdAt": "2026-11-28T08:20:11+00:00",
  "createdBy": "quantri",
  "updatedAt": "2026-11-28T08:20:11+00:00",
  "updatedBy": "quantri",
  "version": "51027"
}
```

## 2. Danh sách — phần riêng

- `sortBy` allowlist: chung + `address`, `phone`.
- Không bộ lọc riêng. `searchText` khớp `code` hoặc `name` như khuôn (DNV-AC-01.2); **không** khớp địa chỉ.
- Ô chọn *Doanh nghiệp vật tư đầu vào* của form thuốc, phân bón đọc qua chính endpoint này với `isActive=true&pageSize=200`, nên người dùng form đó cần cả quyền `nong-nghiep.input-suppliers.read`.

## 3. Thêm, sửa — lỗi riêng

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Address` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"300"` | |
| `Phone` | `CORE.VALIDATION.MAX_LENGTH` · `CORE.VALIDATION.FORMAT` | `MaxLength`: `"20"` | Quá 20 ký tự · có ký tự ngoài chữ số, `+`, khoảng trắng |
| `TaxCode` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"20"` | |

## 4. Xoá

Lỗi `NONGNGHIEP.INPUT_SUPPLIER.IN_USE` (`BusinessRule`, 422) khi còn thuốc hay phân bón **chưa xoá** trỏ tới doanh nghiệp (DNV-AC-02.5). `messageParams`: `Name`, `PesticideCount`, `FertilizerCount` — chuỗi, luôn có mặt kể cả `"0"`. **Dòng giá ở ngân hàng giá** và **phiếu nhập kho** (Pha 3) là nơi dùng thêm — thêm `PriceCount` (lượt Ngân hàng giá) và mã đếm phiếu (Pha 3) vào card này khi bảng đó có mặt.

```json
{
  "code": "NONGNGHIEP.INPUT_SUPPLIER.IN_USE",
  "type": "BusinessRule",
  "message": "Doanh nghiệp vật tư Công ty TNHH Nông nghiệp Hùng Cường đang được dùng nên không xoá được.",
  "messageParams": { "Name": "Công ty TNHH Nông nghiệp Hùng Cường", "PesticideCount": "3", "FertilizerCount": "1" },
  "fieldErrors": null
}
```

## 5. Lệch so với spec / ghi chú cho FE

- Khoá `input-suppliers`, đúng khoá đã seed.
- Không có xuất, nhập, thư viện — màn bỏ cột *Nguồn dữ liệu* và mọi nút Nhập, Xuất, "…" (màn 46).
