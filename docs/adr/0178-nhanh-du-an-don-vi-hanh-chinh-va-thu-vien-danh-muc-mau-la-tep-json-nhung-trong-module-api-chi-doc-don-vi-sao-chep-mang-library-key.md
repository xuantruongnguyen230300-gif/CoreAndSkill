---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0178 — Nhánh dự án: đơn vị hành chính và thư viện danh mục mẫu của module `nong-nghiep` là tệp JSON nhúng có phiên bản trong project `Infrastructure` của module, nạp một lần vào bộ nhớ, phục vụ qua API chỉ đọc của module; bản ghi lưu mã kèm tên hành chính lúc lưu; *Thêm từ hệ thống* sao chép bản mẫu thành bản ghi của đơn vị mang `source = INHERITED` và `library_key`, sửa được như bản tự tạo; không bảng toàn hệ, không chạm Core

> **Trạng thái:** Đã chấp nhận (2026-11-28)
>
> Câu ở mục *Câu hỏi chờ người dùng* áp theo đề xuất từ hôm nay — người dùng chốt 2026-11-28 lấy mặc định cho mọi câu mở. Trả lời khác ở phần chưa thi công: một dòng nhật ký; ở phần đã thi công: ADR mới.

## Bối cảnh

[ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) câu 9 — người dùng duyệt 2026-11-28 — chốt hướng: đơn vị hành chính và thư viện danh mục mẫu nằm trong mã module, đơn vị sao chép vào danh mục của mình; không bảng toàn hệ. ADR đó để phần cụ thể *chốt hẳn khi spec pha 1 vào repo*. Spec đã vào:

| Spec | Đòi gì |
| --- | --- |
| [`../../spec/nong-nghiep/dia-chi-hanh-chinh/business-rules.md`](../../spec/nong-nghiep/dia-chi-hanh-chinh/business-rules.md) | Hai cấp Tỉnh → Xã, dữ liệu chung mọi đơn vị, chỉ đọc; ô Xã lọc theo Tỉnh; máy chủ từ chối xã không thuộc tỉnh (DCH-AC-01.7); bản ghi lưu cả mã lẫn tên lúc lưu (DCH-BR-04); xã bị bỏ khỏi bản mới vẫn hiện tên đã lưu kèm dấu (DCH-AC-02.1). Đã thấy 34 tỉnh; **chưa thấy danh sách xã** |
| [`../../spec/nong-nghiep/README.md`](../../spec/nong-nghiep/README.md) §4 CH-BR-03, CH-BR-04 | *Nguồn dữ liệu*: *Doanh nghiệp* hay *DN kế thừa*; hộp *Thêm từ hệ thống* chọn nhiều, tìm, lọc nhóm, lọc *chưa thêm* / *đã thêm*; sao chép, không đồng bộ ngược; mỗi bản mẫu một lần mỗi đơn vị; bản kế thừa sửa được như bản tự tạo (P1-Q04) |
| Ví dụ [`../../spec/nong-nghiep/loai-cay-trong/business-rules.md`](../../spec/nong-nghiep/loai-cay-trong/business-rules.md) LCT-US-04 | Đơn vị đã tự thêm bản mã trùng thì không thêm được bản mẫu (LCT-AC-04.3); thao tác cần cả `add-from-system` lẫn `create` |
| `grep -l 'Thêm từ hệ thống' spec/nong-nghiep/*/business-rules.md` | Nhiều danh mục pha 1 và một danh mục pha 6 có nút này; pha 2 có *thư viện quy trình* cùng tính chất (P2-Q21) |

### Ràng buộc có thật

| Ràng buộc | Neo |
| --- | --- |
| Phép nghiệm thu `S11-5-tenant-id` đòi mọi bảng ở schema module có `tenant_id`, không miễn trừ | [`../database/schema-core.md`](../database/schema-core.md):1256 |
| `[AuthenticatedOnly]` dành cho endpoint của bản thân; ngoại lệ có tên ghi tại dòng đó | [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md):241 |
| Nhiều `[RequirePermission]` trên một action đòi **tất cả** | `src/BE/Core/CoreAndSkill.Core.Web/Permissions/RequirePermissionAttribute.cs`, chuỗi `AllowMultiple = true` |
| Module nhận ra vi phạm khoá duy nhất theo tên ràng buộc bằng bản của chính nó — bản của Core là `internal` | `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Persistence/UniqueViolations.cs`, chuỗi `internal static class UniqueViolations` |
| FE dựng chữ từ hai nguồn bảng dịch, của Core và của dự án | `src/FE/src/app/app.config.ts`, chuỗi `sources: ['/i18n/', '/i18n-app/'],` |

