---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Contract card — Chế độ xem đã lưu của một danh sách

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Quyết định: [`../adr/0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md`](../adr/0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md). Hai endpoint có thật ở BE; lớp gọi và adapter ở FE có thật; chưa màn nào gọi.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | ✅ Hai endpoint (đọc mã 2026-11-10): `src/BE/Core/CoreAndSkill.Core.Web/Controllers/ListViewsController.cs`, chuỗi `[Route(CoreRoutes.ListViews)]`, route ở `src/BE/Core/CoreAndSkill.Core.Web/Http/ApiRoutes.cs`, chuỗi `ListViews = CoreV1 + "/list-views"`; cả hai mang `[AuthenticatedOnly]`; `PUT` mang `[RequestSizeLimit(MaxRequestBodyBytes)]` — 3 × 65.536 + 4.096 = 200.704 byte, chuỗi `MaxRequestBodyBytes = ListViewLimits.MaxDocumentLength * 3L + 4 * 1024`. Validator, handler, trần ở `src/BE/Core/CoreAndSkill.Core.Application/ListViews/`. Test qua HTTP `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/ListViews/ListViewsEndpointTests.cs`; test trên PostgreSQL thật `ListViewsEndpointDatabaseTests.cs` cùng thư mục (`RequiresDocker`) | — |
> | ✅ FE (đọc mã 2026-11-10): lớp gọi hai endpoint `src/FE/src/app/core/list/list-views.service.ts`, chuỗi `export class ListViewsService {` — tắt toast lỗi, trả `document` nguyên văn; adapter `src/FE/src/app/shared/components/view-manager/list-view-store.ts`, chuỗi `export function listViewStore(` — bọc lớp gọi thành `ViewStore`, đọc tài liệu lạ thành `null`. Test cạnh mỗi tệp: `list-views.service.spec.ts`, `list-view-store.spec.ts`. Chưa màn nào gọi: `grep -rl -e 'ListViewsService' -e 'listViewStore' src/FE/src/app/platform` không in gì | Màn danh sách đầu tiên đặt khoá danh sách và nối `listViewStore` — `frontend-expert`, pha 6 (ADR-0134 *Việc thi công* 4, phần còn lại) |
> | ✅ Số trong `document` (đọc mã 2026-11-11): validator `src/BE/Core/CoreAndSkill.Core.Application/ListViews/SaveUserListViewCommandValidator.cs`, chuỗi `HasNumberOutsideTheRange`, hằng `MaxNumberTextLength = 32` và `MaxExponentMagnitude = 324`; đọc từng token bằng `Utf8JsonReader`, số lấy từ `ValueSpan` — văn bản gốc, không qua `double`; phần mũ so theo số chữ số sau khi bỏ số 0 đầu nên không tràn kiểu. Số ngoài miền ra 400 `CORE.VALIDATION.FAILED`, `fieldErrors["Document"]` mã `CORE.VALIDATION.FORMAT`, không `messageParams`. Test: bảng ví dụ ở §2 qua HTTP — `ListViewsEndpointTests.cs`, chuỗi `Put_ANumberOutOfTheRange_Is400_FieldErrorFormat_WithoutMessageParams_AndWritesNothing` và `Put_ANumberInTheRange_Is200_AndIsWritten`; trên PostgreSQL thật — `ListViewsEndpointDatabaseTests.cs`, chuỗi `Premise_PostgresJsonb_AcceptsTheNumbersAtTheEdgeOfTheRange_AndRejectsExponentsOfAMillion_With22003` và `Put_ANumberOutOfTheRange_Is400_Format_NotA500_AndWritesNothing`; đơn vị — `src/BE/Tests/CoreAndSkill.Core.UnitTests/ListViews/ListViewNumberValidatorTests.cs`, chuỗi `ANumberOutOfTheRange_IsRejected_WithFormat_AndNoParams`. Chưa có test nào ghim định dạng số `GET` trả (đoạn dưới bảng ví dụ ở §2) | — |
> | ✅ Độ sâu của `document` (đọc mã 2026-11-11): hằng `src/BE/Core/CoreAndSkill.Core.Application/ListViews/ListViewLimits.cs`, chuỗi `MaxDocumentDepth = 16`; validator `SaveUserListViewCommandValidator.cs`, chuỗi `MeasureDepth` — đếm lặp bằng `Utf8JsonReader` (mở đối tượng/mảng +1, đóng −1, giữ max), luật `.Must` đặt sau luật số. Tài liệu sâu quá 16 ra 400 `CORE.VALIDATION.FAILED`, `fieldErrors["Document"]` mã `CORE.VALIDATION.FORMAT`, không `messageParams`, không ghi gì; tài liệu sâu sát giới hạn của bộ đọc thân (mảng 30, đối tượng 31) cũng ra 400 thay vì ghi rồi 500. Test: `ListViewsEndpointTests.cs`, chuỗi `Put_ADocumentAtTheDepthCap_Is200_AndReadsBackWith200`, `Put_ADocumentOneLevelOverTheDepthCap_Is400_FieldErrorFormat_WithoutMessageParams_AndWritesNothing` và `Put_ADocumentThatWasWritten_CanBeReadBackWith200`; trên PostgreSQL thật `ListViewsEndpointDatabaseTests.cs`, chuỗi `Put_ADocumentAtTheDepthCap_IsStored_AndReadsBackEquivalent` và `Put_ADocumentOneLevelOverTheDepthCap_Is400_Format_NotA500_AndWritesNothing`; đơn vị `src/BE/Tests/CoreAndSkill.Core.UnitTests/ListViews/ListViewDepthValidatorTests.cs`, chuỗi `MeasureDepth_KeepsTheMaximum_NotTheDepthOfTheFirstOrLastBranch` | — |
> | ✅ UTF-8 của `document` (đọc mã 2026-11-11): validator `src/BE/Core/CoreAndSkill.Core.Application/ListViews/SaveUserListViewCommandValidator.cs`, chuỗi `IsValidUtf8` — `Utf8.IsValid` trên byte thô lấy bằng `JsonMarshal.GetRawUtf8Value`, luật `.Must` đặt ngay sau luật `JsonValueKind.Object` và trước mọi `GetRawText()` (bộ đọc thân bind được `JsonElement` mang byte hỏng, `GetRawText()` thì ném `InvalidOperationException` ⇒ 500). Byte hỏng ra 400 `CORE.VALIDATION.FAILED`, `fieldErrors["Document"]` mã `CORE.VALIDATION.FORMAT`, không `messageParams`, không ghi gì. Test: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/ListViews/ListViewsEndpointTests.cs`, chuỗi `Put_ADocumentWithBytesThatAreNotValidUtf8_Is400_FieldErrorFormat_WithoutMessageParams_AndWritesNothing` (thân dựng bằng `ByteArrayContent`: `0xFF`, `0xC0 0x80`); đơn vị `src/BE/Tests/CoreAndSkill.Core.UnitTests/ListViews/ListViewUtf8ValidatorTests.cs`, chuỗi `ABytePayloadThatIsNotValidUtf8_IsRejected_WithFormat_AndNoParams_AndDoesNotThrow` | — |
> | ✅ Mã hoá của thân ở §2 (đo 2026-11-11, phiên chính báo): byte hỏng ở trường thừa ngoài `document` → 200, ghi đúng `document`; BOM UTF-8 đầu thân được nhận; hai BOM → 400 không `fieldErrors`; `charset=utf-16` hợp lệ được nhận. Test qua HTTP: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/ListViews/ListViewsRawBodyEndpointTests.cs`, chuỗi `Put_InvalidUtf8OutsideTheDocument_IsNeverA5xx_AndWhatIsStoredIsTheDocumentSent`, `Put_ABodyThatStartsWithAUtf8Bom_IsNeverA5xx_AndWhatIsStoredIsTheDocumentSent`, `Put_TwoBomsInARow_Is400_NotA500_AndWritesNothing`, `Put_ADocumentSentAsUtf16_WithTheMatchingCharset_IsAccepted_AndComesBackWhole`; trên PostgreSQL thật — `ListViewsUtf8DatabaseTests.cs` cùng thư mục, chuỗi `Put_InvalidUtf8InAnExtraPropertyOutsideTheDocument_IsNeverA5xx_AndTheRowHoldsTheDocumentSent`. ⚠️ Chỉ ca UTF-16 được ghim đúng kết quả card nói; ba ca kia test ghim điều yếu hơn — không 5xx, nhận thì ghi đúng `document`, hai BOM thì 400 mà không soi `fieldErrors` —, nên đổi sang từ chối vẫn xanh. Hai hàng cuối của đoạn — đọc mã 2026-11-11, neo ở hàng *Hai đường của bộ đọc thân* đầu [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md); cùng tệp test, chuỗi `Put_MalformedUtf16Body_WithTheMatchingCharset_Is400_NotA500_AndWritesNothing` và `Put_ADeclaredCharsetOrMediaTypeTheBodyReaderDoesNotSupport_ReturnsTheEnvelope_NotAFrameworkProblemDocument`. `ListViewsRawBodyEndpointTests` xanh — kiến trúc sư chạy 2026-11-11; `ListViewsUtf8DatabaseTests` (`RequiresDocker`) chưa chạy trong lượt này | — |

