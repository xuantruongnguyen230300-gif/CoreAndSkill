---
kind: luat
scope: core
verified: 2026-11-10
---

# 2026-11-10 — Spy đặt lên hàm hẹn giờ lúc đồng hồ giả đang chạy bị `restoreMocks` cài lại sau khi đồng hồ đã trả hàm thật

> Phát hiện khi chạy `ng test` trên máy dev trong đợt áp NXT Design ([ADR-0131](../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md)), ngay sau khi unit test FE chuyển sang Vitest ([ADR-0130](../adr/0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md)). Đối tượng: một ca của `src/FE/src/app/shared/components/toast/toast.component.spec.ts` và cấu hình `src/FE/vitest.config.ts`.
>
> Viết theo khuôn bốn phần ở [`README.md`](README.md).

---

## 1. Hiện tượng

Các ca chờ bằng `setTimeout` thật ở những tệp spec khác nhau đỏ vì quá hạn, chập chờn: lượt chạy này đỏ, lượt sau xanh. Hai ca được ghi lại: `toast luôn trên cùng: lớp nổi mở SAU khi toast đã hiện cũng không che nó` ở `toast.component.spec.ts`, và `mở rồi VẪN mở: popup nằm trong lớp phủ CDK, qua các lượt vẽ và lượt chờ` ở `src/FE/src/app/shared/components/combobox/combobox.component.spec.ts`. Không ca nào trong hai ca đó tự bật đồng hồ giả.

Các lượt đỏ rơi vào lúc máy dev tải nặng, nên triệu chứng đọc như máy chậm. Cơ chế ở mục 2 phụ thuộc thứ tự chạy, không phụ thuộc tải.

## 2. Nguyên nhân gốc

**Cơ chế.** Một ca của toast cần khẳng định *không có bộ hẹn giờ tự tắt nào được đặt*. Nó bật đồng hồ giả bằng `vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })` rồi đặt `vi.spyOn(globalThis, 'setTimeout')` để đếm lời gọi. Ba thứ cộng lại:

1. **Spy ghi nhớ hàm nó bọc làm bản gốc.** Đặt sau `vi.useFakeTimers`, hàm nó bọc là `setTimeout` **giả**.
2. **`vi.useRealTimers()` ở `afterEach` trả `setTimeout` thật lên `globalThis`** — nhưng spy vẫn nằm trong sổ mock của Vitest, và nó không biết hàm dưới nó đã bị thay.
3. **`restoreMocks: true` của `src/FE/vitest.config.ts` gọi `restoreAllMocks` trước mỗi ca kế tiếp.** Spy trả lại "bản gốc" của nó lên `globalThis` — tức là hàm giả, sau khi đồng hồ giả đã gỡ. Từ đó mọi `setTimeout` đi vào một đồng hồ không còn ai đẩy, và không callback nào chạy.

Hàm giả không dừng ở tệp đó: builder `@angular/build:unit-test` chạy mọi tệp spec trong một ngữ cảnh — gói `@angular/build`, tệp `plugins.js` của runner vitest, chuỗi `isolate: false` — nên nó sống sang mọi tệp chạy sau. `sequence.shuffle` xáo thứ tự tệp và thứ tự ca, nên ca nào nằm sau ca hỏng đổi theo từng lượt: hiện tượng chập chờn, và ca đỏ thuộc tệp khác với tệp gây lỗi.

**Vì sao không ai thấy sớm hơn.**

- Ca gây lỗi tự nó **xanh**. Thứ đỏ là ca khác, tệp khác, theo thứ tự ngẫu nhiên — không thông báo lỗi nào trỏ về chỗ đặt spy.
- Bảng đổi API của ADR-0130 nói spy của `vi.spyOn` sống tới khi được gỡ, và `restoreMocks` gỡ nó trước mỗi ca. Đúng với mọi spy — trừ spy mà "bản gốc" của nó chỉ đúng trong lúc đồng hồ giả đang chạy. Không tài liệu nào của repo nêu tương tác giữa `restoreMocks` và đồng hồ giả.
- Không cổng nào quét spec tìm spy trên hàm toàn cục.

## 3. Cách vá

