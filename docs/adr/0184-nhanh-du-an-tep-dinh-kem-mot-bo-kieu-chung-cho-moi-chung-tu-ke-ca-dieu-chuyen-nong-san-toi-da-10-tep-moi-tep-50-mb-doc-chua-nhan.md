---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0184 — Nhánh dự án: mọi chứng từ kho và phiếu thu mua nhận một bộ kiểu tệp chung (pdf, docx, xlsx, csv, png, jpeg), kể cả điều chuyển nông sản; tối đa 10 tệp mỗi chứng từ, 50 MB mỗi tệp; không nhận `.doc` vì cần sửa Core

> **Trạng thái:** Đã chấp nhận (2026-12-02)
>
> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** — mã BE và FE đã có trong cây làm việc, chưa test nào được đối chiếu chạy, chưa thử tay (đọc mã 2026-12-03):
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | BE: mười một purpose dùng chung một hằng bộ kiểu sáu kiểu — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Attachments/NongNghiepFilePurposeSource.cs`, chuỗi `FileContentDetector.Pdf, FileContentDetector.Docx, FileContentDetector.Xlsx, FileContentDetector.Csv, FileContentDetector.Png, FileContentDetector.Jpeg,`; cùng tệp, chuỗi `private static FilePurposeDefinition Of(string key) => new(key, CommonContentTypes, AttachmentPurposes.MaxBytes);` | Giữ nguyên |
> | BE: điều chuyển nông sản có purpose và checker — cùng tệp trên, chuỗi `Of(AttachmentPurposes.ProduceTransfer),`; `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Attachments/AttachmentOwnerCheckers.cs`, chuỗi `(StockItemKinds.Produce, StockDocTypes.Transfer) => (NongNghiepPermissions.ProduceTransfersRead, NongNghiepPermissions.ProduceTransfersUpdate),`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ProduceStockDatabaseTests.cs`, chuỗi `AProduceTransfer_AttachesFilesWithItsOwnPurpose_ReadsThemByTheTransferKey_AndTheGeneratedReceiptHasNone` | Giữ nguyên |
> | BE: tối đa 10 tệp — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Common/AttachmentFiles.cs`, chuỗi `public const int MaxFiles = 10;` | Giữ nguyên |
> | FE: một hằng bộ kiểu chung — `src/FE/src/app/modules/nong-nghiep/shared/models/document-attachment.model.ts`, chuỗi `export const DOCUMENT_ATTACHMENT_FORMATS: readonly AttachmentFormat[] = [`; điều chuyển nông sản có dòng — cùng tệp, chuỗi `'produce-transfers': of('nong-nghiep-produce-transfer'),`; tối đa 10 tệp — `src/FE/src/app/modules/nong-nghiep/shared/models/file-attachment.model.ts`, chuỗi `export const ATTACHMENT_MAX_COUNT = 10;`; test — `src/FE/src/app/modules/nong-nghiep/shared/models/document-attachment.model.spec.ts`, chuỗi `đúng mười một tài nguyên có tệp` | Giữ nguyên; khối tệp ở màn điều chuyển nông sản thử tay trên database dev |
> | Core không đổi: bộ nhận diện không có nhánh Word cũ — `src/BE/Core/CoreAndSkill.Core.Application/Files/FileContentDetector.cs`, chuỗi `public static string ExtensionFor(string contentType) => contentType switch` (không nhánh `msword`) | Giữ nguyên — quyết định 2 |
>
> Kết quả chạy test BE, FE không đối chiếu ở lượt đọc mã này; phía BE chưa có test nào ghim riêng bộ sáu kiểu.

## Bối cảnh

Nhánh `projects/manager-green/dev`, module `nong-nghiep`. [ADR-0183](0183-nhanh-du-an-tep-dinh-kem-chung-tu-kho-va-thu-mua-qua-core-files-purpose-checker-cot-id-tep-tren-ban-ghi-chu-khong-cham-core.md) chốt tệp đính kèm theo spec của **từng** loại chứng từ: mười purpose, mỗi loại một bộ kiểu riêng (hợp các bộ là pdf, docx, xlsx, csv, png, jpeg), điều chuyển nông sản không có tệp, tối đa 5 tệp là giả định cho tám loại spec không nêu, `.doc` không nhận. Mục *Câu hỏi mở* của card [`../contracts/du-an/document-attachments.md`](../contracts/du-an/document-attachments.md) để lại năm câu cho BA về đúng những chỗ đó.

Cái đã đổi: người dùng trả lời các câu đó ngày 2026-12-02 (lời giao qua phiên chính) — trần 50 MB **mỗi tệp**, tối đa **10 tệp mỗi chứng từ**, **một bộ kiểu chung** gồm `.doc`, `.docx`, `.pdf` và ảnh cho mọi loại chứng từ, **mọi chứng từ có khối tệp** kể cả điều chuyển nông sản và phiếu nhập vật tư; danh sách kiểu cụ thể chọn theo cái Core đang nhận được. Lập luận *theo spec từng loại* của ADR-0183 hết chỗ dựa.

Bản đầu của ADR này để hai câu chờ người dùng: nhận `.doc` không (phải sửa Core), và có thêm `xlsx`, `csv` vào bộ chung không (người dùng không nêu, nhưng ba loại chứng từ nông sản và điều chuyển vật tư từng nhận theo spec). Người dùng trả lời cùng ngày 2026-12-02, qua phiên chính: **không nhận `.doc`**, không sửa Core; **thêm `xlsx` và `csv`**; khối tệp **chỉ ở mười một loại chứng từ** — yêu cầu cấp phát, yêu cầu bán hàng, thu hoạch không có tệp. Quyết định dưới đây ghi bản đã có câu trả lời.

Ràng buộc có thật lúc quyết định — bộ nhận diện kiểu của Core nhận PDF, ba loại ảnh (`png`, `jpeg`, `gif`), họ ZIP kèm `docx`/`xlsx`/`pptx`, văn bản thuần (`csv` tách theo đuôi); **không** nhận Word cũ `.doc`: `src/BE/Core/CoreAndSkill.Core.Application/Files/FileContentDetector.cs`, chuỗi `Phạm vi có chủ đích hẹp: PDF, ba loại ảnh, họ ZIP`; cùng tệp, chuỗi `public const string Csv = "text/csv";`. Trần host 50 MB: `src/BE/CoreAndSkill.Api/appsettings.json`, chuỗi `"MaxUploadMb": 50`.

**Ngưỡng Core** ([`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2): nhận `.doc` cần thêm nhánh nhận diện vào `FileContentDetector` của Core; hôm nay chỉ `nong-nghiep` cần — một module.

