---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Phiếu yêu cầu bán hàng (nông hộ tạo, cán bộ xác nhận) và phần việc của tài khoản Nông hộ ở Pha 4 — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 4 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì**; mặc định là của `design-expert` theo lời giao "không dừng hỏi" (mục *Cần chốt*). **Nông hộ tự đăng nhập trên web** (người dùng chốt 28/11/2026, `P4-Q17`): tài khoản loại *Nông hộ* **tạo** phiếu yêu cầu bán hàng, **xem trạng thái phiếu của mình** và **thấy phiếu thu mua của mình** ([68](./68-nong-nghiep-phieu-thu-mua.md)). **Cán bộ thu mua** xác nhận hoặc từ chối; xác nhận **không tự tạo phiếu thu mua** (`YCBH-BR-03`). Bản đầu **chỉ Trồng trọt**: đơn vị canh tác là **vườn**.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Danh sách; hộp Thêm (`new`) và hộp xem (`:id`) là tuyến con của danh sách: `src/FE/src/app/modules/nong-nghiep/sale-requests/sale-requests.routes.ts` — `path: 'new',`, `path: ':id',`; `src/FE/src/app/modules/nong-nghiep/sale-requests/components/sale-request-form-dialog/sale-request-form-dialog.component.ts` — `selector: 'app-sale-request-form-dialog'`; `src/FE/src/app/modules/nong-nghiep/sale-requests/components/sale-request-view-dialog/sale-request-view-dialog.component.ts` — `selector: 'app-sale-request-view-dialog'` | Cột, ô hộp, Xác nhận · Từ chối, chế độ tài khoản Nông hộ, câu chữ: chưa đối chiếu từng câu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Phiếu này là **phiếu yêu cầu có xử lý** (một đầu phiếu nhỏ, không bảng dòng, ba trạng thái) — **cùng dạng** với phiếu yêu cầu cấp phát Pha 3 ([65](./65-nong-nghiep-yeu-cau-cap-phat-man-nong-ho-pha3.md)): danh sách C1, hộp Thêm (tuyến `/new` mở hộp), hộp xem kèm hai nút xử lý, hộp nhập lý do từ chối (C6). Chỉ nêu chỗ khác. Khuôn Pha 4 ở [66](./66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md) (P2 tông, P3 phạm vi); khuôn Pha 2 ở [52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (C1, C4, C5, C6, C8, C9).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); nhóm *Thu mua, thu hoạch*, mục *Phiếu yêu cầu bán hàng*
> **Quyền:** mục *Quyền* của [`yeu-cau-ban-hang`](../../../spec/nong-nghiep/yeu-cau-ban-hang/business-rules.md): Xem (cán bộ: mọi phiếu; nông hộ: phiếu của mình), Lập phiếu (`create`), **Xác nhận / từ chối** (`confirm`); ẩn nút theo `CH-BR-08`. Phạm vi theo nông hộ là luật dữ liệu theo loại tài khoản (`KHO-BR-15`), không là khoá quyền

**Nguồn nghiệp vụ:** `YCBH-US-01…03`, `YCBH-AC-01.1…12`, `02.1…5`, `03.1…8`, `YCBH-BR-01…05`, `YCBH-TB-01…04`; `KHO-BR-15`, `CH-BR-13`, `CH-BR-14`. Giả định áp: `P4-Q17`, `Q18`, `Q19`.

---

## Danh sách phiếu yêu cầu bán hàng (`/nong-nghiep/sale-requests`)

### Sơ đồ bố cục

Theo C1 (52) và dạng danh sách của [65](./65-nong-nghiep-yeu-cau-cap-phat-man-nong-ho-pha3.md); chỉ nêu khác:

```text
- khối danh sách = core-data-grid fill
  - Toolbar placement="attached"
    - nhóm trái: ô tìm (mã/tên phiếu, sản phẩm, nhóm sản xuất, nông hộ, tên vườn — YCBH-AC-02.2) · nút "Bộ lọc" + chip
        (+ chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi" cho tài khoản Nông hộ — C8)
    - nhóm phải: vạch ngăn · Button primary "Thêm phiếu yêu cầu bán hàng" icon `add` → /new (mở hộp trên danh sách)
  - cột: Mã phiếu yêu cầu (ghim trái, liên kết → /:id mở hộp xem; sắp xếp) · Tên phiếu yêu cầu · Sản phẩm · Nhóm sản xuất (không vẽ với Nông hộ) · Mùa vụ
         · Nông hộ (không vẽ với Nông hộ) · Vườn · Ngày gửi phiếu yêu cầu (sắp xếp, mặc định GIẢM DẦN) · Trạng thái (core-tag, P2) · cột hành động
  - cột hành động (chỉ khi có quyền Xác nhận VÀ phiếu Chờ tiếp nhận; Nông hộ không có cột này):
      `employee-approvals` "Xác nhận…" · `employee-rejections` "Từ chối…"
  - Pagination — DataGrid ghép
```

- **Bộ lọc** (`YCBH-AC-02.1`, `02.3`): **Mùa vụ** (`Combobox`), **Trạng thái** (chọn nhiều: Chờ tiếp nhận · Đã xác nhận · Đã từ chối), **Ngày gửi** (khoảng, C4). Chip cho mọi điều kiện.
- **Không cột *Số lượng dự kiến*** trên lưới (nguồn không có); xem ở hộp xem. *Cần chốt* 2.
- **Tài khoản Nông hộ** (`YCBH-AC-01.9`): chip phạm vi; không cột và ô lọc *Nông hộ*; chỉ phiếu hộ mình; phiếu hộ khác theo địa chỉ như không tồn tại (`YCBH-AC-01.10`).
- **Cán bộ không là nông hộ** thấy mọi phiếu của đơn vị (`YCBH-AC-02.5`).

### Câu chữ

Khoá `nongNghiep.saleRequests.*`.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Phiếu yêu cầu bán hàng · Nông hộ báo sản phẩm sắp thu hoạch muốn bán; cán bộ thu mua xác nhận hoặc từ chối. | `nongNghiep.saleRequests.title` · `.description` · `menu.nong-nghiep-sale-requests` |
| Nút chính · ô tìm | Thêm phiếu yêu cầu bán hàng · Tìm theo mã, tên phiếu, sản phẩm, nhóm sản xuất, nông hộ hoặc tên vườn | `nongNghiep.saleRequests.action.add` · `.search.label` |
| Cột | Mã phiếu yêu cầu · Tên phiếu yêu cầu · Sản phẩm · Nhóm sản xuất · Mùa vụ · Nông hộ · Vườn · Ngày gửi phiếu yêu cầu · Trạng thái | `nongNghiep.saleRequests.column.code` · `.name` · `.product` · `.group` · `.season` · `.household` · `.plot` · `.sentDate` · `.status` |
| Trường lọc | Mùa vụ · Trạng thái · Ngày gửi | `nongNghiep.saleRequests.filter.season` · `.status` · `.sentDate` |
| Ba trạng thái | Chờ tiếp nhận · Đã xác nhận · Đã từ chối | `nongNghiep.saleRequests.status.pending` · `.status.confirmed` · `.status.rejected` |
| `aria-label` · tooltip hai nút | Xác nhận phiếu {{code}} · Từ chối phiếu {{code}} · Xác nhận… · Từ chối… | `nongNghiep.saleRequests.row.confirmLabel` · `.row.rejectLabel` · `.row.confirm` · `.row.reject` |
| Rỗng — chưa có (cán bộ · nông hộ) | Chưa có phiếu yêu cầu bán hàng. · Bạn chưa gửi yêu cầu bán hàng nào. Gửi yêu cầu khi sản phẩm sắp thu hoạch. | `nongNghiep.saleRequests.empty.title` · `.empty.householdTitle` · `.empty.householdDescription` |
| Rỗng — không có kết quả | Không có phiếu yêu cầu phù hợp. · Đổi từ khoá hoặc bộ lọc để xem lại danh sách. · Xoá tìm kiếm và bộ lọc | `nongNghiep.saleRequests.noResults.title` · `.noResults.description` · `.noResults.clear` |
| Lỗi tải danh sách | Không tải được danh sách phiếu yêu cầu bán hàng | `nongNghiep.saleRequests.error.loadFailed` |