| Phần | Làm gì | Vá gốc hay triệu chứng |
| --- | --- | --- |
| Ca của toast | Bỏ `vi.spyOn`. Ca bọc tay `globalThis.setTimeout` để đếm lời gọi, rồi trả lại đúng hàm cũ trong `finally` — không qua sổ mock, nên `restoreAllMocks` không còn gì để cài lại: `toast.component.spec.ts`, ca `thoiGianTuTatMs là null → không đặt bộ hẹn giờ nào cho toast đó`, chuỗi `globalThis.setTimeout = settimeoutGia;` | Vá gốc cho ca này |
| Lớp lỗi | Luật **F72** ở [`../RULES-FE.md`](../RULES-FE.md): tệp spec bật đồng hồ giả không đặt spy lên hàm hẹn giờ toàn cục | Chặn lớp lỗi bằng review; chưa có cổng máy — mục 4 |

Không đổi `restoreMocks`, không đổi `isolate`: cả hai là lựa chọn của ADR-0130 và của builder, và lỗi nằm ở chỗ đặt spy chứ không ở hai tuỳ chọn đó. Tắt `restoreMocks` đổi lỗi này lấy lỗi spy rò sang ca sau — đúng lý do ADR-0130 bật nó.

## 4. Cổng nào lẽ ra phải bắt

**Một phép dò văn bản trên tệp spec:** tệp nào gọi `vi.useFakeTimers` mà có `vi.spyOn` lên `setTimeout`, `setInterval`, `requestAnimationFrame`, `performance.now` hay hàm `clear*`, `cancel*` đi kèm, trên `globalThis`, `window`, `self` — đỏ. Lệnh và phạm vi ở ô *Ép bằng gì* của F72. Lệnh chạy thử 2026-11-10 trên một tệp vi phạm giả đặt ngoài repo: in đúng dòng spy, bỏ qua dòng chú thích và tệp không bật đồng hồ giả; trên `src/FE` sau bản vá không in gì.

Phép dò chưa thành cổng: luật mới gặp **một** vi phạm thật, và [ADR-0114](../adr/0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md) chỉ dựng cổng khi vi phạm lặp lại. Tới lúc đó F72 mang `🕳️`, `core-reviewer` canh spec dưới `core-paths` bằng lệnh tự rà.

Áp phép thử ở [`README.md`](README.md) §8:

- **Quay ngược thời gian thì có bắt được sự cố này không?** Có — ca của toast gọi `vi.useFakeTimers` qua hàm trợ giúp khai trong cùng tệp, và đặt `vi.spyOn(globalThis, 'setTimeout')` trên một dòng.
- **Có bắt được một sự cố khác cùng lớp không?** Một phần. Bắt spy lên hàm hẹn giờ khác trong cùng điều kiện. Không bắt: spy qua biến bí danh, đối số viết xuống dòng, đồng hồ giả bật từ hàm trợ giúp ở tệp khác, và lớp rộng hơn ở mục 5 — spy lên **bất kỳ** hàm toàn cục nào mà một công cụ khác thay tạm thời.

## 5. Bài học tổng quát

**Spy ghi nhớ hàm nó bọc vào đúng lúc nó được tạo; công cụ gỡ spy về sau trả lại đúng hàm đó, dù trạng thái toàn cục đã đổi giữa chừng.** Bất kỳ thứ gì thay tạm một hàm toàn cục rồi tự trả lại — đồng hồ giả, một polyfill nạp trong ca, một hàm trợ giúp test tự vá `window` — đặt dưới một spy là tạo ra hai cơ chế khôi phục không biết nhau. Cơ chế chạy sau thắng, và nó trả lại bản tạm.

Hai hệ quả:

1. Khi một tuỳ chọn khôi phục toàn cục (`restoreMocks`) chạy **trước** ca chứ không sau, mọi thứ một ca để lại chỉ bị phát hiện ở ca kế tiếp — ca của người khác.
2. Trình chạy không cô lập tệp biến một lỗi dọn dẹp cục bộ thành lỗi của cả bộ test. Ca đỏ không còn chỉ đường về chỗ hỏng; tìm ra phải đi từ cơ chế, không từ thông báo lỗi.