## Quyết định

Kiến trúc sư chốt, theo các câu trả lời của người dùng ngày 2026-12-02:

1. **Một bộ kiểu chung cho mọi loại chứng từ có tệp:** `application/pdf`, `docx` (`FileContentDetector.Docx`), `xlsx` (`FileContentDetector.Xlsx`), `text/csv`, `image/png`, `image/jpeg`. Không thêm `gif`: người dùng không nêu.
2. **Không nhận `.doc`** — người dùng chốt; không sửa bộ nhận diện của Core. Tệp `.doc` nhận `CORE.FILE.TYPE_NOT_ALLOWED` lúc tải lên; người dùng lưu sang `.docx` hay pdf trước khi đính.
3. **Giữ mỗi loại chứng từ một purpose**, thêm `nong-nghiep-produce-transfer` — mười một purpose, cùng một bộ kiểu, cùng `MaxBytes`. Bộ kiểu khai **một lần** ở module, mười một purpose dùng chung hằng đó. **Chỉ mười một loại này có tệp**: yêu cầu cấp phát, yêu cầu bán hàng, thu hoạch không có khối tệp.
4. **Điều chuyển nông sản có tệp**, như điều chuyển vật tư: bảng chủ `nong_nghiep.stock_document`, đọc bằng `nong-nghiep.produce-transfers.read`, ghi bằng `…produce-transfers.update` khi phiếu `DRAFT` và không do hệ thống sinh.
5. **Tối đa 10 tệp mỗi chứng từ**, mọi loại. **Mỗi tệp ≤ 50 MB** — không đổi. Không ép trần tổng.