## Quyết định

Kiến trúc sư chốt ngày 2026-11-28.

### A. Đơn vị hành chính

1. **Một tệp `administrative-units.json`, UTF-8, nhúng (`EmbeddedResource`) trong project `CoreAndSkill.Modules.NongNghiep.Infrastructure`, thư mục `ReferenceData/`.** Hình dạng: đối tượng gốc có `version` (ngày công bố của danh mục nguồn, `YYYY-MM-DD`), `source` (tên văn bản hay danh mục nguồn), `provinces` — mảng tỉnh, mỗi tỉnh `code`, `name`, `wards` — mảng xã, mỗi xã `code`, `name`. `code` là chuỗi theo mã đơn vị hành chính của danh mục nguồn, giữ số 0 đầu; `name` là tên đầy đủ có cấp — *Tỉnh Tây Ninh*, *Xã Phước Lý*. Đổi danh sách là thay tệp, đổi `version`, phát hành bản mới (DCH-BR-02).
2. **Nạp một lần, chỉ đọc.** Seam `IAdministrativeUnitCatalog` ở `Application` của module, hiện thực singleton ở `Infrastructure`: đọc tài nguyên nhúng lần đầu được gọi, kiểm rồi giữ trong bộ nhớ. Kiểm lúc nạp — sai thì ném, không nạp nửa chừng: `code` tỉnh duy nhất; `code` xã duy nhất trên toàn tệp; mỗi xã nằm trong đúng một tỉnh; không tên rỗng. Sắp theo `name` bằng so sánh văn hoá `vi-VN` một lần lúc nạp, rồi theo `code`. Seam trả: danh sách tỉnh; xã của một tỉnh; tra một tỉnh, một xã theo mã.
3. **API của module, không phân trang, `[AuthenticatedOnly]`:**

   | Endpoint | Trả về | Lỗi |
   | --- | --- | --- |
   | `GET /api/v1/nong-nghiep/administrative-units/provinces` | `data`: mảng `{ code, name }` theo thứ tự ở quyết định 2 | — |
   | `GET /api/v1/nong-nghiep/administrative-units/provinces/{provinceCode}/wards` | `data`: mảng `{ code, name }` | 404 `NONGNGHIEP.ADMINISTRATIVE_UNIT.PROVINCE_NOT_FOUND` |

   Lý do của attribute: *dữ liệu hành chính chung mọi đơn vị, chỉ đọc, không nhạy cảm* — mọi màn có địa chỉ của nhiều tài nguyên cần nó, mà nhiều `[RequirePermission]` là phép *và*. Đây là **ngoại lệ có tên** của mức `[AuthenticatedOnly]`, cùng cách ADR-0175 làm cho trang chủ của nhánh trung-tam; ghi vào dòng của [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md):241. Card `administrative-units.md` ở [`../contracts/du-an/`](../contracts/du-an/), do `backend-expert` ghi trước mã.
