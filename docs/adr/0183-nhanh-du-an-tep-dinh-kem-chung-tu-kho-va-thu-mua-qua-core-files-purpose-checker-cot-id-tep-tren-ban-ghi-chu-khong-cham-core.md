---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0183 — Nhánh dự án: tệp đính kèm của chứng từ kho và phiếu thu mua đi qua cơ chế tệp của Core nguyên trạng — purpose và checker của module, cột id tệp trên bản ghi chủ, module đọc mô tả tệp qua `IFileRepository` chỉ đọc; không chạm Core

> **Trạng thái:** Đã chấp nhận (2026-12-02) · Sửa một phần bởi [ADR-0184](0184-nhanh-du-an-tep-dinh-kem-mot-bo-kieu-chung-cho-moi-chung-tu-ke-ca-dieu-chuyen-nong-san-toi-da-10-tep-moi-tep-50-mb-doc-chua-nhan.md) (2026-12-02)

## Bối cảnh

Nhánh `projects/manager-green/dev`, module `nong-nghiep` ([ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md)). Người dùng đã duyệt nối tệp đính kèm vào phiếu kho và phiếu thu mua, giao kiến trúc sư quyết rồi phiên chính thi công ngay (lời giao qua phiên chính, 2026-12-02).

Spec của mười loại chứng từ có khối tệp; giới hạn từng loại ghi ở card [`../contracts/du-an/document-attachments.md`](../contracts/du-an/document-attachments.md) §1. Spec không đồng nhất: mỗi loại một bộ định dạng, chỉ phiếu nhập và phiếu xuất nông sản nêu số tệp tối đa (5), tồn đầu kỳ vật tư nêu trần **tổng** 50 MB, phần còn lại nêu 50 MB không rõ mỗi tệp hay tổng. Điều chuyển nông sản không có khối tệp trong spec.

Hiện trạng đọc mã 2026-12-02:

