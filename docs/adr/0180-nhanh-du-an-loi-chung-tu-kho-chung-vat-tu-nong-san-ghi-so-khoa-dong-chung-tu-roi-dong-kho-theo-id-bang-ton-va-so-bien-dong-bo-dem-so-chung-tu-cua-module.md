---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0180 — Nhánh dự án: một lõi chứng từ kho trong module `nong-nghiep` cho cả vật tư lẫn nông sản; Ghi sổ là một lần `ExecuteInTransactionAsync` khoá dòng chứng từ, rồi khoá dòng mọi kho chạm tới theo id tăng dần, rồi đổi bảng tồn và ghi sổ biến động; số chứng từ từ bảng đếm của module bằng một câu cập nhật-và-trả-về trong giao dịch tạo chứng từ, không cấp lại; chứng từ sinh tự động ghi trong cùng giao dịch; kết chuyển năm chống trùng bằng ràng buộc duy nhất dưới cùng khoá kho

> **Trạng thái:** Đã chấp nhận (2026-11-28)
>
> Đề xuất của mục *Câu hỏi chờ người dùng* áp từ hôm nay (người dùng 2026-11-28: câu mở lấy mặc định). Trả lời khác trước pha 3: dòng nhật ký; sau khi pha 3 có mã: ADR mới.

## Bối cảnh

[ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) §5 hàng pha 3 đòi một ADR dự án đầu pha: chứng từ có Ghi sổ, số chứng từ, chống âm kho khi hai người ghi sổ cùng lúc; và để ngỏ *`IUnitOfWork` không cho khoá dòng thì ADR Core — chưa đo*. Người dùng chốt 2026-11-28: kho vật tư và kho nông sản **gộp lõi**, tách cấu hình theo loại hàng (P3-Q01). Đầu vào nghiệp vụ là [`../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../spec/nong-nghiep/_chung-kho/business-rules.md):129 — mục 7, tám luật: ghi sổ trọn khối; không ghi sổ hai lần; chống âm khi đồng thời; số chứng từ theo (đơn vị, loại, chu kỳ), không trùng, không cấp lại; chứng từ sinh tự động cùng khối; kết chuyển chạy lại không trùng; dấu vết nhật ký và sổ biến động; không xuyên đơn vị. Cấu hình đọc từ giao diện nguồn: [`../../spec/nong-nghiep/vat-tu-cau-hinh-kho/business-rules.md`](../../spec/nong-nghiep/vat-tu-cau-hinh-kho/business-rules.md); giả định đang dùng: [`../../spec/nong-nghiep/_chung-kho/gia-dinh-pha-3-5.md`](../../spec/nong-nghiep/_chung-kho/gia-dinh-pha-3-5.md).

### Đọc mã và tài liệu ngày 2026-11-28

| Đọc gì | Kết quả |
| --- | --- |
| `IUnitOfWork` có cho khoá dòng không | **Có.** Giao dịch mở trên kết nối dùng chung và gắn cho mọi `DbContext` **trước** khi chạy thao tác của handler; mọi câu lệnh của `DbContext` module trong thao tác đó nằm trong giao dịch: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/UnitOfWork.cs`, chuỗi `await using var transaction = await connection.BeginTransactionAsync(ct);`. Không cần ADR Core |
| Chiến lược thử lại | Hết `lock_timeout` (55P03) không thử lại — trần của cả request: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/CoreExecutionStrategy.cs`, chuỗi `PostgresException 55P03 (hết lock_timeout)` |
| Thời hạn chờ khoá của Core | Một hằng `internal` mà module không gọi được: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/LockTimeout.cs`, chuỗi `internal static class LockTimeout` |
| Luật khoá bi quan | Khoá dòng cho trừ tồn kho; khoá cùng một thứ tự ở mọi nơi; giữ ngắn; luôn có thời hạn chờ: [`../wiki-core/be/06-concurrency-control.md`](../wiki-core/be/06-concurrency-control.md):206, :212 |
| Khuôn sinh mã | Bảng đếm khoá theo (đơn vị, loại, kỳ), cập nhật-và-trả-về một câu, trong cùng giao dịch, ràng buộc duy nhất là hàng rào cuối: [`../wiki-core/be/20-sinh-ma-nghiep-vu.md`](../wiki-core/be/20-sinh-ma-nghiep-vu.md):27. Seam `ICodeSequence` của Core chưa thi công, một module cần — dưới ngưỡng §4.2 |
| SQL thô | Giá trị qua lỗ nội suy (luật S31); truy vấn thô trên bảng có `tenant_id` tự thêm điều kiện đơn vị (luật M6) — [`../RULES-BE.md`](../RULES-BE.md) |
| Index duy nhất không lọc `is_deleted` ở schema module | Cần dấu `nghiem-thu:unique-khong-loc-is-deleted` trên COMMENT của index (phép S11-3): `database/scripts/modules/trung-tam/0013__trung-tam__gan-dau-unique-khong-loc-is-deleted.sql`, chuỗi `nghiem-thu:unique-khong-loc-is-deleted`; [`../database/schema-core.md`](../database/schema-core.md):1254 |
| PostgreSQL của máy dev | `docker-compose.yml`, chuỗi `image: postgres:18` — có `NULLS NOT DISTINCT` cho index duy nhất |
| Nhật ký thao tác của module | Seam `IAuditTrail.Record`, cùng giao dịch — [ADR-0166](0166-dbcontext-cua-module-dang-ky-qua-ham-cong-khai-cua-core-infrastructure-dung-chung-cau-hinh-voi-coredbcontext-unitofwork-lay-chien-luoc-tu-coredbcontext.md) quyết định 5 |

## Quyết định

Kiến trúc sư chốt ngày 2026-11-28. Tên bảng, cột là gợi ý — `backend-expert` chốt khi viết entity, đổi thì ghi trong card; **thứ tự khoá, cách cấp số, ràng buộc duy nhất thì không đổi** nếu không có ADR mới.

### 1. Một lõi, hai loại hàng

1. **Cột `item_kind`** — `MATERIAL` (vật tư) hay `PRODUCE` (nông sản) — trên kho, cấu hình, chứng từ, tồn, sổ. Kho chỉ nhận hàng cùng loại của nó.
2. **Mặt hàng tham chiếu đa hình:** `item_type` — `CROP_VARIETY`, `PESTICIDE`, `FERTILIZER`, `EQUIPMENT` thuộc `MATERIAL`; `AGRI_PRODUCT` thuộc `PRODUCE` — cộng `item_id`, không khoá ngoại. Lúc Lưu, handler kiểm mặt hàng có, đang hoạt động (CH-BR-02); dòng chứng từ chụp mã, tên, đơn vị gốc. Danh mục pha 1 xoá một mặt hàng thì phép *đang được dùng* (CH-BR-07, KHO-BR-12) đọc bảng tồn và dòng chứng từ.
3. **Mỗi menu một controller, một tập khoá** — `material-receipts`, `produce-receipts`… như README spec §3 —, cùng gọi dịch vụ lõi với `item_kind` cố định theo controller.

### 2. Bảng

| Bảng | Vai | Ràng buộc chính |
| --- | --- | --- |
| `warehouse` | Kho: `item_kind`, mã, tên, vật lý hay ảo, nhóm sản xuất tuỳ chọn, địa chỉ theo [ADR-0178](0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md) quyết định 4, người phụ trách là id người dùng Core, sức chứa, hoạt động | Mã duy nhất theo `(tenant_id, item_kind)` trong bản chưa xoá |
| `warehouse_config` | Một dòng mỗi `(tenant_id, item_kind)`: công tắc lô, hạn dùng kèm số ngày cảnh báo, mùa vụ, phân loại — chỉ nông sản —, ba công tắc âm kho — chung, theo lô, theo mùa vụ —, cách sinh mã kho | Duy nhất `(tenant_id, item_kind)` |
| `document_numbering` | Khuôn số mỗi `(tenant_id, item_kind, doc_type)`: tên hiển thị, tiền tố, dấu phân cách, số chữ số, độ dài tối đa, reset `NONE`/`MONTH`/`YEAR`, dấu phân cách chu kỳ, định dạng năm `yyyy`/`yy` (VTCH-BR-06) | Duy nhất theo ba cột |
| `document_sequence` | Bảng đếm: `sequence_key` — ví dụ `MATERIAL:RECEIPT` —, `period_key` — `202611`, `2026`, hay `-` khi không reset —, `last_value bigint` | Duy nhất `(tenant_id, sequence_key, period_key)` lọc `NOT is_deleted`; dòng không bao giờ xoá |
| `stock_document` | Đầu chứng từ: `item_kind`, `doc_type` — `RECEIPT`, `ISSUE`, `TRANSFER`, `STOCKTAKE_ADJUSTMENT` —, `business_type` — loại nghiệp vụ, hằng số theo spec —, `status` — `DRAFT`, `PENDING_RECEIPT`, `POSTED`, `REJECTED` —, `doc_no`, `doc_date`, kho, kho đối ứng, `source_document_id`, chứng từ nguồn ngoài kho — loại và id —, `is_system_generated`, người nhận — nhóm hay `household_id` —, ghi chú, `posted_at`, `posted_by` | `doc_no` duy nhất `(tenant_id, item_kind, doc_no)` **không lọc** `is_deleted`, mang dấu nghiệm thu ở *Bối cảnh*; token đồng thời `xmin` theo luật E15 cho lượt sửa nháp |
| `stock_document_line` | Dòng: mặt hàng, chụp mã tên, đơn vị gốc, đơn vị nhập, hệ số, số lượng nhập, `base_quantity` > 0, `lot_no`, `expiry_date`, `season_id`, `grade_id`, lý do | — |
| `stock_balance` | Tồn hiện hành theo bộ chiều `(warehouse_id, item_type, item_id, lot_no, season_id, grade_id)`; `expiry_date` là thuộc tính của lô; `quantity numeric(18,4)` | Duy nhất `(tenant_id, warehouse_id, item_type, item_id, lot_no, season_id, grade_id)` `NULLS NOT DISTINCT`, lọc `NOT is_deleted` |
| `stock_ledger_entry` | Sổ biến động, chỉ thêm: chứng từ, dòng, bộ chiều, `quantity_delta` có dấu, `balance_after`, `posted_at` | Không đường sửa, xoá |
| `stocktake`, `stocktake_line` | Phiếu kiểm kê: số sổ lúc lấy, số đếm, chênh, lý do; *Cân bằng* sinh chứng từ điều chỉnh | Một đợt dở mỗi kho (P3-Q26) |
| `opening_balance`, `opening_balance_line` | Tồn đầu kỳ mỗi `(kho, năm)`: `origin` — `INITIAL` khai báo lần đầu, `CARRY_FORWARD` kết chuyển —, trạng thái chưa chốt / đã chốt | Duy nhất `(tenant_id, warehouse_id, fiscal_year)` lọc `NOT is_deleted` |
| `fiscal_year_close` | Dấu đã chốt sổ `(kho, năm)` | Duy nhất `(tenant_id, warehouse_id, fiscal_year)` lọc `NOT is_deleted`; dòng không bao giờ xoá |

Mọi bảng là entity của module như mọi bảng khác: `tenant_id`, năm cột kiểm toán, xoá mềm — qua S11-2, S11-5, S11-6. Chiều nào cấu hình tắt thì cột đó `null`.

### 3. Ghi sổ — thứ tự câu lệnh cố định

Mọi thao tác đổi tồn hay chốt năm — ghi sổ, duyệt nhận, từ chối nhận, cân bằng kiểm kê, chốt tồn đầu kỳ khai lần đầu, kết chuyển — là **một** lần `IUnitOfWork.ExecuteInTransactionAsync`, các bước theo đúng thứ tự:

1. **Đặt thời hạn chờ khoá** cho giao dịch: `SET LOCAL lock_timeout`, giá trị bằng giá trị của Core, giữ ở một hằng của module (quyết định 9).
2. **Khoá dòng chứng từ gốc:** `SELECT … FROM nong_nghiep.stock_document WHERE tenant_id = {tenant} AND id = {id} FOR UPDATE` qua `Database.ExecuteSqlAsync`, giá trị qua lỗ nội suy, điều kiện đơn vị tường minh. Rồi nạp chứng từ bằng EF — qua bộ lọc đơn vị và `HouseholdScope` của [ADR-0179](0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md); không thấy thì 404. Trạng thái không đúng trạng thái nguồn của thao tác — `DRAFT` với ghi sổ, `PENDING_RECEIPT` với duyệt nhận — thì `NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED` (KHO-TB-04), giao dịch quay lại.
3. **Kiểm không cần khoá kho:** có dòng (KHO-TB-01); kho hoạt động (KHO-BR-08); mặt hàng hợp lệ; ô bắt buộc theo công tắc.
4. **Tính trước tập kho chạm tới** — kho của chứng từ, kho đối ứng, kho của mọi chứng từ sẽ sinh kèm — rồi **khoá dòng kho theo id tăng dần:** `SELECT id FROM nong_nghiep.warehouse WHERE tenant_id = {tenant} AND id = ANY({ids}) ORDER BY id FOR UPDATE`.
5. **Kiểm năm đã chốt** dưới khoá kho: `doc_date` thuộc năm có dòng `fiscal_year_close` của kho đó thì `NONGNGHIEP.STOCK.PERIOD_CLOSED` (KHO-TB-07, KHO-BR-09).
6. **Gộp dòng theo bộ chiều tồn**, cộng `base_quantity` — so tổng các dòng cùng lô, không so từng dòng (KHO-AC-02.4).
7. **Nạp dòng tồn của các bộ chiều đó** bằng EF, có theo dõi — câu này chạy sau câu khoá kho nên đọc trạng thái đã commit mới nhất. Bộ chiều giảm: tồn mới âm mà công tắc âm của chiều đó tắt thì gom lỗi `NONGNGHIEP.STOCK.INSUFFICIENT`, tham số `ItemCode`, `LotNo`, `Available`, `Requested` (KHO-TB-02), quay lại cả giao dịch. Âm được khi **mọi** công tắc áp cho bộ chiều đều bật: công tắc chung; công tắc theo lô khi đang theo dõi lô; công tắc theo mùa vụ khi đang theo dõi mùa vụ (P3-Q04). Bộ chiều tăng chưa có dòng: thêm dòng mới — khoá kho đã loại mọi giao dịch khác thêm cùng bộ chiều, index duy nhất là hàng rào cuối. Nhập vào lô đã có với hạn dùng khác thì `NONGNGHIEP.STOCK.LOT_EXPIRY_MISMATCH` — câu 3.
8. **Ghi sổ biến động**, một dòng mỗi (dòng chứng từ, bộ chiều), kèm `balance_after`.
9. **Chứng từ sinh kèm** (quyết định 5) tạo, cấp số (quyết định 4), ghi sổ qua bước 6–8 trong cùng giao dịch; kho của chúng đã khoá ở bước 4.
10. **Đổi trạng thái** sang `POSTED`, ghi `posted_at`, `posted_by`; `IAuditTrail.Record` một dòng mỗi chứng từ, mã hành động `nong-nghiep.stock-document.posted` và các mã cùng khuôn cho duyệt, từ chối, cân bằng, chốt (KHO-BR-13).
11. Trả `ShouldCommit = true`; `UnitOfWork` lưu mọi context rồi commit.

**Thứ tự khoá toàn module:** dòng chứng từ → dòng kho theo id tăng dần → dòng đếm. Không lối nào khoá dòng kho trước dòng chứng từ, hay dòng đếm trước dòng kho. Lệnh Lưu nháp chỉ chạm dòng đếm — không chu trình nào.

**Kiểm tồn lúc Lưu** (P3-Q04 *chặn cả Lưu lẫn Ghi sổ*): đọc tồn không khoá, chặn sớm, không giữ chỗ (P3-Q06). Bước 7 lúc Ghi sổ là phép kiểm có hiệu lực.

### 4. Số chứng từ

1. **Cấp lúc Lưu lần đầu**, trong giao dịch tạo chứng từ, bằng **một** câu: `INSERT INTO nong_nghiep.document_sequence (…) VALUES (…) ON CONFLICT (tenant_id, sequence_key, period_key) WHERE NOT is_deleted DO UPDATE SET last_value = document_sequence.last_value + 1, updated_at = …, updated_by = … RETURNING last_value` qua `Database.SqlQuery<long>`. Câu thô tự ghi `id` — UUID v7 do ứng dụng sinh —, `tenant_id`, năm cột kiểm toán: interceptor của EF không chạy cho SQL thô.
2. **Kỳ** tính từ ngày hiện tại theo giờ Việt Nam lúc cấp, không từ `doc_date` — câu 4. `period_key`: `yyyyMM` khi reset theo tháng, `yyyy` theo năm, `-` khi không reset.
3. **Định dạng lúc cấp** theo `document_numbering` hiện hành: tiền tố, [phần kỳ — `MM` + năm theo định dạng khi reset tháng, chỉ năm khi reset năm — kèm dấu phân cách chu kỳ], dấu phân cách, số thứ tự đệm 0 tới số chữ số. Số vượt số chữ số thì in đủ, không cắt. Cấu hình `Tháng`, `yyyy`, ba chữ số, không dấu phân cách cho `PNK112026001` (KHO-AC-03.1a).
4. **Không cấp lại:** `doc_no` lưu thành chuỗi; xoá mềm nháp không trả số về bộ đếm — lỗ số được chấp nhận (KHO-AC-03.2); giao dịch quay lại thì số chưa ai thấy, không thành lỗ. Đổi tiền tố không đổi số cũ, bộ đếm chạy tiếp vì khoá đếm không gồm tiền tố (KHO-AC-03.6). Index duy nhất của `doc_no` không lọc `is_deleted` là hàng rào cuối.
5. **Trước khi Lưu**, ô số phiếu hiện *Tự sinh khi lưu* — câu 5. Cột *Xem trước* của màn cấu hình là hàm định dạng thuần với số 1, không đọc bộ đếm.
6. **Mã khác dùng cùng bảng đếm**, mỗi loại một `sequence_key`: mã kho khi cấu hình tự động; tồn đầu kỳ; phiếu yêu cầu cấp phát; phiếu thu mua (P4-Q16); yêu cầu bán hàng. Loại không có màn cấu hình dùng khuôn mặc định của P3-Q15: `<tiền tố>-<năm><năm chữ số>`, reset theo năm; tiền tố do spec pha đó đặt.
7. Bảng đếm theo đúng khuôn của [`../wiki-core/be/20-sinh-ma-nghiep-vu.md`](../wiki-core/be/20-sinh-ma-nghiep-vu.md) §2 để một ngày đưa lên Core là dời bảng, không đổi cách dùng.

### 5. Chứng từ sinh tự động — cùng giao dịch với chứng từ gốc

`is_system_generated = true`, `source_document_id` trỏ chứng từ gốc. Lệnh sửa, xoá, ghi sổ tay từ chối chúng: `NONGNGHIEP.STOCK_DOCUMENT.SYSTEM_GENERATED` (KHO-TB-03, KHO-BR-11).

| Thao tác gốc | Sinh gì |
| --- | --- |
| Ghi sổ điều chuyển vật tư (P3-Q17) | Phiếu xuất điều chuyển ở kho đi và phiếu nhập điều chuyển ở kho đến, cả hai `POSTED` |
| Ghi sổ điều chuyển nông sản (P5-Q06, P5-Q07) | Phiếu xuất điều chuyển `POSTED` ở kho đi; phiếu nhập điều chuyển `PENDING_RECEIPT` ở kho đến — hàng đang chuyển không thuộc kho nào. *Duyệt nhận* ghi sổ phiếu nhập — một thao tác của quyết định 3. *Từ chối* đặt `REJECTED` và sinh phiếu nhập hoàn về kho đi `POSTED` |
| Cân bằng kiểm kê (P3-Q25) | Phiếu nhập kiểm kê và phiếu xuất kiểm kê `POSTED` cho các dòng chênh |
| Duyệt yêu cầu cấp phát (P3-Q29) | Phiếu xuất `DRAFT` liên kết phiếu yêu cầu; không đổi tồn — thao tác duyệt không khoá kho |
| Kết chuyển năm (P3-Q23) | Quyết định 6 |

### 6. Tồn đầu kỳ và kết chuyển năm

1. **Tồn liên tục, không chia theo năm.** `stock_balance` là tồn hiện hành.
2. **Khai báo lần đầu** (P3-Q22): `opening_balance` với `origin = INITIAL` cho kho chưa có chứng từ đã ghi sổ; *chốt* đi đường của quyết định 3 như một phiếu nhập: ghi sổ biến động, cộng tồn.
3. **Kết chuyển một kho, năm N** — một giao dịch: khoá dòng kho; đã có `fiscal_year_close (kho, N)` thì không làm gì, trả kết quả cũ — chạy lại không trùng (VTTK-AC-02.7); còn chứng từ `DRAFT` hay `PENDING_RECEIPT` của kho đó dated trong năm N thì từ chối (P3-Q23 c); thêm `fiscal_year_close`; tạo `opening_balance (kho, N+1)` `origin = CARRY_FORWARD` chụp từ `stock_balance` — không đổi tồn; sinh chứng từ chốt sổ nếu spec pha 3 giữ chúng, ghi sổ qua bước 6–8 với tổng bằng không. Index duy nhất của hai bảng là hàng rào cuối.
4. **Nút *Chuyển tự động*** cho nhiều kho: mỗi kho một giao dịch, theo id tăng dần; một kho hỏng không quay lại kho đã xong; chạy lại bỏ qua kho đã chốt.

### 7. Cấu hình

1. Dòng `warehouse_config`, `document_numbering` của một `(đơn vị, loại hàng)` tạo lần đầu được đọc, giá trị mặc định: mọi công tắc tắt; tiền tố `PNK`, `PXK`, `PDCK`, `PKK`; không reset; ba chữ số (KHO-AC-03.1) — câu 1.
2. **Công tắc đổi bộ chiều tồn — lô, mùa vụ, phân loại — khoá khi loại hàng đó đã có chứng từ `POSTED` trong đơn vị:** `NONGNGHIEP.WAREHOUSE_CONFIG.IN_USE` (VTCH-AC-03.10, VTCH-TB-01). Công tắc âm kho, hạn dùng, khuôn số đổi lúc nào cũng được, chỉ tác động việc về sau.

### 8. Đọc tồn

`GET /api/v1/nong-nghiep/<material|produce>-warehouses/{warehouseId}/balances?itemType=&itemId=&lotNo=&seasonId=&gradeId=&positiveOnly=`, quyền `…-warehouses.read` — cột *Tồn kho*, *Tồn khả dụng* của dòng xuất, ô chọn lô (P3-Q03), số sổ của kiểm kê. Màn báo cáo tồn, thẻ kho ngoài phạm vi (P3-Q11). Vai trò thủ kho cần khoá này — ghi trong card.

### 9. Thời hạn chờ khoá của module

Module giữ một hằng `SET LOCAL lock_timeout` riêng ở `Infrastructure`, giá trị bằng giá trị trong `LockTimeout.cs` của Core, chú thích trỏ về đó. Không mở `LockTimeout` của Core thành công khai — một module cần, dưới ngưỡng §4.2.

### 10. Không xuyên đơn vị

Mọi câu thô có `tenant_id = {tenant}` lấy từ `ITenantContext`; mọi truy vấn EF qua bộ lọc đơn vị. Không lối nào nhận id kho, id chứng từ của đơn vị khác (KHO-BR-14, KHO-BR-16).

### 11. Test — viết trong pha 3, chạy ở hàng *Cuối* của ADR-0176 §5

`RequiresDocker`, khuôn chốt chặn hai luồng như các ca đồng thời của Core — ví dụ luật E17 ở [`../RULES-BE.md`](../RULES-BE.md):

| # | Ca |
| --- | --- |
| a | Hai lượt ghi sổ cùng một phiếu: đúng một `POSTED`, sổ biến động một lần, lượt kia `ALREADY_POSTED` |
| b | Hai phiếu xuất khác nhau cùng một lô, tổng vượt tồn, công tắc âm tắt: đúng một thành công, tồn không âm |
| c | Hai lượt Lưu cùng loại phiếu: hai số khác nhau, liền nhau; xoá nháp rồi Lưu phiếu mới: số không lặp |
| d | Kết chuyển hai lần cùng kho, cùng năm: một `fiscal_year_close`, một `opening_balance` |
| e | Bất biến sau một chuỗi thao tác trộn: mỗi bộ chiều, `stock_balance.quantity` bằng tổng `quantity_delta` của sổ |
| f | Điều chuyển vật tư: phần nhập ở kho đến hỏng thì phần xuất ở kho đi cũng không ghi |
| g | Ghi sổ phiếu có `doc_date` thuộc năm đang được kết chuyển đồng thời: hoặc vào trước và có trong tồn đầu kỳ năm sau, hoặc bị từ chối `PERIOD_CLOSED` |

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Tồn chỉ tính từ sổ biến động, khoá tư vấn theo bộ chiều

**Được:** không bảng tồn, không bao giờ lệch giữa tồn và sổ.

**Mất:** mỗi lần kiểm tồn và mỗi ô *Tồn kho* là một phép cộng trên sổ ngày càng dài; khoá tư vấn theo băm bộ chiều cần giữ đúng thứ tự giữa nhiều bộ chiều; kết chuyển với ghi sổ vẫn cần một khoá chung khác.

**Vì sao loại:** bảng tồn rẻ, còn bất biến tồn = sổ kiểm bằng ca e.

### Phương án B — Câu `UPDATE … WHERE quantity >= x` cho từng bộ chiều, không khoá kho

**Được:** hai phiếu khác mặt hàng trên cùng kho ghi sổ song song.

**Mất:** bộ chiều chưa có dòng cần `INSERT … ON CONFLICT` thô cho từng bộ chiều; nhiều bộ chiều trong một phiếu phải sắp thứ tự để tránh khoá chết; kết chuyển và ghi sổ vẫn cần một điểm hẹn để không lọt chứng từ vào năm vừa chốt — tức vẫn phải khoá kho.

**Vì sao loại:** phức tạp hơn cho một thông lượng hợp tác xã không cần; khoá kho vẫn quay lại ở kết chuyển.

### Phương án C — Token `xmin` trên dòng tồn, thử lại khi xung đột

**Được:** không khoá bi quan; dùng cơ chế token của luật E15.

**Mất:** xung đột ra 409 cho người bấm Ghi sổ, hoặc tự thử lại — [`../wiki-core/be/06-concurrency-control.md`](../wiki-core/be/06-concurrency-control.md) §8 loại *tự thử lại khi xung đột*; dòng chưa có thì không có token để so.

**Vì sao loại:** tài liệu Core đã chọn khoá dòng cho đúng bài toán trừ tồn kho.

### Phương án D — Ghi sổ ở mức cô lập `SERIALIZABLE`

**Được:** database tự bắt mọi dị thường; mã ít câu khoá.

**Mất:** `UnitOfWork` mở giao dịch ở mức mặc định, module không chọn mức được — đổi là chạm Core; 40001 làm chạy lại cả thao tác.

**Vì sao loại:** đòi ADR Core cho thứ khoá dòng làm được ngay trong module.

### Phương án E — Seam `ICodeSequence` của Core ngay bây giờ

**Được:** dự án sau dùng lại; tài liệu Core đã có khuôn.

**Mất:** một module cần — dưới ngưỡng §4.2; dựng trên nhánh dự án là thêm một mảnh Core lệch `main`.

**Vì sao loại:** dưới ngưỡng. Bảng đếm của module theo đúng khuôn để lúc lên Core chỉ là dời.

### Phương án F — `SEQUENCE` của PostgreSQL mỗi (đơn vị, loại, kỳ)

**Được:** nhanh, không khoá dòng đếm.

**Mất:** dãy không theo giao dịch — giao dịch quay lại vẫn tiêu số; tạo dãy động theo đơn vị và kỳ là DDL lúc chạy dưới tài khoản ứng dụng, trái luật M13.

**Vì sao loại:** sai cả nghiệp vụ lẫn quyền database.

### Phương án G — Cấp số lúc Ghi sổ, không lúc Lưu

**Được:** dãy số của chứng từ đã ghi sổ liền nhau, không lỗ do xoá nháp.

**Mất:** nháp không có số để tìm, để nói với nhau; spec cho thấy số ngay khi tạo và chấp nhận lỗ (KHO-AC-03.1, 03.2).

**Vì sao loại:** trái spec.

### Phương án H — Hai lõi riêng cho vật tư và nông sản

**Được:** mỗi loại hàng tiến hoá độc lập.

**Mất:** hai bản của mọi luật ghi sổ, khoá, số chứng từ — sửa một lỗi hai chỗ.

**Vì sao loại:** người dùng chốt gộp lõi (P3-Q01).

## Hệ quả

### Tích cực

- Không chạm Core: khoá dòng, bảng đếm, sổ biến động đều nằm trong module, trên giao dịch sẵn có của `IUnitOfWork`.
- Tám luật của mục 7 spec, mỗi luật có một cơ chế và một ca test.
- Pha 5 dùng lại trọn; pha 4 dùng bộ đếm.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Mọi lượt đổi tồn trên một kho xếp hàng** | Kể cả hai phiếu khác mặt hàng; một lượt cân bằng kiểm kê lớn giữ khoá kho thì lượt khác chờ, quá thời hạn là 500 không thử lại |
| **SQL thô trong module** | Câu khoá và câu cấp số nằm ngoài model EF: đổi tên bảng, cột phải sửa chuỗi; bộ dò M6 phải thấy điều kiện đơn vị, không thấy thì vào danh sách cho phép kèm lý do |
| **Tham chiếu mặt hàng không khoá ngoại** | Bảo vệ khỏi mồ côi dựa vào phép *đang được dùng* của từng danh mục pha 1 — mỗi danh mục vật tư phải đọc bảng kho |
| **Bảng tồn là bản chiếu** | Một lỗi ghi tồn mà không ghi sổ làm hai bên lệch im lặng; chỉ ca e bắt |
| **Số theo ngày cấp, không theo ngày chứng từ** | Phiếu lập đầu tháng 12 cho nghiệp vụ tháng 11 mang số tháng 12 |
| **Một index duy nhất không lọc `is_deleted` nữa** | Thêm một ngoại lệ mang dấu cho phép S11-3 nhận |
| **Hằng thời hạn chờ khoá thứ hai** | Core đổi giá trị thì module không đổi theo |
| **Chứng từ sinh kèm làm dài danh sách phiếu** | Mỗi điều chuyển là ba phiếu; người dùng lọc theo *do hệ thống sinh* |
| **Làm tròn khi quy đổi đơn vị** | `numeric(18,4)` ở đơn vị gốc; quy đổi có hệ số lẻ để lại phần dư không ghi được |

### Rút lui nếu sai

| Phần | Cách lùi | Điểm hết rẻ |
| --- | --- | --- |
| Khoá kho → khoá bộ chiều (B) | Thay bước 4, 7 trong dịch vụ ghi sổ; bảng không đổi | Không có — chỉ mã |
| Bảng đếm của module → `ICodeSequence` của Core | Khi một module thứ hai trên `main` cần: chép `last_value` sang bảng Core, đổi chỗ gọi | Không có |
| Số theo ngày cấp → theo `doc_date` (câu 4) | Đổi hàm tính `period_key`; số đã cấp giữ nguyên | Không có |
| Gộp lõi → tách (H) | Chép dữ liệu theo `item_kind` sang hai tập bảng | Pha 5 đã có dữ liệu thật |

### Dấu hiệu quyết định này bắt đầu sai

- Lỗi 55P03 trên lượt ghi sổ trong log hay khi thử tay — khoá kho đang là nút cổ chai.
- Ca e đỏ — có đường ghi tồn không qua dịch vụ lõi.
- Một module thứ hai cần số chứng từ — đưa bảng đếm lên Core, ở `main`.
- Người dùng cần nhiều người ghi sổ đồng thời trên cùng một kho lớn.
- Spec pha 5 cần chiều tồn thứ năm — bộ chiều trong khoá duy nhất phải mở rộng, kèm migration.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đọc:** tám luật mục 7 spec; `UnitOfWork` mở giao dịch trước thao tác; 55P03 không thử lại; khuôn khoá và khuôn sinh mã của wiki Core; PostgreSQL 18. **Chưa đo:** thời gian giữ khoá kho của một phiếu lớn — đo ở thử tay pha 3 |
| 2 | Phương án đơn giản hơn, vì sao không đủ | Tồn chỉ từ sổ (A) — đơn giản về bảng, đắt về đọc và vẫn cần khoá. Không khoá, chỉ token (C) — không có token cho dòng chưa tồn tại |
| 3 | Chi phí vận hành thêm | Không hạ tầng, không gói mới. Theo dõi 55P03 của lượt ghi sổ |
| 4 | Ai bảo trì | Lõi: `backend-expert`. Ca đồng thời: `test-engineer`. Luật kho: `ba-analyst` |
| 5 | Rút lui thế nào | Bảng *Rút lui nếu sai*; phần đắt duy nhất là tách lõi sau khi có dữ liệu thật |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Phương án D, E bị loại vì cần chạm Core |

## Câu hỏi chờ người dùng

> Đề xuất áp ngay.

| # | Câu hỏi | Đề xuất — đang áp |
| --- | --- | --- |
| 1 | Giá trị mặc định khi đơn vị chưa mở màn cấu hình | Mọi công tắc tắt; tiền tố `PNK`, `PXK`, `PDCK`, `PKK`; không reset; ba chữ số |
| 2 | Tồn theo lô khi công tắc lô tắt | Một dòng tồn theo (kho, mặt hàng), số lô bỏ trống — P3-Q02 |
| 3 | Nhập cùng số lô nhưng hạn dùng khác | **Từ chối** — một lô một hạn dùng |
| 4 | Kỳ của số chứng từ tính theo ngày cấp hay ngày chứng từ | **Ngày cấp**, giờ Việt Nam |
| 5 | Ô số phiếu trước khi Lưu | Hiện *Tự sinh khi lưu*; số thật hiện sau Lưu. Lệch KHO-AC-03.1 — spec ghi ô hiện `PNK001` ngay khi mở form; `ba-analyst` sửa AC nếu người dùng nhận |

## Thi công — trong pha 3, sau lượt nền của [ADR-0177](0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md)

| # | Việc | Ai | Phụ thuộc |
| --- | --- | --- | --- |
| 1 | Bảng ở quyết định 2, dịch vụ ghi sổ, bộ đếm, hằng thời hạn chờ khoá, endpoint đọc tồn kèm card | `backend-expert`, chia nhiều lượt | Lượt nền pha 3 |
| 2 | Cấu hình kho, khuôn số, xem trước | `backend-expert` → `frontend-expert` | 1 |
| 3 | Menu của pha 3 theo thứ tự ở ADR-0177 | `backend-expert` → `frontend-expert` | 1, 2 |
| 4 | Bảy ca ở quyết định 11 | `test-engineer` | 1 |
| 5 | AC KHO-AC-03.1 theo câu 5; bảng nào giữ chứng từ chốt sổ | `ba-analyst` | — |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

🚧 ĐÃ CHỐT — ĐANG THI CÔNG. Lõi đã có mã từ pha 3 và pha 5; hàng cấp mã `PTM-`, `YCBH-` còn phải sửa. Lượt đối chiếu ngày 2026-11-28 chỉ mở các tệp nêu trong bảng. Thứ tự khoá của quyết định 3 mới được đọc ở chỗ khai câu khoá, chưa lần theo mọi lối gọi; bảy ca test của quyết định 11 chưa đối chiếu.

Bảng ghi những chỗ bản thi công khác chữ của quyết định. Lệch nào được giữ thì thuộc một trong hai loại: nằm trong phần tên bảng, cột mà ADR để `backend-expert` chốt (đầu mục *Quyết định*); hoặc là cách đọc theo spec một chỗ ADR tự mâu thuẫn. Kiến trúc sư chốt giữ hay sửa từng lệch ngày 2026-11-28, ghi một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md); lý do ngắn nằm ở cột *Sẽ thành*. Đường dẫn `…/` là `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.<project>/`.

