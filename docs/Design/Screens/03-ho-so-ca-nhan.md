---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Hồ sơ cá nhân — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Màn đã dựng ở `src/FE` (bốn khối `core-card`, `core-page-header`, `core-form-field`, `core-dialog-confirm`). Spec ghép từ component Core theo quyết định 4 của [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md); chỗ khác nguồn hình thức ghi ở cuối. Thứ đổi so với màn đang chạy: thông tin không sửa được (tên đăng nhập, email) hiện bằng `Descriptions` thay cho ô chỉ đọc, `Alert` thay `NoticeBanner`, câu "Trường có dấu * là bắt buộc" ở đầu hai form. Bảng "Có thật hôm nay → sẽ thành" ngay dưới ghi từng chỗ. Chưa ai mở source ra so trọn từng mục nên `verified:` về `chua-doi-chieu` — ngày đối chiếu cũ của tệp không còn đúng với nội dung đã viết lại.

**Hình thức theo HIG đã dịch ([DESIGN.md](../DESIGN.md) §1.2), xét lại 2026-11-17.** **Nghiệp vụ giữ nguyên** — ba trường sửa được, hai form độc lập mỗi form một `version` và một luồng 409, đổi mật khẩu, từ bỏ cờ đặc quyền một chiều, mọi câu đã duyệt ([ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42). Hình thức: đầu trang là hàng tiêu đề của [PageHeader.md](../Components/PageHeader.md), vùng nội dung đệm theo [AppShell.md](../Components/AppShell.md); hộp xác nhận từ bỏ cờ theo [Dialog.md](../Components/Dialog.md) — [Huỷ][Từ bỏ cờ đặc quyền], nút xác nhận `danger` ở mép cuối (bảng dịch hàng 35, 37); thông điệp lỗi của lớp xuyên suốt theo Q3; icon theo [Icons.md](../Icons.md); điểm ngắt theo khung (`$bp-nav`).

Mọi người dùng đã đăng nhập vào được từ menu tài khoản ở thanh đầu ([00-khung-ung-dung.md](./00-khung-ung-dung.md)): xem hồ sơ của mình; sửa họ tên, số điện thoại, ngôn ngữ ưa thích; **tự đổi mật khẩu**. Tài khoản mang cờ đặc quyền thấy thêm lời nhắc và khối **tự từ bỏ** cờ. Nghiệp vụ: [N9](../../luong/N9-sua-ho-so-ca-nhan.md), [V1](../../luong/V1-cai-dat-lan-dau.md) bước 9, [profile.md](../../contracts/profile.md), [auth.md](../../contracts/auth.md) §6.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)).
> **Quyền:** không cần permission — ba endpoint hồ sơ và endpoint đổi mật khẩu mang `[AuthenticatedOnly]` ([profile.md](../../contracts/profile.md) §1–§3 · [auth.md](../../contracts/auth.md) §6 · [ADR-0024](../../adr/0024-ba-muc-khai-bao-phan-quyen-endpoint.md)). Tuyến qua `authGuard` và `mustChangePasswordGuard`, **không** qua `permissionGuard` ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §4).

## Có thật hôm nay → sẽ thành

Đối chiếu 2026-11-10, chỉ bằng đọc mã (không chạy ứng dụng). `.html` và `.ts` dưới đây là `ho-so.page.html` và `ho-so.page.ts` ở `src/FE/src/app/platform/ho-so/pages/ho-so/`. Neo bằng chuỗi tìm được trong tệp.