### Trạng thái

Như C1/K12 và danh sách của [65](./65-nong-nghiep-yeu-cau-cap-phat-man-nong-ho-pha3.md): **mặc định** có dữ liệu; **đang tải** thân lưới trống cùng chiều cao, chip phạm vi hiện ngay; **rỗng (chưa có)** `EmptyState` `first-use`, nút `primary` "Thêm phiếu yêu cầu bán hàng" khi có quyền Thêm (nông hộ — câu riêng; **không** nút khi hộ Ngừng hoạt động); **rỗng (lọc không ra)** `no-results`, "Xoá tìm kiếm và bộ lọc", không gỡ chip; **lỗi** `errorTemplate` + "Thử lại"; **kiểm tra dữ liệu** không áp dụng.

### Responsive

Như K13: cột *Mã phiếu yêu cầu* ghim trái, hành động ghim phải, còn lại cuộn ngang — không cột nào ẩn; dưới `$bp-md` "Thêm phiếu yêu cầu bán hàng" chỉ còn icon `add` giữ tên truy cập đầy đủ.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `employee-approvals`, `employee-rejections`, `tag` (menu). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Liên kết ở ô Mã phiếu mở hộp xem** (không trang chi tiết) — như phiếu yêu cầu cấp phát. *Ai trả lời:* người dùng.
2. **Số lượng dự kiến chỉ ở hộp xem**, không có cột lưới. *Ai trả lời:* người dùng.
3. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Hộp Thêm phiếu yêu cầu bán hàng (`/nong-nghiep/sale-requests/new`)

Tuyến con mở **hộp trên danh sách** (K10): chia sẻ được, Back đóng hộp, đóng hộp thì về tuyến danh sách giữ trạng thái lưới. Dưới chín ô nhập và không bảng con → **hộp** (K3), `Dialog` `md`. Nguồn: `YCBH-US-01`, `YCBH-AC-01.1…12`, `YCBH-BR-04`, `YCBH-BR-05`. Trường phiếu là **giả định đơn giản nhất** `P4-Q17`.

### Sơ đồ bố cục

```text
- Dialog md — tiêu đề "Thêm phiếu yêu cầu bán hàng"; thân là <form> (K3), core-grid hai cột (một cột khi hẹp), khe --core-space-gap-lg
  - Nông hộ* — tài khoản liên kết: FormField readonly (tên hộ mình, không đổi — YCBH-AC-01.1); nhân viên: Combobox (mọi nông hộ Hoạt động của đơn vị — YCBH-AC-01.12)
  - Mùa vụ* — Combobox; mùa vụ TRONG MÙA VỤ có vườn của nông hộ đã chọn (C5); disabled tới khi có nông hộ (nhân viên)
  - Vườn* — Combobox; vườn của nông hộ trong mùa vụ đã chọn (YCBH-AC-01.2, 01.7); disabled tới khi chọn mùa vụ; đổi mùa vụ thì xoá Vườn (K7, đọc lên)
  - Nhóm sản xuất — FormField readonly, tự điền từ mùa vụ (YCBH-AC-01.3)
  - Sản phẩm* — Combobox một mục: sản phẩm chính của mùa vụ, chọn sẵn
  - Số lượng dự kiến* (kg) — coreInput decimal, > 0 (YCBH-BR-05)
  - Ngày dự kiến thu hoạch — core-date-picker, tuỳ chọn
  - Ghi chú — textarea[coreInput] span cả hàng, bộ đếm n/500 (khởi điểm)
  - chân dồn phải: [Huỷ] (secondary) · [Gửi yêu cầu] (primary, ngoài cùng phải; type="submit")
```

