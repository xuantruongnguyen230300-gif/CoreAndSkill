---
kind: luat
scope: core
verified: chua-doi-chieu
---

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Khối dưới là **chữ ký để dựng** cho [`fe-api-client.md`](fe-api-client.md) §6.2; **chưa có trong `src/FE`** hôm nay (đối chiếu 2026-11-10 — `core/http/retry.ts` không tồn tại, `thuLaiKhiLoiMang` không xuất hiện ở đâu dưới `src/FE`). Hai hằng timeout của §6.3 đã có thật nên rời tệp này — định nghĩa ở mã: `src/FE/src/app/core/http/timeout.ts`, chuỗi `export const TIMEOUT_XUAT_FILE = 120_000;` và chuỗi `export const TIMEOUT_MAC_DINH = 30_000;` (2026-11-17). Khối dưới là **khuôn để dựng khi có service đầu tiên cần nó**, không phải mã đang có sẵn để `import`.
>
> Tệp này không giữ câu luật nào. Luật áp khối — F52 — nằm ở tệp chính và có hiệu lực ngay.

# Huỷ, retry, timeout — phần chưa thi công

---

## 6.2 Retry — hàm dùng chung

```typescript
// core/http/retry.ts — CHƯA TỒN TẠI, xem banner đầu file
export function thuLaiKhiLoiMang<T>(soLan = 2) {
  return retry<T>({
    count: soLan,
    delay: (err: HttpErrorResponse, lan) =>
      err.status === 0 || err.status >= 500
        ? timer(300 * 2 ** lan)  // lùi theo cấp số nhân
        : throwError(() => err), // lỗi 4xx: hỏng do request, thử lại vô nghĩa
  });
}
```

Áp cho request nào, ở đâu: [`fe-api-client.md`](fe-api-client.md) §6.2, luật F52.