| Có thật hôm nay | Sẽ thành | Ai |
| --- | --- | --- |
| ✅ CÓ THẬT (đọc mã 2026-11-28): có các bảng của quyết định 2 — `…/Infrastructure/Persistence/NongNghiepDbContext.cs`, chuỗi `public DbSet<StockDocument> StockDocuments`. Dịch vụ ghi sổ khoá dòng chứng từ trước, rồi khoá dòng kho theo id tăng dần — `…/Infrastructure/Stock/StockPostingService.cs`, chuỗi `FROM nong_nghiep.stock_document WHERE tenant_id = {tenantId} AND id = {documentId} AND is_deleted = false FOR UPDATE` và chuỗi `private async Task<Error?> LockAndCheckWarehousesAsync(` | — | — |
| ✅ CÓ THẬT, lệch quyết định 2 (đọc mã 2026-11-28): `doc_type` chỉ có `RECEIPT`, `ISSUE`, `TRANSFER`; không có `STOCKTAKE_ADJUSTMENT` — `…/Domain/Stock/StockChoices.cs`, chuỗi `public static readonly IReadOnlyList<string> All = [Receipt, Issue, Transfer];`. *Cân bằng* kiểm kê sinh phiếu `ISSUE` loại `STOCKTAKE_OUT` và phiếu `RECEIPT` loại `STOCKTAKE_IN`, mang `origin_type = STOCKTAKE` và `origin_id` của đợt kiểm kê — `StockPostingService.cs`, chuỗi `originType: StockOriginTypes.Stocktake, originId: stocktake.Id` | Giữ. Khớp hàng *Cân bằng kiểm kê* của quyết định 5 | — |
| ✅ CÓ THẬT, lệch quyết định 2 (đọc mã 2026-11-28): kho nằm trên từng dòng chứng từ, đầu phiếu không có cột kho — `…/Domain/Stock/StockDocument.cs`, chuỗi `public Guid? WarehouseId { get; private set; }`, thuộc lớp `public sealed class StockDocumentLine`. Controller kho nông sản nhận `warehouseId` ở thân request làm giá trị mặc định cho các dòng — `…/Endpoints/Controllers/ProduceControllers.cs`, chuỗi `l.WarehouseId ?? warehouseId,` | Giữ. Bước 4 của quyết định 3 lấy tập kho từ các dòng; thứ tự khoá không đổi | — |
| ✅ CÓ THẬT, lệch quyết định 5 (đọc mã 2026-11-28): duyệt yêu cầu cấp phát sinh một phiếu xuất cấp phát nông hộ ở dạng nháp, **không** mang `is_system_generated`, liên kết bằng `origin_type = REQUISITION` — `…/Application/Stock/RequisitionHandlers.cs`, chuỗi `originType: StockOriginTypes.Requisition, originId: requisition.Id, requireWarehouse: false`. Phiếu sửa được kho, lô, số lượng; số dòng và mặt hàng cố định — `…/Application/Stock/StockDocumentHandlers.cs`, chuỗi `NONGNGHIEP.STOCK_DOCUMENT.REQUISITION_LINES_FIXED` và chuỗi `NONGNGHIEP.STOCK_DOCUMENT.REQUISITION_ITEM_FIXED` | Giữ. Quyết định 5 tự mâu thuẫn ở hàng này: phiếu sinh ra là `DRAFT`, nhưng luật đầu mục lại cấm sửa và cấm ghi sổ tay mọi phiếu sinh kèm, nên phiếu nháp đó không bao giờ rời trạng thái nháp được. Bản thi công đọc hàng này theo P3-Q29 và VTCP-BR-06 | — |
| ✅ CÓ THẬT (đọc mã 2026-11-28): chiều phân loại `grade_id` có sẵn trong lõi, nằm trong bộ chiều tồn — `…/Domain/Stock/StockBalance.cs`, chuỗi `new(WarehouseId, ItemType, ItemId, LotNo, SeasonId, GradeId)`. Kho nông sản bật chiều này bằng `TrackByGrade` — `…/Application/Stock/ProduceDocumentRules.cs`, chuỗi `if (config.TrackByGrade)` | Khớp quyết định 2; không lệch | — |
| ✅ CÓ THẬT, thêm vào quyết định 5 (đọc mã 2026-11-28): điều chuyển nông sản đi hai bước, phiếu nhập ở kho đến mang `PENDING_RECEIPT`. Người *Duyệt nhận* phải là người phụ trách **hiện tại** của mọi kho nhận, hoặc mang cờ toàn quyền của đơn vị; phép kiểm đọc sau khi đã khoá kho — `StockPostingService.cs`, chuỗi `NSNK-BR-06: người phụ trách HIỆN TẠI của MỌI kho nhận` | Giữ. Quyết định 5 không nói ai được duyệt; luật này lấy từ NSNK-BR-06 | — |
| Lệch quyết định 4.6, và rơi đúng vào biến thể của phương án F đã loại: mã `PTM-`, `YCBH-` của pha 4 lấy từ hai dãy PostgreSQL. Hai dãy này dùng chung cho mọi đơn vị, không đặt lại theo năm, in `<tiền tố>-<năm>-<6 chữ số>` — `…/Infrastructure/Procurement/EfPurchaseOrderServices.cs`, chuỗi `SELECT nextval('nong_nghiep.{sequence}')`. Dãy được tạo ở migration `20261129110000_ThemBangThuMuaThuHoach` và ở script `database/scripts/modules/nong-nghiep/0022__nong-nghiep__them-bang-thu-mua-thu-hoach.sql`, cùng chuỗi `CREATE SEQUENCE IF NOT EXISTS nong_nghiep.purchase_order_code_seq`. Cả hai tệp chưa vào git (`git status` báo `??`); phiên chính báo chưa áp vào database nào | **Gộp vào bảng đếm của module.** Hai mã cấp bằng `IStockNumbering.NextYearlyAsync` giống `TDK`, `YCCP`, mỗi loại một `sequence_key`. Bỏ hai dãy khỏi migration và script; hai card `purchase-orders.md`, `sale-requests.md` ghi theo | `backend-expert` |
| Loại mã không có màn cấu hình in theo khuôn `<tiền tố>-<năm>-<4 chữ số>` — `StockChoices.cs`, chuỗi `DefaultYearly = prefix => new(prefix, "-", 4, true,`. Chữ của quyết định 4.6 lại là `<tiền tố>-<năm><năm chữ số>` | Giữ khuôn của mã cho mọi loại không có màn cấu hình, kể cả `PTM`, `YCBH` sau khi gộp. Sửa spec cho khớp: [`../../spec/nong-nghiep/phieu-thu-mua/business-rules.md`](../../spec/nong-nghiep/phieu-thu-mua/business-rules.md):114, [`../../spec/nong-nghiep/README.md`](../../spec/nong-nghiep/README.md):426, [`../../spec/nong-nghiep/_chung-kho/gia-dinh-pha-3-5.md`](../../spec/nong-nghiep/_chung-kho/gia-dinh-pha-3-5.md):144 | `ba-analyst` |
| Dòng `ICodeSequence` ở [`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md):56 — chưa thi công | Giữ nguyên; bộ đếm sống trong module | — |

## Liên quan

- [ADR-0025](0025-luu-du-lieu-module-mot-transaction.md) — một lần ghi là một giao dịch trên mọi `DbContext`
- [ADR-0166](0166-dbcontext-cua-module-dang-ky-qua-ham-cong-khai-cua-core-infrastructure-dung-chung-cau-hinh-voi-coredbcontext-unitofwork-lay-chien-luoc-tu-coredbcontext.md) — quyết định 1, 2 cấu hình chung của `DbContext` module; quyết định 5 nhật ký
- [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 8 — tiền lệ index duy nhất không lọc `is_deleted` mang dấu
- [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) §5 hàng pha 3, pha 5 — điều kiện mà ADR này đáp
