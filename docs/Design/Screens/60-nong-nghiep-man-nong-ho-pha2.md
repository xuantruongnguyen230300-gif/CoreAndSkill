---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Phần việc của tài khoản Nông hộ ở Pha 2 (công việc của mình, ghi nhật ký, nhập dự báo) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 2 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Nông hộ tự đăng nhập trên web** (người dùng chốt 28/11/2026, P1-Q06): tài khoản là một người dùng Core của đơn vị **liên kết một hồ sơ nông hộ** (`CH-BR-13`, `CH-BR-14`). Ở Pha 1 người này chỉ có hồ sơ của mình ([51-nong-nghiep-ho-so-nong-ho-cua-toi.md](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md)); ở Pha 2 họ có **ba việc của mình**: làm và báo **công việc** của vườn mình, **ghi nhật ký** dịch bệnh, **nhập sản lượng dự báo** của mình; và **xem** mùa vụ, quy định xử lý.

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Phạm vi nông hộ nạp một lần ở tuyến gốc; chip chỉ đọc dùng lại của tệp 51: `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `resolve: { householdScope: householdScopeResolver }`; `src/FE/src/app/modules/nong-nghiep/shared/state/list-chrome.ts` — `nongNghiep.chung.phamVi.nongHoCuaToi` | Từng màn Pha 2 ở chế độ nông hộ (bảng *Ô nào sửa được*, ô *Nông hộ* cố định, ẩn nút khi hộ ngừng hoạt động): chưa đối chiếu |
| **Lệch** — hai hộp của nông hộ chưa có tệp đính kèm: `src/FE/src/app/modules/nong-nghiep/tasks/state/task-report.store.ts` — `Tệp đính kèm CHƯA có`; `src/FE/src/app/modules/nong-nghiep/disease-diaries/state/disease-diary-form.store.ts` — `Tệp đính kèm CHƯA có` | Bảng *Ô nào sửa được* của spec liệt kê *Tệp đính kèm* ở hộp Báo hoàn thành và hộp Ghi nhật ký; code chưa có (cùng gốc với 57, 58) |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

**Không dựng màn mới.** Mỗi việc là **chế độ** của màn đã có — công việc ([57](./57-nong-nghiep-cong-viec.md)), nhật ký ([58](./58-nong-nghiep-nhat-ky-dich-benh.md)), dự báo ([59](./59-nong-nghiep-du-bao-san-luong.md)), mùa vụ ([55](./55-nong-nghiep-mua-vu.md)), quy định ([54](./54-nong-nghiep-quy-dinh-dich-benh.md)) — cộng phạm vi dữ liệu hẹp (C8 ở [52-nong-nghiep-pha2-khung-menu-khuon-chung.md](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md)). Tệp này là **chủ của câu hỏi "tài khoản Nông hộ thấy gì và sửa được ô nào"** ở Pha 2; các tệp màn chỉ nêu phần của mình rồi trỏ về đây. Khuôn chung ở [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>").

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); các mục menu Pha 2 của nhóm *Vận hành sản xuất* và *Quy trình, quy định* mà vai trò cho `read`
> **Quyền:** theo vai trò của Core như mọi người dùng (gợi ý vai trò *Nông hộ* ở [`README.md`](../../../spec/nong-nghiep/README.md) §5); **cộng** phạm vi dữ liệu theo liên kết (`CH-BR-13`): vai trò toàn quyền mà đã liên kết vẫn chỉ thấy hộ mình. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** `CH-BR-13`, `CH-BR-14` ở README §4; `MV-AC-06.7`…`06.9`, `MV-BR-12`; `CV-AC-01.10`, `01.11`, `03.14`, `03.15`, `04.13`, `CV-BR-15`; `NKDB-AC-01.8`, `02.8`, `02.10`, `04.6`, `NKDB-BR-08`; `DBSL-AC-02.8`, `02.10`, `03.9`, `DBSL-BR-09`; `QD-AC-02.5`, `QD-BR-07`; `KHSX-AC-01.8`, `KHCP-AC-01.8`; `NH-AC-05.10`. Giả định áp: `GĐ P2-Q01` (README §7.3), `P1-Q07`, `Q35`.

---

## Chế độ tài khoản Nông hộ ở các màn Pha 2

### Sơ đồ bố cục

**Thấy mục menu nào** (còn tuỳ vai trò cho `read`; bảng là mặc định của vai trò gợi ý):

| Mục menu | Tài khoản Nông hộ | Phạm vi |
| --- | --- | --- |
| Quy trình sản xuất | Không thấy (vai trò gợi ý không cho Xem) | — |
| Quy định xử lý dịch bệnh, dịch hại | **Xem**, tải tệp | Dữ liệu chung của đơn vị, **không** lọc theo hộ, **không** chip phạm vi (`QD-BR-07`) |
| Mùa vụ | **Xem** | Chỉ mùa vụ **có vườn của hộ**; số nông hộ, diện tích chỉ của hộ (`MV-BR-12`) |
| Kế hoạch sản xuất, Kế hoạch chi phí | Không thấy | Không có quyền Xem; địa chỉ bị chặn (`KHSX-BR-05`, `KHCP-BR-07`) |
| Công việc | **Xem, Báo hoàn thành, Thêm công việc phát sinh** | Chỉ việc của **vườn của hộ** (`CV-BR-15`) |
| Nhật ký dịch bệnh, dịch hại | **Xem, Ghi nhật ký** | Chỉ nhật ký **của hộ** (`NKDB-BR-08`) |
| Dự báo sản lượng | **Xem, Nhập dự báo** | Chỉ kỳ của mùa vụ có vườn của hộ; chỉ **dòng của hộ** (`DBSL-BR-09`) |

**Chung cho mọi danh sách có chủ thể nông hộ** (Mùa vụ, Công việc, Nhật ký, Dự báo) — dùng lại của tệp 51:

```text
- Toolbar (hàng chip) — chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi" (nongNghiep.chung.phamVi.nongHoCuaToi); không gỡ được, không đếm vào số trên nút Bộ lọc
- ô lọc, cột, ô tìm NÓI VỀ NÔNG HỘ không vẽ: trường lọc "Nông hộ", cột "Nông hộ" / "Tên nông hộ", ô tìm theo tên nông hộ (ô tìm vẫn có, theo trường còn lại)
- số trong dải tổng và thẻ trạng thái chỉ đếm bản ghi của hộ
- Alert tone="warning" đầu màn (chỉ khi hồ sơ nông hộ Ngừng hoạt động) — dùng lại nongNghiep.households.mine.inactiveNotice của tệp 51; đứng ngoài khối danh sách, trên nó
```

**Ba việc của mình** — cái gì khác ở màn nhân viên:

| Việc | Màn · chế độ | Thấy | Làm được | Không có |
| --- | --- | --- | --- | --- |
| **Công việc của tôi** | [57](./57-nong-nghiep-cong-viec.md) danh sách, hộp xem, hộp báo hoàn thành, hộp công việc phát sinh | Việc của vườn mình, cả hai nguồn (theo quy trình, phát sinh); bốn tab trạng thái chỉ đếm việc của hộ | **Báo hoàn thành** việc *Chưa thực hiện* hay *Yêu cầu làm lại* (nút `accept`); **tạo công việc phát sinh** cho vườn của mình (nút chính); xem lý do khi bị yêu cầu làm lại | Cột và ô tìm *Nông hộ*; **Duyệt**, **Yêu cầu làm lại**; **Sửa** (vai trò gợi ý không có Sửa); hai ô cờ *Bắt buộc*, *Cần kỹ thuật kiểm tra* ở hộp phát sinh; dòng "Báo thay nông hộ" |
| **Ghi nhật ký của tôi** | [58](./58-nong-nghiep-nhat-ky-dich-benh.md) danh sách, hộp ghi nhật ký, hộp xem | Nhật ký của hộ mình; trạng thái yêu cầu cấp phát; quy định xử lý của mùa vụ | **Ghi nhật ký** (nút chính); **gửi yêu cầu cấp phát vật tư** từ nhật ký của mình khi *Không yêu cầu* hay *Từ chối* | Cột và ô lọc *Nông hộ*; ô *Nông hộ* ở form là chữ **cố định** hộ mình; Sửa, Xoá (không ai có) |
| **Nhập dự báo của tôi** | [59](./59-nong-nghiep-du-bao-san-luong.md) danh sách, chi tiết kỳ, hộp nhập | Kỳ của mùa vụ có vườn của hộ; thẻ số và cột *Dự báo sản lượng* chỉ phần của hộ; **một dòng — của hộ** trong bảng *Dự báo theo nông hộ* | **Nhập / sửa số dự báo của mình** (nút `edit` ở dòng của hộ) khi kỳ chưa Đã đóng | Thêm kỳ, Sửa kỳ, Đóng kỳ; dòng của hộ khác; ô tìm trong bảng; số của hộ khác không lộ ở thẻ tổng |

**Ô nào sửa được** — bảng trả lời trực tiếp câu hỏi của lời giao. "Sửa được" = ô nhập có tác dụng; "Cố định" = hiện giá trị, không đổi; "Không vẽ" = không có trên màn.

| Màn · hộp | Sửa được | Cố định (chữ hay ô `readonly`) | Không vẽ |
| --- | --- | --- | --- |
| Hộp **Báo hoàn thành** (57) | Ngày thực hiện · Ghi chú · Tệp đính kèm | Tên công việc (ở tiêu đề) | Dòng "Báo thay nông hộ …" |
| Hộp **Thêm công việc phát sinh** (57), tab *Thông tin công việc* | Mùa vụ (chỉ mùa vụ Trong mùa vụ có vườn của hộ) · Lý do phát sinh · Tên công việc · Hướng dẫn thực hiện · Ngày bắt đầu thực hiện · Ngày kết thúc · Loại chi phí nhân công · Định mức | Đơn vị cơ sở (theo loài của mùa vụ) | Ô *Bắt buộc*, ô *Cần kỹ thuật kiểm tra* (mặc định tắt) |
| Hộp công việc phát sinh, tab *Danh sách nguyên vật liệu* | Mọi dòng: nguyên vật liệu · Định mức | Đơn vị tính · Đơn vị cơ sở | — |
| Hộp công việc phát sinh, tab *Danh sách nông hộ* | **Chọn vườn** — chỉ vườn của hộ trong mùa vụ đã chọn | Địa chỉ, diện tích, tên nông hộ (cột chữ) | Vườn của hộ khác (không có trong danh sách) |
| Hộp **Ghi nhật ký** (58) | Mùa vụ (Trong mùa vụ, có vườn của hộ) · Vườn (của hộ trong mùa vụ đó) · Dịch bệnh, dịch hại · Thời gian ghi nhận · Mô tả · Tệp đính kèm | **Nông hộ** (hộ mình, `readonly`) | — |
| Hộp **Nhập dự báo** (59) | Sản lượng dự báo (≥ 0) | Tên hộ và tên kỳ (ở tiêu đề), đơn vị | — |
| **Mọi màn khác** — Mùa vụ, Quy định xử lý, hồ sơ nhóm (chỉ đọc) | Không có ô nhập | — | Mọi nút Thêm, Sửa, Khởi chạy, Hoàn thành, Huỷ, Xoá, Duyệt |

**Hộ Ngừng hoạt động** (`NH-AC-05.10`): `Alert` `warning` đầu màn (dùng lại câu của tệp 51); **không vẽ** nút "Thêm công việc phát sinh…" và "Ghi nhật ký…" (không tạo chứng từ mới); hồ sơ, danh sách, hộp xem vẫn đọc được. *Báo hoàn thành* và *Nhập dự báo* là sửa bản ghi sẵn có nên **giữ** — *Cần chốt* 3.

**Bản ghi của hộ khác hay mùa vụ không có vườn của hộ** (`CH-TB-11`, `MV-AC-06.9`, `CV-AC-01.11`, `NKDB-AC-01.8`, `DBSL-AC-02.10`): mở theo địa chỉ như **không tồn tại** — `EmptyState` `error` "Bản ghi không còn tồn tại" (`nongNghiep.chung.phamVi.khongTonTai`) kèm nút "Về danh sách" của chính màn đó (khác tệp 51 nơi nút về hồ sơ vì không có danh sách một dòng). Không nói "không có quyền".

**Việc chờ duyệt phát sinh** (`CV-AC-04.10`): hộp xem công việc của hộ hiện `Alert` `info` "Công việc đang chờ người có quyền duyệt; chưa thực hiện được." thay cho nút *Báo hoàn thành…*.

### Câu chữ

Câu dùng lại, **không khai lại**: chip `nongNghiep.chung.phamVi.nongHoCuaToi`, "Không còn tồn tại" `nongNghiep.chung.phamVi.khongTonTai`, dải hộ ngừng hoạt động `nongNghiep.households.mine.inactiveNotice` (tệp 51); câu rỗng riêng của hộ ở từng tệp màn (`…empty.householdTitle`, `…empty.householdDescription`). Câu **mới của tệp này**:

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Nút về danh sách ở `EmptyState` không tồn tại | Về danh sách | `nongNghiep.chung.phamVi.veDanhSach` |
| Dải thông tin việc chờ duyệt phát sinh (chỉ ở hộp xem của hộ) | Công việc đang chờ người có quyền duyệt; chưa thực hiện được. | `nongNghiep.tasks.detail.pendingExtraNotice` |
| Hộp ghi nhật ký của hộ — nhãn ô Nông hộ cố định | dùng `nongNghiep.diseaseDiaries.form.field.household` (tệp 58); giá trị là tên hộ, `readonly` | — |

### Trạng thái

Như từng màn ở 55, 57, 58, 59 và K12. Riêng chế độ hộ:

- **mặc định:** danh sách chỉ có bản ghi của hộ, chip chỉ đọc ở hàng chip; số trong dải tổng và thẻ chỉ phần của hộ.
- **đang tải:** như K12; chip chỉ đọc hiện ngay (không phụ thuộc dữ liệu); không bao giờ hiện câu "chưa có" lúc đang tải.
- **rỗng:** hai ca như K12 với câu **riêng của hộ** (ca *chưa có*: không nút mời "Thêm" trừ màn có quyền Thêm của hộ — Công việc phát sinh, Ghi nhật ký; ca *lọc không ra* nút "Xoá tìm kiếm và bộ lọc" **không** gỡ chip phạm vi).
- **lỗi:** `errorTemplate` như K12; lỗi 403 đi đường chung; mở bản ghi của hộ khác — `EmptyState` "Bản ghi không còn tồn tại" (trên).
- **kiểm tra dữ liệu:** như từng hộp: ô trống, ngày ở tương lai, vườn không thuộc hộ; lỗi **gửi thẳng cho hộ khác** (máy chủ từ chối như không tồn tại) — giao diện không thể gây ra vì ô cố định hay danh sách đã lọc.
- **mất quyền hay gỡ liên kết giữa phiên:** lần gọi kế trả 403 hay phạm vi đổi; màn tải lại theo đường chung của interceptor, không báo lỗi riêng.

### Responsive

Như từng màn và K13. **Người dùng nông hộ có thể dùng điện thoại nhiều hơn nhân viên** (suy diễn, chưa đo): ở dưới 749px — hộp báo hoàn thành, hộp ghi nhật ký, hộp nhập dự báo rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`, lưới form một cột; nút chính của Công việc và Nhật ký chỉ còn icon `add` giữ tên truy cập đầy đủ; dải lọc nhanh của Công việc xếp dọc, `Tabs` vào "Xem thêm"; mọi nút ở hàng giữ nguyên (không gộp thêm vào menu). Dải thẻ số của danh sách xuống một cột. Không dữ liệu nào bị ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `accept` (Báo hoàn thành), `add`, `paper-plane`, `edit`, `show`; chip chỉ đọc không icon xoá. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Hai cờ *Bắt buộc* và *Cần kỹ thuật kiểm tra* cho việc phát sinh của hộ:** nghiệp vụ không nói hộ có đặt được không (`CV-AC-04.13`); spec **không vẽ** (mặc định tắt) vì cờ *Bắt buộc* chặn hoàn thành mùa vụ — quyết định của người quản lý. *Ai trả lời:* người dùng.
2. **Hộ có nên thấy hộp "Báo thay":** spec bỏ dòng này cho hộ (chỉ người nhóm báo thay). *Ai trả lời:* người dùng.
3. **Hộ Ngừng hoạt động** (`NH-AC-05.10`): nghiệp vụ nói "chưa tạo được chứng từ mới"; spec ẩn Thêm công việc phát sinh và Ghi nhật ký, **giữ** Báo hoàn thành và Nhập dự báo (sửa bản ghi sẵn có). Muốn chặn cả hai thì ẩn thêm. *Ai trả lời:* `ba-analyst`, người dùng.
4. **Quyền cụ thể của vai trò *Nông hộ***: gợi ý README §5 nói hộ tạo nhật ký, công việc phát sinh, yêu cầu cấp phát của hộ mình, nhưng **Báo hoàn thành** và **Nhập dự báo** không được liệt kê rõ trong quyền gợi ý. Spec giả định vai trò có cả hai. *Ai trả lời:* `ba-analyst`.
5. **Mùa vụ, quy định chỉ đọc cho hộ:** hộ thấy tên quy trình ở chi tiết mùa vụ nhưng **không** thấy liên kết sang quy trình (không có quyền Xem quy trình); thấy quy định xử lý ở nhật ký và ở màn Quy định. *Ai trả lời:* người dùng.
6. **Kế hoạch sản xuất, Kế hoạch chi phí:** nếu vai trò vẫn cấp quyền Xem thì màn **không** lọc theo hộ (dữ liệu cả mùa vụ) — nên giữ ẩn bằng cấu hình vai trò. *Ai trả lời:* người dùng.
7. **Trang chủ riêng của nông hộ:** thuộc Pha 6; sau đăng nhập về trang chủ của Core ([04-trang-chu.md](./04-trang-chu.md)). *Ai trả lời:* người dùng.
8. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Phân quyền theo nút — chế độ tài khoản Nông hộ

Ngoài quyền theo vai trò ở từng tệp màn, tài khoản liên kết **không bao giờ** thấy: *Duyệt*, *Yêu cầu làm lại*, *Sửa* công việc, *Thêm kỳ*, *Sửa kỳ*, *Đóng kỳ*, *Thêm mới / Sửa / Khởi chạy / Hoàn thành / Huỷ / Xoá* mùa vụ, *Thêm / Sửa / Xoá / Ngừng hoạt động* quy định, mọi nút của quy trình và kế hoạch. Phạm vi này do vai trò **và** liên kết cùng quyết (`CH-BR-13`): vai trò toàn quyền mà đã liên kết vẫn chỉ thấy hộ mình. Tên khoá ở mục *Quyền* của từng tệp menu, không chép sang đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.
