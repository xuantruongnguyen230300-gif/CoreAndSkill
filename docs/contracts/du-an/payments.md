---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Giao dịch thu (module `trung-tam`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-21, khối M10, M11). Mọi card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Các action khớp route §1–§3 nằm trong controller của khoản phải thu: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/ReceivablesController.cs`, chuỗi `private const string ReceivablesRoute = TrungTamRoutes.V1 + "/receivables";` — action `GetPayments`, `RecordPayment`, `CancelPayment`. Không có action sửa giao dịch. Build sạch theo bàn giao — kiến trúc sư không build lại | Người dùng áp `0011`, `0012` của `database/scripts/modules/trung-tam/` như [`receivables.md`](receivables.md), gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Thân request, response, bảng lỗi viết từ mã: DTO `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Receivables/ReceivableDto.cs`, chuỗi `public sealed record PaymentDto(`; handler `ReceivablePaymentCommandHandlers.cs` cùng thư mục, chuỗi `internal sealed class CancelPaymentCommandHandler(`; luật ô `ReceivableFieldRules.cs` cùng thư mục, chuỗi `ManualSourceRules<T>(`; mã lỗi `ReceivableErrors.cs` cùng thư mục, chuỗi `"TRUNGTAM.PAYMENT.AMOUNT_EXCEEDS_REMAINING"`; chặn hai lượt ghi tiền đồng thời `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Receivables/EfReceivableRepository.cs`, chuỗi `=> db.Entry(receivable).Property(r => r.UpdatedAt).IsModified = true;`. 409 khi hai lượt ghi đồng thời, nhật ký cùng giao dịch với thao tác: **chưa đo** — module chưa có test tích hợp (ADR-0167 quyết định 8) | Gọi thử thật trên database đã áp script; test tích hợp của module khi chỗ đặt fixture được quyết |
> | Cột ngân hàng `external_txn_id`, `raw_payload` có ở bảng — script `0012` —, **chưa có lối ghi**: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Domain/Receivables/Payment.cs`, chuỗi `public string? ExternalTxnId { get; private set; }`, không lệnh nào gán. Kiểm: `grep -rn "ExternalTxnId =" src/BE/Modules --include=*.cs` — PASS khi rỗng. Vì vậy `externalTxnId` ở §1 luôn `null` và `TRUNGTAM.PAYMENT.NOT_CANCELLABLE` ở §3 chưa xảy ra được | Giai đoạn nhận thanh toán ngân hàng (HP-US-05) — đầu API riêng, ADR của Q-28 (ADR-0167 quyết định 9) |
>
> Nghiệp vụ: [`../../../spec/trung-tam-day-them/hoc-phi/business-rules.md`](../../../spec/trung-tam-day-them/hoc-phi/business-rules.md). Khoản phải thu, `paid` / `remaining` / `status` suy ra, đánh dấu đã thanh toán, mã nhật ký: [`receivables.md`](receivables.md). Envelope, khuôn card, bảo mật chung: [`../README.md`](../README.md).

Một **giao dịch thu** là một lần nhận tiền cho một khoản phải thu (HP-BR-05, HP-BR-07). Giao dịch **không sửa được** — huỷ rồi ghi lại; `trung-tam.payments` không có khoá `update`. Huỷ là xoá mềm: giao dịch thôi tính vào tổng đã thu, `paid`, `remaining`, `status` của khoản ở [`receivables.md`](receivables.md) tính lại ngay. Đường dẫn lồng dưới khoản: `{id}` là `id` **khoản**.

Mọi lệnh ghi của card này chạm dòng khoản, nên đổi `version` của khoản và chặn lượt ghi tiền đồng thời trên cùng khoản bằng 409 — [`../../wiki-core/be/06-concurrency-control.md`](../../wiki-core/be/06-concurrency-control.md) §3. Không lệnh nào nhận `version` từ request. `messageParams` mang khoá PascalCase, giá trị chuỗi — như [`receivables.md`](receivables.md).

---

## 1. `GET /api/v1/trung-tam/receivables/{id}/payments`

**Status:** DRAFT
**Quyền:** `trung-tam.payments.read`

Các giao dịch thu **chưa huỷ** của một khoản — lịch sử thu ở chi tiết khoản (HP-AC-02.5).

### Request

Không có tham số ngoài `{id}` — `id` khoản — trên đường dẫn.

### Response 200

```json
{
  "success": true,
  "data": [
    {
      "id": "0193a7c0-2f1e-7d30-8b41-4c6e8a0b2d15",
      "amount": 300000,
      "paidAt": "2026-09-15T17:00:00+00:00",
      "paidDate": "2026-09-16",
      "source": "cash",
      "externalTxnId": null,
      "note": null,
      "recordedBy": "ketoan.lan",
      "createdAt": "2026-09-16T03:12:40+00:00"
    }
  ],
  "error": null,
  "traceId": "e6a0c4f8b2d14e91a5c7e9b1d3f5a7c9"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `data` | array | **Không** phân trang, không trần. Mới nhất trước: `paidAt` giảm dần, rồi `createdAt`, rồi `id`, cùng giảm dần. `[]` khi khoản chưa có giao dịch. Giao dịch đã huỷ không có — chỉ còn ở nhật ký (HP-AC-02.6) |
| `id` | string (uuid) | Gửi ở `{paymentId}` của §3 |
| `amount` | number | Đồng, số nguyên, lớn hơn 0 |
| `paidAt` | string | Thời điểm thu, ISO 8601 UTC. Ghi tay ở §2: 00:00 giờ `+07:00` của `paidDate` |
| `paidDate` | string | Ngày thu `YYYY-MM-DD` theo giờ `+07:00` — FE **hiện trường này**, không tự đổi `paidAt` theo múi giờ trình duyệt |
| `source` | string | `cash` · `bank_transfer` · `adjustment`. Nhãn *Tiền mặt*, *Chuyển khoản ngân hàng*, *Điều chỉnh thủ công* do FE dựng (HP-BR-07) |
| `externalTxnId` | string \| null | Mã giao dịch ngoài của giao dịch nhận từ ngân hàng. Hôm nay luôn `null` — bảng đầu tệp. Có giá trị thì FE ẩn nút Huỷ |
| `note` | string \| null | Ghi chú khi ghi nhận (§2), hay lý do đánh dấu với `adjustment` ([`receivables.md`](receivables.md) §9). **Không** chứa lý do huỷ |
| `recordedBy` | string \| null | Tên đăng nhập người ghi, tại thời điểm ghi |
| `createdAt` | string \| null | Thời điểm ghi vào hệ thống |

Dữ liệu gốc ngân hàng (`raw_payload`) không đi trên dây.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.RECEIVABLE.NOT_FOUND` | `NotFound` | 404 | Không có khoản `{id}` trong trung tâm này, hay khoản đã xoá |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.payments.read` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid — route mang ràng buộc `{id:guid}`. Bug của FE |

### Ghi chú

**Quyền xem giao dịch tách khỏi quyền xem khoản.** Tài khoản có `trung-tam.receivables.read` mà không có `trung-tam.payments.read` thấy `paid`, `paymentCount` của khoản nhưng nhận 403 ở đây — FE ẩn khối lịch sử thu. Chiều ngược lại — có `payments.read`, không có `receivables.read` — đọc được giao dịch nhưng không đọc được khoản.

**Phép kiểm khoản ở đây chỉ đọc bảng khoản**, không nối ghi danh, học sinh, lớp như [`receivables.md`](receivables.md) §5. Khoản mà đối tượng nối đã xoá trả 404 ở đó nhưng vẫn liệt kê được giao dịch ở đây.

---

## 2. `POST /api/v1/trung-tam/receivables/{id}/payments`

**Status:** DRAFT
**Quyền:** `trung-tam.payments.create`

*Ghi nhận thu tiền* — ghi tay một giao dịch `cash` hay `bank_transfer` cho khoản `{id}` (HP-US-02).

### Request

```json
{ "amount": 300000, "paidDate": "2026-09-16", "source": "cash", "note": null }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `amount` | ✔ | Đồng, số nguyên, **lớn hơn 0**, tối đa `999999999999999999` (CH-BR-01). Không vượt `remaining` hiện tại của khoản (HP-BR-08, Q-11) |
| `paidDate` | ✔ | Ngày thu `YYYY-MM-DD`, hiểu theo giờ `+07:00` |
| `source` | ✔ | `cash` hay `bank_transfer`, so đúng chữ. `bank_transfer` ở đây là chuyển khoản **ghi tay** sau khi đối chiếu sao kê (HP-BR-07). `adjustment` **không** nhận — chỉ [`receivables.md`](receivables.md) §9 sinh ra nó |
| `note` | ✘ | Tối đa 500 ký tự, đếm trước khi cắt khoảng trắng. Lưu đã cắt; rỗng sau khi cắt thì lưu `null` |

### Response 201

```json
{
  "success": true,
  "data": { "paymentId": "0193a7c0-2f1e-7d30-8b41-4c6e8a0b2d15", "status": "partial", "paid": 300000, "remaining": 500000 },
  "error": null,
  "traceId": "f7b1d5a9c3e24f60b6d8f0a2c4e6b8d0"
}
```

Kèm header `Location: /api/v1/trung-tam/receivables/0193a6c1-3e2d-7f10-8a42-5c6e8f0a2b13/payments` — §1 của khoản; không có endpoint đọc một giao dịch theo `id`.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `paymentId` | string (uuid) | Giao dịch vừa ghi |
| `status` | string | Trạng thái **mới** của khoản — `partial` hay `paid` |
| `paid` · `remaining` | number | Tổng đã thu và còn nợ **mới** của khoản |

Đủ để dựng HP-TB-05 mà không tải lại khoản.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.RECEIVABLE.NOT_FOUND` | `NotFound` | 404 | Như §1 |
| `TRUNGTAM.PAYMENT.AMOUNT_EXCEEDS_REMAINING` | `BusinessRule` | 422 | `amount` lớn hơn `remaining` lúc kiểm (HP-AC-02.4). `messageParams`: `Remaining` — còn nợ tối đa được ghi; `"0"` khi khoản đã đóng đủ, nên mọi số tiền đều vượt. Lỗi gốc: FE gắn vào ô Số tiền theo mã |

Lỗi dữ liệu khác nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED`. Mỗi khoá mang đúng một mã:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Amount` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `null` |
| `Amount` | `CORE.VALIDATION.FORMAT` | — | `0`, âm, có phần lẻ, hay quá trần (HP-AC-02.3) |
| `PaidDate` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `null` |
| `Source` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng |
| `Source` | `CORE.VALIDATION.FORMAT` | — | Có chữ nhưng không phải `cash`, `bank_transfer` — kể cả `adjustment`, `Cash` |
| `Note` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` | Quá 500 ký tự |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được — JSON hỏng, thân rỗng, `paidDate` không đúng khuôn `YYYY-MM-DD`, `amount` không đọc được thành số — cũng ra mã này nhưng **không** kèm `fieldErrors` ([`../../quy-uoc/be-api-controller.md`](../../quy-uoc/be-api-controller.md) §2.4) |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.payments.create` |
| `CORE.CONCURRENCY.CONFLICT` | Một lệnh ghi tiền khác trên cùng khoản — ghi nhận, huỷ, đánh dấu, sửa số phải thu, xoá khoản — commit sau khi lượt này đọc khoản. Không ghi gì. FE tải lại khoản để thấy `remaining` mới rồi cho người dùng ghi lại |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §1 |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; khoản không có → 404; vượt còn nợ → 422; ghi đồng thời → 409, phát hiện lúc ghi.

**Hai người cùng thu một khoản.** Không ai vượt được `remaining`: lượt commit sau nhận 409 thay vì cùng ghi — dòng khoản là điểm khoá chung của mọi lệnh ghi tiền. Chưa đo.

**`paidDate` không bị chặn theo thời gian.** BE không so với hôm nay, không so với `billingMonth` của khoản: ngày tương lai hay trước tháng học phí đều được ghi. Spec chưa nói ca này.

**Không có thao tác sửa.** Ghi sai thì huỷ ở §3 rồi ghi lại.

Thông báo spec ứng với mã: thành công — HP-TB-05; `CORE.VALIDATION.FORMAT` ở `Amount` — CH-TB-07; `AMOUNT_EXCEEDS_REMAINING` — HP-TB-09.

---

## 3. `POST /api/v1/trung-tam/receivables/{id}/payments/{paymentId}/cancel`

**Status:** DRAFT
**Quyền:** `trung-tam.payments.delete`

Huỷ một giao dịch thu ghi nhầm (xoá mềm), bắt buộc lý do (HP-BR-09, Q-10). `POST …/cancel` thay cho `DELETE` vì thao tác mang thân.

### Request

```json
{ "reason": "Ghi nhầm khoản của học sinh khác" }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `reason` | ✔ | Tối đa 500 ký tự, đếm trước khi cắt khoảng trắng |

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "a1c5e9b3d7f24a86c0e2b4d6f8a0c2e4" }
```

`data` là `null`: FE gọi lại [`receivables.md`](receivables.md) §5 và §1 của card này để thấy khoản tính lại.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.RECEIVABLE.NOT_FOUND` | `NotFound` | 404 | Như §1 |
| `TRUNGTAM.PAYMENT.NOT_FOUND` | `NotFound` | 404 | Không có giao dịch `{paymentId}` chưa huỷ thuộc **đúng** khoản `{id}` — không có, đã huỷ, hay thuộc khoản khác |
| `TRUNGTAM.PAYMENT.NOT_CANCELLABLE` | `BusinessRule` | 422 | Giao dịch có mã giao dịch ngoài — nhận từ ngân hàng. Hôm nay chưa xảy ra được — bảng đầu tệp |

Lỗi dữ liệu khác nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED`. Mỗi khoá mang đúng một mã:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Reason` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng (HP-AC-02.7) |
| `Reason` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` | Quá 500 ký tự |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được cũng ra mã này nhưng **không** kèm `fieldErrors` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.payments.delete` |
| `CORE.CONCURRENCY.CONFLICT` | Một lệnh ghi tiền khác trên cùng khoản commit trước — kể cả lượt huỷ cùng giao dịch này của người khác. Không ghi gì |
| `CORE.ROUTE.NOT_FOUND` | `{id}` hay `{paymentId}` không phải uuid |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; khoản không có → 404 `RECEIVABLE.NOT_FOUND`; giao dịch không có → 404 `PAYMENT.NOT_FOUND`; không huỷ được → 422; ghi đồng thời → 409, phát hiện lúc ghi. Hai mã 404 khác nhau: FE rẽ nhánh theo `code`.

**Huỷ được mọi giao dịch ghi tay** — `cash`, `bank_transfer` ghi tay (không có mã giao dịch ngoài), và `adjustment` do đánh dấu đã thanh toán sinh ra. Huỷ giao dịch điều chỉnh đưa khoản về `partial` hay `unpaid`.

**Lý do huỷ chỉ nằm ở nhật ký** — dòng `trung-tam.payment.cancel`, `afterValue.extra.reason` ([`receivables.md`](receivables.md) §10). Cột `note` của giao dịch giữ nguyên ghi chú lúc ghi nhận, không bị đè — đúng HP-BR-09, người dùng chốt 21/11/2026 (Q-39; HP-AC-02.9).

Thông báo spec ứng với mã: thành công — HP-TB-08; `CORE.VALIDATION.REQUIRED` ở `Reason` — HP-TB-04.