**Phần ADR-0183 còn hiệu lực:** quyết định 2, 3, 4, 5, 6, 7, 8 nguyên vẹn; quyết định 9 vế *trần tổng không ép ở bản đầu* và *`.doc` không nhận*. **Hết hiệu lực:** quyết định 1 vế *kiểu cho phép theo spec của loại đó* và *điều chuyển nông sản không có purpose*; quyết định 9 vế *tối đa 5 tệp*.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Một purpose chung `nong-nghiep-document` cho mọi chứng từ
**Được:** một dòng khai purpose; FE một hằng thay mười một. **Mất:** bỏ phép kiểm `NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH` — tệp tải cho loại này gắn được vào loại khác; FE đổi purpose ở mười chỗ đang chạy; tệp đã tải ở database dev mang purpose cũ; BA tách lại bộ kiểu theo loại thì phải tách lại purpose. **Vì sao loại:** đổi nhiều hơn phương án chọn mà không bớt được gì ngoài vài dòng khai; khó đảo hơn.

### Phương án B — Bộ chung chỉ bốn kiểu người dùng nêu lúc đầu (pdf, docx, png, jpeg)
**Được:** đúng danh sách người dùng nêu ở lượt trả lời đầu; bỏ `csv`, kiểu yếu nhất của Core — nội dung chỉ kiểm là văn bản thuần, phân loại theo đuôi —, và `xlsx` mang được macro dưới đuôi khác. **Mất:** nhập nông sản mất `xlsx` (`NSNK-AC-01.8`), kiểm kê và tồn đầu kỳ nông sản mất `xlsx`, điều chuyển vật tư mất `csv` — người quen đính bảng tính phải đổi sang pdf. **Vì sao loại:** người dùng chọn thêm `xlsx`, `csv` khi được hỏi (2026-12-02).

### Phương án C — Nhận `.doc` bằng cách sửa `FileContentDetector` của Core
**Được:** đúng trọn lời người dùng ở lượt trả lời đầu. **Mất:** code mới vào Core cho một module (§4.2); chữ ký OLE2 (`D0 CF 11 E0`) dùng chung cho `.doc`, `.xls`, `.ppt`, `.msi` — tách Word phải đọc thư mục bên trong tệp nhị phân, một bộ phân tích mới trong Core; Word cũ mang macro được, và Core chưa quét mã độc ([ADR-0050](0050-v1-chua-quet-ma-doc-siet-zip-va-duoi-tai-xuong.md)); một lượt `core-reviewer` BE. **Vì sao loại:** người dùng chốt không nhận (2026-12-02).

### Phương án D — Giữ 5 tệp mỗi chứng từ
**Được:** chi tiết tra tối đa 5 tệp; một chứng từ tối đa 250 MB. **Mất:** trái câu trả lời của người dùng. **Vì sao loại:** người dùng chốt 10.

## Hệ quả

### Tích cực

- Mọi màn chứng từ dùng một khối tệp giống nhau: một `accept`, một câu hướng dẫn, một giới hạn — người dùng không phải nhớ loại nào nhận gì.
- Điều chuyển nông sản và phiếu nhập vật tư hết là ngoại lệ; card và spec bớt một nhánh *không có tệp*.
- Bộ chung là hợp mọi bộ cũ: không loại chứng từ nào mất kiểu spec từng nêu, không tệp đã gắn nào mang kiểu ngoài bộ.
- Không tệp nào dưới `src/BE/Core/` đổi; hợp đồng `attachmentIds`/`attachments` và cột `uuid[]` giữ nguyên, không migration.

### Tiêu cực