>
> Bảng: [`../database/schema-core.md`](../database/schema-core.md) §9.9. Envelope và mã lỗi: [`README.md`](README.md).

Một **tài liệu** cho mỗi cặp *người dùng × danh sách*: chế độ xem đã lưu, chế độ xem mặc định, bố cục cột. BE giữ giá trị JSON của tài liệu — tương đương, không nguyên văn từng byte (§1) — và **không** đọc bên trong — hình dạng do adapter FE quyết (ADR-0134 quyết định 3).

---

## 1. `GET /api/v1/core/list-views/{listKey}`

**Status:** DRAFT
**Quyền:** `[AuthenticatedOnly("Chế độ xem của chính người gọi — định danh lấy từ phiên")]`

Đọc tài liệu của người gọi cho một danh sách.

### Request

| Tham số | Ở đâu | Ghi chú |
| --- | --- | --- |
| `listKey` | route | Khớp `^[a-z0-9]+([.-][a-z0-9]+)*$`, dài tối đa 100 ký tự. Quy ước `<khu>.<danh sách>` — ví dụ `core.users`. Không có tham số nào chỉ định người dùng |

### Response 200

```json
{
  "success": true,
  "data": {
    "listKey": "core.users",
    "document": {
      "views": [
        {
          "id": "v-01",
          "name": "Tài khoản đã khoá",
          "state": {
            "query": "",
            "filters": { "status": "locked" },
            "sort": { "active": "userName", "direction": "asc" },
            "columns": { "order": ["userName", "fullName", "email", "vaiTro", "trangThai", "createdAt"], "hidden": ["email"] },
            "pageSize": 20
          }
        }
      ],
      "defaultId": "standard"
    }
  },
  "error": null,
  "traceId": "3f0d2c1b9a8e7d6c5b4a39281706f5e4"
}
```

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `listKey` | string | Đúng khoá đã gọi |
| `document` | object \| null | `null` khi người gọi chưa lưu gì cho danh sách này — **200, không phải 404**. Có giá trị thì là tài liệu đã `PUT` lần cuối, **tương đương JSON** chứ không nguyên văn từng byte — đoạn dưới bảng |