4. **Địa chỉ trên bản ghi — value object `AdministrativeAddress` ở `Domain` của module**, ánh xạ owned type, năm cột: `province_code varchar(10)`, `province_name varchar(100)`, `ward_code varchar(10)`, `ward_name varchar(100)`, `address_detail varchar(200)` (DCH-BR-03). Bảng có hai địa chỉ thì thêm tiền tố cột — hôm nay spec không có ca đó.
   - **Yêu cầu ghi chỉ mang mã**: `provinceCode`, `wardCode`, `addressDetail`. Máy chủ điền tên từ danh mục lúc lưu. Mã cột này thay cột `province_id`, `ward_id` kiểu `uuid` mà bảng *Dữ liệu* của vài tệp menu gợi ý — danh mục không có id `uuid`.
   - **Kiểm khi thêm và khi đổi địa chỉ**: tỉnh có trong danh mục, xã có và thuộc tỉnh đó. Sai thì 422 trên đúng trường: `NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND` ở `provinceCode`; `NONGNGHIEP.ADDRESS.WARD_NOT_IN_PROVINCE` ở `wardCode` (DCH-TB-01).
   - **Khi sửa mà cặp (`provinceCode`, `wardCode`) trùng cặp đã lưu thì bỏ qua phép kiểm danh mục, giữ nguyên tên đã lưu** — bản ghi có xã đã bị bỏ khỏi bản mới vẫn sửa được các ô khác (DCH-AC-02.1).
   - **Đọc ra**: `address: { provinceCode, provinceName, wardCode, wardName, detail, inCatalog }` — `inCatalog` tính lúc đọc: xã còn trong danh mục hiện hành. `false` thì FE hiện tên đã lưu kèm dấu *không còn trong danh mục*.
   - **Khu vực cấp tỉnh của pha 2** (DCH-BR-05): bảng con `<chủ>_area` mang `province_code`, `province_name`. Lượt BE pha 2 chốt tên bảng.
5. **FE**: dịch vụ của module gọi hai endpoint, giữ danh sách tỉnh và xã đã tải trong bộ nhớ của phiên; một thành phần địa chỉ dùng chung trong module — hai `Combobox` của Core nối tiếp cùng ô *Địa chỉ chi tiết* — đặt ở thư mục dùng chung của module, không ở `shared/` của app. Đổi tỉnh thì xoá xã đã chọn (DCH-AC-01.4).

### B. Thư viện danh mục mẫu

6. **Mỗi tài nguyên có nút *Thêm từ hệ thống* một tệp `<khoá tài nguyên>.json` nhúng ở `ReferenceData/Library/`** của cùng project — ví dụ `crop-species.json`. Hình dạng: `version`, `items` — mỗi phần tử có `key` và đúng các trường của lệnh *Thêm* của tài nguyên đó, tên trường camelCase như trên dây. Tham chiếu tới bản mẫu của tài nguyên khác viết bằng khoá của bản mẫu đó, trường mang hậu tố `Key` — ví dụ `cropGroupKey`; bảng con, như hoạt chất của thuốc, là mảng lồng.
   - `key`: chuỗi ổn định, duy nhất trong tệp, **không bao giờ đổi hay dùng lại** — kể cả khi `code` của bản mẫu đổi ở bản phát hành sau. Đơn vị nhận ra bản đã kế thừa bằng `key`, không bằng `code`.
   - Seam `ISampleLibrary` ở `Application`, hiện thực singleton ở `Infrastructure`; nạp, kiểm, giữ như quyết định 2: `key` duy nhất, `code` duy nhất trong tệp, mọi `…Key` trỏ tới bản có thật trong tệp đích.
7. **Cột của bảng danh mục có thư viện:**
   - `source varchar(20) not null` — `ENTERPRISE` (*Doanh nghiệp*) hay `INHERITED` (*DN kế thừa*). Thêm tay và nhập tệp ra `ENTERPRISE`.
   - `library_key varchar(100) null` — `key` của bản mẫu; `null` với bản tự tạo.
   - Index duy nhất `(tenant_id, library_key) WHERE library_key IS NOT NULL AND NOT is_deleted` — qua phép S11-3, S11-6. Xoá mềm bản kế thừa thì bản mẫu hiện lại ở *chưa thêm* và thêm lại được — cùng cách *xoá mềm không giữ mã* của README spec §6.
   - **Sửa bản kế thừa** đi đúng lệnh *Sửa* của bản tự tạo, mọi ô (CH-BR-04); lệnh *Sửa* không đụng `source`, `library_key`. Bộ lọc *Nguồn dữ liệu* của danh sách là tham số `source`.