- **Mã phiếu, tên phiếu** do hệ thống tự sinh, **không là ô** (`P4-Q17`); số hiện sau khi gửi.
- **Gửi** (`YCBH-AC-01.4`): phiếu **Chờ tiếp nhận**, ngày gửi = hôm nay. Sau đó **chỉ xem, không sửa, không xoá** (`YCBH-AC-01.11`, `P4-Q19`); chữ phụ dưới tiêu đề: "Gửi xong không sửa được." Bị từ chối thì gửi **phiếu mới** (`YCBH-AC-03.8`).
- **Trùng** (`YCBH-AC-01.8`): hai phiếu `Chờ tiếp nhận` cùng (mùa vụ, vườn) **được**, không chặn.
- **Vườn không thuộc mùa vụ** (`YCBH-AC-01.7`, `YCBH-TB-03`): giao diện chỉ liệt kê vườn của hộ trong mùa vụ nên không xảy ra; gọi thẳng thì lỗi dưới ô Vườn.
- **Đóng:** `Esc` và [Huỷ]; bấm nền không đóng; đã nhập dở thì hộp xác nhận bỏ `chung.roiBieuMau.*` (`CH-TB-08`). Đang gửi: [Gửi yêu cầu] `loading`, [Huỷ] `disabled`, `loadingBlocksClose`; bấm lặp chỉ gửi một lần. Gửi xong: hộp đóng, toast `success` nêu mã phiếu, danh sách tải lại về trang 1, focus về nút "Thêm phiếu yêu cầu bán hàng".
- **Hộ Ngừng hoạt động** (`NH-AC-05.10`): không vẽ nút, tuyến mở thẳng → đường 403 chung.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp · chữ phụ | Thêm phiếu yêu cầu bán hàng · Gửi xong không sửa được; bị từ chối thì gửi phiếu mới. | `nongNghiep.saleRequests.form.title` · `.form.hint.immutable` |
| Nhãn ô | Nông hộ · Mùa vụ · Vườn · Nhóm sản xuất · Sản phẩm · Số lượng dự kiến (kg) · Ngày dự kiến thu hoạch · Ghi chú | `nongNghiep.saleRequests.form.field.household` · `.season` · `.plot` · `.group` · `.product` · `.quantity` · `.expectedDate` · `.note` |
| Nút gửi | Gửi yêu cầu | `nongNghiep.saleRequests.form.submit` |
| Lỗi số lượng · vườn không thuộc mùa vụ · nông hộ không hợp lệ | Số lượng dự kiến phải lớn hơn 0. · Vui lòng chọn vườn thuộc mùa vụ đã chọn. · Vui lòng chọn nông hộ của đơn vị. | `nongNghiep.saleRequests.validation.quantity` · `.validation.plotNotInSeason` · `.validation.householdInvalid` |
| Toast gửi xong | Đã gửi phiếu yêu cầu bán hàng {{code}}. Phiếu đang chờ tiếp nhận. | `nongNghiep.saleRequests.toast.created` |

### Trạng thái

- **mặc định:** hộp theo mục trên; tài khoản liên kết: Nông hộ đã điền; Mùa vụ, Vườn `disabled` kèm hướng dẫn `nongNghiep.chung.chon.chonTruoc`.
- **đang tải:** nếu cần đọc dữ liệu điền sẵn (mùa vụ của hộ) — các ô giữ chỗ bằng `Skeleton` tới khi đọc xong; [Gửi yêu cầu] `disabled`.
- **rỗng:** hộ **chưa có mùa vụ Trong mùa vụ nào có vườn của mình**: ô Mùa vụ hiện "Không có dữ liệu" kèm hướng dẫn "Chưa có mùa vụ nào đang chạy ở vườn của bạn."; [Gửi yêu cầu] không gửi được (lỗi dưới ô).
- **lỗi:** mất kết nối khi gửi — C9 (hộp ở lại, "Không xác nhận được kết quả", nút "Tải lại"; không tự gửi lại); 403 đường chung.
- **kiểm tra dữ liệu:** lỗi dưới ô (icon cộng chữ) khi rời và khi bấm Gửi; focus ô lỗi đầu; lỗi máy chủ mất khi sửa ô đó.
- **đang gửi:** như trên.

### Responsive

