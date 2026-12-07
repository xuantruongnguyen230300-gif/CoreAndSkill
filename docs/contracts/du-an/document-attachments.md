---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Tệp đính kèm của chứng từ kho và phiếu thu mua (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã 2026-12-02; sửa theo ADR-0184 cùng ngày; neo đọc lại 2026-12-03, sau khi mã BE và FE của ADR-0184 có trong cây làm việc). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Cơ chế tệp của Core: `src/BE/Core/CoreAndSkill.Core.Web/Controllers/FilesController.cs` (tải lên, tải về, gỡ — [`../files.md`](../files.md)); cửa gắn — `src/BE/Core/CoreAndSkill.Core.Application/Files/IFileAttachment.cs`, chuỗi `public interface IFileAttachment` | Dùng nguyên trạng, không đổi |
> | Bộ chung sáu kiểu §1. BE — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Attachments/NongNghiepFilePurposeSource.cs`, chuỗi `FileContentDetector.Pdf, FileContentDetector.Docx, FileContentDetector.Xlsx, FileContentDetector.Csv, FileContentDetector.Png, FileContentDetector.Jpeg,`. FE — `src/FE/src/app/modules/nong-nghiep/shared/models/document-attachment.model.ts`, chuỗi `export const DOCUMENT_ATTACHMENT_FORMATS: readonly AttachmentFormat[] = [` | Giữ nguyên |
> | Điều chuyển nông sản có tệp. BE — purpose: tệp `NongNghiepFilePurposeSource.cs` ở trên, chuỗi `Of(AttachmentPurposes.ProduceTransfer),`; checker — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Attachments/AttachmentOwnerCheckers.cs`, chuỗi `(StockItemKinds.Produce, StockDocTypes.Transfer) => (NongNghiepPermissions.ProduceTransfersRead, NongNghiepPermissions.ProduceTransfersUpdate),`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ProduceStockDatabaseTests.cs`, chuỗi `AProduceTransfer_AttachesFilesWithItsOwnPurpose_ReadsThemByTheTransferKey_AndTheGeneratedReceiptHasNone`. FE — tệp `document-attachment.model.ts` ở trên, chuỗi `'produce-transfers': of('nong-nghiep-produce-transfer'),` | Giữ nguyên; khối tệp ở màn điều chuyển nông sản thử tay trên database dev |
> | Tối đa 10 tệp. BE — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Common/AttachmentFiles.cs`, chuỗi `public const int MaxFiles = 10;`. FE — `src/FE/src/app/modules/nong-nghiep/shared/models/file-attachment.model.ts`, chuỗi `export const ATTACHMENT_MAX_COUNT = 10;` | Giữ nguyên |
> | Bốn checker, cột `attachment_file_ids`, gắn trong giao dịch Lưu — `AttachmentOwnerCheckers.cs` ở trên; `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Persistence/Migrations/20261202100000_ThemCotTepDinhKem.cs`, chuỗi `defaultValueSql: "'{}'::uuid[]"`; `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Attachments/DocumentAttachments.cs`, chuỗi `Gắn TRƯỚC khi đọc purpose` | Giữ nguyên |
> | Trần host 50 MB — `src/BE/CoreAndSkill.Api/appsettings.json`, chuỗi `"MaxUploadMb": 50` | Giữ nguyên |
> | Tài khoản liên kết nông hộ đọc tệp phiếu thu mua `COMPLETED` của chính hộ, không bao giờ ghi (§4, đọc mã 2026-12-06): `AttachmentOwnerCheckers.cs` ở trên, chuỗi `row.HouseholdId == Scope.HouseholdId && row.Status == PurchaseOrderStatus.Completed`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/DocumentAttachmentDatabaseTests.cs`, chuỗi `ALinkedHousehold_ReadsEveryFileOfItsOwnCompletedOrder_ButNeverAddsRemovesOrReplacesThem_EvenWithTheUpdateKey_PTM_AC_04_6_04_7` | Giữ nguyên |
>
> Kết quả chạy test BE, FE không đối chiếu ở lượt đọc neo này.
>
> Quyết định: [ADR-0183](../../adr/0183-nhanh-du-an-tep-dinh-kem-chung-tu-kho-va-thu-mua-qua-core-files-purpose-checker-cot-id-tep-tren-ban-ghi-chu-khong-cham-core.md), sửa một phần bởi [ADR-0184](../../adr/0184-nhanh-du-an-tep-dinh-kem-mot-bo-kieu-chung-cho-moi-chung-tu-ke-ca-dieu-chuyen-nong-san-toi-da-10-tep-moi-tep-50-mb-doc-chua-nhan.md). Hợp đồng tệp của Core: [`../files.md`](../files.md). Khối giao diện: [`../../Design/Screens/44-nong-nghiep-khuon-man-danh-muc.md`](../../Design/Screens/44-nong-nghiep-khuon-man-danh-muc.md) K6, K8.

**Card này giữ phần tệp của mười một tài nguyên**; card của từng tài nguyên chỉ trỏ về đây. Không endpoint mới của module: tải lên, tải về đi qua `/api/v1/core/files`; gắn, gỡ đi trong `POST`/`PUT` của chứng từ; đọc đi trong `GET {id}` của chứng từ.

## 0. Mô hình

- **Chủ của tệp** là bản ghi chứng từ. Trên `core.file`: `owner_table` là một trong bốn giá trị của §4, `owner_id` là `id` của chứng từ. Module không ghi hai cột này — chỉ `IFileAttachment.AttachAsync` ghi.
- **Danh sách tệp của một chứng từ** là cột `attachment_file_ids uuid[]` (không null, mặc định rỗng) trên bản ghi chủ, theo thứ tự hiển thị. Cột đi cùng bản ghi chủ: cùng bộ lọc đơn vị, xoá mềm, `HouseholdScope`, `version`.
- **Mô tả tệp** (tên, kiểu, cỡ) không lưu ở module: đọc từ `IFileRepository.FindByIdAsync` lúc gắn và lúc đọc chi tiết — chỉ đọc, ngoại lệ có tên ở ADR-0183 quyết định 5.

## 1. Giới hạn — một bộ chung, mỗi loại chứng từ một purpose

**Mọi loại chứng từ dưới đây cùng một giới hạn** (ADR-0184):

- **Kiểu nhận:** pdf, docx, xlsx, csv, png, jpeg — khoá kiểu `application/pdf`, kiểu `docx` và `xlsx` của `FileContentDetector`, `text/csv`, `image/png`, `image/jpeg` (ADR-0184, `xlsx` và `csv` người dùng thêm 2026-12-02). Bộ nhận diện của Core: `src/BE/Core/CoreAndSkill.Core.Application/Files/FileContentDetector.cs`, chuỗi `Phạm vi có chủ đích hẹp: PDF, ba loại ảnh, họ ZIP`. pdf, ảnh, docx, xlsx xét theo **nội dung**: `jpeg` nhận cả đuôi `.jpg` lẫn `.jpeg`.
- **`csv` xét nửa theo nội dung, nửa theo đuôi:** Core chỉ kiểm nội dung là văn bản thuần — UTF-8, hay UTF-16 có BOM, không ký tự điều khiển — rồi phân `text/csv` theo đuôi `.csv` (cùng tệp, chuỗi `private static string ClassifyText(string? fileName)`). Hệ quả: CSV lưu theo bảng mã Windows (Excel *CSV (Comma delimited)*) mà có chữ tiếng Việt có dấu thường không qua phép kiểm văn bản thuần → `CORE.FILE.TYPE_NOT_ALLOWED`; Excel *CSV UTF-8* qua. Tệp văn bản bất kỳ đổi đuôi `.csv` cũng qua. Tương tự, `.xlsm` mang macro được nhận ra là `xlsx` (ADR-0184 *Hệ quả* — *Tiêu cực*).
- **`.doc` (Word cũ) không nhận** — người dùng chốt 2026-12-02; Core không nhận diện được, tải lên là `CORE.FILE.TYPE_NOT_ALLOWED`. Người dùng lưu sang `.docx` hay pdf trước khi đính.
- **Chỉ mười một loại chứng từ ở bảng dưới.** Yêu cầu cấp phát, yêu cầu bán hàng, thu hoạch **không** có khối tệp (người dùng chốt 2026-12-02).
- **Mỗi tệp ≤ 50 MB** — `MaxBytes` của purpose là `52428800`; host khai `Core:File:MaxUploadMb` = `50` (ADR-0183 quyết định 2).
- **Tối đa 10 tệp mỗi chứng từ.**
- **Không ép trần tổng.**

Bộ kiểu khai **một lần** ở module; mười một purpose dùng chung hằng đó, không chép.

| Tài nguyên | Bảng chủ | `purpose` |
| --- | --- | --- |
| `material-receipts` | `stock_document` (`MATERIAL`, `RECEIPT`) | `nong-nghiep-material-receipt` |
| `material-issues` | `stock_document` (`MATERIAL`, `ISSUE`) | `nong-nghiep-material-issue` |
| `material-transfers` | `stock_document` (`MATERIAL`, `TRANSFER`) | `nong-nghiep-material-transfer` |
| `material-stocktakes` | `stocktake` (`MATERIAL`) | `nong-nghiep-material-stocktake` |
| `material-opening-stocks` | `opening_balance` (`MATERIAL`) | `nong-nghiep-material-opening-stock` |
| `produce-receipts` | `stock_document` (`PRODUCE`, `RECEIPT`) | `nong-nghiep-produce-receipt` |
| `produce-issues` | `stock_document` (`PRODUCE`, `ISSUE`) | `nong-nghiep-produce-issue` |
| `produce-transfers` | `stock_document` (`PRODUCE`, `TRANSFER`) | `nong-nghiep-produce-transfer` |
| `produce-stocktakes` | `stocktake` (`PRODUCE`) | `nong-nghiep-produce-stocktake` |
| `produce-opening-stocks` | `opening_balance` (`PRODUCE`) | `nong-nghiep-produce-opening-stock` |
| `purchase-orders` | `purchase_order` | `nong-nghiep-purchase-order` |

Tệp đã gắn trước ngày đổi bộ kiểu giữ nguyên trong danh sách và vẫn tải về được; chỉ tệp **tải lên mới** chịu bộ kiểu chung.

## 2. Tải lên — lúc bấm Lưu

FE **chỉ tải tệp lên khi người dùng bấm Lưu** (hay nút Lưu rồi làm tiếp: *Ghi sổ*, *Hoàn thành*, *Cân bằng*, *Chốt sổ*, *Điều chuyển*), trước lời gọi `POST`/`PUT` của chứng từ:

1. Mỗi tệp **vừa chọn** gọi `POST /api/v1/core/files`, multipart `file` + `purpose` theo §1, lần lượt từng tệp ([`../files.md`](../files.md) §1).
2. Một tệp hỏng → dừng, **không** gọi `POST`/`PUT`; lỗi hiện dưới khối tệp, nêu tên tệp. Tệp đã tải xong trong lượt đó giữ lại trong form dưới dạng tệp đã có ở máy chủ (`id`, không còn nội dung trình duyệt) để lần Lưu sau không tải lại.
3. Đủ tệp → `POST`/`PUT` chứng từ mang `attachmentIds` (§3).

Lỗi tải lên là lỗi của Core, không thêm mã: `CORE.FILE.TOO_LARGE` (`messageParams.MaxBytes`), `CORE.FILE.TYPE_NOT_ALLOWED`, `CORE.VALIDATION.FAILED`, `CORE.RATE_LIMIT.EXCEEDED`.

Tệp tải lên mà không gắn — người dùng bỏ form sau lỗi — Core gỡ sau `Core:File:UnattachedRetentionHours`.

## 3. Gắn và gỡ — field `attachmentIds` trong `POST`/`PUT` của chứng từ

Thêm vào thân `POST` và `PUT` của mười một tài nguyên ở §1:

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `attachmentIds` | string (uuid)[] \| null | **Toàn bộ** danh sách tệp sau lần Lưu này, theo thứ tự hiển thị: tệp cũ còn giữ + tệp vừa tải. `POST`: vắng hay `null` = không tệp. `PUT`: **vắng hay `null` = giữ nguyên danh sách**; `[]` = gỡ hết |

Handler, trong cùng giao dịch với lần lưu chứng từ:

- id **mới** so với cột: gọi `IFileAttachment.AttachAsync(fileId, <owner_table>, <id chứng từ>)` **trước**, rồi đọc tệp (`IFileRepository.FindByIdAsync`) và kiểm `Purpose` đúng purpose của loại chứng từ (§1). Gắn trước để tệp của người khác — chưa gắn, hay gắn ở bản ghi người gọi không sửa được — ra `CORE.FILE.NOT_FOUND` như nhau, không lộ nó có tồn tại với purpose nào. `AttachAsync` chỉ nhận tệp chưa gắn do **chính người gọi** tải lên, hoặc tệp đã gắn đúng chứng từ này.
- id **cũ còn trong danh sách**: giữ nguyên, không gắn lại, không kiểm lại purpose hay kiểu.
- id **cũ không còn trong danh sách**: chỉ bỏ khỏi cột. Không gỡ ở Core (§5).
- Hỏng bất kỳ tệp nào → cả lần Lưu hỏng; giao dịch không commit nên không tệp nào được gắn, kể cả tệp đã qua `AttachAsync` trước tệp hỏng.

Lỗi trong `fieldErrors` (400), thêm vào bảng lỗi `POST`/`PUT` của từng card:

| Khoá | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `AttachmentIds` | `CORE.VALIDATION.MAX_ITEMS` | `MaxItems`: `"10"` | Quá 10 id |
| `AttachmentIds` | `CORE.VALIDATION.DUPLICATE_ITEMS` | — | Một id hai lần |
| `AttachmentIds[n]` | `CORE.VALIDATION.FORMAT` | — | `null` hay `00000000-…` |
| `AttachmentIds[n]` | `CORE.FILE.NOT_FOUND` | — | Không có tệp; đã quá hạn giữ tệp chưa gắn; tệp chưa gắn do người khác tải; tệp gắn ở bản ghi khác mà người gọi không sửa được |
| `AttachmentIds[n]` | `CORE.FILE.ALREADY_ATTACHED` | — | Tệp đã gắn vào bản ghi khác mà người gọi sửa được |
| `AttachmentIds[n]` | `NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH` | — | Tệp tải lên với purpose khác purpose của loại chứng từ này |

`NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH`: `ErrorType` `Validation`, 400. FE không sinh được lỗi này nếu gửi đúng purpose ở §2 — gặp là lỗi lập trình.

## 4. Đọc và tải về

**Chi tiết** `GET {id}` của mười một tài nguyên thêm:

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `attachments` | object[] | **Chỉ chi tiết**, không có ở `items[]` của danh sách. Mỗi phần tử `{ id, originalName, contentType, sizeBytes }` — đúng bốn field của [`../files.md`](../files.md) §1. Thứ tự của cột. Tệp không còn ở Core thì bỏ qua, không lỗi. Chứng từ do hệ thống sinh (`isSystemGenerated`): luôn `[]` |

**Tải về** `GET /api/v1/core/files/{id}` ([`../files.md`](../files.md) §2): thân là chính tệp, `Content-Disposition: attachment`. Không quyền và không có đều là `CORE.FILE.NOT_FOUND` (404).

**Checker** — mỗi bảng chủ một `IFileOwnerAccessChecker`. Mọi checker gọi `IHouseholdScope.LoadAsync` **trước** truy vấn đầu tiên: tải về đi qua controller của Core, bộ lọc nạp phạm vi của `NongNghiepControllerBase` không chạy. Bản ghi chủ không thấy (khác đơn vị, đã xoá, ngoài phạm vi) → `false`.

| `owner_table` | Đọc (`CanReadAsync`) | Ghi (`CanWriteAsync`) |
| --- | --- | --- |
| `nong_nghiep.stock_document` | Khoá `read` của tài nguyên ứng với (`item_kind`, `doc_type`): `MATERIAL`/`RECEIPT` → `nong-nghiep.material-receipts.read`; `MATERIAL`/`ISSUE` → `…material-issues.read`; `MATERIAL`/`TRANSFER` → `…material-transfers.read`; `PRODUCE`/`RECEIPT` → `…produce-receipts.read`; `PRODUCE`/`ISSUE` → `…produce-issues.read`; `PRODUCE`/`TRANSFER` → `…produce-transfers.read` | Khoá `update` cùng tài nguyên **và** `status = DRAFT` **và** `is_system_generated = false` |
| `nong_nghiep.stocktake` | `…material-stocktakes.read` hay `…produce-stocktakes.read` theo `item_kind` | `update` cùng tài nguyên **và** `status = IN_PROGRESS` |
| `nong_nghiep.opening_balance` | `…material-opening-stocks.read` hay `…produce-opening-stocks.read` theo `item_kind` | `update` cùng tài nguyên **và** `status = DRAFT` **và** `origin = INITIAL` |
| `nong_nghiep.purchase_order` | `nong-nghiep.purchase-orders.read` **và** bản ghi thấy được qua truy vấn có `HouseholdScope`; tài khoản liên kết nông hộ (`IsRestricted`) **chỉ** khi `status = COMPLETED` **và** phiếu của chính hộ đó (`household_id` = hộ của phạm vi; `PTM-BR-15`, người dùng chốt 2026-12-04) — như `GET {id}` ([`purchase-orders.md`](purchase-orders.md) §0). Hộ xem, tải mọi tệp của phiếu đó | `IsRestricted = false` **và** `nong-nghiep.purchase-orders.update` **và** `status = DRAFT`. Tài khoản liên kết nông hộ **không bao giờ** ghi — không thêm, gỡ, thay tệp — kể cả khi vai trò có khoá `update` |

Quyền tải về **bằng đúng** quyền mở chi tiết chứng từ: ai mở được `GET {id}` thì tải được tệp trong `attachments`, ai không mở được thì nhận 404. Điều chuyển nông sản: tệp nằm ở phiếu điều chuyển, không ở phiếu nhập `TRANSFER_IN` sinh kèm — người duyệt kho nhận cần `produce-transfers.read` mới xem được.

## 5. Khoá, gỡ, xoá chứng từ

- **Khoá:** chứng từ ra khỏi trạng thái sửa được (cột *Ghi* ở §4: đã ghi sổ, đã điều chuyển, đã cân bằng, đã chốt sổ, đã hoàn thành, hay do hệ thống sinh) thì **không thêm, không bớt tệp** — `PUT` đã bị chặn bằng mã của từng card (`…ALREADY_POSTED`, `…ALREADY_BALANCED`, `…INVALID_STATUS`…). Xem và tải về vẫn được.
- **Gỡ một tệp:** chỉ bằng `PUT` với `attachmentIds` không còn id đó. FE **không** gọi `DELETE /api/v1/core/files/{id}`. Tệp vẫn gắn chủ ở `core.file` — hệ quả đã chấp nhận ở ADR-0183.
- **Xoá chứng từ nháp:** xoá mềm như card của tài nguyên; tệp không bị gỡ, không ai tải được nữa vì checker không thấy bản ghi chủ.
- **Nhật ký:** đổi danh sách tệp là một phần của lần Sửa, đi cùng dòng nhật ký của lần Sửa đó; không mã nhật ký riêng.

## 6. Ghi chú cho FE

- Khối K6 của mọi chứng từ nhận cùng `accept` `.pdf,.docx,.xlsx,.csv,.png,.jpg,.jpeg`, cùng trần 10 tệp, 50 MB mỗi tệp. Kiểm đuôi và cỡ ở trình duyệt là để báo sớm; máy chủ phán quyết cuối.
- Form Sửa dựng danh sách tệp cũ từ `attachments`; tệp cũ không có nội dung ở trình duyệt.
- Tải về bằng `HttpClient` lấy `Blob` rồi lưu qua hàm lưu tệp của Core (`src/FE/src/app/core/http/tai-tep.ts`, chuỗi `export function luuTepXuat(`), như tệp kết quả nhập ở `src/FE/src/app/core/nhap-tep/nguon-nhap-http.ts`, chuỗi `function taiTepKetQua(`. Đường dẫn `/core/files/{id}` viết ngắn như mọi lời gọi HTTP.
- Dịch lỗi: khoá `loi.CORE.FILE.*` đã có; thêm khoá cho `NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH`.

## 7. Câu hỏi mở

Không còn câu mở — hai câu của ADR-0184 người dùng trả lời 2026-12-02 (§1).