8. **Hai endpoint mỗi tài nguyên**:

   | Endpoint | Quyền | Hành vi |
   | --- | --- | --- |
   | `GET /api/v1/nong-nghiep/<tài-nguyên>/library?search=&added=&<lọc riêng>&page=&pageSize=` | `nong-nghiep.<tài-nguyên>.add-from-system` | Trang của bản mẫu, mỗi dòng `key`, `code`, `name`, các cột hiển thị của hộp, `added`. `added` mặc định `false` — *Dữ liệu chưa thêm*. `search` khớp một phần `code` hay `name`, không phân biệt hoa thường và dấu. Lọc, phân trang trong bộ nhớ; tập `library_key` của đơn vị đọc bằng một truy vấn |
   | `POST /api/v1/nong-nghiep/<tài-nguyên>/library/copy`, thân `{ keys: string[] }`, 1–100 khoá | `…add-from-system` **và** `…create` — hai attribute | Một giao dịch `IUnitOfWork`, trọn hoặc không. Trả `{ addedCount, items: [{ key, id }] }`, gồm cả bản cha được sao kèm |

   Luật của lệnh sao chép:
   - Khoá không có trong tệp: 422 `NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND`.
   - Khoá đơn vị đã kế thừa — bản chưa xoá mang `library_key` đó: bỏ qua, không lỗi, không tính vào `addedCount` — hai người cùng bấm trên hai trình duyệt.
   - `code` của bản mẫu trùng một bản chưa xoá của đơn vị theo luật trùng của CH-BR-05: 422 `NONGNGHIEP.LIBRARY.CODE_TAKEN`, tham số `Codes` — mọi mã trùng, cách nhau bởi dấu phẩy —, **không thêm gì** (LCT-AC-04.3).
   - Bản mẫu tham chiếu bản mẫu cha (`…Key`): dùng bản của đơn vị đã mang `library_key` của cha; chưa có thì **sao luôn bản cha** trong cùng giao dịch, cha cũng qua luật mã trùng ở trên.
   - Bản sao: `source = INHERITED`, `library_key = key`, trạng thái *Hoạt động*, mọi trường còn lại lấy từ bản mẫu; mỗi bản qua đúng validator của lệnh *Thêm* trước khi ghi.
   - Hai lượt đồng thời cùng một khoá: index duy nhất ở quyết định 7 chặn; lượt sau nhận 409 `NONGNGHIEP.LIBRARY.ALREADY_ADDED`, nhận ra theo tên ràng buộc như khuôn `UniqueViolations` của module trung-tam.
   - Nhật ký hoạt động: một dòng cho cả lần sao chép qua `IAuditTrail.Record`, mang số bản đã thêm (CH-BR-12).
9. **Phần chung một lần, phần riêng mỗi tài nguyên.** Phần chung ở module: nạp tệp, trang hộp, luật sao chép, giải quyết bản cha. Mỗi tài nguyên khai một bộ ánh xạ *bản mẫu → lệnh Thêm* cùng các cột hiển thị, lọc riêng của hộp. Hộp *Thêm từ hệ thống* phía FE là một thành phần dùng chung trong module, nhận đường API và cột qua input — spec màn của `design-expert` trước (README spec §9).
10. **Thư viện quy trình của pha 2** (P2-Q21) đi cùng đường: tệp nhúng, `key` ổn định, sao chép thành bản của đơn vị; khác ở chỗ bản sao vào trạng thái nháp của quy trình. Lượt BE pha 2 khai bộ ánh xạ.
11. **Test của module — viết ở pha 1, chạy ở hàng *Cuối* của ADR-0176 §5:** nạp tệp đơn vị hành chính thật, khẳng định các bất biến ở quyết định 2 và đếm số tỉnh bằng giá trị DCH-AC-01.1 chốt; nạp mọi tệp thư viện thật, khẳng định bất biến ở quyết định 6 và mọi bản mẫu qua validator của lệnh *Thêm*; ca sao chép: trọn hoặc không khi một mã trùng, bỏ qua khoá đã kế thừa, sao kèm bản cha, xoá mềm rồi sao lại được; ca địa chỉ: xã khác tỉnh bị từ chối, sửa giữ cặp mã cũ của xã đã bỏ vẫn lưu được.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Bảng toàn hệ trong schema `nong_nghiep`

**Được:** truy vấn, sắp, tìm bằng SQL với collation `core.vi_vn` như mọi danh sách; người vận hành sửa danh mục lúc chạy, không phát hành bản mới; khoá ngoại từ bản ghi tới danh mục.