Hộp `md` hẹp hơn khung nhìn thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`; lưới hai cột về một; chân giữ hai nút. **Nông hộ dùng điện thoại nhiều** (suy diễn, như [60](./60-nong-nghiep-man-nong-ho-pha2.md)): một cột, ô nhập đủ cỡ chạm.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `calendar` (ô ngày). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Trường phiếu là giả định** (`P4-Q17`): mùa vụ, vườn, sản phẩm, số lượng dự kiến, ngày dự kiến thu hoạch, ghi chú; nguồn chưa cho thấy form. *Ai trả lời:* `ba-analyst`.
2. **Hộ chưa có mùa vụ đang chạy**: không gửi được; có cho gửi "tự do" không (không gắn mùa vụ) thì cần BA. *Ai trả lời:* `ba-analyst`.

---

## Hộp xem, Xác nhận và Từ chối (`/nong-nghiep/sale-requests/:id`)

Tuyến `:id` mở **hộp xem** trên danh sách (K8). Nguồn: `YCBH-US-02`, `YCBH-US-03`, `YCBH-AC-01.10`, `01.11`, `03.1…8`, `YCBH-BR-01…03`, `YCBH-TB-01`, `02`.

### Sơ đồ bố cục

```text
- Dialog lg — tiêu đề "Phiếu yêu cầu bán hàng {{code}}"; initialFocus="container"
  - core-tag trạng thái (P2) cạnh tiêu đề
  - Descriptions columns="2":
      Mã phiếu · Tên phiếu · Sản phẩm · Nhóm sản xuất (không vẽ với Nông hộ) · Mùa vụ · Nông hộ (không vẽ với Nông hộ) · Vườn
      · Số lượng dự kiến (coreUnit, kg) · Ngày dự kiến thu hoạch · Ngày gửi phiếu yêu cầu · Ghi chú (full, multiline)
      · Người xử lý · Ngày xử lý (chỉ khi Đã xác nhận / Đã từ chối)
      · Lý do từ chối (full, multiline; chỉ khi Đã từ chối — nông hộ thấy, YCBH-AC-03.5)
  - nhóm "Thông tin hệ thống" — Ngày tạo · Người tạo (K8)
  - chân dồn phải: [Đóng] (secondary, chung.dong) · [Từ chối…] (secondary, icon `employee-rejections`) · [Xác nhận…] (primary, icon `employee-approvals`)
      — hai nút sau CHỈ khi có quyền Xác nhận VÀ phiếu Chờ tiếp nhận (YCBH-AC-03.1, 03.2, 03.6); Nông hộ không có