- **Lệch spec, có tên:** xuất vật tư (`VTXK-AC-01.9`, chỉ pdf), phiếu thu mua và các loại khác nhận thêm kiểu spec của loại đó không nêu.
- **`csv` là kiểu yếu nhất của Core:** nội dung chỉ kiểm là văn bản thuần UTF-8 hay UTF-16 có BOM, phân loại theo đuôi `.csv` — CSV Excel lưu bảng mã Windows có chữ có dấu thường bị từ chối, tệp văn bản bất kỳ đổi đuôi `.csv` thì qua.
- **`xlsx` nhận diện qua tên mục trong tệp nén** như `docx`: tệp `.xlsm` mang macro cũng nhận ra là `xlsx` và qua — cùng mức rủi ro `docx` đã nhận, chưa quét mã độc ([ADR-0050](0050-v1-chua-quet-ma-doc-siet-zip-va-duoi-tai-xuong.md)).
- **`.doc` người dùng ngoài hiện trường hay có bị từ chối hẳn** — họ phải lưu sang `.docx` hay pdf trước khi đính.
- Một chứng từ giờ tới **500 MB** (10 × 50 MB), tải lên tuần tự lúc bấm Lưu: phiếu nhiều tệp lớn Lưu rất lâu, kho tệp lớn nhanh gấp đôi so với trần cũ; chi tiết tra tới 10 truy vấn theo khoá chính.
- Mười một purpose mang cùng một bộ kiểu là mười một dòng giống nhau: thi công phải dùng một hằng chung, chép bộ kiểu vào từng dòng là tạo mười một nguồn lệch.
- Tệp của điều chuyển nông sản nằm ở phiếu điều chuyển, không ở phiếu nhập `TRANSFER_IN` sinh kèm (chứng từ hệ thống sinh luôn không tệp): người duyệt kho nhận chỉ có `produce-receipts.receive-approve` mà thiếu `produce-transfers.read` thì không xem được tệp.

### Rút lui nếu sai

- Đổi bộ kiểu hay số tệp: sửa hằng bộ kiểu ở `NongNghiepFilePurposeSource`, `AttachmentFiles.MaxFiles` và hai hằng FE tương ứng; không migration, không đổi hợp đồng. Bỏ một kiểu khỏi bộ: tệp đã gắn với kiểu đó giữ nguyên, vẫn tải về được — danh sách tệp của chứng từ có thể chứa kiểu khối tệp không còn cho chọn. Hạ số tệp xuống dưới số tệp một chứng từ đang giữ: lần Sửa tiếp theo của chứng từ đó bị `CORE.VALIDATION.MAX_ITEMS` tới khi người dùng bớt tệp — chạy truy vấn đếm `cardinality(attachment_file_ids)` trên bốn bảng chủ trước khi hạ.
- Tách lại bộ kiểu theo loại: purpose vẫn tách sẵn theo loại — chỉ đổi dòng khai từng purpose.
- Gỡ tệp khỏi điều chuyển nông sản: checker trả lại `false`, validator chặn lại danh sách khác rỗng, bỏ purpose; tệp đã gắn vào phiếu điều chuyển nông sản thành tệp không ai đọc được, dọn bằng script so `core.file.owner_*` với cột của module như ADR-0183 *Rút lui*.
- Người dùng đổi ý, muốn nhận `.doc`: ADR Core mới cho nhánh nhận diện Word cũ — xét lại theo ngưỡng §4.2 —, rồi thêm kiểu vào hằng bộ kiểu của module.

### Dấu hiệu quyết định này bắt đầu sai

- Người dùng báo CSV xuất từ Excel bị từ chối, hay báo phải đổi `.doc` sang định dạng khác quá thường.
- Lưu chứng từ có tệp lớn hết thời gian chờ, hay kho tệp lớn nhanh bất thường.
- BA cần lại bộ kiểu khác nhau theo loại chứng từ.
- Người duyệt kho nhận cần xem tệp của phiếu điều chuyển mà không có quyền đọc điều chuyển.

## Câu hỏi đã trả lời

Hai câu chờ của bản đầu, cùng phạm vi khối tệp, người dùng trả lời 2026-12-02 qua phiên chính — nội dung đã vào quyết định 1, 2, 3; dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md) cùng ngày:

1. Nhận `.doc`? — **Không.** Quyết định 2; phương án C.
2. Thêm `xlsx`, `csv` vào bộ chung? — **Có.** Quyết định 1; phương án B.
3. Loại chứng từ nào có tệp? — **Chỉ mười một loại** ở quyết định 3.

## Liên quan

- Sửa một phần: [ADR-0183](0183-nhanh-du-an-tep-dinh-kem-chung-tu-kho-va-thu-mua-qua-core-files-purpose-checker-cot-id-tep-tren-ban-ghi-chu-khong-cham-core.md)
- Card: [`../contracts/du-an/document-attachments.md`](../contracts/du-an/document-attachments.md)
- [ADR-0050](0050-v1-chua-quet-ma-doc-siet-zip-va-duoi-tai-xuong.md) — chưa quét mã độc
