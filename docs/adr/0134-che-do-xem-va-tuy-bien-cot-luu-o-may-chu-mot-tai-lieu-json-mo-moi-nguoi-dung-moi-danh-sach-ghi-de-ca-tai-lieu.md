---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0134 — Chế độ xem đã lưu và tuỳ biến cột của một danh sách lưu ở máy chủ: mỗi cặp người dùng × khoá danh sách một tài liệu JSON mà BE không đọc bên trong, ở bảng `core.user_list_view`; ghi là thay cả tài liệu, người ghi sau thắng

> **Trạng thái:** Đã chấp nhận (2026-11-10)
>
> Chấp nhận theo uỷ quyền của dòng *Pha 5 của đợt NXT … cũng không dừng chờ duyệt* ngày 2026-11-10 ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md): người dùng duyệt gom ở báo cáo cuối, trước commit duy nhất của đợt; bác thì ADR này đổi thành `Đã loại bỏ (<ngày bác>)` và mã của nó gỡ trước commit.

## Bối cảnh

Pha 5 của [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) lập danh sách tính năng BE trong giới hạn TK-D6. Người dùng chốt phạm vi ngày 2026-11-10: chỉ việc BE phục vụ chức năng đang có mà khuôn màn NXT cần — chế độ xem đã lưu, tuỳ biến cột **lưu ở máy chủ**, lọc và tìm phía máy chủ, xuất tệp. Danh sách và phân loại: [`../wiki-core/be/trien-khai/06-nxt-pha-5-tinh-nang-be.md`](../wiki-core/be/trien-khai/06-nxt-pha-5-tinh-nang-be.md).

Đo ngày 2026-11-10, đọc tệp, không sửa.

**NXT — bản chụp `nxt-2026-11-10`** (mốc của đợt, dòng nhật ký cùng ngày):

- `packages/ui/view-manager/src/views.ts`. Một chế độ xem gói `NxtViewState` — chuỗi `export interface NxtViewState` — gồm năm phần: tìm kiếm, bộ lọc đã áp, sắp xếp, cột, số dòng mỗi trang. Nơi lưu là adapter do sản phẩm cấp, chuỗi `export interface NxtViewStore`. Adapter có đúng hai hàm: `load()` trả cả tài liệu `NxtViewData` (danh sách chế độ xem của người dùng kèm `defaultId`), `save(data)` ghi cả tài liệu.
- Chế độ xem chuẩn ("Tiêu chuẩn") khai trong mã của trang, không đi qua adapter: `NxtViews` lọc mọi id chuẩn khỏi tài liệu nạp về — chuỗi `const standardIds = new Set(`.
- `packages/ui/table/src/columns.ts`. Tuỳ biến cột là phần `columns` của chế độ xem, gồm thứ tự mọi cột và các cột ẩn — chuỗi `export interface NxtColumnsValue`. Khi áp một bố cục đã lưu, khoá lạ bị bỏ, cột mới đứng đúng chỗ mặc định — chú thích chuỗi `Unknown keys are dropped`. Vậy tài liệu cũ mang khoá cột cũ không làm hỏng bảng.
- `apps/docs/src/content/components/view-manager.md` mục *Khi nào không dùng*: danh sách ít dùng, ít bản ghi thì không cần chế độ xem.

**CoreAndSkill hôm nay:**