```

- **Xác nhận…** → hộp xác nhận `DialogService.confirm` mức `ask` (C6): tiêu đề "Xác nhận phiếu {{code}} của {{household}}?", mô tả "Nông hộ sẽ thấy phiếu đã được xác nhận. Việc này không tự tạo phiếu thu mua; hãy lập phiếu thu mua khi thu mua." (`YCBH-AC-03.3`, `YCBH-BR-03`). Thành công: hộp đóng, toast, danh sách tải lại, hộp xem mở lại ở **Đã xác nhận**, focus về tiêu đề hộp.
- **Từ chối…** → **hộp nhập lý do** (C6): `Dialog` `sm`, `<form>`, `textarea[coreInput]` **bắt buộc**, `maxlength` 500 (khởi điểm) kèm bộ đếm; chân [Huỷ] rồi [Từ chối] (`type="submit"`; tên nút là chính hành động); trống → lỗi dưới ô (`YCBH-TB-01`, `YCBH-AC-03.4`). Thành công: **Đã từ chối**, lý do hiện ở hộp xem, nông hộ thấy lý do (`YCBH-AC-03.5`).
- **Người khác vừa xử lý** (`YCBH-AC-03.7`, `YCBH-TB-02`): hộp thông báo `warning` nêu trạng thái và người xử lý; hộp xem tải lại và **mất** hai nút (C9). **Đã xử lý thì không đổi lại** (`YCBH-BR-01`, `YCBH-AC-03.6`).
- **Nông hộ xem phiếu của mình** (`YCBH-AC-01.11`): chỉ đọc, chân chỉ [Đóng]; thấy trạng thái và lý do nếu từ chối. **Bị từ chối muốn gửi lại**: gửi phiếu mới bằng nút "Thêm phiếu yêu cầu bán hàng" ở danh sách (`YCBH-AC-03.8`).
- **Phiếu hộ khác theo địa chỉ** (`YCBH-AC-01.10`): hộp **không mở**, `EmptyState` `error` "Bản ghi không còn tồn tại" + "Về danh sách" (C8).
- **Accessibility:** như K8 — `role="dialog"`, tên là tiêu đề, focus vào chính hộp; Tab: [Đóng] → [Từ chối…] → [Xác nhận…]; `Esc` và [Đóng] đóng; bấm nền không đóng; focus về liên kết mã phiếu đã mở.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp xem | Phiếu yêu cầu bán hàng {{code}} | `nongNghiep.saleRequests.detail.title` |
| Nhãn mục thêm | Người xử lý · Ngày xử lý · Lý do từ chối · Ngày gửi phiếu yêu cầu | `nongNghiep.saleRequests.detail.handledBy` · `.handledAt` · `.rejectReason` · `.sentDate` |
| Nút chân | Xác nhận… · Từ chối… | `nongNghiep.saleRequests.detail.action.confirm` · `.action.reject` |
| Hộp xác nhận — tiêu đề · mô tả · nút | Xác nhận phiếu {{code}} của {{household}}? · Nông hộ sẽ thấy phiếu đã được xác nhận. Việc này không tự tạo phiếu thu mua; hãy lập phiếu thu mua khi thu mua. · Xác nhận | `nongNghiep.saleRequests.confirm.title` · `.confirm.message` · `.confirm.confirm` |
| Hộp từ chối — tiêu đề · nhãn · nút | Từ chối phiếu {{code}} · Lý do từ chối · Từ chối | `nongNghiep.saleRequests.reject.title` · `.reject.reason` · `.reject.confirm` |
| Toast xác nhận · từ chối | Đã xác nhận phiếu {{code}}. · Đã từ chối phiếu {{code}}. | `nongNghiep.saleRequests.toast.confirmed` · `.toast.rejected` |
| Hộp phiếu đã xử lý | Phiếu này đã được {{user}} xử lý: {{status}}. | `nongNghiep.saleRequests.error.alreadyProcessed` |
| Các nhãn mục còn lại | dùng `nongNghiep.saleRequests.column.*` · `.form.field.*` (không khoá nhãn thứ hai) | — |
| Bản ghi không còn · nút về danh sách | dùng `nongNghiep.chung.phamVi.khongTonTai` · `.veDanhSach` | — |

### Trạng thái

- **mặc định:** hộp theo sơ đồ; hai nút xử lý chỉ khi có quyền và Chờ tiếp nhận.
- **đang tải:** nằm ở liên kết mã phiếu của dòng (`loading` trước khi mở hộp, K8); không trạng thái tải trong hộp.
- **rỗng:** giá trị trống "—".
- **lỗi:** phiếu đã xoá / của hộ khác — hộp **không mở**, `EmptyState` `error` + "Về danh sách"; lỗi xử lý — hộp thông báo `warning`; mất kết nối khi xử lý — C9.
- **kiểm tra dữ liệu:** chỉ ở hộp lý do từ chối (trống → lỗi dưới ô, focus lại ô).
- **đang gửi:** nút hành động `loading`, [Huỷ] `disabled`.

### Responsive

Như K8/K13: hộp `lg` hẹp thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`; `Descriptions` về một cột; chân giữ ba nút, hẹp quá thì [Từ chối…] và [Xác nhận…] chỉ còn icon (giữ tên truy cập đầy đủ).

### Icon

Bảng [Icons.md](../Icons.md) §5: `employee-approvals`, `employee-rejections`. Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Xác nhận không tự tạo phiếu thu mua** (`YCBH-BR-03`, `P4-Q18`): hộp nói rõ; muốn nút "Tạo phiếu thu mua từ yêu cầu này" thì cần BA. *Ai trả lời:* `ba-analyst`.
2. **Hộp lý do 500 ký tự** (khởi điểm, cùng điểm 7 của tệp 52). *Ai trả lời:* `ba-analyst`.

---

## Chế độ tài khoản Nông hộ ở Pha 4