**Mất:** bảng không `tenant_id` làm `S11-5` đỏ — thêm miễn trừ cho schema module là quyết định Core ([`../database/schema-core.md`](../database/schema-core.md):135); entity không `ITenantScoped` đi ngoài bộ lọc đơn vị; cần đường ghi cho tài khoản vận hành và màn quản lý — spec nói không có màn (DCH-BR-02, P1-Q03).

**Vì sao loại:** trả giá ở Core cho một nhu cầu spec không có — sửa danh mục lúc chạy. ADR-0176 §5 hàng pha 1 đã nêu đúng điều kiện để quay lại phương án này.

### Phương án B — Seed bản sao vào mọi đơn vị lúc tạo đơn vị

**Được:** mỗi đơn vị có bảng hành chính của mình, qua `S11-5`; dùng lại `ITenantSeedSource` có sẵn.

**Mất:** vài nghìn xã nhân theo số đơn vị; đơn vị đã có phải bù khi danh mục đổi; dữ liệu chung lại thành dữ liệu riêng, trái DCH-AC-01.8.

**Vì sao loại:** nhân bản thứ chỉ có một bản đúng.

### Phương án C — FE giữ một bản sao tệp trong gói tĩnh, không API

**Được:** không endpoint, không ngoại lệ `[AuthenticatedOnly]`; ô chọn mở tức thì.

**Mất:** hai bản cùng một danh mục — gói FE và tài nguyên nhúng BE; lệch một lần là người dùng chọn được xã mà máy chủ từ chối.

**Vì sao loại:** một nội dung hai nguồn ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §5); và gói FE không có chỗ giữ phiên bản dữ liệu.

### Phương án D — Khoá quyền riêng `nong-nghiep.administrative-units.read`

**Được:** không thêm ngoại lệ cho `[AuthenticatedOnly]`.

**Mất:** mọi vai trò có màn mang địa chỉ phải được cấp thêm một khoá; quên cấp là form không mở được ô Tỉnh — lỗi chỉ thấy khi thử tay từng vai trò; khoá này không gác gì: dữ liệu công khai.

**Vì sao loại:** một khoá không bảo vệ thứ gì mà sinh ra một kiểu hỏng mới.

### Phương án E — Thư viện mẫu là một đơn vị *mẫu* trong database, sao từ đó

**Được:** người vận hành soạn thư viện bằng chính màn danh mục; không tệp JSON.

**Mất:** một đơn vị giả đọc được từ đơn vị khác là đường vượt bộ lọc đơn vị (`IgnoreQueryFilters` tên `Tenant`, luật M5, M6); đơn vị *mẫu* hiện ở màn đăng nhập, màn Đơn vị.

**Vì sao loại:** mở đường đọc chéo đơn vị — đúng thứ Core dựng để chặn.

### Phương án F — Thêm theo lô từng phần: bản trùng mã bỏ qua, bản khác vẫn thêm

**Được:** người dùng chọn ba, một trùng, hai vẫn vào.

**Mất:** kết quả phải liệt kê bản thêm, bản bỏ và lý do; FE thêm một màn kết quả; hai lượt cùng bấm cho kết quả khó đoán.

**Vì sao loại một phần:** giữ cho khoá đã kế thừa — bỏ qua im lặng là đúng ý người dùng; với mã trùng thì báo trọn và không thêm gì đơn giản hơn ở cả BE lẫn FE.

## Hệ quả

### Tích cực

