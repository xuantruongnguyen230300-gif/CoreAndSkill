---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0135 — Endpoint xuất nhận `columns`: danh sách khoá cột theo thứ tự ghi vào tệp, mỗi khoá thuộc allowlist cột xuất của tài nguyên; vắng thì đủ cột mặc định; dòng nhật ký xuất ghi thêm các cột đã xuất

> **Trạng thái:** Đã chấp nhận (2026-11-10) · Sửa một phần bởi [ADR-0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) (2026-11-13)
>
> Chấp nhận theo uỷ quyền của dòng *Pha 5 của đợt NXT … cũng không dừng chờ duyệt* ngày 2026-11-10 ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md): người dùng duyệt gom ở báo cáo cuối, trước commit duy nhất của đợt; bác thì ADR này đổi thành `Đã loại bỏ (<ngày bác>)` và mã của nó gỡ trước commit.

## Bối cảnh

Pha 5 của [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) lập danh sách tính năng BE trong TK-D6. Người dùng chốt ngày 2026-11-10 rằng *xuất tệp* nằm trong phạm vi đó. Danh sách và phân loại: [`../wiki-core/be/trien-khai/06-nxt-pha-5-tinh-nang-be.md`](../wiki-core/be/trien-khai/06-nxt-pha-5-tinh-nang-be.md).

Đo ngày 2026-11-10, đọc tệp, không sửa:

- **NXT, bản chụp `nxt-2026-11-10`**, tệp `apps/docs/src/content/patterns/list-page.md`, mục *Xuất ra Excel*:
  - Xuất đúng những gì đang xem: theo tìm kiếm, bộ lọc, **cột đang hiện và thứ tự cột**, tất cả các trang.
  - Ngoại lệ: tệp xuất để nhập lại thì giữ đúng định dạng tệp mẫu, đủ mọi cột.
  - Cùng mục còn hai việc: *xuất riêng các hàng đã chọn* và *xuất nền cho danh sách lớn*.
- **Khuôn xuất hôm nay** — [`../contracts/exports.md`](../contracts/exports.md) §1: nhận cùng tham số lọc và sắp xếp với endpoint danh sách, cộng `format`. Không có tham số nào chọn cột.
- **Bản cài duy nhất** là xuất người dùng:
  - `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommandHandler.cs` ghi cố định sáu cột — chuỗi `private static readonly string[] Headers = ["UserName", "FullName", "Email", "Roles", "Status", "CreatedAt"];`.
  - Dòng nhật ký ghi định dạng, bộ lọc, sắp xếp và số dòng; không ghi cột — chuỗi `AfterValueJson: JsonSerializer.Serialize(new`.
  - FE chưa màn nào gọi endpoint xuất (bảng 🚧 đầu card exports).