| Khoản | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Đầu trang | `.html`: chuỗi `<core-page-header [title]="'hoSo.tieuDe'` — chỉ tiêu đề | Giữ |
| Tuyến, rời trang khi còn thay đổi | `src/FE/src/app/platform/ho-so/ho-so.routes.ts`: chuỗi `canDeactivate: [unsavedChangesGuard]` | Giữ |
| Tên đăng nhập, email | `.html`: chuỗi `<core-form-field [label]="'hoSo.truong.tenDangNhap' \| translate" [readonly]="true">` và chuỗi `[readonly]="true"` ở ô email | **Mới:** `Descriptions` ([Descriptions.md](../Components/Descriptions.md), còn `📐`), không còn ô chỉ đọc |
| Họ tên, số điện thoại, ngôn ngữ ưa thích | `.html`: chuỗi `[formControl]="formThongTin.controls.fullName"`, `.controls.phoneNumber`, `.controls.preferredLanguage` (`<select` `coreInput`); `.ts`: chuỗi `tuyChonNgonNgu` | Giữ |
| Thông báo cả màn và trong thẻ | `.html`: chuỗi `<core-alert tone="warning"`, chuỗi `<core-alert tone="danger">`, chuỗi `coreAlertActions`; chuỗi `<div coreLiveRegion="assertive">` bao `Alert` lỗi lưu | Giữ — đã là `core-alert` ([Alert.md](../Components/Alert.md)) |
| Nút "Lưu", "Đổi mật khẩu" | `.html`: chuỗi `type="submit" [loading]="dangLuuThongTin()"` và `[loading]="dangDoiMatKhau()"` nằm trong thân `<form>` | Chân thẻ `[coreCardFooter]` — cần `form` xuyên qua `Button` ([Button.md](../Components/Button.md)) |
| Trạng thái tải và lỗi tải của thẻ thông tin | `.html`: chuỗi `<core-card` kèm `[state]=`, chuỗi `[errorText]=`, chuỗi `coreCardStateAction` cho nút thử lại | Giữ — theo trạng thái của [Card.md](../Components/Card.md); không còn skeleton năm hàng tự vẽ |
| Khối cờ đặc quyền | `.html`: chuỗi `@if (hoSo()?.coDacQuyen)` hai lần (cảnh báo và thẻ); chuỗi `<div coreCardFooter>` | Giữ |
| Hộp xác nhận từ bỏ cờ | `.html`: chuỗi `<core-dialog-confirm` với `severity="danger"`, `[error]="loiTuBo()"` | Giữ |
| Làm mới phiên sau từ bỏ cờ | `.ts`: chuỗi `void this.auth.lamMoiPhien({ napLaiMenu: true });` | Giữ |
| `GET` hồ sơ không đè form đang dở, `version` | `.ts`: chuỗi `const versionCu = this.hoSo()?.version ?? hs.version;`, chuỗi `this.napDeFormLanToi = true;` | Giữ |
| Ghi chú "Trường có dấu * là bắt buộc" | Chưa có — `.html` không có câu đó | **Mới:** ở đầu hai form, khoá `chung.ghiChuBatBuoc` |

---

## Hồ sơ cá nhân (`/ho-so`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — vùng nội dung: đệm ngang --core-layout-page-padding-inline, đệm dọc --core-space-section-md cả trên lẫn dưới
           (AppShell.md §Kích thước); không trần bề rộng, cuộn dọc khi nội dung dài
    - PageHeader — hàng tiêu đề: chỉ title <h1>; không mô tả, không hành động
    - cột nội dung — cột flex, bề rộng tối đa --layout-form-w, căn trái; khe giữa các khối --core-space-section-md
      - core-alert tone="warning" heading "Tài khoản đang mang cờ đặc quyền" — nhắc từ bỏ cờ
          CHỈ render khi GET hồ sơ trả hasPermissionBypass = true
      - core-card heading "Thông tin cá nhân" (h2)
        - [theo trạng thái — mục Trạng thái]: state="loading" · state="error" kèm nút Thử lại ở [coreCardStateAction] ·
            core-alert tone="warning" xung đột · core-alert tone="danger" lỗi lưu (mỗi cái trong vùng [coreLiveRegion] luôn có mặt)
        - dl[coreDescriptions] columns="auto" — chỉ đọc, hai mục:
            div[coreDescription] "Tên đăng nhập" — userName
            div[coreDescription] "Email" — email
        - chữ phụ dưới Descriptions — gợi ý: đổi email qua quản trị viên của đơn vị
        - form novalidate, một cột, khe giữa hai trường --core-space-gap-md
          - chữ phụ đầu form — "Trường có dấu * là bắt buộc."
          - core-form-field required "Họ tên" — input[coreInput] text, autocomplete name
          - core-form-field "Số điện thoại" — input[coreInput] text, autocomplete tel, inputmode tel
          - core-form-field "Ngôn ngữ ưa thích" — select[coreInput]: lựa chọn đầu = mặc định hệ thống, rồi danh sách ngôn ngữ
        - [coreCardFooter]: button primary type submit "Lưu" (form qua thuộc tính form)
      - core-card heading "Đổi mật khẩu" (h2)
        - core-alert tone="danger" cỡ nhỏ — khi lỗi không gắn được vào ô
        - form novalidate, một cột
          - chữ phụ đầu form — "Trường có dấu * là bắt buộc."
          - core-form-field required "Mật khẩu hiện tại"     — input[coreInput] password, autocomplete current-password
          - core-form-field required "Mật khẩu mới"          — input[coreInput] password, autocomplete new-password; hint: câu chính sách tĩnh
          - core-form-field required "Nhập lại mật khẩu mới" — input[coreInput] password, autocomplete new-password
        - [coreCardFooter]: button primary type submit "Đổi mật khẩu"
      - core-card heading "Cờ đặc quyền" (h2)
          CHỈ render khi GET hồ sơ trả hasPermissionBypass = true
        - thân: mô tả hệ quả
        - [coreCardFooter]: button secondary "Từ bỏ cờ đặc quyền" → mở core-dialog-confirm
- hộp xác nhận từ bỏ cờ — lớp nổi; chân dồn phải [Huỷ][Từ bỏ cờ đặc quyền]: Huỷ trước, nút xác nhận `danger` (nền nhạt, chữ đỏ —
    Button.md) ở mép cuối; focus lúc mở ở Huỷ (bảng dịch hàng 35–37)