**Không dựng màn mới.** Tài khoản liên kết một hồ sơ nông hộ ([51](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md), [60](./60-nong-nghiep-man-nong-ho-pha2.md); `CH-BR-13`) ở Pha 4 có **bốn việc**: **xem kế hoạch thu mua và đơn giá** của nhóm mình, **xem thu hoạch** của nhóm (và dòng của mình), **xem phiếu thu mua** của mình, **gửi và theo dõi yêu cầu bán hàng**. Mỗi việc là **chế độ** của màn đã có cộng phạm vi hẹp (P3 của [66](./66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md), C8). Tệp này là **chủ của câu hỏi "tài khoản Nông hộ thấy gì và sửa được ô nào" ở Pha 4**; các tệp màn chỉ nêu phần của mình rồi trỏ về đây.

**Thấy mục menu nào** (còn tuỳ vai trò cho `read`; bảng là mặc định của vai trò gợi ý):

| Mục menu | Tài khoản Nông hộ | Phạm vi |
| --- | --- | --- |
| Kế hoạch thu mua ([66](./66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md)) | **Xem** — thấy kế hoạch, đợt và **đơn giá kế hoạch** | **Cấp nhóm**: kế hoạch của nhóm mình (`KHTM-AC-01.14`); chip "Chỉ dữ liệu của nhóm sản xuất tôi" |
| Thu hoạch ([67](./67-nong-nghiep-thu-hoach.md)) | **Xem** | **Cấp nhóm** cho dòng tổng hợp; trong hộp xem **chỉ dòng của hộ mình** (`TH-BR-05`) |
| Phiếu thu mua ([68](./68-nong-nghiep-phieu-thu-mua.md)) | **Xem**, chỉ phiếu **Hoàn thành** (`PTM-AC-04.1`, `04.3`) | **Cấp nông hộ**: phiếu của hộ mình |
| Phiếu yêu cầu bán hàng | **Xem, Thêm phiếu** | **Cấp nông hộ**: phiếu của hộ mình |

**Ô nào sửa được** ("Sửa được" = ô nhập có tác dụng; "Cố định" = hiện giá trị, không đổi; "Không vẽ" = không có trên màn):

| Màn · hộp | Sửa được | Cố định | Không vẽ |
| --- | --- | --- | --- |
| Hộp **Thêm phiếu yêu cầu bán hàng** | Mùa vụ · Vườn · Sản phẩm · Số lượng dự kiến · Ngày dự kiến thu hoạch · Ghi chú | **Nông hộ** (hộ mình, `readonly`); Nhóm sản xuất (theo mùa vụ) | — |
| Hộp **xem phiếu yêu cầu bán hàng** | Không có ô nhập | Mọi mục (chữ), kèm lý do nếu bị từ chối | [Xác nhận…], [Từ chối…]; mục *Nông hộ* |
| Kế hoạch thu mua (danh sách, trang xem) | Ô tìm, bộ lọc | Chip phạm vi nhóm | Mọi nút Thêm, Sửa, Chốt, Hoàn thành, Xoá; cột *Nhóm sản xuất* |
| Thu hoạch (danh sách, hộp xem) | Ô tìm, bộ lọc, chế độ xem | Chip phạm vi nhóm | Cột *Nhóm sản xuất*; mọi dòng nông hộ khác trong hộp |
| Phiếu thu mua (danh sách, trang xem) | Ô tìm, bộ lọc | Chip "Chỉ dữ liệu của nông hộ tôi"; trạng thái luôn Hoàn thành | Mọi nút Thêm, Sửa, Hoàn thành, Xoá; cột và ô lọc *Nông hộ*, *Trạng thái* |

- **Hộ thấy tiền của mình** ở phiếu thu mua: số lượng, giá, **tổng tiền**, **số tiền còn nợ**, ngày thu mua, kèm "Đã trả" suy ra (`PTM-AC-04.2`). Không thấy phiếu nháp.
- **Hộ thấy đơn giá kế hoạch** ngay khi cán bộ điền (`KHTM-AC-01.13`, `KHTM-BR-04`); không có thông báo đẩy — thông báo chỉ trong ứng dụng, thuộc pha thông báo.
- **Hộ Ngừng hoạt động** (`NH-AC-05.10`): `Alert` `warning` đầu màn (dùng lại `nongNghiep.households.mine.inactiveNotice` của tệp 51); **không vẽ** "Thêm phiếu yêu cầu bán hàng"; danh sách, hộp xem vẫn đọc được.
- **Bản ghi của hộ khác hay nhóm khác theo địa chỉ** (`CH-TB-11`, `KHTM-AC-01.15`, `YCBH-AC-01.10`, `PTM-AC-04.4`): như **không tồn tại** — `EmptyState` `error` "Bản ghi không còn tồn tại" kèm "Về danh sách" của chính màn đó; không nói "không có quyền".
- **Mất quyền hay gỡ liên kết giữa phiên:** lần gọi kế trả 403 hay phạm vi đổi; màn tải lại theo đường chung, không báo lỗi riêng.