- Không bảng mới ngoài cột của chính danh mục; không chạm Core; `S11-5` giữ nguyên không miễn trừ.
- Địa chỉ cũ không đổi khi danh mục đổi — tên lưu cùng bản ghi.
- Một cơ chế cho mọi danh mục có thư viện, cả thư viện quy trình pha 2.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Danh mục đổi là phát hành bản mới** | Sáp nhập, đổi tên xã cần một lượt BE thay tệp và triển khai lại; người dùng không tự sửa được (ADR-0176 *Tiêu cực*) |
| **Ai soạn dữ liệu** | Danh sách xã và nội dung thư viện là dữ liệu nghiệp vụ không có sẵn trong repo; thiếu thì ô Xã rỗng, hộp *Thêm từ hệ thống* rỗng — câu 1, câu 2 |
| **Một ngoại lệ có tên nữa của `[AuthenticatedOnly]`** | Danh sách ngoại lệ của mức đó dài thêm trên nhánh; người review đọc thêm một dòng |
| **Tìm, sắp trong bộ nhớ** | Không dùng collation `core.vi_vn`; thứ tự tỉnh theo `vi-VN` của .NET có thể lệch chút với thứ tự SQL của các danh sách khác |
| **Tài nguyên nhúng nằm trong bộ nhớ tiến trình** | Vài trăm kB cho đơn vị hành chính cộng các tệp thư viện, suốt đời tiến trình |
| **Bản mẫu không theo kịp bản kế thừa** | Bản gốc sửa ở bản phát hành sau thì bản đơn vị đã sao giữ bản cũ (LCT-AC-04.5) — đúng spec, nhưng không có đường *cập nhật theo bản mới* |
| **Lệch bảng *Dữ liệu* của tệp menu** | Cột mã thay cột `uuid` mà vài tệp menu gợi ý; `ba-analyst` sửa cho khớp |

### Rút lui nếu sai

| Phần | Cách lùi | Điểm hết rẻ |
| --- | --- | --- |
| Tệp nhúng → bảng toàn hệ (A) | ADR Core miễn `S11-5` cho bảng module; nạp tệp vào bảng; hiện thực seam đọc từ bảng; cột mã trên bản ghi giữ nguyên | Không có — cột bản ghi không đổi |
| Ngoại lệ `[AuthenticatedOnly]` (3) | Chuyển sang khoá riêng (D): một hằng khoá, một migration khoá, đổi attribute | Không có |
| Thêm trọn hoặc không (8) | Đổi sang thêm từng phần (F): đổi hình dạng trả về, card, FE | Khi FE đã dựng màn kết quả theo hình dạng cũ |
| `library_key` theo `key` | Đổi cách nhận bản đã kế thừa là đổi dữ liệu đã ghi | Đơn vị đầu tiên đã sao bản mẫu trên bản cài thật |

### Dấu hiệu quyết định này bắt đầu sai

- Người dùng xin sửa một tên xã hay một bản mẫu mà không chờ bản phát hành — điều kiện của phương án A đã tới.
- Có màn cần lọc danh sách bản ghi theo tỉnh, xã bằng SQL kèm thứ tự `core.vi_vn` — dữ liệu cần nằm trong database.
- Tệp thư viện lớn tới mức nạp làm chậm lượt gọi đầu tiên thấy được.
- Một module thứ hai cần đơn vị hành chính — ứng viên đưa lên `main` theo ADR-0176 quyết định 2.4, không làm trên nhánh này.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đọc:** spec DCH, CH-BR-03, CH-BR-04, LCT-US-04; `S11-5` không miễn trừ; luật `[AuthenticatedOnly]`; nhiều `[RequirePermission]` là phép *và*. **Chưa biết:** danh sách xã, nội dung thư viện — câu 1, câu 2 |
| 2 | Phương án đơn giản hơn, vì sao không đủ | FE giữ bản sao (C) — hai nguồn. Khoá riêng (D) — một kiểu hỏng mới. Bảng toàn hệ (A) không đơn giản hơn: nó đòi ADR Core |
| 3 | Chi phí vận hành thêm | Thay tệp khi danh mục đổi; không hạ tầng, không gói mới |
| 4 | Ai bảo trì | Cơ chế: `backend-expert`, `frontend-expert`. Tệp dữ liệu: `backend-expert` soạn từ nguồn người dùng hay `ba-analyst` cấp. Card: `backend-expert` |
| 5 | Rút lui thế nào | Bảng *Rút lui nếu sai*. Cột mã kèm tên trên bản ghi giữ nguyên qua mọi đường lùi |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Mọi thứ ở module; Core chỉ nhận một dòng ngoại lệ có tên trong docs, như ADR-0176 quyết định 2.5 cho phép |

## Câu hỏi chờ người dùng

> Đề xuất áp ngay. Câu 1 chặn lượt BE của Nhóm sản xuất — tài nguyên đầu tiên có địa chỉ bắt buộc.