**`jsonb` chuẩn hoá tài liệu.** Cột lưu là `jsonb`, nên `GET` trả bản PostgreSQL đã chuẩn hoá: khoá của mỗi đối tượng xếp lại theo độ dài rồi theo chữ cái, khoảng trắng bỏ, khoá lặp chỉ giữ giá trị sau cùng. Thứ tự phần tử trong mảng giữ nguyên — `columns.order` không đổi. Adapter không được dựa vào thứ tự khoá đối tượng hay so tài liệu theo văn bản. Test ghim: `Get_ReturnsTheJsonbNormalisedDocument_ArrayOrderKept_ObjectKeyOrderNotGuaranteed` ở `ListViewsEndpointDatabaseTests.cs`.

Ví dụ trên là hình dạng mà trang có quản lý chế độ xem lưu: `{ views, defaultId }` của `ViewData` — `src/FE/src/app/shared/components/view-manager/view-state.ts`, chuỗi `export interface ViewData<`; `listViewStore` không gửi `version`. Trang chỉ có cài đặt bảng thì lưu hình dạng khác. BE trả mọi hình dạng như nhau; adapter FE gặp hình dạng nó không nhận ra thì coi như `null` (ADR-0134 *Hệ quả tiêu cực*).

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `listKey` sai khuôn — `fieldErrors["ListKey"]` mã `CORE.VALIDATION.FORMAT`; quá 100 ký tự — mã `CORE.VALIDATION.MAX_LENGTH`, `messageParams` khoá `MaxLength` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.RATE_LIMIT.EXCEEDED` | Vượt giới hạn tần suất. Kèm header `Retry-After` |

---

## 2. `PUT /api/v1/core/list-views/{listKey}`

**Status:** DRAFT
**Quyền:** `[AuthenticatedOnly("Ghi chế độ xem của chính người gọi — định danh lấy từ phiên")]`

Thay **cả** tài liệu của người gọi cho một danh sách; chưa có thì tạo.

### Request

`listKey` ở route, cùng luật §1. Thân:

```json
{
  "document": {
    "views": [ { "id": "v-01", "name": "Tài khoản đã khoá", "state": { "query": "", "filters": { "status": "locked" }, "sort": { "active": "userName", "direction": "asc" } } } ],
    "defaultId": "v-01"
  }
}
```

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `document` | object | Bắt buộc, phải là **đối tượng** JSON — mảng, chuỗi, số hay `null` đều sai khuôn. Văn bản JSON của nó dài tối đa **65.536** ký tự. Không mang chuỗi thoát mà `jsonb` không lưu được — `\u0000`, surrogate lẻ. Mọi số trong nó nằm trong miền ở đoạn *Số trong `document`* dưới bảng. Lồng sâu tối đa **16** — đoạn *Độ sâu của `document`*. Ngoài năm điều đó BE không kiểm gì bên trong |

**Số trong `document`.** Mỗi số JSON ở bất kỳ đâu trong `document` — giá trị của một khoá hay phần tử của một mảng, ở mọi độ sâu — phải thoả **cả hai**:

1. **Văn bản** của số — đúng dãy ký tự của nó trong thân request, kể cả dấu `-`, phần thập phân và phần mũ — dài tối đa **32** ký tự.
2. **Phần mũ**, nếu có, có trị tuyệt đối tối đa **324**. Trị của phần mũ là số nguyên thập phân viết sau `e` hoặc `E` và dấu `+`/`-` nếu có; số 0 đứng đầu không tính — `1e+0324` có mũ 324. Phép so không được tràn kiểu: sau luật 1 phần mũ còn dài được tới 30 chữ số, quá trần `long`.

Không có luật nào khác về số: không giới hạn số chữ số có nghĩa ngoài luật 1, không làm tròn, không đổi văn bản của số trước khi lưu. Số vi phạm thì cả lần ghi bị từ chối — mục *Lỗi*, mã `CORE.VALIDATION.FORMAT` — và không gì được ghi.

| Số trong `document` | Kết quả | Vì sao |
| --- | --- | --- |
| `1e324`, `-1E-324`, `1e+0324` | Nhận | Mũ đúng trần; số 0 đầu của mũ không tính |
| `1e325`, `-1e-325` | 400 | Mũ quá trần |
| `5e-324`, `-1.7976931348623157e+308`, `-0.0000012345678901234567` | Nhận | Ba dạng số JavaScript in ra: mũ nhỏ nhất, trị lớn nhất, dạng thập phân dài nhất |
| `0.123456789012345678901234567890` — 32 ký tự | Nhận | Đúng trần độ dài |
| `0.1234567890123456789012345678901` — 33 ký tự | 400 | Quá trần độ dài |
| `1e000000000000000000000000000325` — 32 ký tự | 400 | Mũ 325; phép so không bị số 0 đầu đánh lừa |
| `1e999999999999999999999999999999` — 32 ký tự | 400 | Mũ 30 chữ số; phép so không tràn |
| `{"a":[1,{"b":1e999999}]}` | 400 | Số nằm sâu trong mảng vẫn bị kiểm |

Vì sao miền này: mọi số `double` hữu hạn mà `JSON.stringify` của JavaScript in ra đều lọt — tối đa 17 chữ số có nghĩa, mũ từ -324 tới 308, văn bản không quá 25 ký tự —, và miền nằm gọn trong miền `numeric` mà `jsonb` dùng cho số: số trong miền có vài trăm chữ số là cùng, so với trần 131.072 chữ số trước dấu thập phân và 16.383 chữ số sau của `numeric`. Miền chặt hơn PostgreSQL **có chủ đích**: miền đúng của PostgreSQL tính theo thang và trọng số bên trong của `numeric`, không theo văn bản; chép đúng nó vào validator là buộc validator vào chi tiết lưu trữ của một bản PostgreSQL. Cái giá: một client không phải trình duyệt gửi số dài hơn 32 ký tự nhận 400 dù PostgreSQL lưu được (dòng 2026-11-11 *Số trong tài liệu chế độ xem* ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)).

`GET` trả số theo cách `jsonb` in `numeric`: không ký hiệu mũ — `1e2` về thành `100`, `1e324` về thành 325 chữ số. Giá trị tương đương JSON với bản đã gửi (§1); văn bản thì không. Chưa test nào ghim.

**Độ sâu của `document`.** Độ sâu là số đối tượng và mảng lồng nhau trên nhánh sâu nhất, tính cả chính `document`; chuỗi, số, `true`, `false`, `null` không tính. `document` sâu tối đa **16**. Sâu hơn thì cả lần ghi bị từ chối — mục *Lỗi*, mã `CORE.VALIDATION.FORMAT`, không `messageParams` — và không gì được ghi.

| `document` | Độ sâu | Kết quả |
| --- | --- | --- |
| `{}` | 1 | Nhận |
| `{"a":[1,{"b":"x"}]}` | 3 | Nhận |
| Ví dụ ở §1 — `document` → `views` → phần tử → `state` → `columns` → `order` | 6 | Nhận |
| `{"a":` + 15 dấu `[` + `1` + 15 dấu `]` + `}` | 16 | Nhận — đúng trần |
| `{"a":` + 16 dấu `[` + `1` + 16 dấu `]` + `}` | 17 | 400 |

Vì sao 16: tài liệu FE ghi hôm nay sâu nhiều nhất 6 — ví dụ ở §1 —, và trần phải nằm dưới mức bộ ghi JSON của MVC chịu được khi `document` đã bọc trong `data` của envelope, để tài liệu nào được nhận cũng trả lại được ở cả `PUT` lẫn `GET`. Trần thấp hơn hẳn mức đó có chủ đích: nâng trần sau này không làm hỏng tài liệu đã lưu, hạ trần thì có.

Thân lồng sâu tới mức bộ đọc thân request của MVC từ chối thì validator không chạy: 400 `CORE.VALIDATION.FAILED` không `fieldErrors` — mục *Lỗi*.

**Mã hoá của thân.** Thân là JSON. Những gì dưới đây xảy ra ở bộ đọc thân, trước validator — trừ byte hỏng **trong** `document`, đã nói ở mục *Lỗi*:

| Thân | Kết quả |
| --- | --- |
| UTF-8, có hay không có BOM UTF-8 (`EF BB BF`) ở đầu | Nhận; BOM bị bỏ, `document` ghi đúng bản đã gửi |
| Hai BOM UTF-8 liền nhau ở đầu | 400 `CORE.VALIDATION.FAILED`, không `fieldErrors` — thân không đọc được; không ghi gì |
| BOM nằm giữa một chuỗi trong `document` | Là ký tự U+FEFF hợp lệ — nhận, trả lại nguyên |
| `Content-Type: application/json; charset=utf-16`, thân UTF-16 hợp lệ | Nhận; bộ đọc chuyển mã về UTF-8 trước validator, `document` trả lại nguyên |
| Byte không phải UTF-8 hợp lệ ở trường thừa **ngoài** `document` — giá trị hay tên của trường lạ, trước hay sau `document`, lồng trong trường thừa | **200.** Trường thừa bị bỏ qua; `document` ghi đúng bản đã gửi |
| `charset=utf-16` mà thân không giải mã được — surrogate lẻ, số byte lẻ | 400 `CORE.VALIDATION.FAILED`, không `fieldErrors`; không ghi gì |
| Media type không phải JSON, hay `charset` bộ đọc không nhận — `latin1`, `utf-32`, tên bịa | 400 `CORE.VALIDATION.FAILED`, không `fieldErrors`, mang envelope — không 415; không ghi gì |

Hai hàng cuối là hai đường của bộ đọc thân, áp cho mọi endpoint nhận JSON: [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §2.4, hàng `IExceptionHandler` và hàng `ModelBindingProblemFactory`.

Muốn xoá hết chế độ xem thì gửi tài liệu rỗng theo hình dạng của trang, ví dụ `{ "views": [], "defaultId": null }`. Không có endpoint xoá.

### Response 200

Cùng hình dạng `data` với §1, `document` là đúng tài liệu vừa gửi — chưa qua chuẩn hoá của `jsonb`. `GET` sau đó trả bản đã chuẩn hoá, tương đương JSON với bản này (§1).

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.LIST_VIEW.LIMIT_REACHED` | `BusinessRule` | 422 | Người gọi đã có tài liệu cho **100** khoá danh sách và khoá này là khoá mới. Ghi đè một khoá đã có không bao giờ ra mã này. `messageParams` khoá `MaxLists`. Trần **mềm** — ghi chú cuối mục |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `listKey` sai như §1. `document` vắng hay `null` — `fieldErrors["Document"]` mã `CORE.VALIDATION.REQUIRED`; không phải đối tượng — mã `CORE.VALIDATION.FORMAT`; mang byte không phải UTF-8 hợp lệ trong chuỗi (`0xFF`, NUL viết dài `0xC0 0x80`) — mã `CORE.VALIDATION.FORMAT`, không `messageParams`, đứng ngay sau luật *không phải đối tượng* và trước mọi phép đọc văn bản của `document`; dài quá 65.536 ký tự — mã `CORE.VALIDATION.MAX_LENGTH`, `messageParams` khoá `MaxLength`; mang chuỗi thoát mà `jsonb` không lưu được (`\u0000`, surrogate lẻ) — mã `CORE.VALIDATION.FORMAT`, như khi không phải đối tượng; mang một số ngoài miền ở đoạn *Số trong `document`* — mã `CORE.VALIDATION.FORMAT`, không `messageParams`; lồng sâu quá 16 — mã `CORE.VALIDATION.FORMAT`, không `messageParams`. Không mã mới: tệp dịch FE đã có khoá `loi.CORE.VALIDATION.FORMAT`. Thân lồng sâu tới mức bộ đọc thân request của MVC từ chối — 400 `CORE.VALIDATION.FAILED` **không** `fieldErrors`, như mọi thân không đọc được ([`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §2.4, hàng `ModelBindingProblemFactory`); chỉ tài liệu sâu xa quá trần 16 mới gặp. Cũng 400 không `fieldErrors`: hai BOM liền nhau ở đầu thân, thân không giải mã được theo `charset` khai, media type hay `charset` không hỗ trợ — §2, đoạn *Mã hoá của thân* |
| `CORE.FILE.TOO_LARGE` | Thân request lớn hơn **200.704** byte — trần transport của `PUT`, chỉ chạm khi tài liệu chắc chắn đã quá trần ký tự. HTTP 400, định nghĩa mã ở [`files.md`](files.md) §1. Mã sai ngữ cảnh, và `messageParams.MaxBytes` là trần **tải tệp**, không phải trần này: Kestrel trả 413, `CoreExceptionHandler` đổi mọi 413 thành mã của tệp — `src/BE/Core/CoreAndSkill.Core.Web/ExceptionHandling/CoreExceptionHandler.cs`, chuỗi `FileErrors.TooLarge.WithParams(("MaxBytes"`. Đọc mã 2026-11-10; **chưa test nào chứng minh** — TestServer không ép trần. Client không gửi tài liệu dài hơn trần ký tự thì không gặp |
| `CORE.CONCURRENCY.CONFLICT` | Hai lần ghi **đầu tiên** cho cùng khoá danh sách tới cùng lúc; lần thua không ghi gì. Ghi đè một tài liệu đã có thì không bao giờ ra mã này |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.RATE_LIMIT.EXCEEDED` | Vượt giới hạn tần suất. Kèm header `Retry-After` |

### Ghi chú

**Người ghi sau thắng.** Endpoint không nhận `version`. Hai tab cùng mở một danh sách: tab nào lưu sau thì tài liệu của nó đè tài liệu tab kia vừa lưu, và không có lỗi nào. Đây là cái giá đã chấp nhận ở ADR-0134 quyết định 4.

**Trần 100 khoá là trần mềm.** Phép đếm và lệnh ghi không khoá theo người dùng: hai lần ghi cùng lúc, mỗi lần một khoá **mới** khác nhau, cùng đọc thấy dưới trần và cùng ghi — người dùng có thể vượt trần vài khoá. Trần là chặn lạm dụng dung lượng, không phải luật nghiệp vụ, nên không khoá (dòng 2026-11-10 *Trần 100 khoá danh sách … là trần mềm* ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md)).

**Tài liệu đã ghi luôn đọc lại được.** `PUT` không bao giờ ghi rồi mới trả 5xx, `GET` không bao giờ 5xx vì một tài liệu đã ghi: trần độ sâu ở §2 giữ mọi tài liệu được nhận trong mức bộ ghi JSON của MVC, kể cả khi bọc trong `data`. Đổi `MaxDepth` của JSON MVC hay nâng trần phải giữ bất biến đó; ca `PUT` rồi `GET` ở đúng trần ghim nó — `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/ListViews/ListViewsEndpointTests.cs`, chuỗi `Put_ADocumentAtTheDepthCap_Is200_AndReadsBackWith200`; trên PostgreSQL thật — `ListViewsEndpointDatabaseTests.cs` cùng thư mục, chuỗi `Put_ADocumentAtTheDepthCap_IsStored_AndReadsBackEquivalent`.

**Không ghi nhật ký kiểm toán** — chế độ xem là trạng thái giao diện của một người (ADR-0134 quyết định 6).

**Không ai đọc chế độ xem của người khác** — kể cả quản trị đơn vị, kể cả tài khoản vận hành. Đơn vị lấy từ phiên như mọi bảng có `tenant_id`. Luật S32; bốn test ghim ở dòng S32 của [`../RULES-BE.md`](../RULES-BE.md).

**Chế độ xem chuẩn không đi qua endpoint này.** Chế độ xem "Tiêu chuẩn" khai trong mã của màn. `defaultId` được trỏ tới id chuẩn đó, và BE không kiểm `defaultId` trỏ vào đâu.