## Mã lỗi → chỗ hiện (yêu cầu bán hàng)

**Chưa có card hợp đồng Pha 4**: mã là **đề xuất dạng** cho `backend-expert` (`<TÀI_NGUYÊN>` = `SALE_REQUEST`); mã dùng chung theo K14, C10.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô trống, số lượng ≤ 0 (`CH-TB-04`) | `CORE.VALIDATION.FAILED` kèm `fieldErrors` | Dưới ô tương ứng | Có — Gửi |
| Vườn không thuộc mùa vụ (`YCBH-TB-03`) | `NONGNGHIEP.SALE_REQUEST.PLOT_NOT_IN_SEASON` | Dưới ô Vườn | Có — Gửi |
| Nông hộ không hợp lệ (`YCBH-TB-04`) | `NONGNGHIEP.SALE_REQUEST.HOUSEHOLD_INVALID` | Dưới ô Nông hộ | Có — Gửi |
| Từ chối thiếu lý do (`YCBH-TB-01`) | `CORE.VALIDATION.FAILED` trên `Reason` | Dưới ô Lý do của hộp từ chối | Có — Từ chối |
| Phiếu đã xử lý (`YCBH-TB-02`) | `NONGNGHIEP.SALE_REQUEST.ALREADY_PROCESSED` | Hộp thông báo `warning`, hộp xem tải lại | Có — Xác nhận, Từ chối |
| Mở phiếu hộ khác, đã xoá | `NONGNGHIEP.SALE_REQUEST.NOT_FOUND` | `EmptyState` `error` + nút về danh sách | Không — lệnh đọc |
| 403, 409 | như Core | Đường chung; 409 — toast + tải lại (C9) | Không |

## Phân quyền theo nút

Đúng quyền, đúng trạng thái, đúng phạm vi ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) *Phân quyền theo nút — nguyên tắc*); khoá ở mục *Quyền* của tệp menu, không chép sang đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).

| Phần tử | Hành động | Điều kiện |
| --- | --- | --- |
| Mục menu, danh sách, hộp xem | Xem | Nông hộ: chỉ phiếu của hộ mình |
| "Thêm phiếu yêu cầu bán hàng", tuyến `new` | Thêm (`create`) | Hộ liên kết: hộ phải Hoạt động |
| Cột hành động, [Xác nhận…], [Từ chối…] | **Xác nhận** (`confirm`, quyền riêng) | Phiếu **Chờ tiếp nhận**; Nông hộ không có |
| Sửa, Xoá phiếu | **Không ai có** | Phiếu đã gửi chỉ xem (`P4-Q19`) |

## Ngoại lệ so với khuôn danh sách của Core

Không thêm component và không đổi khuôn sáu vùng. Hộp form và hộp xem theo K3, K8. **Không có ngoại lệ có tên.**

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.

## Cần chốt chung của tệp

1. **Tuyến `new` và `:id` mở hộp** (như [65](./65-nong-nghiep-yeu-cau-cap-phat-man-nong-ho-pha3.md)). *Ai trả lời:* `frontend-expert` báo khi dựng.
2. **Hai phiếu yêu cầu (cấp phát, bán hàng) cùng dạng** — nếu dựng thấy lặp thì tách **một** component Core "phiếu yêu cầu có xử lý"; spec **chưa** viết component và **chưa** thêm hàng vào [COMPONENTS.md](../COMPONENTS.md). *Ai trả lời:* người dùng.
3. **Câu chữ:** đã duyệt (người dùng 2026-12-04).