- [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §5.5 ghi *cân nhắc che bớt cột nhạy cảm trong tệp xuất*. Hôm nay người dùng ẩn cột email trên màn rồi bấm xuất vẫn nhận email trong tệp.
- **Cột mở rộng của dự án** ([ADR-0084](0084-khoa-cot-mo-rong-trung-thi-man-core-nem-loi-khi-khoi-tao.md)) chỉ sống ở FE. Endpoint xuất của Core không biết chúng.
- Dòng *gom các mục cần duyệt về cuối* ngày 2026-11-10 ở nhật ký đặt nguyên tắc tạm: điểm lệch giữa NXT và bản cũ mà chưa ai chốt thì theo NXT. Bộ cột trong tệp xuất chưa từng được chốt ở tài liệu nào.

## Quyết định

`architect` chốt sáu điểm.

1. **Khuôn xuất nhận thêm `columns`, không bắt buộc.** Mỗi khoá cột là một lần lặp khoá trên query string — `columns=userName&columns=email` —, theo thứ tự các cột sẽ ghi vào tệp. Vắng `columns` thì tệp có mọi cột trong allowlist cột xuất, theo thứ tự mặc định — tức đúng hành vi hôm nay.
2. **Allowlist cột xuất khai ở card của từng tài nguyên.** Khoá cột là tên trên dây: tên field của DTO danh sách, hoặc tên tham số lọc khi cột là giá trị suy ra.
   - Người dùng: `userName`, `fullName`, `email`, `roles`, `status`, `createdAt` — thứ tự mặc định đúng thứ tự hôm nay. `status` là cột suy ra từ `isLocked`, mang cùng giá trị với tham số lọc `status`.
   - Tiêu đề cột trong tệp giữ khoá kỹ thuật hôm nay. Câu hỏi *tệp xuất dùng ngôn ngữ nào* ([`../luong/N3-xuat-du-lieu.md`](../luong/N3-xuat-du-lieu.md) §6) không đổi.
3. **Khoá sai là lỗi, không bỏ qua.** Khoá ngoài allowlist hay lặp lại trả 400 `CORE.VALIDATION.FAILED`, `fieldErrors["Columns"]` mã `CORE.VALIDATION.FORMAT`. Không vá âm thầm — luật 1 của [`../contracts/README.md`](../contracts/README.md) §8.
4. **Dòng nhật ký xuất ghi thêm `columns`.** Đó là danh sách cột thật đã ghi vào tệp, sau khi áp mặc định. Nhật ký trả lời được *dữ liệu cá nhân nào đã rời hệ thống*, không chỉ *bộ lọc nào*. Ba câu nghĩa của dòng nhật ký ([ADR-0066](0066-dong-nhat-ky-xuat-ghi-luc-cho-phep-khong-luc-giao-xong.md)) giữ nguyên.
5. **Cột mở rộng của dự án không vào tệp xuất của Core.** FE gửi giao của *cột đang hiện* với allowlist, giữ thứ tự đang hiện. Dự án cần xuất cột của mình thì mở ADR khi có dự án thật.
6. **Không làm trong đợt này:** xuất hàng đã chọn; xuất nền; tệp xuất để nhập lại; endpoint xuất cho vai trò và đơn vị. Cả bốn vượt TK-D6 — gom hỏi ở tệp kế hoạch §3.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ nguyên: tệp luôn đủ sáu cột

**Được:**
- Không đổi hợp đồng.
- Tệp xuất luôn một hình dạng, nên người nhận xử lý tự động (macro, nhập sang hệ khác) không bao giờ vỡ.

**Mất:**
- Lệch khuôn màn NXT.
- Người dùng đã ẩn cột nhạy cảm trên màn vẫn mang nó ra ngoài.

**Vì sao loại:** nguyên tắc tạm của đợt — lệch chưa ai chốt thì theo NXT — cùng ghi chú che cột nhạy cảm của wiki 15 §5.5. Cái giá *mất một hình dạng cố định* ghi ở *Hệ quả tiêu cực*.

### Phương án B — FE tự dựng tệp từ dữ liệu đã tải

**Được:** BE không đổi gì; FE biết sẵn cột đang hiện, kể cả cột mở rộng.
**Mất:**
- FE chỉ có trang hiện tại. Muốn đủ tập thì phải kéo mọi trang qua API danh sách, mỗi trang tối đa 200 dòng.
- Đi vòng qua cả đường đếm, trần số dòng và nhật ký kiểm toán của [`../luong/N3-xuat-du-lieu.md`](../luong/N3-xuat-du-lieu.md).
- Mất phép vô hiệu hoá ô công thức của BE.
- Quyền xuất tách khỏi quyền đọc thành vô nghĩa.

**Vì sao loại:** phá đúng những thứ N3 sinh ra để giữ.

### Phương án C — `columns` là một chuỗi phân cách bằng dấu phẩy

**Được:** URL ngắn hơn.
**Mất:**
- Binder của ASP.NET Core không tự tách chuỗi, phải viết binder riêng.
- Khoá cột chứa dấu phẩy thành ca biên.

**Vì sao loại:** lặp khoá là cách binder mặc định nhận mảng. Không lý do nào đáng một binder riêng.

### Phương án D — Bỏ qua im lặng khoá cột lạ

**Được:** FE gửi nhầm một cột mở rộng vẫn ra tệp.
**Mất:** đúng ca cuối của bảng *Hỏng ở đâu* trong N3 — tệp đúng cú pháp mà sai nội dung, và không ai báo.

**Vì sao loại:** luật 1 của [`../contracts/README.md`](../contracts/README.md) §8.

### Phương án E — Đổi sang `POST`, thân JSON mang cả bộ lọc lẫn cột

**Vì sao loại:** [ADR-0062](0062-endpoint-xuat-kiem-token-chong-gia-mao-nhu-lenh-ghi.md) đã loại `POST` cho endpoint xuất, vì nó tạo hình dạng thứ hai cho cùng bộ lọc. Thêm cột không đổi lý lẽ đó.

## Hệ quả

### Tích cực

- Tệp xuất khớp thứ người dùng đang nhìn, cả cột lẫn thứ tự cột.
- Ẩn một cột nhạy cảm trên màn là bỏ được nó khỏi tệp.
- Nhật ký nói được cột nào đã rời hệ thống.
- Vắng `columns` cho đúng tệp hôm nay, nên lời gọi cũ không vỡ.

### Tiêu cực — cái giá thật

| Cái giá | Nghĩa là |
| --- | --- |
| Tệp xuất không còn một hình dạng cố định | Người nhận xử lý tệp tự động vỡ khi người xuất ẩn một cột. Ngoại lệ *tệp để nhập lại* của NXT chưa áp được — Core chưa có endpoint nhập cho người dùng |
| Ba danh sách cột phải khớp nhau | Allowlist `sortBy`, allowlist cột xuất ở BE, khoá cột ở FE. FE còn phải ánh xạ khoá cột của mình (`vaiTro`, `trangThai`) sang khoá xuất — thêm một bảng ánh xạ ở FE. Không cổng nào giữ ba thứ khớp nhau; review canh |
| Cột mở rộng của dự án thấy trên màn nhưng không có trong tệp | Lệch chính nguyên tắc *xuất những gì đang xem*, ở đúng chỗ dự án tuỳ biến màn Core |
| Mọi tài nguyên xuất về sau phải khai allowlist cột xuất | Thêm một mục bắt buộc vào card của module |
| Dòng nhật ký xuất dài hơn | Thêm một mảng tối đa bằng số cột allowlist |

### Dấu hiệu quyết định này bắt đầu sai

1. Người dùng báo tệp thiếu cột cần dùng, vì đã ẩn trên màn rồi quên — lần thứ hai.
2. Dự án đầu tiên cần xuất cột mở rộng của mình.
3. Một tài nguyên có cả nhập lẫn xuất, nên ngoại lệ *tệp để nhập lại* tới hạn.
4. Một bên nhận tệp xử lý tự động phàn nàn tệp đổi hình dạng.

### Rút lui nếu sai

1. **Một lượt BE chạm Core, qua `core-reviewer`:** gỡ `Columns` khỏi `ExportUsersCommand` và validator; handler ghi lại sáu cột cố định.
2. **FE không phải đổi ngay.** Binder của ASP.NET Core bỏ qua tham số query không có trên command, nên lời gọi mang `columns` vẫn nhận tệp đủ cột. Lượt FE sau gỡ phần gửi `columns`.
3. **Dữ liệu:** dòng nhật ký cũ có khoá `columns` vẫn đọc được — `after_value` là JSON, không có cột nào phải đổi.
4. **Tài liệu:** ADR mới ghi việc rút lui; gỡ đoạn `columns` ở card exports §1 và users §12.

## Sáu câu hỏi

| Câu | Trả lời |
| --- | --- |
| Vấn đề thật, đã đo chưa | Lệch giữa khuôn màn NXT và khuôn xuất hôm nay, đo bằng đọc tệp ở *Bối cảnh*. Chưa có người dùng nào xuất — FE chưa gọi |
| Phương án đơn giản hơn | Phương án A — giữ sáu cột. Không đủ: lệch NXT, và mang cột đã ẩn ra ngoài |
| Chi phí vận hành thêm | Không hạ tầng, không bảng, không script DB. Thêm một allowlist cho mỗi tài nguyên xuất |
| Ai bảo trì | Người giữ Core; mỗi lượt chạm qua `core-reviewer`. Allowlist của module do người giữ module đó |
| Rút lui thế nào | Mục *Rút lui nếu sai* — một lượt BE, FE không gãy |
| Core có phải biết nghiệp vụ không | Không. Core khai cột của tài nguyên Core; module khai cột của mình trong card riêng |

## Việc thi công

Thứ tự lượt và chia tệp: [`../wiki-core/be/trien-khai/06-nxt-pha-5-tinh-nang-be.md`](../wiki-core/be/trien-khai/06-nxt-pha-5-tinh-nang-be.md) §4.

| # | Việc | Ai | Điều kiện |
| --- | --- | --- | --- |
| 1 | `Columns` trên `ExportUsersCommand`, allowlist cột xuất, validator, handler ghi đúng cột và thứ tự, nhật ký ghi `columns`. Cập nhật test đơn vị, `B4ExportEndpointTests`, `ExportUsersDatabaseTests` | `backend-expert` | Không chờ |
| 2 | Nút xuất trên màn người dùng gửi bộ lọc đang xem và `columns` đã ánh xạ | `frontend-expert` | Pha 6, sau việc 1 xanh |
| 3 | Lật dòng *Có thật hôm nay* của card exports và users §12 theo code | `architect` | Sau việc 1 |

## ADR cũ — phần nào còn hiệu lực

Không ADR nào bị lật hay sửa:

- [ADR-0062](0062-endpoint-xuat-kiem-token-chong-gia-mao-nhu-lenh-ghi.md): `GET` kiểm token như lệnh ghi — nguyên vẹn.
- [ADR-0066](0066-dong-nhat-ky-xuat-ghi-luc-cho-phep-khong-luc-giao-xong.md): ba câu nghĩa của dòng nhật ký — nguyên vẹn; dòng chỉ thêm một khoá.
- [ADR-0084](0084-khoa-cot-mo-rong-trung-thi-man-core-nem-loi-khi-khoi-tao.md): cột mở rộng — nguyên vẹn; quyết định 5 ở trên chỉ nói cột đó không vào tệp xuất.

## Liên quan

- [`../contracts/exports.md`](../contracts/exports.md) §1 — khuôn xuất.
- [`../contracts/users.md`](../contracts/users.md) §12 — xuất người dùng, allowlist cột xuất.
- [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §5 — cơ chế xuất.
- [`../luong/N3-xuat-du-lieu.md`](../luong/N3-xuat-du-lieu.md) — luồng xuất.
- [`../RULES-BE.md`](../RULES-BE.md) §6 — luật B37, sinh từ quyết định 2, 3, 4.