| # | Câu hỏi | Đề xuất — đang áp |
| --- | --- | --- |
| 1 | Nguồn danh sách xã, phường | `backend-expert` dựng tệp từ danh mục mã đơn vị hành chính chính thức đang hiệu lực, bản hai cấp có 34 tỉnh, ghi tên nguồn và ngày vào `source`, `version`. Không lấy được thì người dùng cấp tệp; tới lúc đó tệp chỉ có tỉnh, và màn có địa chỉ chưa thử tay được |
| 2 | Nội dung thư viện mẫu từng danh mục | `ba-analyst` lập danh sách bản mẫu khởi điểm cho từng danh mục — các bản đọc được trên giao diện nguồn là điểm bắt đầu —, `backend-expert` chuyển thành tệp. Chưa có danh sách thì tệp rỗng: cơ chế vẫn thi công, hộp hiện CH-TB-17 |
| 3 | Sao chép có mã trùng: báo và không thêm gì cả lô | **Có** — quyết định 8. Thêm từng phần là phương án F |

## Thi công

| # | Việc | Ai | Phụ thuộc |
| --- | --- | --- | --- |
| 1 | Tệp đơn vị hành chính, seam, hai endpoint, card `administrative-units.md`, value object địa chỉ, dòng ngoại lệ ở `be-api-controller.md` đã có | `backend-expert` | Lượt nền pha 1 ([ADR-0177](0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md) quyết định 4.1); câu 1 |
| 2 | Thành phần địa chỉ của module | `frontend-expert` | Card của dòng 1 |
| 3 | Phần chung của thư viện, cột `source`, `library_key`, hai endpoint của Nhóm nuôi trồng, card | `backend-expert` | Lượt tài nguyên Nhóm nuôi trồng |
| 4 | Spec màn hộp *Thêm từ hệ thống* | `design-expert` | — |
| 5 | Hộp *Thêm từ hệ thống* dùng chung trong module | `frontend-expert` | 3, 4 |
| 6 | Bộ ánh xạ của từng danh mục còn lại | `backend-expert` | Lượt của danh mục đó |
| 7 | Danh sách bản mẫu khởi điểm; cột mã địa chỉ ở bảng *Dữ liệu* của các tệp menu | `ba-analyst` | Câu 2 |
| 8 | Test của quyết định 11 | `test-engineer` | 1, 3 |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

🚧 ĐÃ CHỐT — ĐANG THI CÔNG. Chưa mục nào của quyết định này có mã: khung module chưa có entity — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Persistence/NongNghiepDbContext.cs`, chuỗi `Pha 0: CHƯA có entity`. Neo đọc 2026-11-28.

| Có thật hôm nay | Sẽ thành | Khi nào |
| --- | --- | --- |
| Project `Infrastructure` của module không có thư mục `ReferenceData/` | Tệp đơn vị hành chính và thư mục `Library/` nhúng | Pha 1 |
| Dòng `[AuthenticatedOnly]` ở [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md):241 đã ghi ngoại lệ có tên của nhánh này, ghi cùng ngày với ADR; mã chưa có endpoint nào | Hai endpoint của quyết định 3 mang `[AuthenticatedOnly]` với lý do ở đó | Pha 1 |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [ADR-0024](0024-ba-muc-khai-bao-phan-quyen-endpoint.md) | Tạm hoãn một phần | **Hoãn**, chỉ trên nhánh `projects/manager-green/dev`: luật mức `[AuthenticatedOnly]` chỉ dành cho endpoint của bản thân, cho đúng hai endpoint ở quyết định 3. **Còn:** mọi phần khác, kể cả với mọi endpoint khác của module |
| [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) | Bổ sung | Nguyên vẹn; ADR này là bản *chốt hẳn* mà câu 9 của nó hẹn |

## Liên quan

- [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) câu 9, §5 hàng pha 1, phương án J — hướng mà ADR này chốt hẳn
- [ADR-0175](0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md) — tiền lệ ngoại lệ có tên của `[AuthenticatedOnly]` trên nhánh dự án
- [ADR-0024](0024-ba-muc-khai-bao-phan-quyen-endpoint.md) — ba mức khai báo phân quyền; phần của mức `[AuthenticatedOnly]` tạm hoãn một phần cho endpoint ở quyết định 3
- [ADR-0179](0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) — danh mục không có chủ thể nông hộ nên không qua bộ lọc phạm vi
