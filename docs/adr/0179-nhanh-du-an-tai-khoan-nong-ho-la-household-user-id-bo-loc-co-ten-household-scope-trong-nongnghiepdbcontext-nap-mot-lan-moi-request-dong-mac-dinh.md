---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0179 — Nhánh dự án: tài khoản *Nông hộ* là người dùng Core mà một dòng `nong_nghiep.household` trỏ tới qua cột `user_id`, không cột hay vai trò nào ở Core; `NongNghiepDbContext` mang bộ lọc có tên `HouseholdScope` trên nông hộ, nhóm sản xuất và mọi entity có chủ thể nông hộ hay nhóm; phạm vi nạp một lần mỗi request ở lớp cơ sở controller của module, đọc khi chưa nạp thì ném

> **Trạng thái:** Đã chấp nhận (2026-11-28)
>
> Đề xuất ở mục *Câu hỏi chờ người dùng* có hiệu lực ngay theo lựa chọn ngày 2026-11-28 của người dùng — câu mở lấy mặc định. Đổi ở phần chưa thi công: dòng nhật ký; đã thi công: ADR mới.

## Bối cảnh

Người dùng chốt ngày 2026-11-28 (P1-Q06): **nông hộ tự đăng nhập web**. Spec trả lời câu mà [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) quyết định 2.6 để ngỏ — *ai thấy dữ liệu của ai*:

| Spec | Đòi gì |
| --- | --- |
| [`../../spec/nong-nghiep/README.md`](../../spec/nong-nghiep/README.md) §4 CH-BR-13, CH-BR-14 | Tài khoản nông hộ = người dùng Core của đơn vị liên kết **một** hồ sơ nông hộ; người dùng liên kết chỉ thấy hồ sơ, vườn, nhóm (chỉ đọc) và mọi chứng từ có chủ thể là hộ mình, **mọi pha**; mở bản ghi hộ khác như không tồn tại. Người dùng không liên kết thấy theo vai trò. Tài khoản tạo ở màn Người dùng của Core, liên kết ở hồ sơ nông hộ |
| [`../../spec/nong-nghiep/nong-ho/business-rules.md`](../../spec/nong-nghiep/nong-ho/business-rules.md) NH-BR-07, NH-BR-12, NH-US-05 | Một người dùng liên kết tối đa một nông hộ, một nông hộ tối đa một tài khoản; ô chọn chỉ liệt kê người dùng *Hoạt động* của đơn vị chưa liên kết; liên kết trùng là CH-TB-12 |
| [`../../spec/nong-nghiep/loai-tai-khoan-doi-tuong/business-rules.md`](../../spec/nong-nghiep/loai-tai-khoan-doi-tuong/business-rules.md) LTK-BR-04, LTK-AC-03.2 | Không cột *Loại tài khoản* ở Core; người dùng đủ quyền mà liên kết nông hộ vẫn chỉ thấy hộ mình — phạm vi theo liên kết, không theo vai trò |
| [`../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../spec/nong-nghiep/_chung-kho/business-rules.md) KHO-BR-15 | Cùng luật cho phiếu yêu cầu cấp phát, yêu cầu bán hàng, phiếu thu mua của hộ |

### Đọc mã ngày 2026-11-28

| Đọc gì | Kết quả |
| --- | --- |
| Bộ lọc dùng chung của Core | Bộ lọc có tên, vế phải đọc thuộc tính của **instance** `DbContext` lúc truy vấn chạy, không chụp giá trị lúc dựng model: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/CoreQueryFilters.cs`, chuỗi `.HasQueryFilter(TenantKey, Expression.Lambda(body, e));` |
| `DbContext` của module | Gọi bộ lọc của Core ở cuối `OnModelCreating`: `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Persistence/NongNghiepDbContext.cs`, chuỗi `modelBuilder.ApplyCoreQueryFilters(this);` — chưa có entity |
| Đọc người dùng từ module | Hai seam chỉ đọc công khai ở `Core.Application`: `src/BE/Core/CoreAndSkill.Core.Application/Users/IUserQueryService.cs`, chuỗi `public interface IUserQueryService` — tìm theo trạng thái, chữ; `src/BE/Core/CoreAndSkill.Core.Application/Identity/IUserLookupService.cs`, chuỗi `public interface IUserLookupService` — tra theo lô id |
| Pipeline behavior | Module không được đăng ký behavior — [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §7, luật A10 |
| Danh tính trong việc nền | `ICurrentUser` đọc phạm vi ngữ cảnh thực thi trước `HttpContext` — executor của việc nền có người kích hoạt: [`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md):110 |

## Quyết định

Kiến trúc sư chốt ngày 2026-11-28.

### 1. Liên kết tài khoản — cột của module

1. **Cột `user_id uuid null` trên `nong_nghiep.household`**, id trần tới `core.app_user`, không khoá ngoại xuyên schema (luật E5). Index duy nhất `(tenant_id, user_id) WHERE user_id IS NOT NULL AND NOT is_deleted`. Không bảng liên kết, không cột ở `core.app_user`, không vai trò hệ thống mới.
2. **"Tài khoản Nông hộ" là thuộc tính suy ra**: người dùng có một dòng nông hộ chưa xoá trỏ tới. Không lưu ở đâu khác.
3. **Liên kết đi qua lệnh Thêm, Sửa nông hộ**, trường `userId` tuỳ chọn, cùng quyền `households.create`, `households.update`. Kiểm: người dùng có trong đơn vị — tra qua `IUserLookupService`, seam đó đã lọc đơn vị — và không bị khoá; không trùng liên kết của nông hộ khác chưa xoá → 422 `NONGNGHIEP.HOUSEHOLD.ACCOUNT_TAKEN` (CH-TB-12). Hai lượt cùng lúc: index ở mục 1 chặn, nhận ra theo tên ràng buộc như khuôn `UniqueViolations` của module trung-tam, ra cùng mã lỗi.
4. **Ô chọn tài khoản:** `GET /api/v1/nong-nghiep/households/account-candidates?search=&excludeHouseholdId=`, quyền `households.update`. Gọi `IUserQueryService.SearchAsync` với trạng thái hoạt động và chữ tìm, bỏ người đã liên kết nông hộ khác, trả tối đa 20 dòng `{ userId, userName, fullName }`.
5. **Đọc ra:** DTO nông hộ mang `account: { userId, userName, fullName } | null` — một lần `FindByIdsAsync` cho cả trang. Seam đó bỏ tài khoản đã xoá mềm, nên tài khoản bị xoá ở màn Người dùng hiện `account: null` dù cột `user_id` còn giá trị; sửa nông hộ để gỡ hẳn. Xoá mềm nông hộ thì liên kết hết hiệu lực theo index ở mục 1; người dùng đó thành *không liên kết*.

### 2. Phạm vi — một trạng thái mỗi request

1. **Seam `IHouseholdScope`, scoped, ở `Application` của module.** Trạng thái: giới hạn hay không; `HouseholdId`; `ProductionGroupId` của hộ đó. Hai thao tác: `LoadAsync(ct)` và đọc trạng thái.
2. **`LoadAsync`:** không có `ICurrentUser.UserId` — tiến trình hệ thống — thì *không giới hạn*. Có thì một truy vấn: nông hộ chưa xoá của đơn vị hiện hành có `user_id` bằng người đó, bỏ bộ lọc `HouseholdScope`, giữ bộ lọc đơn vị và xoá mềm. Thấy thì *giới hạn* theo hộ đó và nhóm của nó; không thấy thì *không giới hạn*. Gọi lần hai trong cùng scope là không làm gì.
3. **Đọc trạng thái khi chưa nạp thì ném `InvalidOperationException`** — đóng mặc định. Quên nạp ở một lối vào mới là lỗi 500 ngay lần chạy đầu, không phải rò dữ liệu.
4. **Vai trò không miễn phạm vi.** Tài khoản mang cờ toàn quyền của đơn vị mà bị liên kết vẫn bị giới hạn (LTK-AC-03.2). Tài khoản vận hành đang làm việc trong đơn vị không có dòng nông hộ trong đơn vị đó nên không giới hạn.

### 3. Ai nạp

1. **Lớp cơ sở `NongNghiepControllerBase : ApiControllerBase` ở `Endpoints` của module** chạy một bộ lọc hành động bất đồng bộ gọi `LoadAsync` trước mọi action. Mọi controller của module kế thừa lớp này.
2. **Mọi lối vào của module không qua controller của module** — định nghĩa nhập tệp chạy trong việc nền của Core, executor việc nền của module nếu có — gọi `LoadAsync` trước truy vấn đầu tiên.
3. **Tới khi có bảng nông hộ** (lượt Nông hộ của pha 1, [ADR-0177](0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md) bảng *Thi công*), `LoadAsync` trả *không giới hạn* — chưa có bảng nào có chủ thể nông hộ để bảo vệ. Lượt đó thay bằng truy vấn thật ở mục 2.2, cùng lượt tạo bảng.

### 4. Bộ lọc có tên `HouseholdScope`

1. **`NongNghiepDbContext` nhận `IHouseholdScope` qua constructor** và phơi ba thuộc tính đọc trạng thái — giới hạn, id hộ, id nhóm. Vế phải của bộ lọc trỏ vào instance `DbContext`, cùng kiểu với bộ lọc đơn vị của Core. Khai ở `OnModelCreating`, **sau** `ApplyCoreQueryFilters`, một vòng lặp trên model đã dựng, một khoá tên `HouseholdScope`. Factory lúc thiết kế cho lệnh migration cấp một bản *không giới hạn*.
2. **Ba interface đánh dấu ở `Domain` của module:**

   | Interface | Entity mang | Điều kiện khi giới hạn |
   | --- | --- | --- |
   | `IHouseholdOwned` — `HouseholdId`, `Guid` hay `Guid?` | Mọi bảng có chủ thể nông hộ: vườn, thành viên ban quản lý, nhật ký, công việc, phiếu yêu cầu cấp phát, yêu cầu bán hàng, phiếu thu mua, phiếu đánh giá, chứng từ kho có người nhận là nông hộ | `HouseholdId` bằng id hộ — dòng `null` bị ẩn |
   | `IProductionGroupOwned` — `ProductionGroupId` | Bảng có chủ thể là nhóm mà không có chủ thể nông hộ — ví dụ mùa vụ ở pha 2 | `ProductionGroupId` bằng id nhóm |
   | Hai ca riêng, không interface | `Household`: theo `Id` bằng id hộ. `ProductionGroup`: theo `Id` bằng id nhóm | — |

   Không giới hạn thì điều kiện luôn đúng. Entity có cả hai cột mang `IHouseholdOwned`. Danh mục không mang interface nào — đọc theo vai trò (NH-BR-12).
3. **Bảng có chủ thể nông hộ giữ cột `household_id` của chính nó**, ghi lúc tạo từ vườn hay nông hộ được chọn, không đổi sau đó. Không bộ lọc nào đi qua bảng khác bằng truy vấn con.
4. **Bỏ bộ lọc chỉ bằng tên:** `IgnoreQueryFilters(["HouseholdScope"])` (luật B6), mỗi chỗ một dòng chú thích nêu vì sao. Chỗ đã biết: truy vấn của `LoadAsync`; phép kiểm trùng phải nhìn toàn đơn vị — mã nông hộ, liên kết tài khoản. Phép kiểm trùng quên bỏ bộ lọc thì index duy nhất vẫn chặn ở database.
5. **SQL thô trên bảng mang bộ lọc** — `ExecuteSql`, `SqlQuery` không qua bộ lọc của EF: chỉ ở lệnh mà phạm vi giới hạn không gọi tới được, hay tự thêm điều kiện hộ. `FromSql` ghép với bộ lọc như LINQ. Câu khoá dòng của ghi sổ kho theo [ADR-0180](0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md) quyết định 3 đọc lại chứng từ bằng EF sau khi khoá, nên vẫn qua bộ lọc.

### 5. Đường ghi khi giới hạn

1. Lệnh tạo bản ghi có chủ thể nông hộ: trường hộ trong yêu cầu để trống thì handler ghi id hộ của phạm vi; khác id đó thì 404 `NONGNGHIEP.HOUSEHOLD.NOT_FOUND` — như bản ghi không tồn tại (CH-TB-11).
2. Sửa, xoá: bản ghi nạp qua bộ lọc, nên bản ghi của hộ khác ra 404 của tài nguyên đó, không cần nhánh riêng.
3. Tham chiếu trong yêu cầu — vườn, mùa vụ — tra qua bộ lọc; ngoài phạm vi là không tồn tại.

### 6. FE

1. **`GET /api/v1/nong-nghiep/me/household`**, `[AuthenticatedOnly("Phạm vi nông hộ của chính phiên")]` — endpoint của bản thân, đúng định nghĩa của mức đó, không phải ngoại lệ. Trả `{ householdId, householdCode, householdName, productionGroupId, productionGroupName }` hay `data: null`. Card `me-household.md` ở [`../contracts/du-an/`](../contracts/du-an/).
2. Kho trạng thái của module gọi endpoint này một lần khi vào tuyến của module, giữ trong phiên. Dùng để ẩn điều khiển chỉ nhân viên dùng — ô chọn nông hộ, lọc theo nhóm — và điền sẵn hộ vào form của tài khoản nông hộ. **Không phải hàng rào**: máy chủ là nơi duy nhất quyết.

### 7. Test của module — viết ở pha 1, chạy ở hàng *Cuối*

| # | Ca | Database |
| --- | --- | --- |
| a | Duyệt model của `NongNghiepDbContext`: entity có thuộc tính `HouseholdId` mang `IHouseholdOwned`; entity có `ProductionGroupId` mà không có `HouseholdId` mang `IProductionGroupOwned` hay có trong danh sách miễn của chính ca test kèm lý do; mọi entity mang interface và hai ca riêng có bộ lọc khoá `HouseholdScope`. Bảng của pha sau quên interface thì ca này đỏ | Không |
| b | Mọi controller trong assembly `Endpoints` của module kế thừa `NongNghiepControllerBase` | Không |
| c | Truy vấn một entity mang bộ lọc khi chưa `LoadAsync` thì ném | Không, nếu nhà cung cấp cho phép; không thì `RequiresDocker` |
| d | Đơn vị T, hai hộ H1 có người dùng U1, H2; với mỗi entity mang bộ lọc đã có trong model: U1 chỉ thấy dòng của H1, nhân viên thấy cả hai; U1 mở theo id một dòng của H2 ra 404; U1 tạo bản ghi ghi hộ H2 ra 404. Mỗi pha thêm dữ liệu mồi cho bảng của pha | `RequiresDocker` |
| e | Liên kết: hai lượt cùng liên kết một người dùng cho hai hộ — đúng một lượt thành công, lượt kia `ACCOUNT_TAKEN` | `RequiresDocker` |

Ca a và b là phần giữ cho quyết định không trôi qua sáu pha; chúng là test của module, không phải cổng mới của repo.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Kiểm phạm vi trong từng handler

**Được:** tường minh — đọc handler là thấy điều kiện; không seam nạp, không lớp cơ sở controller, không bộ lọc thứ ba trên model.

**Mất:** mỗi truy vấn danh sách, chi tiết, sửa, xoá của mọi bảng có chủ thể nông hộ qua sáu pha phải nhớ thêm điều kiện. Quên một chỗ là rò dữ liệu hộ khác, **im lặng**: test chỉ bắt được khi có người viết đúng ca đó.

**Vì sao loại:** hỏng im lặng; bộ lọc biến *quên* thành không quên được với truy vấn LINQ, còn *quên nạp* thành lỗi ồn.

### Phương án B — Loại tài khoản ở Core: cột `account_type` trên `core.app_user` hay claim của phiên

**Được:** mọi tầng đọc được ngay từ phiên, không truy vấn thêm mỗi request.

**Mất:** Core mang một khái niệm nông nghiệp — đúng dấu hiệu Core phình ở `.claude/agents/architect.md` mục *Cách nhận ra Core đang phình*; một module cần, dưới ngưỡng §4.2; claim chỉ đổi khi đăng nhập lại, nên gỡ liên kết không có hiệu lực tới phiên sau.

**Vì sao loại:** Core biết nghiệp vụ.

### Phương án C — Row Level Security của PostgreSQL

**Được:** database tự chặn, kể cả SQL thô.

**Mất:** phải đặt biến phiên mỗi giao dịch — truy vấn đọc không luôn có giao dịch; chính sách trên từng bảng trong script; quyền của tài khoản ứng dụng chịu luật M13 chặt; Core chưa dùng RLS ở đâu, mở ra một cơ chế vận hành mới.

**Vì sao loại:** chi phí vận hành mãi mãi cho một mối lo mà bộ lọc của EF đã che với mã của module.

### Phương án D — Bảng liên kết riêng `household_account`

**Được:** tách liên kết khỏi hồ sơ; giữ được lịch sử ai từng là tài khoản của hộ.

**Mất:** thêm một bảng, một join cho mỗi lần nạp phạm vi và mỗi lần đọc hồ sơ; quan hệ một – một nên một cột đủ; spec không đòi lịch sử liên kết.

**Vì sao loại:** cột đơn giản hơn và đủ.

### Phương án E — Nạp lười trong getter của `DbContext`

**Được:** không cần lớp cơ sở controller, không nhớ gọi `LoadAsync` ở lối vào khác.

**Mất:** getter là đồng bộ — một truy vấn chặn luồng trong đường bất đồng bộ, chạy lồng trên chính `DbContext` đang dựng truy vấn khác.

**Vì sao loại:** I/O đồng bộ và truy vấn lồng trên cùng một context là hai lỗi khó tái hiện.

### Phương án F — `IClaimsTransformation` của module thêm id hộ vào principal

**Được:** phạm vi có ngay từ bước xác thực, cho mọi lối vào HTTP.

**Mất:** ASP.NET Core dùng **một** `IClaimsTransformation`; module đăng ký là chiếm chỗ cho mọi request của Core, và đè lên bản Core nếu một ngày Core cần; chạy cả với request không vào module.

**Vì sao loại:** module chiếm một điểm mở rộng toàn cục của host.

## Hệ quả

### Tích cực

- Không chạm Core; không bảng mới.
- Truy vấn LINQ của mọi pha tự mang phạm vi; bảng mới quên đánh dấu thì ca a đỏ; lối vào mới quên nạp thì ném.
- Mở bản ghi hộ khác ra đúng *không tồn tại* mà spec đòi, không nhánh code riêng.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Một truy vấn thêm mỗi request vào module** | Tra nông hộ theo `user_id`, có index; mọi request, kể cả của nhân viên |
| **Mọi truy vấn trên bảng mang bộ lọc thêm một vế `OR`** | Bảng có chủ thể nông hộ cần index trên `household_id` |
| **Đóng mặc định là ồn** | Lối vào mới quên `LoadAsync` thì tính năng hỏng hẳn tới khi sửa — dễ thấy, nhưng vẫn là hỏng |
| **Cột `household_id` lặp lại** | Bảng con của vườn mang cả id vườn lẫn id hộ; nếu một ngày vườn đổi chủ thì hai cột lệch nhau — bản đầu không cho đổi chủ |
| **Phép kiểm trùng phải nhớ bỏ bộ lọc** | Quên thì phép kiểm của handler thấy ít hơn, index database chặn — ra lỗi khác mã lỗi spec mong |
| **Quản trị bị liên kết thì mất quyền xem toàn đơn vị** | Đúng spec, nhưng là cái bẫy cho người tự liên kết tài khoản của mình để thử |
| **FE giữ phạm vi theo phiên** | Liên kết đổi giữa phiên thì giao diện còn ẩn, hiện theo trạng thái cũ tới khi tải lại; máy chủ đã theo trạng thái mới |
| **Giả định nhóm thấy được nhóm** | Mặc định của `IProductionGroupOwned` — hộ thấy bản ghi cấp nhóm của nhóm mình — là quyết định kỹ thuật chờ spec pha 2 xác nhận từng bảng, câu 2 |

### Rút lui nếu sai

| Phần | Cách lùi | Điểm hết rẻ |
| --- | --- | --- |
| Bộ lọc → kiểm ở handler (A) | Gỡ khối bộ lọc và lớp cơ sở; thêm điều kiện vào từng handler; cột giữ nguyên | Càng nhiều pha càng đắt — mỗi handler một sửa |
| Cột liên kết → bảng riêng (D) | Migration xuôi chép `user_id` sang bảng mới | Không có |
| Một bảng cần miễn phạm vi | Thêm vào danh sách miễn của ca a kèm lý do; bỏ interface | Không có |

### Dấu hiệu quyết định này bắt đầu sai

- Danh sách `IgnoreQueryFilters(["HouseholdScope"])` mọc dài — bộ lọc đang chống lại nghiệp vụ.
- Một tính năng cho tài khoản nông hộ cần số tổng hợp của cả nhóm hay của hộ khác.
- Một hộ cần nhiều tài khoản, hay một người cần đại diện nhiều hộ — quan hệ không còn một – một.
- Truy vấn nạp phạm vi hiện trong số đo thời gian phản hồi.
- Một module khác cần phạm vi theo nông hộ — phạm vi phải công bố qua `Contracts`.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đọc:** CH-BR-13, CH-BR-14, NH-BR-07, NH-BR-12, LTK-AC-03.2, KHO-BR-15; cách Core khai bộ lọc có tên; seam đọc người dùng công khai; module không có pipeline behavior. **Chưa đo:** chi phí truy vấn nạp phạm vi — dự kiến không thấy được ở quy mô một hợp tác xã |
| 2 | Phương án đơn giản hơn, vì sao không đủ | Kiểm ở handler (A) — đơn giản hơn lúc viết, hỏng im lặng qua sáu pha. Bảng liên kết (D) — không đơn giản hơn cột |
| 3 | Chi phí vận hành thêm | Không hạ tầng, không gói mới. Mỗi bảng mới có chủ thể nông hộ: một interface, dữ liệu mồi cho ca d |
| 4 | Ai bảo trì | `backend-expert` — bộ lọc, seam, lớp cơ sở; `test-engineer` — năm ca; `ba-analyst` — xác nhận bảng nào có chủ thể nông hộ hay nhóm ở mỗi pha |
| 5 | Rút lui thế nào | Bảng *Rút lui nếu sai*; dữ liệu không đổi ở mọi đường lùi |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Phương án B bị loại vì đúng lý do này |

## Câu hỏi chờ người dùng

> Đề xuất áp ngay.

| # | Câu hỏi | Đề xuất — đang áp |
| --- | --- | --- |
| 1 | Gỡ liên kết thì người dùng đó thấy toàn đơn vị theo vai trò (LTK-AC-03.4) — có khoá vai trò khi gỡ không | **Không khoá** — đúng giả định P1-Q07; quản trị tự đổi vai trò nếu cần |
| 2 | Tài khoản nông hộ thấy bản ghi cấp nhóm của nhóm mình — mùa vụ, kế hoạch — nếu vai trò cho `read` | **Có** — mặc định của `IProductionGroupOwned`; `ba-analyst` xác nhận từng bảng của pha 2 |

## Thi công

| # | Việc | Ai | Phụ thuộc |
| --- | --- | --- | --- |
| 1 | `NongNghiepControllerBase`, `IHouseholdScope` với bản nạp *không giới hạn*, ba interface, khối bộ lọc trong `NongNghiepDbContext` | `backend-expert` | Lượt nền pha 1 |
| 2 | Bảng nông hộ, cột `user_id`, index, bản nạp thật, ô chọn tài khoản, `me/household`, card | `backend-expert` | Lượt Nông hộ của pha 1 |
| 3 | Kho phạm vi của module phía FE; ô *Tài khoản đăng nhập* ở form nông hộ | `frontend-expert` | Card của dòng 2 |
| 4 | Năm ca test ở quyết định 7 | `test-engineer` | 1, 2 |
| 5 | Mỗi pha sau: bảng mới đánh dấu interface; dữ liệu mồi cho ca d | `backend-expert`, `test-engineer` | Lượt của bảng đó |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

🚧 ĐÃ CHỐT — ĐANG THI CÔNG. Neo đọc 2026-11-28.

| Có thật hôm nay | Sẽ thành | Khi nào |
| --- | --- | --- |
| `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Persistence/NongNghiepDbContext.cs`, chuỗi `ITenantContext tenantContext)` — constructor chỉ nhận đơn vị | Nhận thêm `IHouseholdScope`; khối bộ lọc `HouseholdScope` sau dòng `ApplyCoreQueryFilters` | Lượt nền pha 1 |
| Thư mục `Controllers/` của project `Endpoints` của module chưa có | Mọi controller kế thừa `NongNghiepControllerBase` | Pha 1 |

## Liên quan

- [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) quyết định 2.6 — câu ADR này trả lời
- [ADR-0166](0166-dbcontext-cua-module-dang-ky-qua-ham-cong-khai-cua-core-infrastructure-dung-chung-cau-hinh-voi-coredbcontext-unitofwork-lay-chien-luoc-tu-coredbcontext.md) quyết định 3 — phần model là của module
- [`../quy-uoc/be-entity-domain.md`](../quy-uoc/be-entity-domain.md) §5.1 — bộ lọc đơn vị và xoá mềm dùng chung