```

| Quyết định bố cục | Căn cứ |
| --- | --- |
| Thông tin **không bao giờ sửa được** hiện bằng `Descriptions`, không bằng ô chỉ đọc: tên đăng nhập và email nay là chữ nhãn–giá trị; họ tên, số điện thoại, ngôn ngữ là ô nhập. `PUT` chỉ gửi ba trường sửa được | NXT, pattern Form nhập liệu, mục *Xem và sửa*: trường không bao giờ sửa được thì hiển thị dạng chữ · [profile.md](../../contracts/profile.md) §1, §2 · [Descriptions.md](../Components/Descriptions.md) |
| Hồ sơ **không** chuyển giữa chế độ xem và chế độ sửa bằng nút "Sửa": ba trường sửa được luôn là ô nhập, `Lưu` ở chân thẻ. Giữ hành vi đang chạy: form luôn sửa được, `unsavedChangesGuard`, nạp đè sau 409 | [N9](../../luong/N9-sua-ho-so-ca-nhan.md) · mục *Ngoại lệ so với nguồn hình thức* |
| Không dùng `ObjectPage`: màn có hai form độc lập, mỗi form một nút gửi, một `version` và một luồng 409 riêng — một thanh chân dính đáy cho cả trang làm mờ nút ấy lưu form nào. Mỗi thẻ mang đúng một `primary` | [ObjectPage.md](../Components/ObjectPage.md) §Khi nào dùng · [Button.md](../Components/Button.md) §Biến thể |
| Họ tên mang dấu bắt buộc; ghi chú nghĩa của dấu ở đầu mỗi form | [profile.md](../../contracts/profile.md) §2 · [FormField.md](../Components/FormField.md) §Accessibility |
| Ô mật khẩu là `input[coreInput][type=password]` của `FormField` — cùng component với màn Đăng nhập; `revealable` bật sẵn, màn không tắt | [FormField.md](../Components/FormField.md) §Biến thể · §API dự kiến |
| Ô "Ngôn ngữ ưa thích" là `select` trong `FormField`: một phương án có giá trị mặc định hợp lý, dưới mười lăm mục. Tên từng ngôn ngữ là dữ liệu seam `CORE_I18N`, viết bằng **chính ngôn ngữ đó**, mỗi lựa chọn mang `lang` | NXT, pattern Form nhập liệu, mục *Chọn control chọn lựa* · [08-i18n.md](../../wiki-core/fe/08-i18n.md) §2.3 |
| Có ô nhập lại mật khẩu mới, kiểm khớp ở FE; gợi ý chính sách là câu tĩnh | [01-dang-nhap.md](./01-dang-nhap.md), màn đổi mật khẩu bắt buộc |
| Các `Card` xếp dọc, không lồng nhau; form một cột ở mọi ngưỡng, không dùng `form-grid` | [Card.md](../Components/Card.md) · [FormField.md](../Components/FormField.md) §Responsive |
| Lời nhắc từ bỏ cờ là `Alert` `warning` đầu cột; thao tác từ bỏ ở `Card` riêng | [V1](../../luong/V1-cai-dat-lan-dau.md) §6 · [Alert.md](../Components/Alert.md) §Khi nào dùng |
| Nút mở hộp là nút thường; nút xác nhận **trong** hộp là nút `danger` — từ bỏ cờ là thao tác một chiều, không lấy lại được; đứng **sau** "Huỷ", ở mép cuối hàng nút; focus lúc mở ở "Huỷ" | Bảng dịch hàng 35, 36, 37 ([DESIGN.md](../DESIGN.md) §1.2) · [Button.md](../Components/Button.md) §Biến thể · [Dialog.md](../Components/Dialog.md) |
| Hộp xác nhận mức cảnh báo cao nhất của `Dialog` — từ bỏ cờ là thao tác **một chiều**; không thay bằng "Hoàn tác" | [profile.md](../../contracts/profile.md) §3 · [Dialog.md](../Components/Dialog.md) §Biến thể |

### Câu chữ

Câu không ghi nguồn: người dùng duyệt 2026-09-15 ([Screen.md](../Templates/Screen.md) §2). Câu mới của lượt viết lại ngày 2026-11-10 (ghi chú bắt buộc) người dùng duyệt chung cùng ngày ([nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md), dòng về phạm vi lời duyệt chung).

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề trang (`title` tuyến, `<h1>`) · tiêu đề `Card` thông tin | Hồ sơ cá nhân · Thông tin cá nhân | `hoSo.tieuDe` · `hoSo.thongTin.tieuDe` | [profile.md](../../contracts/profile.md) tên card, đoạn mở đầu |
| Nhãn tên đăng nhập · email (nhãn của `Descriptions`) | Tên đăng nhập · Email | `hoSo.truong.tenDangNhap` · `hoSo.truong.email` | [auth.md](../../contracts/auth.md) §3 · [profile.md](../../contracts/profile.md) §1 |
| Gợi ý dưới email | Muốn đổi email, liên hệ quản trị viên của đơn vị. | `hoSo.goiY.doiQuaQuanTri` | duyệt · [profile.md](../../contracts/profile.md) §1, §2 Ghi chú |
| Ghi chú đầu hai form | Trường có dấu * là bắt buộc. | `chung.ghiChuBatBuoc` | [FormField.md](../Components/FormField.md) §Accessibility |
| Nhãn họ tên · số điện thoại · ngôn ngữ | Họ tên · Số điện thoại · Ngôn ngữ ưa thích | `hoSo.truong.hoTen` · `hoSo.truong.soDienThoai` · `hoSo.truong.ngonNguUaThich` | [N9](../../luong/N9-sua-ho-so-ca-nhan.md) §3 |
| Lựa chọn đầu của ô ngôn ngữ | Theo mặc định của hệ thống | `hoSo.ngonNgu.macDinhHeThong` | duyệt · [profile.md](../../contracts/profile.md) §1 |
| Tên từng ngôn ngữ | Dữ liệu seam `CORE_I18N`, không qua khoá; viết bằng **chính ngôn ngữ đó**, mỗi lựa chọn mang `lang`. Ô ngôn ngữ ở màn này là `select`, không ghép component đổi ngôn ngữ nào | — | [08-i18n.md](../../wiki-core/fe/08-i18n.md) §2.3 |
| Nút lưu · nút thử lại | Lưu · Thử lại | `chung.luu` · `chung.thuLai` | [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §5.3 · [Card.md](../Components/Card.md) §Trạng thái |
| Nút tải lại ở `Alert` xung đột đồng thời (409) | Tải lại | `hoSo.hanhDong.taiLai` | [10-nguoi-dung.md](./10-nguoi-dung.md) §Trạng thái · [11-vai-tro.md](./11-vai-tro.md) §Câu chữ — cùng mẫu `<miền>.hanhDong.taiLai`, tách khỏi nút thử lại chung vì đây là tải lại dữ liệu sau xung đột, không phải thử lại cùng yêu cầu đã hỏng |
| Toast lưu thành công · tiêu đề câu lỗi tải của `Card` | Đã lưu hồ sơ. · Không tải được hồ sơ | `hoSo.thongBao.luuThanhCong` · `hoSo.loi.taiThatBai` | duyệt |
| Thân câu lỗi tải của `Card`, thân `Alert` lỗi lưu và lỗi đổi mật khẩu | Câu dịch theo mã; không có envelope thì chọn theo status: `0` hoặc lỗi không đến từ HTTP (timeout) → mất kết nối; ngoài 5xx (5xx đi lớp xuyên suốt, mục Trạng thái) → phản hồi không hợp lệ, kèm mã HTTP | `loi.<mã>` · `loi.CORE.CLIENT.NO_CONNECTION` · `loi.CORE.CLIENT.INVALID_RESPONSE` | [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 · [be-cqrs-handler.md](../../quy-uoc/be-cqrs-handler.md) §7.4 |
| Thân `Alert` — gọi quá nhanh (429) | Bạn thao tác quá nhanh. Thử lại sau {{RetryAfterSeconds}} giây. — như màn Đăng nhập | `loi.CORE.RATE_LIMIT.EXCEEDED` | [01-dang-nhap.md](./01-dang-nhap.md) · [auth.md](../../contracts/auth.md) §10 |
| Lỗi dưới ô — bỏ trống · quá dài · sai khuôn | Câu của validator bắt buộc, độ dài, khuôn | `loi.CORE.CLIENT.VALIDATION_REQUIRED` · `loi.CORE.CLIENT.VALIDATION_MAXLENGTH` · `loi.CORE.CLIENT.VALIDATION_PATTERN` | [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §5.3 |
| Lỗi dưới ô từ máy chủ | Câu dịch từ mã trong `fieldErrors` | `loi.<mã>` | [profile.md](../../contracts/profile.md) §2 · [auth.md](../../contracts/auth.md) §6 |
| Tiêu đề `Alert` nhắc cờ | Tài khoản đang mang cờ đặc quyền | `hoSo.coDacQuyen.nhac.tieuDe` | duyệt · [V1](../../luong/V1-cai-dat-lan-dau.md) §3 bước 9 |
| Thân `Alert` nhắc cờ | Tài khoản này có mọi quyền mà không cần vai trò. Khi đơn vị đã có người khác quản trị phân quyền qua vai trò, hãy từ bỏ cờ ở khối Cờ đặc quyền. | `hoSo.coDacQuyen.nhac.noiDung` | duyệt · [profile.md](../../contracts/profile.md) §3 · [V1](../../luong/V1-cai-dat-lan-dau.md) §6 |
| Tiêu đề `Card` đổi mật khẩu · nút đổi mật khẩu | Đổi mật khẩu · Đổi mật khẩu | `hoSo.doiMatKhau.tieuDe` · `xacThuc.matKhau.nutDoi` | [Icons.md](../Icons.md) §5, tên hành động |
| Nhãn ba ô mật khẩu · nút hiện/ẩn · gợi ý chính sách · lỗi trùng mật khẩu hiện tại · lỗi nhập lại không khớp | Như [01-dang-nhap.md](./01-dang-nhap.md) | `xacThuc.matKhau.hienTai` · `xacThuc.matKhau.moi` · `xacThuc.matKhau.nhapLai` · `xacThuc.matKhau.hien` · `xacThuc.matKhau.an` · `xacThuc.matKhau.goiYChinhSach` · `loi.CORE.AUTH.NEW_PASSWORD_SAME_AS_CURRENT` · `loi.CORE.CLIENT.VALIDATION_MISMATCH` | Dùng chung với [01-dang-nhap.md](./01-dang-nhap.md) |
| Toast đổi mật khẩu thành công | Đã đổi mật khẩu. Các phiên đăng nhập khác của tài khoản sẽ bị đăng xuất. | `hoSo.doiMatKhau.thongBao.thanhCong` | duyệt · [auth.md](../../contracts/auth.md) §6, Ghi chú |
| Tiêu đề `Card` cờ đặc quyền · nút mở hộp xác nhận | Cờ đặc quyền · Từ bỏ cờ đặc quyền | `hoSo.coDacQuyen.tieuDe` · `hoSo.coDacQuyen.nutTuBo` | [V1](../../luong/V1-cai-dat-lan-dau.md) §3 bước 9 |
| Mô tả `Card` cờ đặc quyền | Từ bỏ cờ thì tài khoản chỉ còn quyền đến từ vai trò của nó. Chỉ từ bỏ được khi đơn vị còn ít nhất một tài khoản khác, không bị khoá, có quyền sửa phân quyền qua vai trò. | `hoSo.coDacQuyen.moTa` | duyệt · [profile.md](../../contracts/profile.md) §3 |
| Tiêu đề hộp xác nhận | Từ bỏ cờ đặc quyền? | `hoSo.coDacQuyen.xacNhan.tieuDe` | duyệt |
| Nội dung hộp xác nhận | Không bật lại được cờ này. Từ bây giờ tài khoản chỉ còn quyền đến từ vai trò — áp dụng ngay ở mọi phiên đăng nhập. | `hoSo.coDacQuyen.xacNhan.noiDung` | duyệt 2026-09-30 · [profile.md](../../contracts/profile.md) §3, Ghi chú |
| Nút xác nhận trong hộp (nhãn nói đúng hành động) · nút huỷ (`cancelLabel = null`) | Từ bỏ cờ đặc quyền · nhãn huỷ chung | `hoSo.coDacQuyen.xacNhan.nut` · `chung.huy` | [Dialog.md](../Components/Dialog.md) §API dự kiến — `core-dialog-confirm` |
| Lỗi từ bỏ — đơn vị chưa có người quản trị phân quyền khác | Chưa từ bỏ được: đơn vị cần ít nhất một tài khoản khác, không bị khoá, có quyền sửa phân quyền qua vai trò. | `loi.CORE.PROFILE.NO_OTHER_PERMISSION_ADMIN` | duyệt · [profile.md](../../contracts/profile.md) §3 |
| Lỗi từ bỏ — tài khoản không còn mang cờ | Tài khoản không còn mang cờ đặc quyền. | `loi.CORE.PROFILE.PERMISSION_BYPASS_NOT_HELD` | duyệt · [profile.md](../../contracts/profile.md) §3 |
| Toast từ bỏ thành công | Đã từ bỏ cờ đặc quyền. | `hoSo.coDacQuyen.thongBao.thanhCong` | duyệt |
| Chữ ẩn đọc trước nội dung `Alert` lỗi | Lỗi | `chung.thongBao.loi` | [Alert.md](../Components/Alert.md) §Accessibility |

### Trạng thái

Căn cứ: [profile.md](../../contracts/profile.md) §1–§3 · [auth.md](../../contracts/auth.md) §6, §10, §11 · [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 · [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8 · [Card.md](../Components/Card.md), [Skeleton.md](../Components/Skeleton.md), [Alert.md](../Components/Alert.md), [Dialog.md](../Components/Dialog.md), [FormField.md](../Components/FormField.md) · [09-forms-validation.md](../../wiki-core/fe/09-forms-validation.md) §4 · [08-i18n.md](../../wiki-core/fe/08-i18n.md) §2.3. Mỗi trạng thái một mục; cái nào không áp dụng ghi lý do.

- **mặc định:** `Descriptions` và form thông tin điền sẵn từ `GET`; form đổi mật khẩu ba ô trống. `Alert` nhắc và `Card` cờ đặc quyền có hay không tuỳ `hasPermissionBypass`.
- **đang tải:** `PageHeader` và `Card` đổi mật khẩu hiện ngay. `Card` thông tin ở `state="loading"`: thân thay bằng ba thanh giữ chỗ của `Card`, `aria-busy="true"`; tiêu đề và chân thẻ giữ nguyên; màn thêm một vùng ẩn đọc `chung.dangTai`. `Alert` nhắc và `Card` cờ **không** vẽ skeleton (chưa biết chúng có tồn tại không). Đang gửi một form: chỉ nút gửi của form đó `loading`, các ô không bị khoá.
- **rỗng:** không áp dụng: hồ sơ luôn tồn tại cho người đang gọi. Số điện thoại trống là bình thường; ngôn ngữ rỗng → ô chọn đứng ở "mặc định hệ thống".
- **lỗi (lỗi tải):** `GET` hồ sơ hỏng → `Card` thông tin ở `state="error"`: icon, câu lỗi và nút secondary "Thử lại" ở khe `[coreCardStateAction]`. Câu lỗi là tiêu đề `hoSo.loi.taiThatBai` nối thân câu `dichLoiChoMan`; lớp xuyên suốt thì không có thân (chi tiết và `traceId` ở thông điệp lỗi của lớp xuyên suốt — kênh theo Q3; không viết "xem thông báo"). `Alert` nhắc và `Card` cờ không render; `Card` đổi mật khẩu vẫn dùng được. Lỗi `PUT`, `POST` ở các mục dưới.
- **403:** không áp dụng ở mức tuyến — màn không qua `permissionGuard`. Ở mức request: 403 `CORE.AUTH.*` thuộc lớp lỗi xuyên suốt, luôn hiện thông điệp lỗi kèm `traceId` (kênh theo Q3), `Alert` của form và của hộp không hiện ([ADR-0094](../../adr/0094-lop-loi-xuyen-suot-luon-toast-ke-ca-khi-man-tat-toast.md)); `CORE.AUTH.PASSWORD_CHANGE_REQUIRED` đi đường chung sang màn đổi mật khẩu bắt buộc ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8).
- **429:** `CORE.RATE_LIMIT.EXCEEDED` ở bất kỳ request nào → `Alert` `danger` đầu thân `Card` của form vừa gửi; thao tác từ bỏ cờ → `Alert` trong hộp, hộp giữ mở. Câu mang số giây chờ; không thông điệp chồng. `GET` hồ sơ gặp 429 → `Card` thông tin ở `state="error"` kèm "Thử lại", câu mang số giây chờ.
- **kiểm tra dữ liệu (`fieldErrors`):** lỗi dưới đúng ô theo luật ba nhánh; bấm gửi khi còn lỗi → focus về ô lỗi đầu tiên của form đó; lỗi máy chủ gắn qua `applyFieldErrors` vào `error` của `FormField` theo khoá `FullName` / `PhoneNumber` / `PreferredLanguage` (form thông tin) và `CurrentPassword` / `NewPassword` (form mật khẩu; ô nhập lại chỉ do FE kiểm khớp, máy chủ không nhận). Form thông tin kiểm client theo giá trị ở [profile.md](../../contracts/profile.md) §2 (không chép số): họ tên bắt buộc, có trần độ dài; số điện thoại theo khuôn của card; ngôn ngữ chọn từ danh sách một nguồn ở FE. Máy chủ vẫn kiểm cả ba. Form đổi mật khẩu: như [01-dang-nhap.md](./01-dang-nhap.md). Lỗi không gắn được vào ô nào → `Alert` `danger` đầu thân `Card` của form đó (mục Lỗi dưới).
- **lỗi từ máy chủ khi gửi form:** `GET`/`PUT` hồ sơ, `POST` đổi mật khẩu, `POST /api/v1/core/profile/renounce-permission-bypass` đều mang `MAN_TU_HIEN_LOI` (màn tự hiện; lỗi từ bỏ cờ hiện trong hộp xác nhận) — trừ lớp lỗi xuyên suốt (5xx, 403 `CORE.AUTH.*`): 🚧 Mã hôm nay còn tên cờ cũ và kênh toast — `src/FE/src/app/core/http/api-result.model.ts`, chuỗi `export const BO_QUA_TOAST_LOI`; đổi tên và đổi kênh ở lô 3 ([ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)).
  - `PUT` 409 `CORE.CONCURRENCY.CONFLICT` → `Alert` `warning` đầu thân `Card` thông tin + nút **Tải lại**: `GET` lấy `version` mới, form nạp giá trị mới, người dùng nhập lại rồi Lưu. Không tự gộp, không gửi lại `version` cũ.
  - `PUT` hỏng mà `fieldErrors` vắng, rỗng, hoặc còn khoá không khớp ô nào, ngoài lớp xuyên suốt (ví dụ mất mạng) → `Alert` `danger` đầu thân `Card` thông tin; form **giữ nguyên** giá trị. Câu do [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §6.2 quyết; spec màn không khai câu.
  - Đổi mật khẩu `CORE.AUTH.CHANGE_PASSWORD_FAILED` → lỗi vào **ô** theo `fieldErrors`; `CORE.AUTH.PASSWORD_MISMATCH` vào ô mật khẩu hiện tại — ánh xạ theo mã. Trùng mật khẩu hiện tại → `CORE.VALIDATION.FAILED` mang `CORE.AUTH.NEW_PASSWORD_SAME_AS_CURRENT` trong `fieldErrors.NewPassword`, dưới ô mật khẩu mới. Nhiều mã cùng lúc → như [01-dang-nhap.md](./01-dang-nhap.md). `fieldErrors` vắng, rỗng, hoặc còn khoá không khớp ô nào → `Alert` `danger` đầu thân `Card` đổi mật khẩu; ba ô giữ nguyên.
  - Hết phiên (401) → `SessionExpiryHandler` về đăng nhập; dữ liệu chưa lưu **mất** — v1 không có cảnh báo sớm ([07-auth-identity.md](../../wiki-core/fe/07-auth-identity.md) §10).
  - Từ bỏ cờ hỏng → `core-dialog-confirm` trạng thái `error`: `Alert` `danger` trong hộp, hộp **giữ mở**. Riêng `PERMISSION_BYPASS_NOT_HELD`: đóng hộp xong gọi lại `GET` hồ sơ để `Alert` nhắc và khối cờ phản ánh đúng dữ liệu — lượt `GET` đó không đè form đang gõ dở (đoạn "`GET` hồ sơ về khi form thông tin đang dở" dưới bảng "Thao tác xong"); **ngay khi nhận mã** làm mới phiên như dòng "Từ bỏ cờ" ở bảng dưới — cờ chỉ chính chủ bỏ được và bỏ một chiều ([profile.md](../../contracts/profile.md) §3), nên mã này nghĩa là một phiên khác đã bỏ cờ và tập quyền, menu của tab này đã cũ.

| Thao tác xong | Màn làm gì | Căn cứ |
| --- | --- | --- |
| Lưu | Form nhận `data` trả về; xoá cờ "có thay đổi chưa lưu"; toast `success`; **gọi lại `GET /api/v1/core/auth/me`** để thanh trên và phiên mang họ tên mới (thanh trên đọc tên từ phiên). Ngôn ngữ ưa thích đổi → áp ngay và ghi đè bản sao ở `localStorage` | [profile.md](../../contracts/profile.md) §2 · [auth.md](../../contracts/auth.md) §5 · [08-i18n.md](../../wiki-core/fe/08-i18n.md) §7 · [AppShell.md](../Components/AppShell.md) §API dự kiến |
| Đổi mật khẩu | Xoá ba ô và cờ thay đổi của form này; toast `success`. Phiên đang dùng **giữ nguyên** (BE cấp lại cookie); mọi phiên khác bị chấm dứt. Không đăng xuất, không bắt đăng nhập lại | [auth.md](../../contracts/auth.md) §6, Ghi chú |
| Rời trang khi còn thay đổi chưa lưu | Hỏi qua `unsavedChangesGuard` dùng chung — màn không tự dựng hộp | [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §4.1 |
| Từ bỏ cờ | Đóng hộp; gỡ `Alert` nhắc và `Card` cờ khỏi DOM **ngay khi `POST` thành công**, không phụ thuộc lượt `GET` hồ sơ bên dưới; toast `success`; gọi lại `GET /api/v1/core/auth/me` **và nạp lại menu** (menu do server lọc theo quyền — [07-auth-identity.md](../../wiki-core/fe/07-auth-identity.md) §5.4) để dựng lại giao diện theo tập quyền mới. Sau đó gọi lại `GET /api/v1/core/profile` để lấy `version` mới, vì `POST` trả `data: null`. Lượt `GET` này **không** nạp lại form thông tin khi form đang có thay đổi chưa lưu — đoạn ngay dưới bảng. Trong lúc nó chạy, thân `Card` thông tin ở trạng thái đang tải như mục Trạng thái | [profile.md](../../contracts/profile.md) §3 · [06-concurrency-control.md](../../wiki-core/be/06-concurrency-control.md) §6.3 |

**`GET` hồ sơ về khi form thông tin đang dở.** "Đang dở" nghĩa là giá trị form khác mốc — giá trị ở lần nạp hoặc lần Lưu thành công gần nhất. Khi đó lượt `GET` **không** nạp lại form: chữ đang gõ và mốc giữ nguyên; tên đăng nhập, email (ở `Descriptions`), cờ đặc quyền vẫn theo máy chủ. `version` theo quyết định của người dùng ngày 2026-09-26: nếu máy chủ đã có giá trị khác mốc ở một trường sửa được, thì giữ nguyên chữ đang gõ nhưng giữ `version` cũ — lần Lưu kế tiếp nhận 409 và đi nhánh "Tải lại" sẵn có, không ghi đè im lặng thay đổi của người khác. Máy chủ vẫn đúng như mốc thì nhận `version` mới. Form bị nạp đè bất kể đang dở ở hai ca: lần nạp đầu, và lượt `GET` thành công kế tiếp sau một `PUT` 409 (nhánh "Tải lại" ở mục lỗi).

### Responsive

| Ngưỡng | Cái gì đổi |
| --- | --- |
| Từ `$bp-nav` | Dải điều hướng ghim, đầy đủ hay dải icon theo lựa chọn đã lưu; cột nội dung dừng ở trần bề rộng form; `Descriptions` tự chia hai cột theo bề rộng của chính nó |
| 600px tới dưới `$bp-nav` | Dải điều hướng ghim, tự thu hẹp thành dải icon ([AppShell.md](../Components/AppShell.md) §Responsive); cột nội dung theo bề rộng phần nội dung |
| Dưới 600px | Dải điều hướng là dải phủ; đệm ngang phần nội dung theo `--core-layout-page-padding-inline` của vùng nội dung; `Descriptions` về một cột khi bề rộng của chính nó dưới hai lần `--core-layout-item-min-sm`; nút ở chân cả ba `Card` giãn hết bề rộng; hộp xác nhận để chân xuống dòng khi không đủ chỗ ([Dialog.md](../Components/Dialog.md) §Responsive) |

**Ẩn đi đâu:** không trường nào bị ẩn. Tiêu đề trang chỉ ở `<h1>` của `PageHeader`, mọi khổ.

### Icon

Tên ổn định theo [Icons.md](../Icons.md) §5; màn không thêm tên mới.

| Chỗ | Icon |
| --- | --- |
| `Alert` nhắc cờ · hộp xác nhận · `Alert` lỗi | Do `Alert` và `Dialog` tự mang: `alert` · `alert` · `error` |
| Câu lỗi tải của `Card` | `error` — do `Card` tự mang; "Thử lại" không icon, nút có chữ |
| Nút hiện/ẩn ba ô mật khẩu | `show` · `hide` — do `FormField` tự mang |
| Thông báo thành công · nút đang gửi | Toast có icon theo tone — thành công: `sys-enter-2` ([Toast.md](../Components/Toast.md), 2026-11-18; trước đó không icon) · vòng quay CSS của `Button` |

### Ảnh màn hình

Chưa có ảnh nào.

### Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | `Descriptions` còn `📐`: hôm nay thông tin chỉ đọc là ô `readonly`. Tới lượt mang entry point `descriptions` thì màn đổi theo bảng "Có thật hôm nay → sẽ thành" | `frontend-expert` |
| 2 | Khoá `chung.ghiChuBatBuoc` là khoá mới: các form khác (hộp tạo người dùng, hộp tạo đơn vị) chưa có câu này; thêm theo cùng một khoá khi từng màn đó được viết lại | `design-expert`, spec màn đó |

## Ngoại lệ so với nguồn hình thức

Fiori và NXT không còn là nguồn ([../CLAUDE.md](../CLAUDE.md) §5). Chuẩn đo là HIG `text-fields`, `alerts`, `layout` đã dịch ([DESIGN.md](../DESIGN.md) §1.2): nhãn ngoài ô, ô mật khẩu che chữ (hàng 46, 47); hộp xác nhận [Huỷ][xác nhận], focus ở Huỷ, nút `danger` cho thao tác một chiều (hàng 34–38, LW1); mỗi vùng một nút chính (hàng 39).

- **Không có hàng đã chốt.** Các hàng cũ đo khác Object Page của Fiori và khác pattern Form của NXT — trang hai `Card` thay một trang có chế độ sửa, ba trường luôn là ô nhập thay nút "Sửa", form một cột, hộp xác nhận thay hoàn tác, giữ chỗ của `Card` khi tải — là hành vi đang chạy, không khác điều gì HIG nói; nội dung giữ ở bảng *Quyết định bố cục*. Hàng phông `phap-ly` hết đối tượng: phông do [DESIGN.md](../DESIGN.md) §3 quyết.

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Theo HIG (2026-11-17) | Dải tiêu đề Dynamic Page, đệm theo Dynamic Page → hàng tiêu đề `PageHeader`, đệm của vùng nội dung cả trên lẫn dưới; nút xác nhận từ bỏ cờ nhấn mạnh không đỏ đứng trước Huỷ → nút `danger` (nền nhạt, chữ đỏ) đứng sau Huỷ ở mép cuối; mốc 1024px → `$bp-nav`; hai bảng *Ngoại lệ so với Fiori/NXT* → một mục *Ngoại lệ so với nguồn hình thức*. Vì sao: bảng dịch hàng 35–37 (LW1 người dùng giữ `danger` 2026-11-16; người dùng giữ nền nhạt 2026-11-17); khung tự thu hẹp ở `$bp-nav` ([AppShell.md](../Components/AppShell.md)); kiểm HIG-web 2026-11-16 |
| Xét theo Fiori (2026-11-11, ADR-0140, người dùng duyệt) | Đầu trang khối chữ, `main` đệm `--layout-page-pad` → dải tiêu đề Dynamic Page, phần nội dung đệm theo Dynamic Page; nút xác nhận từ bỏ cờ `danger` → nút nhấn mạnh không đỏ, đứng trước Huỷ; thông điệp lỗi lớp xuyên suốt đổi kênh theo Q3; icon theo SAP-icons. Vì sao: Fiori quyết hình thức; nghiệp vụ, câu, ca ghim giữ (ADR-0141 quyết định 42) |