- Không có chỗ nào lưu trạng thái giao diện theo người dùng ở máy chủ. Có hai thứ gần nhất, và cả hai không dùng được:
  - Thành phần cấu hình `core.setting` thuộc Nhóm B, chưa bật — đầu tệp [`../wiki-core/be/19-cau-hinh-theo-don-vi.md`](../wiki-core/be/19-cau-hinh-theo-don-vi.md) ghi `📐`.
  - Metadata lưới nằm ngoài v1 — [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §3.
- Ba màn danh sách đều là màn Core: người dùng, vai trò, đơn vị. Cả ba đã lọc, tìm, sắp xếp, phân trang ở máy chủ — bảng *Có thật hôm nay* ở tệp kế hoạch nêu trên.
- `AuditLogInterceptor` chỉ ghi các kiểu entity nêu tên, nên một entity mới không tự vào nhật ký kiểm toán. Neo: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/Interceptors/AuditLogInterceptor.cs`, chuỗi `context.ChangeTracker.Entries<AppUser>()`.

**Core hay module.** Người cần kho này là màn Core, và Core không phụ thuộc module được, nên kho không có chỗ nào khác để đặt. Ngưỡng *hai module* ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2 đếm module, nên không áp nguyên văn cho ca này. Phép thử §4.1 qua: sản phẩm nào dựng trên Core cũng có màn danh sách, và component quản lý chế độ xem của NXT vào `shared/components/` của Core theo TK-D9.

## Quyết định

Người dùng chốt hai điều: lưu ở máy chủ, và làm trong pha 5. `architect` chốt cơ chế theo tám điểm.

1. **Một bảng `core.user_list_view`.** Mỗi bộ `(tenant_id, user_id, list_key)` còn sống có đúng một dòng. Cột `document` kiểu `jsonb` giữ tài liệu mà FE gửi lên. Cột, khoá và ràng buộc khai ở [`../database/schema-core.md`](../database/schema-core.md) §9.9.
2. **Hai endpoint, chỉ cho dữ liệu của chính người gọi.** `GET` và `PUT` ở `/api/v1/core/list-views/{listKey}`, mức `[AuthenticatedOnly]`. Người dùng lấy từ phiên. Không tham số nào chỉ định người dùng, nên không ai — kể cả quản trị — đọc hay ghi được chế độ xem của người khác. Chưa có dòng nào thì `GET` trả 200 với `document: null`, không trả 404. `PUT` thay cả tài liệu. Card: [`../contracts/list-views.md`](../contracts/list-views.md).
3. **BE không đọc bên trong tài liệu.** BE chỉ kiểm tài liệu là một đối tượng JSON và không vượt trần độ dài. Hình dạng do adapter FE quyết: trang có quản lý chế độ xem lưu `{ views, defaultId }` của `NxtViewData`; trang chỉ có cài đặt bảng lưu bố cục cột của nó. Tuỳ biến cột không có endpoint riêng mà đi trong tài liệu này.
4. **Người ghi sau thắng.** Endpoint không có token đồng thời. Ngoại lệ duy nhất: hai lần ghi **đầu tiên** cùng lúc cho cùng một khoá danh sách vướng khoá duy nhất. Lần thua nhận 409 `CORE.CONCURRENCY.CONFLICT` và không ghi gì.
5. **Giới hạn** — giá trị chốt ở đây:
   - `listKey` khớp `^[a-z0-9]+([.-][a-z0-9]+)*$` và dài tối đa 100 ký tự.
   - Văn bản JSON của tài liệu dài tối đa 65.536 ký tự.
   - Mỗi người dùng có tối đa 100 khoá danh sách. Ghi khoá thứ 101 nhận 422 `CORE.LIST_VIEW.LIMIT_REACHED`.

   BE **không** giữ allowlist khoá danh sách. Quy ước đặt khoá là `<khu>.<danh sách>`, ví dụ `core.users`. Module dùng cùng hai endpoint với khoá của mình, nên Core không biết tên khoá nào của module.
6. **Không ghi nhật ký kiểm toán.** Chế độ xem là trạng thái giao diện của một người, không phải dữ liệu nghiệp vụ. Entity mới không được thêm vào `AuditLogInterceptor`.
7. **Không có ở máy chủ:** chế độ xem chuẩn (nằm trong mã FE, như NXT); chia sẻ chế độ xem giữa người dùng; chế độ xem do quản trị định sẵn cho cả đơn vị; endpoint xoá. Cả bốn vượt TK-D6.
8. **Màn nào dùng kho** do spec màn quyết, theo mục *Khi nào không dùng* của NXT. Hợp đồng BE giống nhau dù một hay ba màn dùng, nên việc BE không chờ quyết định đó.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Lưu ở `localStorage` của trình duyệt, không có BE

**Được:** không bảng, không endpoint, không script DB. Adapter FE chỉ vài chục dòng — NXT đã có `NxtMemoryViewStore` làm mẫu.
**Mất:**
- Đổi máy hay đổi trình duyệt là mất chế độ xem.
- Trên máy dùng chung, người sau thấy chế độ xem của người trước, kể cả từ khoá đã tìm — trừ khi khoá lưu tách theo người dùng và được dọn khi đăng xuất.
- Xoá dữ liệu duyệt web là mất hết.

**Vì sao loại:** người dùng chốt *lưu ở máy chủ* khi giao pha 5. Đây cũng là đường rút lui — mục *Rút lui nếu sai*.

### Phương án B — Bật `core.setting` (Nhóm B) với phạm vi `user`

**Được:** không đẻ bảng riêng; chỗ lưu dùng lại được cho cấu hình người dùng sau này.
**Mất:**
- Mỗi khoá cấu hình do module khai qua seam, kèm kiểu và giá trị mặc định trong mã. Khoá chế độ xem thì sinh theo danh sách và không có mặc định.
- Mọi lần đổi cấu hình phải ghi nhật ký kiểm toán ([`../wiki-core/be/19-cau-hinh-theo-don-vi.md`](../wiki-core/be/19-cau-hinh-theo-don-vi.md) §5), nên mỗi lần lưu chế độ xem thành một dòng nhật ký.
- Cache theo đơn vị cho thứ chỉ một người đọc.
- Phải bật một thành phần Nhóm B trước ngưỡng của chính nó.

**Vì sao loại:** chế độ xem là trạng thái giao diện, không phải tham số đổi hành vi hệ thống; ép nó vào khuôn cấu hình là mua cả ba ràng buộc của khuôn đó.

### Phương án C — Một dòng cho mỗi chế độ xem, endpoint theo từng chế độ xem

Ví dụ: `POST`, `PUT`, `DELETE` ở `/list-views/{key}/views/{id}`, kèm cột `name`, cột `is_default`.

**Được:** BE kiểm được tên trùng; ràng buộc DB giữ được *chỉ một mặc định*; hai tab sửa hai chế độ xem khác nhau không đè nhau.
**Mất:**
- `NxtViewStore` chỉ có `load()` và `save()` cả tài liệu, nên adapter FE phải tự so khác biệt để ra từng lời gọi.
- Bốn endpoint thay cho hai.
- BE buộc vào hình dạng `NxtSavedView`.
- Trang chỉ có cài đặt bảng không có chế độ xem nào để lưu.

**Vì sao loại:** khối lượng gấp đôi, lợi ích chỉ ở ca hai tab — ca mà điểm 4 chấp nhận trả giá.

### Phương án D — Tài liệu có kiểu: BE kiểm `views`, `defaultId`, tên trùng, số chế độ xem

**Được:** dữ liệu trong bảng luôn sạch; lỗi FE bị chặn ở máy chủ.
**Mất:**
- Hợp đồng Core BE chép interface TypeScript của NXT; NXT đổi `NxtViewData` thì phải đổi Core BE.
- Trang chỉ có cài đặt bảng phải giả một chế độ xem.
- `defaultId` trỏ được tới chế độ xem chuẩn, mà BE không biết id chuẩn nào, nên vẫn không kiểm trọn được.

**Vì sao loại:** BE gánh một hình dạng thuộc về component FE. NXT đã tự kiểm tên trùng ở hộp *Lưu chế độ xem*.

### Phương án E — Có token đồng thời: `version` đi kèm, lệch thì 409

**Được:** không mất chế độ xem khi hai tab cùng sửa.
**Mất:** `NxtViews.save()` không có nhánh nào cho 409. Người dùng chỉ thấy lỗi, phải tải lại trang, và mất thay đổi vừa làm ở tab đó. Muốn khác thì phải viết thêm vòng nạp lại và gộp ở adapter.

**Vì sao loại:** dữ liệu của một người, ca hai tab hiếm; chọn giá *mất im lặng hiếm khi xảy ra* thay cho *lỗi thấy được mỗi lần xảy ra*. Dấu hiệu 1 dưới đây là lúc xét lại.

### Phương án F — Dùng metadata lưới của [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §3 cho cả định nghĩa cột lẫn tuỳ biến cột

**Vì sao loại:**
- Metadata lưới ngoài v1 — chốt 2026-09-10, điều kiện xem lại chưa tới.
- Hai bài toán khác nhau: metadata là BE mô tả cột cho mọi người, tuỳ biến là từng người sắp lại cột FE đã khai. Gộp hai việc thì cái sau phải chờ cái trước.

### Phương án G — Allowlist khoá danh sách ở BE, module đăng ký khoá qua seam

**Được:** chặn được khoá rác.
**Mất:** thêm một seam và một bước đăng ký cho mọi danh sách mới; Core giữ danh sách khoá của chính mình.

**Vì sao loại:** trần 100 khoá mỗi người ở điểm 5 đã chặn được phình dữ liệu, mà không cần ai đăng ký gì.

## Hệ quả

### Tích cực

- Chế độ xem và bố cục cột đi theo người dùng qua mọi máy, mọi trình duyệt — đúng điều người dùng chốt.
- Hai endpoint dùng chung cho mọi danh sách, của Core lẫn của module; thêm danh sách mới không đổi gì ở BE.
- BE không phụ thuộc hình dạng của component NXT: NXT đổi `NxtViewState` thì chỉ đổi adapter FE.
- Không đụng bảng, luồng hay quyền nào đang có. Gỡ ra không kéo theo dữ liệu nào khác.

### Tiêu cực — cái giá thật

| Cái giá | Nghĩa là |
| --- | --- |
| Hai tab cùng sửa thì tab lưu sau đè tab trước | Chế độ xem vừa lưu ở tab A mất khi tab B — mở trước lúc A lưu — lưu tiếp. Không lỗi nào báo |
| BE không kiểm nội dung | Tài liệu hỏng do lỗi FE vẫn nằm trong DB. Adapter FE phải chịu được tài liệu lạ — sai hình dạng thì coi như rỗng —, nếu không thì màn danh sách hỏng ngay lúc nạp |
| Tiêu chí lọc đổi nghĩa mà giữ tên | NXT bỏ khoá lạ, nhưng một tiêu chí giữ tên mà đổi nghĩa thì chế độ xem cũ lọc sai và không ai báo. Đổi nghĩa một tiêu chí phải đổi tên tiêu chí đó |
| Không có đường xoá | Chỉ ghi đè được. Người chạm trần 100 khoá — chỉ xảy ra khi FE sinh khoá sai — không tự gỡ được; cần SQL tay của người vận hành |
| Dữ liệu cá nhân trong từ khoá đã lưu | Từ khoá tìm có thể là tên người. Bảng không có chính sách lưu trữ, không ghi nhật ký kiểm toán |
| Thêm một thành phần vào Core | Một bảng, hai endpoint, một script DB người dùng phải chạy — cho chức năng mà hôm nay có thể chỉ một màn dùng, nếu spec chỉ đặt quản lý chế độ xem ở màn người dùng. Mang Core sang dự án mới là mang cả bảng này |

### Dấu hiệu quyết định này bắt đầu sai

1. Người dùng báo mất chế độ xem lần thứ hai — phương án E tới hạn.
2. Có nhu cầu chia sẻ chế độ xem, hay quản trị định sẵn chế độ xem cho cả đơn vị — cần cột phạm vi; viết ADR mới.
3. Máy chủ cần hiểu một chế độ xem — ví dụ thông báo hay trang tổng quan dẫn tới *danh sách đã lọc theo chế độ xem X*. Lúc đó phương án D tới hạn.
4. Một người dùng chạm trần 100 khoá.
5. `core.setting` được bật vì lý do khác, có phạm vi `user` — xét gộp hai chỗ lưu.

### Rút lui nếu sai

1. **FE, một lượt:** adapter đổi sang `localStorage`, theo phương án A. Chế độ xem đã lưu ở máy chủ mất; đó là trạng thái giao diện, không phải dữ liệu nghiệp vụ. Muốn giữ thì adapter đọc máy chủ một lần trước khi chuyển.
2. **BE, một lượt chạm Core qua `core-reviewer`:** gỡ controller, handler, validator, entity, cấu hình EF. Thêm migration xoá bảng, sinh script `DROP TABLE core.user_list_view` vào `database/scripts/core/`; người dùng tự chạy. Không bảng nào trỏ vào bảng này, không luồng nào đọc nó.
3. **Tài liệu:** ADR mới ghi việc rút lui; card [`../contracts/list-views.md`](../contracts/list-views.md) đổi `kind: lich-su` kèm banner; §9.9 của schema-core gỡ cùng lượt script.

Nếu rút lui để sang phương án C hay D: viết một migration dữ liệu đọc `document` cũ rồi tách hay kiểm lại, chạy trước khi đổi endpoint.

## Sáu câu hỏi

| Câu | Trả lời |
| --- | --- |
| Vấn đề thật, đã đo chưa | Khuôn màn danh sách NXT có quản lý chế độ xem và cài đặt bảng; người dùng chốt lưu ở máy chủ. Chưa đo tần suất dùng — chưa có màn nào chạy. Phép đo duy nhất là lời chốt của người dùng |
| Phương án đơn giản hơn | Phương án A — `localStorage`. Không đủ vì người dùng chọn máy chủ; nó vẫn là đường rút lui |
| Chi phí vận hành thêm | Một bảng; script DB chạy tay một lần mỗi bản cài, rồi chạy khối cấp quyền ([`../database/script-runbook.md`](../database/script-runbook.md) §3.6); dữ liệu tăng tối đa 100 dòng × 64 KB mỗi người dùng. Không hạ tầng, không phụ thuộc ngoài |
| Ai bảo trì | Người giữ Core — hôm nay là người dùng; mỗi lượt chạm qua `core-reviewer`. Adapter FE do người giữ `core/` của FE giữ |
| Rút lui thế nào | Mục *Rút lui nếu sai* — một lượt FE, một lượt BE, một script |
| Core có phải biết nghiệp vụ không | Không. Core không biết khoá danh sách nào ngoài khoá màn của chính nó (FE đặt); không biết bên trong tài liệu; không biết tên module nào |

## Việc thi công

Thứ tự lượt và chia tệp: [`../wiki-core/be/trien-khai/06-nxt-pha-5-tinh-nang-be.md`](../wiki-core/be/trien-khai/06-nxt-pha-5-tinh-nang-be.md) §4.

| # | Việc | Ai | Điều kiện |
| --- | --- | --- | --- |
| 1 | Entity, cấu hình EF, migration, script schema theo [`../database/migration-policy.md`](../database/migration-policy.md) §8 | `backend-expert` | Không chờ |
| 2 | Query, command, validator, mã lỗi, kho đọc ghi; test đơn vị | `backend-expert` | Sau việc 1 |
| 3 | Controller, hằng số route; test qua HTTP và test PostgreSQL thật (`RequiresDocker`) | `backend-expert` | Sau việc 2 |
| 4 | Adapter `NxtViewStore` gọi hai endpoint; đặt khoá danh sách cho màn | `frontend-expert` | Pha 6, sau việc 3 xanh |
| 5 | Lật nhãn §9.9 của schema-core và dòng *Có thật hôm nay* của card theo code | `architect` | Sau việc 3 |
| 6 | Chạy script schema và khối cấp quyền trên máy dev | Người dùng | Sau việc 1 |

## ADR cũ — phần nào còn hiệu lực

Không ADR nào bị lật hay sửa. Liên quan:

- [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) — TK-D6, pha 5.
- [ADR-0024](0024-ba-muc-khai-bao-phan-quyen-endpoint.md) — mức `[AuthenticatedOnly]`.
- [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §3 — metadata lưới vẫn ngoài v1, không đổi.

## Liên quan

- [`../contracts/list-views.md`](../contracts/list-views.md) — card hai endpoint.
- [`../database/schema-core.md`](../database/schema-core.md) §9.9 — bảng.
- [`../wiki-core/be/trien-khai/06-nxt-pha-5-tinh-nang-be.md`](../wiki-core/be/trien-khai/06-nxt-pha-5-tinh-nang-be.md) — danh sách tính năng pha 5.
- [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4 — phép thử Core hay module.
- [`../RULES-BE.md`](../RULES-BE.md) §6 — luật S32, sinh từ quyết định 2.