| Có thật | Neo |
| --- | --- |
| Core có đủ cơ chế: tải lên theo `purpose`, tải về và gỡ theo quyền bản ghi chủ, cửa gắn tệp cho handler của module | [`../contracts/files.md`](../contracts/files.md) §1–§4; `src/BE/Core/CoreAndSkill.Core.Application/Files/IFileAttachment.cs`, chuỗi `public interface IFileAttachment`; `src/BE/Core/CoreAndSkill.Core.Application/Files/IFileOwnerAccessChecker.cs`, chuỗi `public interface IFileOwnerAccessChecker` |
| Module khai purpose và checker là điểm cắm đã định nghĩa | [`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md):58 |
| Core **không** có cửa cho module liệt kê tệp của một bản ghi chủ, đọc mô tả một tệp, hay gỡ tệp khỏi bản ghi chủ trong handler | `src/BE/Core/CoreAndSkill.Core.Application/Files/IFileRepository.cs`, chuỗi `Task<StoredFile?> FindByIdAsync(Guid id, CancellationToken ct);` — repository chỉ có thêm và tìm theo id; không có port nào khác |
| Trần chung một tệp mặc định 20 MB; purpose chỉ siết, không nới | `src/BE/Core/CoreAndSkill.Core.Application/Configuration/CoreFileOptions.cs`, chuỗi `public int MaxUploadMb { get; init; } = 20;` |
| Bộ nhận diện kiểu của Core không biết `.doc` (Word cũ) | `src/BE/Core/CoreAndSkill.Core.Application/Files/FileContentDetector.cs`, chuỗi `public static string ExtensionFor(string contentType) => contentType switch` — không nhánh `msword` |
| Module chưa khai purpose hay checker nào; khối tệp K6 của danh mục chỉ ở FE, không tải lên | Lệnh `grep -rn "IFilePurposeSource\|IFileOwnerAccessChecker" src/BE/Modules` không ra dòng nào; `src/FE/src/app/modules/nong-nghiep/shared/models/file-attachment.model.ts`, chuỗi `chưa có card` |
| Bốn bảng chủ: chứng từ kho (cả vật tư lẫn nông sản, nhập, xuất, điều chuyển), đợt kiểm kê, bản tồn đầu kỳ, phiếu thu mua | `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Persistence/Configurations/StockConfigurations.cs`, chuỗi `builder.ToTable("stock_document"`; cùng tệp, `builder.ToTable("stocktake"` và `builder.ToTable("opening_balance"`; `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Persistence/Configurations/ProcurementConfigurations.cs`, chuỗi `builder.ToTable("purchase_order"` |
| Phiếu thu mua là bản ghi cấp nông hộ, chịu bộ lọc `HouseholdScope`; phạm vi phải nạp trước truy vấn đầu tiên ở mọi lối vào không qua controller của module | [ADR-0179](0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md); `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Households/HouseholdScope.cs`, chuỗi `Task LoadAsync(CancellationToken ct);` |

**Ngưỡng Core** ([`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2): hôm nay chỉ `nong-nghiep` cần gắn tệp vào bản ghi của module; `trung-tam` không dùng tệp và là module chờ gỡ, không tính cho ngưỡng ([ADR-0177](0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md)). Một module — mọi cửa mới cho việc liệt kê hay gỡ tệp **không** vào Core ở lượt này.

## Quyết định

Kiến trúc sư chốt: mười loại chứng từ dùng cơ chế tệp của Core **nguyên trạng** — FE tải lên `POST /api/v1/core/files` với purpose của module lúc bấm Lưu, gửi danh sách id tệp trong thân Lưu, handler của module gắn qua `IFileAttachment`; module lưu danh sách id ở một cột của bản ghi chủ và đọc mô tả tệp qua `IFileRepository.FindByIdAsync` chỉ đọc. Không thêm, không sửa tệp nào dưới `src/BE/Core/`.

1. **Mười purpose, mỗi loại chứng từ một purpose**, khoá dạng `nong-nghiep-<tài-nguyên>`, kiểu cho phép theo spec của loại đó, trần 50 MB mỗi tệp. Điều chuyển nông sản không có purpose. Bảng ở card §1.
2. **Trần chung của host nâng lên 50 MB** bằng cấu hình `Core:File:MaxUploadMb = 50` ở `src/BE/CoreAndSkill.Api/appsettings.json` — tệp của host dự án, ngoài vùng Core.
3. **Bốn checker** cho bốn bảng chủ `nong_nghiep.stock_document`, `nong_nghiep.stocktake`, `nong_nghiep.opening_balance`, `nong_nghiep.purchase_order`. Đọc = có khoá `read` của đúng tài nguyên chứa bản ghi đó và thấy được bản ghi; ghi = có khoá `update` và bản ghi còn sửa được. Mọi checker gọi `IHouseholdScope.LoadAsync` trước truy vấn đầu tiên, vì tải về đi qua controller của Core chứ không qua `NongNghiepControllerBase`. Bảng quyền ở card §4.
4. **Danh sách id tệp là một cột `uuid[]` trên chính bản ghi chủ**, giữ thứ tự hiển thị. Phiếu thu mua thừa hưởng `HouseholdScope` của bản ghi chủ, không cần bảng con mang `household_id`.
5. **Module đọc `IFileRepository.FindByIdAsync` để lấy mô tả và purpose của tệp** — ngoại lệ có tên: chỉ đọc `Id`, `OriginalName`, `ContentType`, `SizeBytes`, `Purpose`, `IsAttached`; **không** gọi `AttachTo`, `Remove`, `AddAsync`, không giữ `StoredFile` qua khỏi handler. Đổi `owner_*` chỉ qua `IFileAttachment`.
6. **Đọc xuyên, không chụp lại.** Chi tiết chứng từ dựng `attachments` bằng cách tra từng id lúc đọc; tệp Core không còn thì bỏ qua, không báo lỗi.
7. **Gỡ là bỏ id khỏi danh sách ở lần Sửa.** Module không gỡ tệp ở Core; FE không gọi `DELETE /api/v1/core/files/{id}`. Xoá chứng từ nháp không động tới tệp.
8. **Tệp khoá cùng chứng từ**: chứng từ ra khỏi trạng thái sửa được thì không thêm, không bớt tệp; xem, tải về vẫn được.
9. **Tối đa 5 tệp mỗi chứng từ cho cả mười loại**; trần tổng không ép ở bản đầu; `.doc` không nhận.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Thêm vào Core cửa liệt kê, mô tả, gỡ tệp theo bản ghi chủ (`IFileAttachment.ListAsync`, `DetachAsync`)
**Được:** ranh giới sạch — module không chạm `IFileRepository`; gỡ tệp gỡ luôn ở Core, không để tệp còn gắn mà không ai trỏ tới; index `ix_file_owner` đã có sẵn cho truy vấn liệt kê. **Mất:** code mới vào Core cho đúng một module; một lượt `core-reviewer` BE; thiết kế cửa theo nhu cầu của một module. **Vì sao loại:** ngưỡng §4.2 — một module cần. Khi module thứ hai cần gắn tệp, nâng lên Core; lúc đó đổi lời gọi trong module (quyết định 5, 7) sang cửa mới.

### Phương án B — Chụp tên, kiểu, cỡ tệp vào bảng của module lúc gắn
**Được:** đọc chi tiết không gọi Core. **Mất:** vẫn phải đọc `IFileRepository` lúc gắn để có dữ liệu đáng tin; thêm bản thứ hai của mô tả tệp; tệp đã gỡ ở Core vẫn hiện trong chứng từ rồi tải về ra 404. **Vì sao loại:** không bớt được phụ thuộc vào `IFileRepository`, lại thêm một nguồn lệch.

### Phương án C — FE gửi kèm tên và cỡ tệp cùng id
**Được:** module không đọc Core. **Mất:** dữ liệu hiển thị do client khai; không kiểm được purpose của tệp nên tệp tải lên theo purpose rộng gắn được vào chứng từ hẹp hơn. **Vì sao loại:** mất phép kiểm purpose — là chỗ duy nhất giữ được giới hạn định dạng theo loại chứng từ.

### Phương án D — Một purpose chung cho mọi chứng từ, module kiểm kiểu lúc Lưu
**Được:** một dòng khai purpose. **Mất:** tệp sai kiểu chỉ bị từ chối lúc Lưu cả phiếu, không lúc tải lên; mã lỗi định dạng thành mã của module thay vì `CORE.FILE.TYPE_NOT_ALLOWED`. **Vì sao loại:** lỗi đến muộn, và vẫn phải giữ bảng kiểu theo loại — ở chỗ kém hơn.

### Phương án E — Bảng liên kết chứng từ ↔ tệp riêng của module
**Được:** truy vấn ngược từ tệp về chứng từ trong module; thêm cột (thứ tự, người gắn) không đổi bảng chủ. **Mất:** thêm bảng; dòng liên kết của phiếu thu mua phải mang `household_id` và `IHouseholdOwned` để không lọt phạm vi, như bảng sản phẩm phụ. **Vì sao loại:** không ai cần truy vấn ngược — Core đã giữ `owner_*`; cột `uuid[]` trên bản ghi chủ thừa hưởng phạm vi, xoá mềm, phiên bản của bản ghi chủ mà không thêm gì.

### Phương án F — Tải lên ngay lúc chọn tệp
**Được:** Lưu nhanh; lỗi kiểu nội dung hiện ngay. **Mất:** khối K6 cần trạng thái *đang tải* mới — việc của `design-expert`; mỗi lần chọn rồi gỡ sinh một tệp mồ côi chờ dọn. **Vì sao loại:** bản đầu giữ khối K6 như đã thiết kế; đổi sang tải lúc chọn sau này chỉ là đổi FE, hợp đồng không đổi.

## Hệ quả

### Tích cực

- Không tệp nào dưới `src/BE/Core/` đổi; không lượt `core-reviewer` BE cho phần BE của việc này.
- Quyền tệp đi đúng quyền bản ghi chủ như [`../contracts/files.md`](../contracts/files.md) §4; tài khoản nông hộ chỉ tải được tệp của phiếu thu mua hoàn thành của hộ mình.
- Định dạng theo loại chứng từ bị chặn lúc tải lên bằng nhận diện nội dung của Core.
- Gắn tệp và lưu chứng từ trong một giao dịch `IUnitOfWork`: Lưu hỏng thì không tệp nào bị gắn.

### Tiêu cực

- **Module phụ thuộc `IFileRepository`, một interface không nằm trong bảng điểm cắm cho module** ([`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md):58). Core đổi repository đó thì module gãy; không ArchTest nào canh giới hạn *chỉ đọc* ở quyết định 5 — người canh là người review mã module.
- **Tệp đã gỡ khỏi chứng từ vẫn gắn chủ ở `core.file`**: chiếm chỗ trong kho tệp mãi mãi, và người đọc được chứng từ mà còn giữ id vẫn tải được nó. Tệp của chứng từ nháp bị xoá cũng nằm lại — không ai tải được vì checker không thấy bản ghi chủ, nhưng không ai dọn. Hai bản ghi về *tệp thuộc chứng từ nào* — `core.file.owner_*` và cột của module — lệch nhau theo đúng chiều này.
- Mỗi lần đọc chi tiết tra tối đa 5 tệp, mỗi tệp một truy vấn theo khoá chính.
- Trần 50 MB áp cho cả host: endpoint tải lên nhận thân tới 50 MB cho mọi purpose, kể cả purpose sau này quên khai trần riêng.
- **Lệch spec, có tên:** `.doc` của điều chuyển vật tư bị từ chối; trần **tổng** 50 MB của tồn đầu kỳ vật tư (`VTTK-AC-01.12`) không ép; số tệp tối đa 5 là giả định cho tám loại spec không nêu.
- Tải lúc Lưu: phiếu nhiều tệp lớn Lưu chậm; một tệp hỏng giữa chừng thì các tệp đã tải trong lượt đó thành tệp chưa gắn, Core dọn sau `Core:File:UnattachedRetentionHours`.

### Rút lui nếu sai

- Cần cửa Core (module thứ hai, hay tệp mồ côi thành vấn đề kho): viết ADR Core thêm cửa liệt kê/gỡ; trong module chỉ đổi chỗ gọi `IFileRepository` và thêm bước gỡ ở Sửa, Xoá. Cột `uuid[]` và hợp đồng API giữ nguyên; tệp mồ côi cũ dọn một lần bằng script so `core.file.owner_*` với cột của module.
- Bỏ giới hạn 5, đổi bộ định dạng: sửa dòng purpose và validator, không migration.
- Đổi sang tải lúc chọn: chỉ FE và `docs/Design/`.

### Dấu hiệu quyết định này bắt đầu sai

- Một module thứ hai cần gắn tệp vào bản ghi của nó.
- Kho tệp lớn lên rõ do tệp đã gỡ hay của chứng từ đã xoá.
- Core sửa `IFileRepository` hay `StoredFile` và mã module gãy.
- BA chốt trần tổng hay `.doc` là bắt buộc.

## Liên quan

- Card: [`../contracts/du-an/document-attachments.md`](../contracts/du-an/document-attachments.md)
- [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) — kho tệp riêng của nhánh
- [ADR-0179](0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) — `HouseholdScope`
- [ADR-0180](0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md) — lõi chứng từ kho
- [ADR-0050](0050-v1-chua-quet-ma-doc-siet-zip-va-duoi-tai-xuong.md) — chưa quét mã độc
