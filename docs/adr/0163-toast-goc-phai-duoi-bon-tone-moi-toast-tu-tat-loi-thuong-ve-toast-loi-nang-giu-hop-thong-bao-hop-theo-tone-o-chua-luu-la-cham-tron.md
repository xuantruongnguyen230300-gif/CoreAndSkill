---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0163 — Toast ở góc phải dưới, bốn tone, mọi toast tự tắt và không có nút ×; lỗi, cảnh báo thường của một thao tác về toast, lỗi nặng giữ hộp thông báo, lỗi tại chỗ giữ tại chỗ; hộp xác nhận và hộp thông báo theo tone; ô đã đổi chưa lưu của `CheckMatrix` là chấm tròn

> **Trạng thái:** Đã chấp nhận (2026-11-18)

## Bối cảnh

### Hiện trạng trước ngày 2026-11-18

Kênh và hình của thông báo nổi do bốn quyết định nối nhau giữ:

- Q3 của [ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) (2026-11-11): toast theo `MessageToast` — chỉ thành công, thông tin; 3 giây; nền tối; giữa đáy; không icon, không nút. Lỗi, cảnh báo vào hộp hay dải thông điệp.
- [ADR-0142](0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md) (2026-11-11): mọi lỗi tầng `core/` FE tự hiện đi hộp thông báo lỗi, tone `danger` kể cả 429 và 409; màn tự hiện lỗi thì theo spec màn (quyết định 6).
- [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 13 (2026-11-13): giữ Q3 dưới nguồn hình thức mới.
- Người dùng chốt 2026-11-16 ở [`../Design/Components/Toast.md`](../Design/Components/Toast.md), *Cần chốt* 1: toast ở đáy giữa khung nhìn, trên bề mặt đảo. Bảng dịch HIG → web của [ADR-0153](0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) ở [`../Design/DESIGN.md`](../Design/DESIGN.md) §1, hàng 20 và 67, ghi toast chỉ mang tin bỏ lỡ được.

[ADR-0158](0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 21 bước 5 giữ thông báo kết quả nhập có dòng lỗi **ở lại tới khi người dùng đóng**.

Đọc mã đầu lượt viết ADR này: `errorInterceptor` mở hộp cho 429, 409 và nhánh cuối qua cổng `BEN_HIEN_LOI`; màn người dùng gọi cổng đó với mức `canh-bao` khi khoá gặp 409; `ToastService` có `thanhCong`, `thongTin`, `giuLai` và một thời gian 3000 ms; ô đã đổi của `CheckMatrix` là dải ảnh nền ở mép đầu ô. `frontend-expert` thi công song song theo ADR này — trong lượt viết, cây làm việc đổi dần; bảng chuyển tiếp ghi hàng nào đã thấy về.

### Người dùng chốt ngày 2026-11-18

Người dùng xem bản xem trước component (tab D, thư mục bản xem trước nằm ngoài git) rồi trả lời từng câu. Lý do người dùng nêu: bản trước, dựng trên PrimeNG, có toast góc phải dưới nhiều màu; bản đáy giữa nền tối *"rất xấu"*. Với `CheckMatrix`: vạch dọc ở mép trái mất hẳn ở chế độ màu cưỡng bức.

**Người chốt:** người dùng, cả năm quyết định. Kiến trúc sư ghi, và đọc cách áp quyết định 3 vào từng nhánh của `errorInterceptor` — các ô mang chữ *cách đọc của kiến trúc sư*.

## Quyết định

1. **Toast ở góc phải dưới, bốn tone:** thành công (xanh lá), thông tin (xanh dương), cảnh báo (vàng), lỗi (đỏ). Hình — phương án "a": thẻ bo góc, nền nhạt theo tone, viền trái đậm theo tone, icon tone đầu dòng, tiêu đề và tối đa một dòng chi tiết. Nhiều toast xếp chồng ở góc phải dưới, toast mới ở dưới cùng. Giá trị chỉ ở bảng token ([ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 1); `design-expert` viết hình ở `Toast.md`.
2. **Không có nút ×; mọi toast tự tắt.** Thành công, thông tin: 4 giây. Cảnh báo, lỗi: 8 giây. Toast có nút hành động — ví dụ *Đã thêm 12 · 3 dòng lỗi* [Tải dòng lỗi] — 10 giây. Rê chuột hay focus vào toast thì tạm dừng đếm, rời ra thì đếm tiếp; bấm vào thân toast, ngoài nút, thì tắt ngay; `Esc` khi focus trong toast thì tắt. Toast ở lại tới khi đóng (`giuLai`) và một thời gian 3 giây cho mọi toast hết.
3. **Lỗi, cảnh báo đi đâu:**
   - **Toast:** lỗi, cảnh báo thường của một thao tác người dùng vừa làm mà màn **không** tự hiện tại chỗ. Lỗi → toast đỏ. Cảnh báo — xung đột đồng thời `CORE.CONCURRENCY.*`, quá nhanh `CORE.RATE_LIMIT.*` → toast vàng. Câu theo đường dịch lỗi hiện có (`dichLoi`).
   - **Giữ hộp thông báo** cho lỗi nặng: 5xx có mã theo dõi (cần chép), mất kết nối, hết phiên/401, 403 `CORE.AUTH.*`, lỗi cần tải lại trang.
   - **Giữ tại chỗ như cũ:** lỗi dưới ô (`fieldErrors` của VALIDATION), khối lỗi trong hộp thoại đang mở — ví dụ `CORE.ROLE.IN_USE` trong hộp xác nhận —, khu lỗi của màn đăng nhập, trạng thái lỗi của lưới, của màn (*Không tải được…* kèm *Thử lại*).

   Áp vào các nhánh của `errorInterceptor` ([`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §2.2):

   | Nhánh | Kênh | Ghi chú |
   | --- | --- | --- |
   | 401 | Không hiện gì; điều hướng về đăng nhập, như hôm nay | **Cách đọc của kiến trúc sư:** *giữ* là không sang toast, không thêm hộp — điều hướng đã là thông điệp ([`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §8). *Câu hỏi còn mở* 1 |
   | Lớp lỗi xuyên suốt — 5xx; 403 `CORE.AUTH.*` trừ `PASSWORD_CHANGE_REQUIRED` | Hộp, luôn mở, có cờ hay không | Định nghĩa lớp và F41 không đổi |
   | 429; 409 `CORE.CONCURRENCY.CONFLICT` | Toast cảnh báo, trừ khi request mang `MAN_TU_HIEN_LOI` | — |
   | Kèm `fieldErrors` | Tại chỗ; interceptor không hiện gì | Không đổi |
   | Còn lại — mất kết nối (`CORE.CLIENT.NO_CONNECTION`) | Hộp, trừ khi request mang cờ | **Cách đọc của kiến trúc sư:** mất kết nối giữ hộp nhưng vẫn ngoài lớp xuyên suốt, như hôm nay. *Câu hỏi còn mở* 2 |
   | Còn lại — mọi lỗi khác | Toast lỗi, trừ khi request mang cờ | — |
   | Lỗi tải phần mã khi đã có màn ([`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §8.1) | Hộp có nút *Tải lại trang*, như hôm nay | — |

   Màn dưới `platform/`, `shared/` tự hiện một lỗi, cảnh báo thao tác mà không có chỗ tại chỗ thì theo cùng phép chia. Phép chia nằm ở **một** chỗ của `core/`; cơ chế do `frontend-expert` chọn lúc thi công — `ToastService` ở `core/`, nên F1 không chặn cách nào.
4. **Hộp xác nhận, hộp thông báo theo tone** — phương án "PA 2": icon tròn theo tone ở trái, tiêu đề đậm, nội dung, chân nút dồn phải. Xác nhận thường: icon xanh dương, nút `primary`. Nguy hiểm: icon đỏ, nút chính `danger` đỏ đặc. Cảnh báo: icon vàng, một nút *Đã hiểu*. Hộp lỗi hệ thống: cùng khuôn, icon đỏ. Thứ tự [Huỷ][Xác nhận] của ADR-0143 quyết định 7 giữ. Vế nút `danger` trả lời *Câu hỏi còn mở* 1 của ADR-0153 — giữ `danger`; `design-expert` ghi câu trả lời ở bảng dịch của `DESIGN.md`, như ADR-0153 dặn.
5. **Ô đã đổi chưa lưu của `CheckMatrix` là một chấm tròn nhỏ màu chính ở góc trên phải ô tick,** thay vạch dọc ở mép trái. Ở chế độ màu cưỡng bức, chấm dùng màu hệ thống `Highlight`. Chữ ẩn *đã đổi, chưa lưu* giữ nguyên.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Toast kiểu (b): nền trắng, chỉ icon mang màu

**Được:** ít màu trên màn; tương phản chữ trên nền trắng dễ đạt ở cả hai theme. **Mất:** tone chỉ còn ở một icon nhỏ — lỗi và thành công khó phân biệt khi liếc. **Vì sao loại:** người dùng chọn (a), gần toast nhiều màu của bản PrimeNG trước.

### Phương án B — Giữ viên tối ở đáy giữa

**Được:** không đổi spec, mã vừa làm theo chốt 2026-11-16; một kiểu, một vị trí. **Mất:** một kiểu không mang được mức, nên lỗi không vào được toast. **Vì sao loại:** người dùng xem bản xem trước và thấy *"rất xấu"*.

### Phương án C — Mọi lỗi về toast, kể cả 5xx

**Được:** một kênh cho mọi lỗi; không lỗi nào chặn người dùng. **Mất:** `traceId` của 5xx nằm trên một thẻ tự tắt — đúng chỗ hỏng [ADR-0094](0094-lop-loi-xuyen-suot-luon-toast-ke-ca-khi-man-tat-toast.md) và ADR-0142 sinh ra để chặn; mất kết nối, hết phiên là trạng thái của cả ứng dụng, không của một thao tác. **Vì sao loại:** người dùng giữ hộp cho lỗi nặng, vì mã theo dõi cần chép.

### Phương án D — Giữ hộp cho mọi lỗi, như ADR-0142

**Được:** không đổi kênh, không đổi ca test; `traceId` của mọi lỗi có chỗ chép; một luật gộp. **Mất:** cái giá ADR-0142 đã ghi — lỗi chặn người dùng, kể cả lỗi của request nền; 409, 429 mở hộp `danger` cho một tình huống chỉ cần chờ hay tải lại. **Vì sao loại:** người dùng chọn tách hai kênh — quyết định 3.

### Phương án E — Toast có nút ×, hay ở lại tới khi đóng

**Được:** lỗi, cảnh báo không biến mất trước khi đọc xong; thông báo nhập có dòng lỗi giữ nút *Tải dòng lỗi* tới khi người dùng chọn; gần trang `accessibility` của HIG — ưu tiên đóng bằng thao tác rõ. **Mất:** toast chồng đống khi người dùng không đóng; thêm một control trên mỗi thẻ. **Vì sao loại:** người dùng chốt quyết định 2.

### Phương án F — Mọi toast cùng một thời gian, 5 giây hay 3 giây

**Được:** một hằng số, một ca test, dễ đoán. **Mất:** 3 giây không đủ đọc câu lỗi kèm dòng chi tiết; một con số chung bắt toast thành công ở lâu như toast lỗi, hay toast lỗi ngắn như toast thành công. **Vì sao loại:** người dùng chọn ba mức theo tone và theo có nút.

### Phương án G — `CheckMatrix` không đánh dấu ô, hay tô nền ô nhạt

**Được:** không đánh dấu thì ít nhiễu nhất; nền nhạt là vùng lớn, dễ thấy ở theme sáng. **Mất:** không đánh dấu thì người dùng không biết ô nào chưa lưu trước khi bấm Lưu; nền nhạt mờ ở theme tối, và ở chế độ màu cưỡng bức trình duyệt thay màu nền bằng màu hệ thống — mất như vạch cũ. **Vì sao loại:** người dùng chọn chấm tròn.

## Hệ quả

### Tích cực

- Lỗi thường không còn chặn người dùng: cái giá *lỗi chặn người dùng* của ADR-0142 chỉ còn ở lỗi nặng.
- Toast mang mức bằng màu, icon và viền — lỗi, cảnh báo, thành công phân biệt không chỉ bằng chữ.
- Lỗi nặng giữ chỗ chép `traceId`; định nghĩa lớp lỗi xuyên suốt, F41, F43, cờ `MAN_TU_HIEN_LOI`, cổng và luật gộp hộp của ADR-0142 không đổi.
- Dấu ô chưa lưu của `CheckMatrix` còn thấy ở chế độ màu cưỡng bức.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Lỗi tự biến mất** | Toast lỗi tắt sau 8 giây mà người dùng không làm gì. Người nhìn chỗ khác, người đọc chậm, người dùng trình đọc màn hình có thể lỡ; tạm dừng khi rê hay focus chỉ giúp người đã thấy toast. Kiến trúc sư không thẩm định toast lỗi tự tắt có đạt WCAG 2.2 SC 2.2.1 (giới hạn thời gian) không |
| **`traceId` của lỗi 4xx mất chỗ chép chắc** | Mọi phản hồi lỗi mang `traceId`; lỗi thường nay ở thẻ tự tắt. Có ghi mã ở dòng chi tiết thì người dùng vẫn phải chép trong 8 giây, hay rê chuột giữ |
| **Nút *Tải dòng lỗi* biến mất sau 10 giây** | Tệp dòng lỗi là đường duy nhất lấy lại dòng hỏng (ADR-0158). Nhập chỉ thêm mới, nên nhập lại cả tệp gốc đụng các dòng đã thêm. Lỡ nút thì giao diện không còn đường lấy lại |
| **Lệch bảng dịch HIG** | Hàng 20 (`layout`) và 67 (`accessibility`) của `DESIGN.md` §1 ghi toast chỉ mang tin bỏ lỡ được; lỗi, cảnh báo tự tắt là điểm va. Bốn mã ngoại lệ của ADR-0153 quyết định 12 không mã nào là *lựa chọn hình thức của người dùng* — *Câu hỏi còn mở* 3 |
| **Không luật gộp cho toast** | Luật gộp của ADR-0142 quyết định 5 chỉ áp cho hộp. Nhiều request song song cùng hỏng 4xx thì nhiều toast đỏ xếp chồng |
| **Hai kênh cho một lỗi** | Phép chia hộp ↔ toast phải ở một chỗ; nơi thứ hai tự chia thì một lỗi có thể hiện sai kênh, hay hiện hai lần |
| **Ca test ghim kênh phải đổi** | Ca ghim hộp cho 429, 409, nhánh cuối đổi bộ chọn sang toast, giữ giá trị mong đợi — câu, số lần hiện (ADR-0141 quyết định 42); ca ghim toast ở lại, thời gian 3 giây đổi theo quyết định 2 |
| **Hình và kênh toast dao động** | Toast đổi kênh, hình ngày 2026-11-10, 2026-11-11, 2026-11-16 và nay. Mỗi lần kéo spec, mã, ca test theo; người đọc ADR phải đọc theo dòng trạng thái |

### Dấu hiệu quyết định này bắt đầu sai

- Người dùng báo bấm Lưu rồi *"không thấy gì"* — lỡ một toast lỗi —, hay lỡ nút *Tải dòng lỗi*.
- Người báo một lỗi 4xx không đưa được `traceId`.
- Một thao tác sinh nhiều toast đỏ cùng lúc.
- Một lỗi hiện cả toast lẫn hộp, hay cả toast lẫn khu lỗi tại chỗ — phép chia bị lặp, hay màn thiếu cờ (F43).
- Một lượt kiểm trợ năng chỉ ra toast lỗi tự tắt vi phạm SC 2.2.1.

### Rút lui nếu sai

Quyết định chỉ ở FE: không sinh dữ liệu, không đổi hợp đồng API.

1. **Kênh:** sửa phép chia ở `core/` và ca test của nó. Đưa một lớp lỗi về hộp là đổi một nhánh của phép chia; về hẳn ADR-0142 là mọi nhánh chọn hộp.
2. **Thời gian, toast ở lại:** đổi hằng số thời gian ở `core/toast/`; thêm lại toast ở lại cho thông báo nhập là một tuỳ chọn của `ToastService` cộng đường đóng tay ở toast host.
3. **Hình toast, hộp, chấm ô:** token và SCSS của component; nơi gọi không đổi.
4. Mỗi bước rút lui đổi phần nào của quyết định thì viết ADR mới sửa một phần ADR này.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã quan sát:** người dùng xem bản xem trước 2026-11-18, không chấp nhận toast đáy giữa nền tối; vạch ô chưa lưu mất ở màu cưỡng bức. **Chưa đo:** người dùng có lỡ toast lỗi 8 giây không; bao nhiêu lỗi 4xx cần `traceId` |
| 2 | Phương án đơn giản hơn, vì sao không đủ | D — giữ hộp cho mọi lỗi — không đổi gì; F — một thời gian chung. Người dùng loại cả hai |
| 3 | Chi phí vận hành thêm | Không hạ tầng, không phụ thuộc mới. Thêm phải giữ test: phép chia kênh, ba mức thời gian, đồng hồ tạm dừng rồi đếm tiếp |
| 4 | Ai bảo trì | `frontend-expert`: `ToastService`, toast host, phép chia, nơi gọi, hộp, `CheckMatrix`. `design-expert`: `Toast.md`, `Dialog.md`, `ConfirmDialog.md`, `CheckMatrix.md`, bảng dịch ở `DESIGN.md`. Kiến trúc sư: [`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §2.2 |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — không dữ liệu, không hợp đồng |
| 6 | Có buộc Core biết nghiệp vụ không | Không — kênh thông báo, hộp, ô ma trận là hạ tầng FE; *Đã thêm 12 · 3 dòng lỗi* thuộc luồng nhập dùng chung |

## Câu hỏi còn mở — người dùng trả lời

Trả lời khớp cách đọc thì ghi một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md); khác thì viết ADR mới sửa một phần ADR này.

1. **401 có thêm hộp không.** Người dùng liệt *hết phiên/401* vào nhóm giữ hộp; hôm nay 401 không mở hộp mà điều hướng về đăng nhập kèm `returnUrl`. **Đề xuất của kiến trúc sư:** giữ như hôm nay — màn đăng nhập đã là thông điệp, một hộp trước khi điều hướng là thêm một lần bấm.
2. **Mất kết nối có vào lớp lỗi xuyên suốt không.** Ngoài lớp thì request mang `MAN_TU_HIEN_LOI` — như đăng nhập — vẫn tự hiện mất kết nối ở khu lỗi của màn. Vào lớp thì cờ không tắt được hộp, mọi khu lỗi của màn thôi hiện mất kết nối, và F41, `laLoiXuyenSuot` đổi. **Đề xuất của kiến trúc sư:** giữ ngoài lớp.
3. **Lệch hàng 20, 67 của bảng dịch HIG ghi thế nào.** `design-expert` viết lại hai hàng. Đọc các biện pháp của quyết định 2 — tạm dừng, bấm tắt, `Esc`, 8 giây cho lỗi — cùng việc lỗi nặng giữ hộp là cách dịch *hạn chế phần tử tự biến mất* thì *Loại* giữ `dịch`. Coi là lệch HIG thì cần một mã ngoại lệ mà bốn mã không khớp; thêm mã là sửa ADR-0153 quyết định 12 — người dùng chốt.

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) | Sửa một phần | **Hết:** ở Q3 và quyết định 40 vế *Thông báo (Q3)* — toast chỉ thành công, thông tin; 3 giây; nền tối; giữa đáy; không icon, không nút; lỗi, cảnh báo vào hộp hay dải thông điệp. **Còn:** mọi phần khác, theo các ADR đã sửa nó trước đó |
| [0142](0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md) | Sửa một phần | **Hết:** quyết định 1 vế *mọi lỗi tầng `core/` tự hiện đi hộp* và *tone `danger` kể cả 429, 409* — 429, 409, lỗi thường đi toast theo quyết định 3 ở đây; quyết định 6 vế *lời gọi `ToastService.loi`, `canhBao` chuyển sang hộp hay `Alert`*. **Còn:** hộp cho lớp xuyên suốt, mất kết nối, lỗi tải phần mã — câu, `traceId` ở vùng chi tiết, nút hành động; quyết định 2, 3, 4, 5 |
| [0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) | Sửa một phần | **Hết:** quyết định 13 vế *Q3 — toast chỉ thành công và thông tin, lỗi và cảnh báo vào hộp hay dải thông điệp*. **Còn:** mọi phần khác, kể cả quyết định 7 |
| [0158](0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) | Sửa một phần | **Hết:** quyết định 21 bước 5 vế *thông báo ở lại tới khi người dùng đóng* — ca có dòng lỗi và ca có cột bị bỏ qua; thông báo tự tắt theo quyết định 2 ở đây. **Còn:** nội dung, nút *Tải dòng lỗi*, bước 6 — tone từng thông báo do `design-expert` chốt — và mọi phần khác |
| [0153](0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) | Không đổi dòng trạng thái | Không quyết định nào hết hiệu lực. Quyết định 4 ở đây trả lời *Câu hỏi còn mở* 1 của nó; hàng 20, 67 của bảng dịch: *Câu hỏi còn mở* 3 ở đây |
| [0094](0094-lop-loi-xuyen-suot-luon-toast-ke-ca-khi-man-tat-toast.md) | Không đổi | Định nghĩa lớp, luôn hiện kèm `traceId`, kênh hộp theo ADR-0142 — giữ |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo vào `src/` bằng đường dẫn kèm chuỗi tìm được, đọc 2026-11-18. Hàng ghi *đã về* là mã thấy trong cây làm việc lúc viết, chưa commit, **chưa đối chiếu** sau khi lượt thi công xong. **Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0141, 0142, 0143, 0158, [`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §2.2 và bảng đầu tệp, [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §6.2 và §9, [`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §8 và §8.1, [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) luật 10, [`../contracts/auth.md`](../contracts/auth.md) §10, §11 (kênh của 429), dòng ở [`../OWNERSHIP.md`](../OWNERSHIP.md), [`../wiki-core/fe/10-observability.md`](../wiki-core/fe/10-observability.md), [`../wiki-core/fe/17-phuc-vu-va-trien-khai.md`](../wiki-core/fe/17-phuc-vu-va-trien-khai.md), [`../wiki-core/fe/ly-do/fe-api-client.md`](../wiki-core/fe/ly-do/fe-api-client.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Phép chia kênh — đã về: `src/FE/src/app/core/hien-loi/kenh-hien-loi.ts`, chuỗi `export function kenhHienLoi(`; interceptor gọi nó qua `src/FE/src/app/core/interceptors/error.interceptor.ts`, chuỗi `const hien = (cau: string): void => hienLoi.hien(cau, err.status, body);` | Đúng bảng ở quyết định 3; ca ghim kênh đổi bộ chọn | Lượt thi công đang chạy | `frontend-expert` |
| Thời gian toast — đã về: `src/FE/src/app/core/toast/toast-thoi-gian.ts`, chuỗi `export const TOAST_THOI_GIAN_CANH_BAO_MS = 8000;` | Quyết định 2: ba mức, tạm dừng rồi đếm tiếp, không `giuLai` | Lượt thi công đang chạy | `frontend-expert` |
| Toast host — đã về: `src/FE/src/app/shared/components/toast-host/toast.component.scss`, chuỗi `inset-inline-end: tp.$offset;` | Quyết định 1 theo `Toast.md` mới | Sau `Toast.md` | `design-expert`, rồi `frontend-expert` |
| Màn tự hiện lỗi, cảnh báo thao tác — một chỗ đã về: `src/FE/src/app/platform/quan-tri/nguoi-dung/state/hop-chi-tiet-nguoi-dung.store.ts`, chuỗi `this.toast.canhBao(this.translate.instant('loi.CORE.CONCURRENCY.CONFLICT'));`; nơi còn lại: `grep -rln "BEN_HIEN_LOI" src/FE/src/app/platform src/FE/src/app/shared` | Toast theo phép chia; lỗi nặng giữ hộp | Lượt thi công đang chạy | `frontend-expert` |
| Hộp thông báo một khuôn: `src/FE/src/app/shared/components/dialog-host/dialog-notify-content.component.html`, chuỗi `[tone]="cauHinh.tone ?? 'info'"` | Quyết định 4 | Sau `Dialog.md`, `ConfirmDialog.md` | `design-expert`, rồi `frontend-expert` |
| Chấm ô chưa lưu — đã về: `src/FE/src/app/shared/components/check-matrix/src/check-matrix.scss`, chuỗi `.core-check-matrix__box[data-changed] .core-checkbox__input::after {`, kèm khối `@media (forced-colors: active) {` | Quyết định 5 theo `CheckMatrix.md` mới | Sau `CheckMatrix.md` | `design-expert`, rồi `frontend-expert` |
| `Toast.md` mang chốt 2026-11-16 đáy giữa; hàng 20, 67 của `DESIGN.md` §1 ghi toast chỉ mang tin bỏ lỡ được | Năm quyết định; câu trả lời *Câu hỏi còn mở* 1 của ADR-0153; hàng 20, 67 theo *Câu hỏi còn mở* 3 | Lượt song song | `design-expert` |
| Khối mã interceptor ở [`../wiki-core/fe/ly-do/fe-api-client.md`](../wiki-core/fe/ly-do/fe-api-client.md) §2.2 và khối kiểu toast ở [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §9 chép theo mã cũ | Chép lại theo mã (D44) | Sau khi mã về | Phiên chính |

## Liên quan

- [ADR-0094](0094-lop-loi-xuyen-suot-luon-toast-ke-ca-khi-man-tat-toast.md), [ADR-0142](0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md) — lớp lỗi xuyên suốt, cổng hiện lỗi, luật gộp hộp.
- [ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) Q3, [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 7, 13, [ADR-0153](0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) *Câu hỏi còn mở* 1.
- [ADR-0158](0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 21 — thông báo kết quả nhập.
- [`../quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §2.2 — kênh hiện lỗi, định nghĩa gốc.
- [`../Design/Components/Toast.md`](../Design/Components/Toast.md), [`../Design/Components/Dialog.md`](../Design/Components/Dialog.md), [`../Design/Components/ConfirmDialog.md`](../Design/Components/ConfirmDialog.md), [`../Design/Components/CheckMatrix.md`](../Design/Components/CheckMatrix.md).
- [`../RULES-FE.md`](../RULES-FE.md) — F41, F43, không đổi.
