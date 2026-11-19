---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Đăng nhập và đổi mật khẩu bắt buộc — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec này viết đè theo mẫu đăng nhập của NXT ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) pha 4). Hai màn đã dựng ở `src/FE` và mã đã viết lại theo khung mới (đọc 2026-11-12): bảng dưới khai hình dạng mã **hôm nay** và hình dạng spec đòi. Mục không có tên trong bảng thì chưa ai đối chiếu. `verified:` là `chua-doi-chieu` vì cả tệp mới viết lại, chưa ai so với source. **Bố cục khung đổi 2026-11-16 (người dùng chốt, vì: màn trống xấu): chia đôi (panel thương hiệu + cột form) → một thẻ căn giữa dọc và ngang trên nền trung tính, tên sản phẩm phía trên thẻ** — chi tiết và lịch sử ở [AuthCard.md](../Components/AuthCard.md).

**Lượt 2026-11-18 — [ADR-0162](../../adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md) (người dùng chốt cùng ngày).** Màn Đăng nhập còn **một form** cho mọi tài khoản: ô chọn **Đơn vị** dựng từ danh sách công khai mọi đơn vị đang hoạt động, kể cả đơn vị hệ thống, rồi tên đăng nhập, mật khẩu; liên kết *Quản trị hệ thống* và chế độ vận hành gỡ; mã đơn vị nhúng lúc build gỡ; đơn vị đã chọn được nhớ trên trình duyệt; danh sách chỉ một mục thì ẩn ô. Mã chưa về — vế *Sẽ thành* của bảng dưới ghi phần phải đổi. Màn Đổi mật khẩu bắt buộc không đổi.

**Hình thức theo HIG đã dịch ([DESIGN.md](../DESIGN.md) §1.2), xét lại 2026-11-17.** HIG không có trang đăng nhập; khung là [AuthCard.md](../Components/AuthCard.md), control bên trong — ô nhập, nút, dải thông điệp lỗi — theo spec của chính chúng: control chỉ hai cỡ, nút gửi chính cùng cỡ `md` với ô (bảng dịch hàng 2, 40), icon theo [Icons.md](../Icons.md), kênh thông điệp lỗi của lớp xuyên suốt theo Q3 của [ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md). **Nghiệp vụ giữ nguyên**: đổi mật khẩu bắt buộc, câu lỗi theo mã, luật ba nhánh của lỗi ô, đăng xuất ở màn đổi mật khẩu (ADR-0141 quyết định 42); cách chọn đơn vị lúc đăng nhập theo ADR-0162.

Người chưa đăng nhập vào **Đăng nhập**; phiên mang cờ buộc đổi mật khẩu thì sang **Đổi mật khẩu bắt buộc**, không đi được tuyến nào khác; đổi xong vào ứng dụng, không đăng nhập lại. Đăng nhập là **một form** cho mọi tài khoản, kể cả tài khoản vận hành: đơn vị, tên đăng nhập, mật khẩu; ô đơn vị ẩn khi danh sách đơn vị chỉ có một mục (ADR-0162 quyết định 3, 6). Nghiệp vụ: [D1](../../luong/D1-dang-nhap.md), [D2](../../luong/D2-doi-mat-khau-lan-dau.md), [D6](../../luong/D6-dang-xuat.md), [auth.md](../../contracts/auth.md) — không chép lại.

> **Khung:** khung xác thực ([AuthCard.md](../Components/AuthCard.md) — `core-auth-page` và `core-auth-card`; không thanh điều hướng, không thanh trên) cho **cả hai** màn — tuyến `noShell` ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §1, §2.3).
> **Quyền:** không cần permission. Màn đăng nhập không cần phiên; danh sách đơn vị đến từ endpoint ẩn danh `GET /api/v1/core/auth/tenants` (ADR-0162 quyết định 1); màn đổi mật khẩu bắt buộc cần phiên hợp lệ mang cờ `mustChangePassword` ([auth.md](../../contracts/auth.md) §5, §7).

## Có thật hôm nay → sẽ thành

Đối chiếu lại 2026-11-12 (đọc mã; hàng không ghi ngày khác). Đường dẫn tính từ `src/FE/src/app/`; hai trang nằm dưới `platform/xac-thuc/pages/`.

| Khoản | Có thật hôm nay (neo bằng chuỗi) | Sẽ thành |
| --- | --- | --- |
| Tuyến, guard, `title` | `platform/xac-thuc/xac-thuc.routes.ts`, chuỗi `path: 'dang-nhap'` (không `canActivate`), chuỗi `title: 'xacThuc.dangNhap.tieuDe'`; chuỗi `canActivate: [authGuard, mustChangePasswordGuard]` ở tuyến `doi-mat-khau-bat-buoc` | Giữ nguyên |
| Khung | `dang-nhap/dang-nhap.page.html` và `doi-mat-khau-bat-buoc/doi-mat-khau-bat-buoc.page.html`, chuỗi `<core-auth-page [brandName]="tenHeThong">`, `<core-auth-card`, `<core-footer`, `coreAuthFooter` — `core-auth-page` nhận `brandName`, `Footer` chiếu vào `[coreAuthFooter]` (biến thể `auth`), một thẻ căn giữa, tên sản phẩm phía trên thẻ | Giữ nguyên — [AuthCard.md](../Components/AuthCard.md) |
| Ô nhập | `dang-nhap/dang-nhap.page.html`, chuỗi `<core-form-field`, chuỗi `coreInput`, chuỗi `<core-icon corePrefix name="building" />`, chuỗi `autocomplete="organization"`, chuỗi `autocomplete="current-password"`; `doi-mat-khau-bat-buoc.page.html`, chuỗi `autocomplete="new-password"` ở hai ô sau. Nút hiện/ẩn mật khẩu: `<core-password-reveal coreSuffix [for]=` ([FormField.md](../Components/FormField.md) bảng đầu tệp) | Ô gõ mã đơn vị (`autocomplete="organization"`) thành ô **Đơn vị** là `Combobox` trong `FormField`, icon dẫn `building` giữ (ADR-0162 quyết định 3); ô tên đăng nhập, mật khẩu, nút hiện/ẩn giữ |
| Nút chính, liên kết chuyển chế độ, nút Đăng xuất | `dang-nhap.page.html`, chuỗi `<button coreButton variant="primary" type="submit" [loading]="dangGui()">` (đọc 2026-11-18 — không còn `size="lg"`); chuỗi `queryParamsHandling="merge"`; `doi-mat-khau-bat-buoc.page.html`, chuỗi `variant="ghost"` (nút Đăng xuất) | Nút chính, nút Đăng xuất giữ — [Button.md](../Components/Button.md); liên kết chuyển chế độ **gỡ** (ADR-0162 quyết định 3). Chỗ của nút chính mang nút "Thử lại" khi tải danh sách đơn vị hỏng — mục *Trạng thái* |
| Hai chế độ | `dang-nhap/dang-nhap.page.ts`, chuỗi `export const THAM_SO_CHE_DO = 'cheDo';`, chuỗi `export const GIA_TRI_CHE_DO_VAN_HANH = 'van-hanh';`, chuỗi `inject(TENANT_CODE)` | **Gỡ** — một form; tham số chế độ trên URL cũ bị bỏ qua; token mã đơn vị gỡ cùng khoá cấu hình (ADR-0162 quyết định 3, 4) |
| Lỗi đăng nhập | `dang-nhap.page.ts`, chuỗi `private xuLyLoi(err: unknown): void`, chuỗi `loiSaiThongTinVanHanh`, chuỗi `loiCauHinhMaDonVi`, chuỗi `applyFormFailure`, chuỗi `dichLoiChoMan` | Hai khoá câu của chế độ vận hành và của mã cấu hình **gỡ**; `INVALID_CREDENTIALS` một câu (ADR-0162 quyết định 3) — mục *Câu chữ* |
| Danh sách đơn vị, nhớ lựa chọn, ẩn ô khi một mục | Chưa có: không chuỗi `auth/tenants` dưới `src/FE/src/app/platform/xac-thuc/` và `src/FE/src/app/core/auth/` (đọc 2026-11-18) | Tải danh sách khi vào màn; nhớ mã đơn vị trên trình duyệt; ẩn ô khi một mục — mục *Sơ đồ bố cục*, *Trạng thái* (ADR-0162 quyết định 1, 5, 6) |
| Rẽ nhánh sau đăng nhập | `dang-nhap.page.ts`, chuỗi `private dieuHuongSauDangNhap(): void`, chuỗi `this.auth.phaiDoiMatKhau()`, chuỗi `returnUrl.startsWith('/') && !returnUrl.startsWith('//')` | Giữ nguyên |
| Focus lúc mở và sau lỗi | `dang-nhap.page.ts`, chuỗi `this.focusO((c) => c.value === '', true)`, chuỗi `private traFocusSauLoi(): void`; `doi-mat-khau-bat-buoc.page.ts`, chuỗi `this.oMatKhauHienTai()?.focus()` | Luật *ô đầu tiên còn trống* giữ; ở màn Đăng nhập, focus đặt khi danh sách đơn vị về — mục *Trạng thái*; `AuthFieldComponent` đổi thành `coreInput` giữ `focus()`, `focusLai()` |
| Đổi mật khẩu: kiểm khớp ở FE, thành công, đã hạ cờ | `doi-mat-khau-bat-buoc.page.ts`, chuỗi `nhapLaiPhaiKhop('newPassword', 'confirmNewPassword')`, chuỗi `private sauKhiDoiThanhCong(): void` (gọi `lamMoiPhien`), chuỗi `CORE.AUTH.PASSWORD_CHANGE_NOT_REQUIRED` | Giữ nguyên |
| Đăng xuất ở màn đổi mật khẩu | `doi-mat-khau-bat-buoc.page.ts`, chuỗi `error: () => undefined, // interceptor đã hiện hộp lỗi; ở lại màn, thử lại được` — lỗi do interceptor hiện bằng hộp thông báo (ADR-0142), màn ở lại | Giữ nguyên |
| Ghi ngôn ngữ vào hồ sơ sau khi đổi mật khẩu | `sauKhiDoiThanhCong` không có bước đó | Chưa có chỗ đổi ngôn ngữ ở hai màn nên chưa có lựa chọn nào để ghi; làm cùng chỗ đổi ngôn ngữ khi có thiết kế |
| Chỗ đổi ngôn ngữ | `dang-nhap.page.html` không dựng gì cho đổi ngôn ngữ; spec `LanguageSwitcher` đã rút ([COMPONENTS.md](../COMPONENTS.md) §8 bước 1) | Chờ thiết kế — [AuthCard.md](../Components/AuthCard.md) *Cần chốt* 1 |

Chưa đối chiếu: Responsive, thứ tự Tab, nhánh `CORE.AUTH.CSRF_REJECTED` gửi lại một lần, câu thật của từng mã lỗi trong tệp dịch, luật ba nhánh bên trong `fieldErrorText`, hình thức của toàn bộ khung mới.

---

## Luồng giữa hai màn

```text
vào /dang-nhap ──GET auth/tenants (ẩn danh)──► danh sách đơn vị ──► form (mục Đăng nhập → Trạng thái)
   │
Đăng nhập ──POST login 200──► đọc DTO phiên từ response login (KHÔNG gọi me) + lấy lại token XSRF
   │                          (không phụ thuộc thứ tự; cả hai xong trước khi điều hướng)
   │                                                   │
   │                         mustChangePassword = true ├──► Đổi mật khẩu bắt buộc
   │                                                   │        │ POST change-password-required 200
   │                                                   │        ▼
   │                                                   │     GET me ──► ghi ngôn ngữ vào hồ sơ nếu khác
   │                                                   │        │           └──► returnUrl hợp lệ | sauDangNhap
   │                                                   │        │
   │                                                   │        └─ Đăng xuất ──► Đăng nhập
   │                         mustChangePassword = false└──► returnUrl hợp lệ | sauDangNhap
   │
   └─ lỗi ──► ở lại màn, hiện lỗi (mục Trạng thái)
```

Nguồn: ADR-0162 quyết định 1, 3 (danh sách đơn vị) · [D1](../../luong/D1-dang-nhap.md) §3 bước 7–9 · [D2](../../luong/D2-doi-mat-khau-lan-dau.md) §3 · [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §3.6 (đăng nhập trả 200: đọc DTO phiên từ response, **không** gọi `me`), §5.1, §5.3 điều 4 (sau đổi mật khẩu bắt buộc: cờ làm mới từ BE qua `me`); §3.2 (`returnUrl` chỉ nhận đường dẫn nội bộ); §6 (`sauDangNhap` do app cấp qua seam `CORE_ROUTES`) · [08-i18n.md](../../wiki-core/fe/08-i18n.md) §7. "Không cho thoát ra" (D1 bước 9, D2 bước 2) = **không điều hướng sang tuyến khác**; đăng xuất vẫn làm được ([D6](../../luong/D6-dang-xuat.md) §2).

---

## Đăng nhập (`/dang-nhap`)

### Sơ đồ bố cục

**Một form** trên tuyến `/dang-nhap` cho mọi tài khoản ([ADR-0162](../../adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md) quyết định 3) — theo mẫu người dùng duyệt 2026-11-18: ô **Đơn vị** dạng ô chọn trên cùng, rồi Tên đăng nhập, Mật khẩu, nút Đăng nhập. Danh sách đơn vị tải khi vào màn; ô Đơn vị có trong DOM khi danh sách có từ hai mục, và cả khi danh sách chưa dùng được (đang tải, tải hỏng, rỗng) — giữ chỗ để form không dịch khi danh sách về ở ca thường gặp.

```text
- body
  - core-auth-page — khung xác thực: một cột cao TỐI THIỂU 100dvh, nền --core-auth-page-bg (trung tính), căn giữa dọc và ngang (AuthCard.md §Responsive)
    - main
      - tên sản phẩm (CORE_BRANDING.name) dạng chữ phía trên thẻ, căn giữa, không phải heading; Core không chiếu gì vào [coreAuthBrand]
      - core-auth-card — một cột, bề rộng --core-auth-card-width
        - Tiêu đề <h1>; không mô tả
        - Khu lỗi — Alert `danger` một dòng (chữ "Lỗi" chỉ cho trình đọc màn hình), chỉ có trong DOM khi có lỗi, đứng TRƯỚC các trường; chỗ giữ sẵn cao đúng một dòng
        - form (submit bằng Enter; aria-busy khi đang tải danh sách và khi đang gửi)
          - BusyIndicator `overlay` phủ form — CHỈ khi đang tải danh sách, hiện sau khoảng trễ LW14
          - FormField `tenantCode` bắt buộc — Đơn vị, icon dẫn building — có trong DOM trừ khi danh sách về đúng một mục
              control: Combobox một giá trị, searchMode `local`, không `clearable`, `placeholder` gợi ý cách tìm
              mục: label = name, description = code (căn cuối dòng, cũng được tìm); giá trị = code
              đơn vị nghiệp vụ trước, không nhóm, theo thứ tự máy chủ trả (name rồi code)
              đơn vị hệ thống (isSystem) cuối cùng, trong một nhóm riêng có tiêu đề — nhãn riêng của mục
              chọn sẵn mã đã nhớ nếu mã đó còn trong danh sách
          - FormField `userName` — Tên đăng nhập, icon dẫn account, autocomplete `username`
          - FormField `password` — Mật khẩu, icon dẫn key, autocomplete `current-password`;
              nút hiện/ẩn mật khẩu do FormField vẽ (`revealable`)
          - Button `primary`, cỡ `md` (cùng cỡ ô — bảng dịch hàng 2, 40), trải hết bề rộng khối form, type `submit` — Đăng nhập
              CHỈ khi tải danh sách hỏng: cùng chỗ là Button `primary`, cỡ `md`, trải hết bề rộng, type `button` — Thử lại
        - [chỗ đổi ngôn ngữ — chờ thiết kế ([AuthCard.md](../Components/AuthCard.md) *Cần chốt* 1): chưa khai component, cỡ, hay thứ tự Tab; v1 một ngôn ngữ nên màn không thiếu gì]
    - Footer biến thể `auth`, cỡ `sm` — chiếu vào [coreAuthFooter], NGOÀI main, đáy khung:
        đủ chỗ thì sát đáy khung nhìn, thiếu chỗ thì ngay sau khối form và trang cuộn
```

**Ô Đơn vị theo danh sách** — đếm mọi mục của danh sách công khai, kể cả đơn vị hệ thống (ADR-0162 quyết định 6):

| Danh sách đơn vị | Ô Đơn vị | `tenantCode` gửi lên | Focus khi danh sách về |
| --- | --- | --- | --- |
| Từ hai mục — mọi bản cài bình thường, vì đơn vị hệ thống luôn có | Hiện, dùng được | Mã của mục đang chọn | Ô đầu tiên còn trống: Đơn vị khi chưa có lựa chọn, Tên đăng nhập khi đã chọn sẵn mã đã nhớ |
| Đúng một mục — chỉ khi mọi đơn vị nghiệp vụ đã ngưng | Không có trong DOM; form hai ô | Mã của mục duy nhất | Tên đăng nhập |
| Không mục nào — database chưa chạy lệnh cài đặt | Hiện, khoá, trống | Không gửi được | Không đặt |
| Đang tải · tải hỏng | Hiện, khoá, trống | Không gửi được | Không đặt; tải hỏng: nút Thử lại |

**Nhớ lựa chọn** (ADR-0162 quyết định 5). Khi danh sách về, mã đã nhớ còn trong danh sách thì ô chọn sẵn mục đó; không còn — đơn vị đã ngưng — thì ô trống và mã đã nhớ bị bỏ. Ghi mã của mục đang chọn — hay của mục duy nhất — **sau khi đăng nhập thành công**; trượt thì không ghi; đăng xuất không xoá. Cách lưu, tên khoá: quy ước FE, spec này không quyết.

| Quyết định bố cục | Căn cứ |
| --- | --- |
| Ô Đơn vị là `Combobox` một giá trị, không phải ô `select` gốc: số đơn vị là dữ liệu lúc chạy, có thể vượt mười hai mục, và mỗi mục cần hai thuộc tính — tên kèm mã — mà ô chọn tìm được theo cả hai; một control cho mọi bản cài, không đổi control theo số mục | [Combobox.md](../Components/Combobox.md) mục *Khi nào dùng* (dòng *Chọn một mục … đơn vị*), mục *API* dòng `ComboboxOption`; ADR-0162 quyết định 3 |
| Đơn vị hệ thống tách khỏi đơn vị nghiệp vụ bằng một **nhóm riêng có tiêu đề** ở cuối danh sách, mục vẫn hiện tên kèm mã như mọi mục: người dùng cuối chọn nhầm mục đó thì chỉ nhận câu sai thông tin chung, nên nhãn của nhóm là thứ duy nhất báo trước | ADR-0162 quyết định 1, hàng *Người dùng cuối thấy mục đơn vị hệ thống* của *Hệ quả*; [Combobox.md](../Components/Combobox.md) mục *Accessibility*, dòng *Nhóm* |
| Ô Đơn vị giữ chỗ trong lúc tải: ca thường gặp — từ hai mục — không làm form dịch khi danh sách về; chỉ ca hiếm *đúng một mục* làm form ngắn đi một ô — *Cần chốt* 2 | [DESIGN.md](../DESIGN.md) §9.1; ADR-0162 quyết định 6 |
| Tải hỏng: nút Thử lại đứng **đúng chỗ** nút Đăng nhập, không thêm hàng — khung không đổi kích thước; khu lỗi của khung chỉ nhận chữ, không nhận nút | [AuthCard.md](../Components/AuthCard.md) mục *API*, dòng `errorMessage`; LW7 |
| Không mô tả dưới tiêu đề: mô tả của chế độ vận hành gỡ cùng chế độ; một form không có câu nào có nguồn để đặt ở đó | ADR-0162 quyết định 3 |

| Khoản | Giá trị |
| --- | --- |
| Chiều cao ô nhập · ô chọn · nút chính | Ô `FormField` cỡ `md` — ô Đơn vị đặt trong field nên theo cỡ của field ([Combobox.md](../Components/Combobox.md) mục *Kích thước*); nút chính cỡ `md` — control chỉ hai cỡ, nút cạnh ô cùng cỡ ([Button.md](../Components/Button.md) §Kích thước; bảng dịch hàng 2, 40) |
| Khe giữa các vùng | `--core-auth-card-gap` — [AuthCard.md](../Components/AuthCard.md) §Kích thước |
| Khe giữa hai ô · ô cuối → nút chính | `--core-auth-card-form-gap`, đo từ dòng thông điệp của ô nếu đang hiện |
| Dấu hiệu focus của ô · nền ô khi trình duyệt tự điền | [DESIGN.md](../DESIGN.md) §2.6 *Ô nhập chữ*; [FormField.md](../Components/FormField.md) |
| Danh sách của ô Đơn vị | Lớp nổi của `Combobox`, rộng tối thiểu bằng khung ô, cao tối đa khoảng tám rưỡi mục rồi cuộn — [Combobox.md](../Components/Combobox.md) mục *Kích thước* |

Thứ tự Tab theo thứ tự đọc: [ô Đơn vị →] tên đăng nhập → mật khẩu → nút hiện/ẩn mật khẩu → Đăng nhập (hay Thử lại) ([AuthCard.md](../Components/AuthCard.md) §Accessibility). Nút mở danh sách của ô Đơn vị không nằm trong thứ tự Tab ([Combobox.md](../Components/Combobox.md) mục *Bản đồ phím*, dòng `Tab`). Chỗ đổi ngôn ngữ chưa có trong thứ tự này — chờ thiết kế ([AuthCard.md](../Components/AuthCard.md) *Cần chốt* 1).

| Cố ý không có | Căn cứ |
| --- | --- |
| Ô gõ mã đơn vị, chế độ vận hành, liên kết *Quản trị hệ thống* — tài khoản vận hành chọn đơn vị hệ thống trong cùng ô Đơn vị; URL cũ còn mang tham số chế độ thì tham số bị bỏ qua | ADR-0162 quyết định 3, 7 |
| Giá trị chọn sẵn nào khác ngoài mã đã nhớ — không mã đơn vị nhúng lúc build làm mặc định, không tự chọn mục đầu | ADR-0162 quyết định 4, phương án G; [Combobox.md](../Components/Combobox.md) — không mục giả |
| Mục đơn vị đã ngưng trong ô Đơn vị — endpoint không trả | ADR-0162 phương án E |
| Tên đơn vị làm thương hiệu của trang, logo đơn vị — tên đơn vị chỉ có trong các mục của ô Đơn vị; thương hiệu của trang là tên sản phẩm của seam | [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.5 |
| Ảnh logo trong mặc định của Core — thương hiệu qua seam `CORE_BRANDING`, hiện trường `name` dạng chữ | [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.5 |
| Ô ghi nhớ đăng nhập | [auth.md](../../contracts/auth.md) §3 · [07-auth-identity.md](../../wiki-core/fe/07-auth-identity.md) §10 |
| Liên kết quên mật khẩu và dòng hướng dẫn thay nó — không thêm chữ không có nguồn; người bị khoá được chỉ tới quản trị qua câu `LOCKED_OUT` | [ADR-0029](../../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md) |
| Đăng nhập một lần (SSO), dải "hoặc", dòng liên hệ hỗ trợ của mẫu NXT — cần tính năng BE hay chữ không có nguồn; đợt NXT không thêm tính năng BE nào cho màn này ngoài danh sách pha 5 | [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) TK-D6 · [auth.md](../../contracts/auth.md) §3 |
| Chỗ đổi ngôn ngữ ở màn xác thực: v1 `CORE_I18N.languages` chỉ có một mục nên không cần; khi một bản cài có từ hai ngôn ngữ mà chưa có thiết kế chỗ đổi, người chưa đăng nhập chưa có nút nào để đổi và màn dùng ngôn ngữ mặc định của seam | [COMPONENTS.md](../COMPONENTS.md) §8 bước 1 · [08-i18n.md](../../wiki-core/fe/08-i18n.md) §7 |

**Ngoại lệ so với nguồn hình thức:** không có — HIG không có trang đăng nhập; chuẩn đo là các hàng của bảng dịch mà control bên trong mang, như [AuthCard.md](../Components/AuthCard.md) mục *Ngoại lệ so với nguồn hình thức*.

**Quyết định của màn so với mẫu đăng nhập NXT cũ** — NXT không còn là nguồn ([../CLAUDE.md](../CLAUDE.md) §5); bảng giữ vì mỗi hàng ghi một quyết định nghiệp vụ của màn, không phải một ngoại lệ hình thức. Phần khung (bố cục một thẻ, chân trang, khu lỗi) ở [AuthCard.md](../Components/AuthCard.md):

| # | Chỗ | NXT ở bản chụp | CoreAndSkill | Vì sao |
| --- | --- | --- | --- | --- |
| 1 | Ô định danh | "Email công ty": `type="email"`, icon `mail`, placeholder ví dụ định dạng | "Tên đăng nhập": `type` văn bản, icon `account`, `autocomplete="username"`, **không** placeholder | Hợp đồng đăng nhập dùng tên đăng nhập ([auth.md](../../contracts/auth.md) §3), không phải email; không có định dạng để lấy ví dụ |
| 2 | Ô thứ ba | Không có | Ô "Đơn vị" đứng đầu, `Combobox` chọn từ danh sách công khai, icon `building` | Chọn đơn vị trước khi xác thực — ADR-0162 (thay ô gõ mã của chế độ vận hành, ADR-0116) |
| 3 | Icon dẫn ô mật khẩu | `lock` | `key` | `locked` ở Core chỉ mang nghĩa khoá tài khoản/không có quyền ([Icons.md](../Icons.md) §5.5) |
| 4 | Nút hiện/ẩn mật khẩu | Tự đặt trong `[nxtSuffix]`, có `aria-pressed` | Do `FormField` vẽ (`revealable`), đổi nhãn, không `aria-pressed` | [FormField.md](../Components/FormField.md) §Độ lệch, hàng 7 |
| 5 | Lúc nào hiện lỗi từng ô | Khi bấm Đăng nhập, không hiện khi đang gõ | Luật ba nhánh: không báo lúc đang gõ lần đầu, báo sau khi rời ô hoặc khi bấm gửi; ô tự nhận focus lúc mở thì rời ô chưa sửa **không** báo | Giữ luật đã chốt cho màn xác thực ([FormField.md](../Components/FormField.md), *Danh sách hành vi của bản cũ*, hàng 2, 9) |
| 6 | Câu lỗi xác thực | "Email hoặc mật khẩu chưa đúng. Kiểm tra lại bàn phím (Caps Lock), hoặc chọn 'Quên mật khẩu?'." | Một câu, không gợi ý thêm — mục *Câu chữ* | Câu có nguồn hợp đồng ([D1](../../luong/D1-dang-nhap.md) §4), một câu cho mọi ca (ADR-0162 quyết định 3); không có "Quên mật khẩu" để nhắc |
| 7 | Dòng dưới tiêu đề | Luôn có ("Dùng tài khoản công ty để tiếp tục.") | Không có | Không câu nào có nguồn; mô tả của chế độ vận hành gỡ cùng chế độ (ADR-0162) |
| 8 | Ô ghi nhớ, "Quên mật khẩu?", dải "hoặc" và nút Microsoft, dòng hỗ trợ | Có | Không có | Bảng *Cố ý không có* trên |
| 9 | Liên kết sang chế độ khác | Không có | Không có — gỡ cùng chế độ vận hành | ADR-0162 quyết định 3 |
| 10 | Focus lúc mở | Không đặt | Vào ô đầu tiên còn trống, khi danh sách đơn vị về | [AuthCard.md](../Components/AuthCard.md) §Accessibility; mục *Trạng thái* |

### Câu chữ

Câu không ghi nguồn: người dùng duyệt 2026-09-15 ([Screen.md](../Templates/Screen.md) §2). Câu mới của lượt ADR-0162 mang *Chờ duyệt:* ([../CLAUDE.md](../CLAUDE.md) §8).

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề trang (`title` tuyến) và `<h1>` | Đăng nhập | `xacThuc.dangNhap.tieuDe` | [AuthCard.md](../Components/AuthCard.md) §Accessibility |
| Tên sản phẩm phía trên thẻ · tên từng ngôn ngữ | Dữ liệu, **không** qua khoá: trường `name` của seam `CORE_BRANDING` · tên viết bằng chính ngôn ngữ đó | — | [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.5 |
| Nhãn ô Đơn vị · tên đăng nhập | Đơn vị · Tên đăng nhập | `xacThuc.dangNhap.donVi` · `xacThuc.dangNhap.tenDangNhap` | "Đơn vị": mẫu người dùng duyệt 2026-11-18 (ADR-0162) · [auth.md](../../contracts/auth.md) §3, bảng field |
| Placeholder ô Đơn vị — gợi ý cách tìm, không lặp nhãn | *Chờ duyệt:* Gõ tên hoặc mã để tìm | `xacThuc.dangNhap.donViGoiY` | [Combobox.md](../Components/Combobox.md) mục *API*, dòng `placeholder` |
| Mục của ô Đơn vị — nhãn · dòng phụ | Dữ liệu, **không** qua khoá: `name` · `code` của từng đơn vị | — | ADR-0162 quyết định 1, 3 — tên kèm mã |
| Tiêu đề nhóm của mục đơn vị hệ thống trong ô Đơn vị | *Chờ duyệt:* Quản trị hệ thống | `xacThuc.dangNhap.nhomDonViHeThong` | ADR-0162 quyết định 1 — nhãn riêng; dùng lại chữ đã duyệt của liên kết cũ, ở vai mới |
| Nhãn ô mật khẩu · nút gửi | Mật khẩu · Đăng nhập | `xacThuc.dangNhap.matKhau` · `xacThuc.dangNhap.nutGui` | [D1](../../luong/D1-dang-nhap.md) §1 |
| Nút thử lại tải danh sách đơn vị | Thử lại | `chung.thuLai` | Khoá dùng chung đã có |
| Nút hiện/ẩn mật khẩu (dùng chung với màn đổi mật khẩu bắt buộc) | Hiện mật khẩu ↔ Ẩn mật khẩu | `xacThuc.matKhau.hien` · `xacThuc.matKhau.an` | [FormField.md](../Components/FormField.md) §Accessibility, dòng *Nút hiện/ẩn mật khẩu* |
| Nhãn nhóm chọn ngôn ngữ | Ngôn ngữ | `chung.ngonNgu` | Chờ thiết kế — [AuthCard.md](../Components/AuthCard.md) *Cần chốt* 1 ([COMPONENTS.md](../COMPONENTS.md) §8 bước 1); khoá dùng chung với mục menu ở [00-khung-ung-dung.md](./00-khung-ung-dung.md) |
| Tiêu đề khu lỗi (tiền tố vai) | Lỗi | `chung.thongBao.loi` | [AuthCard.md](../Components/AuthCard.md) §Trạng thái |
| Khu lỗi — sai thông tin đăng nhập | *Chờ duyệt:* Đơn vị, tên đăng nhập hoặc mật khẩu không đúng. — **một** câu cho cả bốn ca, không chỉ ra phần nào sai | `loi.CORE.AUTH.INVALID_CREDENTIALS` | [D1](../../luong/D1-dang-nhap.md) §4 · [auth.md](../../contracts/auth.md) §3 · ADR-0162 quyết định 3 · lý do dưới bảng |
| Khu lỗi — không tải được danh sách đơn vị | *Chờ duyệt:* Không tải được danh sách đơn vị. | `xacThuc.dangNhap.loiTaiDonVi` | ADR-0162 quyết định 3 |
| Khu lỗi — danh sách đơn vị rỗng | *Chờ duyệt:* Chưa có đơn vị nào đang hoạt động. | `xacThuc.dangNhap.khongCoDonVi` | ADR-0162 quyết định 6 |
| Khu lỗi — tài khoản bị khoá | Tài khoản đang bị khoá. Liên hệ quản trị viên của đơn vị để được mở khoá. | `loi.CORE.AUTH.LOCKED_OUT` | duyệt · [D1](../../luong/D1-dang-nhap.md) §4 · [auth.md](../../contracts/auth.md) §3, Ghi chú |
| Khu lỗi — gọi quá nhanh (429) | Bạn thao tác quá nhanh. Thử lại sau {{RetryAfterSeconds}} giây. — tham số trùng tên tham số BE gửi kèm | `loi.CORE.RATE_LIMIT.EXCEEDED` | duyệt · [auth.md](../../contracts/auth.md) §10 · [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 |
| Khu lỗi — mất kết nối, phản hồi không hợp lệ, lỗi khác | Câu dịch theo mã; không có envelope thì chọn theo status: `0` hoặc lỗi không đến từ HTTP (timeout) → mất kết nối; ngoài 5xx (5xx đi lớp xuyên suốt, xem mục Trạng thái) → phản hồi không hợp lệ, kèm mã HTTP | `loi.<mã>` · `loi.CORE.CLIENT.NO_CONNECTION` · `loi.CORE.CLIENT.INVALID_RESPONSE` | [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 · [be-cqrs-handler.md](../../quy-uoc/be-cqrs-handler.md) §7.4 |
| Lỗi dưới ô — bỏ trống · từ máy chủ | Câu của validator bắt buộc · câu dịch từ mã trong `fieldErrors` | `loi.CORE.CLIENT.VALIDATION_REQUIRED` · `loi.<mã>` | [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §5.3 · [auth.md](../../contracts/auth.md) §3 · [09-forms-validation.md](../../wiki-core/fe/09-forms-validation.md) §4 |
| Dòng bản quyền ở `Footer` | © {{nam}} {{tenHeThong}} — năm và tên là tham số, không nhúng vào câu | `chung.chanTrang.banQuyen` | duyệt · [Footer.md](../Components/Footer.md) §API |
| Dòng phiên bản ở `Footer` (cả hai màn xác thực) | Phiên bản {{ma}} — `ma` là mã commit 7 ký tự của bản dựng, tham số không nhúng vào câu; đứng sau bản quyền, ngăn bằng dấu `·` trang trí. **Không có mã commit → ẩn cả phần phiên bản lẫn dấu `·`**, không chữ giữ chỗ | `chung.chanTrang.phienBan` | duyệt · [Footer.md](../Components/Footer.md) §Phiên bản hiển thị (Q59, 2026-10-06) |
| Câu đọc lên của `BusyIndicator` lúc tải danh sách | Do `BusyIndicator` đọc từ khoá dùng chung — màn không khai lại | `chung.dangBan` · `chung.vuiLongCho` | [BusyIndicator.md](../Components/BusyIndicator.md) *Cần chốt* 2 |

Khoá **gỡ** cùng chế độ vận hành và mã cấu hình (ADR-0162 quyết định 3, 4): `xacThuc.dangNhap.moTaCheDoVanHanh`, `xacThuc.dangNhap.maDonVi`, `xacThuc.dangNhap.lienKetCheDoVanHanh`, `xacThuc.dangNhap.lienKetCheDoThuong`, `xacThuc.dangNhap.loiSaiThongTinVanHanh`, `xacThuc.dangNhap.loiCauHinhMaDonVi`.

**Vì sao câu `INVALID_CREDENTIALS` nhắc đơn vị.**

- Ô Đơn vị hiện trên mọi bản cài bình thường (ADR-0162 quyết định 6), và chọn nhầm đơn vị là một nguyên nhân trượt có thật: máy dùng chung chọn sẵn đơn vị của người trước, mục đơn vị hệ thống nằm cùng danh sách (ADR-0162, hai hàng của *Hệ quả*). Câu lỗi phải gọi tên cả ba thứ người đọc thấy và sửa được.
- Câu **không** mở đường dò: bốn ca vẫn gộp một mã, một câu; câu không đổi theo nguyên nhân trượt.
- Một câu cho mọi ca, kể cả ca ô Đơn vị ẩn (danh sách một mục): ADR-0162 quyết định 3 chốt một câu, và ca đó hiếm (quyết định 6).
- Câu sống ở khoá của mã, `loi.CORE.AUTH.INVALID_CREDENTIALS`; khoá đè riêng của chế độ vận hành gỡ.

### Trạng thái

Căn cứ: [auth.md](../../contracts/auth.md) §3, §5 · [D1](../../luong/D1-dang-nhap.md) §1, §2, bước 7–8 · ADR-0162 quyết định 3, 5, 6 · [AuthCard.md](../Components/AuthCard.md) §Accessibility, §Trạng thái · [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 · [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8 · [07-auth-identity.md](../../wiki-core/fe/07-auth-identity.md) §9 · [FormField.md](../Components/FormField.md) §Trạng thái · [BusyIndicator.md](../Components/BusyIndicator.md) · [08-i18n.md](../../wiki-core/fe/08-i18n.md) §7.

Hai lời gọi, mỗi lời một nhóm trạng thái: **danh sách đơn vị** lúc vào màn (`GET /api/v1/core/auth/tenants`), **đăng nhập** lúc gửi (`POST /api/v1/core/auth/login`). Token chống giả mạo và trạng thái phiên lấy lúc app khởi động — màn không tải gì khác.

- **mặc định** — danh sách đã về, từ hai mục: ba ô, ô Đơn vị chọn sẵn mã đã nhớ nếu còn trong danh sách, không khu lỗi. Focus vào ô đầu tiên còn trống — Đơn vị khi chưa có lựa chọn, Tên đăng nhập khi đã chọn sẵn (luật chung của [AuthCard.md](../Components/AuthCard.md)). Focus chỉ đặt khi danh sách về mà focus còn ở `<body>`: người dùng đã bấm vào đâu thì không giật focus đi (bảng dịch hàng 30).
- **đang tải danh sách** — lúc vào màn, và sau khi bấm Thử lại: form có ô Đơn vị (giữ chỗ), mọi ô và nút Đăng nhập `disabled`; `aria-busy="true"` trên `<form>` ngay từ đầu; `BusyIndicator` `overlay` phủ form, chỉ hiện khi chờ quá khoảng trễ LW14 — danh sách về nhanh thì không nháy gì. Không focus ô nào.
- **tải danh sách hỏng** — khu lỗi hiện câu theo bảng dưới; ô vẫn khoá, trống; chỗ của nút Đăng nhập là nút **Thử lại** — không còn đường đăng nhập nào khác cho tới khi danh sách về (ADR-0162 quyết định 3). Trạng thái này hiện mà focus còn ở `<body>`, hay ở nút Thử lại vừa bấm, thì focus vào nút Thử lại. Bấm → về **đang tải danh sách**, khu lỗi rời đi; về được thì focus như **mặc định**; hỏng nữa thì focus ở lại nút Thử lại.
- **một mục** — danh sách về đúng một mục, kể cả khi mục đó là đơn vị hệ thống: ô Đơn vị không có trong DOM, form hai ô, `tenantCode` là mã của mục đó; focus vào Tên đăng nhập. Form ngắn đi một ô một lần lúc danh sách về — *Cần chốt* 2. Trên bản cài bình thường ca này không xảy ra: đơn vị hệ thống luôn có, nên danh sách luôn từ hai mục (ADR-0162 quyết định 6).
- **rỗng** — danh sách về không mục nào (database chưa chạy lệnh cài đặt): khu lỗi hiện câu *chưa có đơn vị nào*; ba ô và nút Đăng nhập khoá, không nút Thử lại — người vận hành chạy lệnh cài đặt rồi mở lại trang (ADR-0162 quyết định 6). Không focus ô nào.
- **đang gửi** — trạng thái `loading` của khung, trang tự đặt cả ba dấu hiệu (khung không có input `loading`): nút chính `loading` (vòng quay, chữ giữ nguyên); mọi ô `disabled` và **giữ giá trị đã gõ**, kể cả ô Đơn vị; khung không đổi kích thước.
- **URL cũ mang tham số chế độ vận hành** — tham số bị bỏ qua, form chung (ADR-0162 quyết định 3).

| Lời gọi danh sách đơn vị — trường hợp hỏng | Khu lỗi | Thêm |
| --- | --- | --- |
| Mất kết nối, hết giờ (status `0`, lỗi không đến từ HTTP) | Câu `loi.CORE.CLIENT.NO_CONNECTION` | Nút Thử lại |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | Câu mang số giây chờ, `loi.CORE.RATE_LIMIT.EXCEEDED` | Nút Thử lại; không hộp lỗi chồng |
| 5xx, 403 `CORE.AUTH.*` — lớp lỗi xuyên suốt | Câu `xacThuc.dangNhap.loiTaiDonVi` | Nút Thử lại; hộp thông báo lỗi kèm `traceId` của lớp xuyên suốt vẫn hiện (ADR-0094, ADR-0142) — khu lỗi vẫn cần vì không có form nào dùng được |
| Mã khác, phản hồi không hợp lệ | Câu `xacThuc.dangNhap.loiTaiDonVi` | Nút Thử lại |

Request danh sách mang `MAN_TU_HIEN_LOI` như request đăng nhập: màn tự hiện, trừ lớp lỗi xuyên suốt.

- **lỗi khi gửi** — request đăng nhập mang `MAN_TU_HIEN_LOI`; màn tự hiện ở khu lỗi của khung, trừ lớp lỗi xuyên suốt (5xx, 403 `CORE.AUTH.*`): luôn hiện thông điệp lỗi kèm `traceId` (kênh theo Q3, [00-khung-ung-dung.md](./00-khung-ung-dung.md) §Câu chữ), khu lỗi không hiện ([ADR-0094](../../adr/0094-lop-loi-xuyen-suot-luon-toast-ke-ca-khi-man-tat-toast.md)): ✅ Đã đổi tên cờ và kênh (đọc mã 2026-11-12): `src/FE/src/app/core/http/api-result.model.ts`, chuỗi `export const MAN_TU_HIEN_LOI`; request đăng nhập mang cờ ở `src/FE/src/app/core/auth/auth.service.ts`, chuỗi `new HttpContext().set(MAN_TU_HIEN_LOI, true)`; lỗi xuyên suốt hiện bằng hộp thông báo ([ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)).
  - `CORE.AUTH.INVALID_CREDENTIALS` → khu lỗi, một câu. 🛑 **Không** tô đỏ ô nào, kể cả ô Đơn vị, kể cả khi máy chủ gửi kèm `fieldErrors` trỏ vào `TenantCode`.
  - `CORE.AUTH.LOCKED_OUT` (tài khoản bị khoá, mật khẩu đúng) → khu lỗi, câu riêng.
  - `CORE.AUTH.CSRF_REJECTED` → interceptor lấy token mới, gửi lại **một** lần; vẫn hỏng → thông điệp lỗi của lớp xuyên suốt, không vào khu lỗi.
  - `CORE.RATE_LIMIT.EXCEEDED` (429, giới hạn tần suất) → khu lỗi, câu mang số giây chờ; nhánh 429 của `errorInterceptor` tôn trọng `MAN_TU_HIEN_LOI`, không hộp lỗi chồng. Không ô nào bị tô.
  - Không có envelope, ngoài 5xx → khu lỗi: status `0` hoặc lỗi không đến từ HTTP (timeout, mất mạng) → câu mất kết nối; status khác, không envelope → câu phản hồi không hợp lệ, kèm mã HTTP.
  - Hết phiên → không áp dụng. Người bị đẩy về đây vì hết phiên (có `returnUrl`) **không** thấy lời giải thích thêm.
  - Mọi nhánh trên — màn ở lại: form mở khoá rồi focus trở về phần tử đang giữ focus ngay trước lúc gửi — [AuthCard.md](../Components/AuthCard.md) §Accessibility, dòng *Focus sau khi gửi hỏng*.
- **kiểm tra dữ liệu** — mọi ô đang hiện đều bắt buộc, kể cả ô Đơn vị. Ô Đơn vị không nhận chữ tự do: chữ gõ không khớp mục nào thì ô trở về giá trị đang có hay trống ([Combobox.md](../Components/Combobox.md) đoạn *Chặn giá trị tự nhập*), ô trống lúc gửi là lỗi bắt buộc dưới ô. Lỗi thiếu hiện **dưới đúng ô** qua `error` của `FormField`, chỉ sau khi rời ô hoặc bấm gửi (luật ba nhánh, thi công ở `fieldErrorText`). Riêng ô nhận focus lúc màn mở: rời ô hay chuyển cửa sổ khi chưa sửa gì thì **không** báo — [FormField.md](../Components/FormField.md), *Danh sách hành vi của bản cũ*, hàng 2; luật *lỗi hiện khi nào* ở hàng 9 cùng mục. Bấm gửi khi còn ô thiếu → **không** gọi API, focus về ô lỗi đầu tiên; **không** có khối tóm tắt lỗi đầu form, kể cả khi nhiều ô cùng lỗi ([AuthCard.md](../Components/AuthCard.md) §Accessibility, dòng *Tóm tắt lỗi*). `CORE.VALIDATION.FAILED`:
  - khoá `UserName` / `Password` → dưới ô tương ứng;
  - khoá `TenantCode` → dưới ô Đơn vị khi ô hiện; **khu lỗi** với câu của mã khi ô ẩn (danh sách một mục). Không kỳ vọng: mã đến từ danh sách máy chủ vừa trả;
  - khoá không khớp ô nào → khu lỗi, không hộp lỗi chồng.

  Lỗi xác thực **không bao giờ** vào ô.

Thành công: phiên thiết lập từ **DTO phiên trong chính response `login`** (cùng kiểu với `me` — [auth.md](../../contracts/auth.md) §5); **không** gọi `me` ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §3.6 · [D1](../../luong/D1-dang-nhap.md) §3 bước 8). Lấy lại token chống giả mạo ([D1](../../luong/D1-dang-nhap.md) §3 bước 7) — việc này và việc đọc DTO phiên **không phụ thuộc thứ tự**, nhưng **cả hai** phải xong trước khi điều hướng; rồi rẽ nhánh theo sơ đồ luồng. Ngôn ngữ áp theo `preferredLanguage` của DTO đó — không gọi hồ sơ chỉ để lấy ngôn ngữ. Ghi mã đơn vị vừa dùng để nhớ cho lần sau (ADR-0162 quyết định 5). Tài khoản vận hành rẽ nhánh như mọi tài khoản và nhận cờ `isSystemOperator` từ cùng DTO.

### Responsive

Theo [AuthCard.md](../Components/AuthCard.md) §Responsive; màn không thêm hành vi riêng. Danh sách của ô Đơn vị theo [Combobox.md](../Components/Combobox.md) mục *Responsive*: mở xuống, thiếu chỗ thì lật lên, không thành ngăn kéo đáy ở màn hẹp.

| Ngưỡng | Cái gì đổi |
| --- | --- |
| Mọi bề rộng | Một cột: tên sản phẩm căn giữa phía trên thẻ, thẻ căn giữa dọc và ngang; không có điểm ngắt riêng ([AuthCard.md](../Components/AuthCard.md) §Responsive). Chỗ đổi ngôn ngữ: chờ thiết kế ([AuthCard.md](../Components/AuthCard.md) *Cần chốt* 1), chưa khai hành vi ở đây |
| Mọi bề rộng | `Footer` `auth` vẫn một hàng căn giữa ([Footer.md](../Components/Footer.md) §Responsive) |
| Khung nhìn thấp hơn nội dung (ví dụ điện thoại nằm ngang) — không phải một ngưỡng px | Trang cuộn; `Footer` ngay sau khối form. Đủ chỗ thì không cuộn, `Footer` sát đáy. Công thức ngưỡng ở [AuthCard.md](../Components/AuthCard.md) §Responsive. Form ba ô cao hơn form hai ô (danh sách một mục) nên chạm ngưỡng sớm hơn |

### Icon

| Chỗ | Icon | Căn cứ |
| --- | --- | --- |
| Icon dẫn ô Đơn vị · tên đăng nhập · mật khẩu | `building` · `account` · `key` | Màn đặt `Icon` mang `corePrefix` trong `FormField` ([FormField.md](../Components/FormField.md), *Danh sách hành vi của bản cũ*, hàng 20); dòng *Người dùng*, *Đổi mật khẩu*, *Đơn vị* ở [Icons.md](../Icons.md) §5.5 |
| Nút hiện/ẩn · icon vai khu lỗi | `show`/`hide` · `error` | [Icons.md](../Icons.md) §5.4, §5.5 — nút hiện/ẩn do `FormField` vẽ |
| Nút đang gửi · chỉ báo đang tải danh sách | Không dùng icon của bộ: `Button`, `BusyIndicator` vẽ vòng quay bằng CSS | [Button.md](../Components/Button.md) §Trạng thái, dòng `loading`; [BusyIndicator.md](../Components/BusyIndicator.md) |
| Mũi tên mở danh sách của ô Đơn vị · dấu mục đang chọn | `slim-arrow-down` · dấu ✓ — do `Combobox` tự mang | [Combobox.md](../Components/Combobox.md) mục *Biến thể*, *Trạng thái riêng* |
| Nút Thử lại | Không có icon | Nút có chữ; không thêm icon trang trí — cùng luật với nút Đăng xuất ở màn đổi mật khẩu bắt buộc |

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có `Assets/` ([CLAUDE.md](../CLAUDE.md) §3).

### Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Duyệt các câu mang *Chờ duyệt:* của lượt ADR-0162 — câu `INVALID_CREDENTIALS` nhắc đơn vị, placeholder ô Đơn vị, tiêu đề nhóm đơn vị hệ thống, hai câu khu lỗi của danh sách đơn vị; lệnh tìm ở [../CLAUDE.md](../CLAUDE.md) §8 | Người dùng |
| 2 | Danh sách về **đúng một mục** thì ô Đơn vị biến mất và form ngắn đi một ô, một lần lúc mở màn — lệch luật bố cục không dịch ([DESIGN.md](../DESIGN.md) §9.1). Ca hiếm: chỉ khi mọi đơn vị nghiệp vụ đã ngưng (ADR-0162 quyết định 6). Chấp nhận, hay giữ ô ở dạng chỉ đọc cho ca đó? Khuyến nghị: chấp nhận — người dùng đã chốt ẩn ô | Người dùng |
| 3 | Chỗ đổi ngôn ngữ ở khung xác thực — [AuthCard.md](../Components/AuthCard.md) *Cần chốt* 1 | Chủ ở spec khác |
| 4 | Cách `Alert` đọc lên khu lỗi — [AuthCard.md](../Components/AuthCard.md) *Cần chốt* 4 | Chủ ở spec khác |

Ô Đơn vị không mang `autocomplete="organization"` nữa: ô gõ của `Combobox` luôn `autocomplete="off"` ([Combobox.md](../Components/Combobox.md) mục *Accessibility*, dòng *Ô gõ*). Khung xác thực **không có nút đổi theme**; lựa chọn đã lưu vẫn áp trước khi trang vẽ, đổi theme làm ở thanh trên sau khi đăng nhập ([AuthCard.md](../Components/AuthCard.md) §Khi nào dùng).

---

## Đổi mật khẩu bắt buộc (`/doi-mat-khau-bat-buoc`)

### Sơ đồ bố cục

```text
- body
  - core-auth-page — như màn Đăng nhập (một thẻ căn giữa, tên sản phẩm phía trên, Footer `auth`)
    - main
      - tên sản phẩm phía trên thẻ — như màn Đăng nhập
      - core-auth-card — một cột, bề rộng --core-auth-card-width (cùng bề rộng màn trước, khung không nhảy)
        - Tiêu đề <h1>
        - Mô tả — một câu dưới tiêu đề, nêu tên đăng nhập của phiên (userName của DTO phiên — từ response login hoặc từ me lúc khởi động)
        - Khu lỗi — Alert `danger`, chỉ khi có lỗi không thuộc ô nào
        - form (submit bằng Enter; aria-busy khi đang gửi)
          - FormField `currentPassword` — Mật khẩu hiện tại,     icon dẫn key, autocomplete `current-password`
          - FormField `newPassword`     — Mật khẩu mới,          icon dẫn key, autocomplete `new-password`
              gợi ý chính sách — câu tĩnh qua `hint` của FormField, ô nối `aria-describedby` tới nó
          - FormField `confirmNewPassword` — Nhập lại mật khẩu mới, icon dẫn key, autocomplete `new-password`
          - Button `primary`, cỡ `md`, trải hết bề rộng khối form, type `submit` — Đổi mật khẩu
        - Button `ghost`, type `button` — Đăng xuất, căn giữa   (thứ tự Tab: sau nút chính)
        - [chỗ đổi ngôn ngữ — chờ thiết kế ([AuthCard.md](../Components/AuthCard.md) *Cần chốt* 1), như màn Đăng nhập]
    - Footer biến thể `auth`, cỡ `sm` — chiếu vào [coreAuthFooter], đáy khung, như màn Đăng nhập
```

Số đo như màn Đăng nhập. 🛑 **Hai ô mật khẩu mới mang `new-password`, không phải `current-password`** ([FormField.md](../Components/FormField.md) §Accessibility, dòng `autocomplete`).

| Quyết định bố cục | Căn cứ |
| --- | --- |
| Có ô nhập lại mật khẩu mới, kiểm khớp **ở FE**; ô thứ ba không gửi lên | [auth.md](../../contracts/auth.md) §7 · [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §6.3 |
| Gợi ý chính sách là **câu tĩnh** qua khoá i18n, không chép số; lỗi cụ thể đến từ `fieldErrors` | Luật S9 · [auth.md](../../contracts/auth.md) §6 |
| Mô tả nêu tên đăng nhập của phiên — người đăng nhập nhầm tài khoản biết mình cần bấm Đăng xuất; Đăng xuất là nút, không phải liên kết | [D6](../../luong/D6-dang-xuat.md) §3 |

Ngoại lệ so với nguồn hình thức: như màn Đăng nhập; màn này **không có mẫu riêng** ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 4) nên ghép từ khung đăng nhập và pattern form: ba `FormField` cùng khe, nút chính `md` trải hết bề rộng, lỗi từng ô dưới ô, lỗi chung ở khu lỗi.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề trang và `<h1>` · nhãn ô nhập lại | Đặt mật khẩu mới · Nhập lại mật khẩu mới | `xacThuc.doiMatKhauBatBuoc.tieuDe` · `xacThuc.matKhau.nhapLai` | duyệt |
| Mô tả | Tài khoản {{tenDangNhap}} đang dùng mật khẩu tạm. Đặt mật khẩu mới để tiếp tục dùng hệ thống. | `xacThuc.doiMatKhauBatBuoc.moTa` | duyệt · [D2](../../luong/D2-doi-mat-khau-lan-dau.md) §3 bước 2 · [auth.md](../../contracts/auth.md) §7, Request |
| Nhãn ô mật khẩu hiện tại · mật khẩu mới (dùng chung với [03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md)) | Mật khẩu hiện tại · Mật khẩu mới | `xacThuc.matKhau.hienTai` · `xacThuc.matKhau.moi` | [auth.md](../../contracts/auth.md) §6 |
| Gợi ý chính sách | Mật khẩu mới phải khác mật khẩu hiện tại và đạt chính sách mật khẩu của hệ thống. Chưa đạt điều gì, hệ thống sẽ nêu cụ thể. | `xacThuc.matKhau.goiYChinhSach` | duyệt · [auth.md](../../contracts/auth.md) §6, §7 Ghi chú |
| Nút gửi · nút đăng xuất | Đổi mật khẩu · Đăng xuất | `xacThuc.matKhau.nutDoi` · `xacThuc.dangXuat` | [Icons.md](../Icons.md) §5, tên hành động |
| Nút hiện/ẩn mật khẩu | Hiện mật khẩu ↔ Ẩn mật khẩu | `xacThuc.matKhau.hien` · `xacThuc.matKhau.an` | Dùng chung với màn Đăng nhập |
| Lỗi dưới ô mật khẩu hiện tại | Câu của mã trong `fieldErrors.CurrentPassword` | `loi.CORE.AUTH.PASSWORD_MISMATCH` | [auth.md](../../contracts/auth.md) §6 |
| Lỗi dưới ô mật khẩu mới | Câu của từng mã trong `fieldErrors.NewPassword`, tham số theo tên — ví dụ `MinLength` | `loi.CORE.AUTH.PASSWORD_TOO_SHORT` · `loi.CORE.AUTH.PASSWORD_REQUIRES_DIGIT` · các mã chính sách khác | [auth.md](../../contracts/auth.md) §6 |
| Lỗi dưới ô mật khẩu mới — trùng mật khẩu hiện tại (lỗi server, trong `fieldErrors.NewPassword`) | Mật khẩu mới phải khác mật khẩu hiện tại. | `loi.CORE.AUTH.NEW_PASSWORD_SAME_AS_CURRENT` | duyệt · [auth.md](../../contracts/auth.md) §6 |
| Lỗi dưới ô nhập lại — không khớp (một câu chung cho mọi ô nhập lại; dùng chung với [03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md), [20-don-vi.md](./20-don-vi.md)) | Nội dung nhập lại không khớp. | `loi.CORE.CLIENT.VALIDATION_MISMATCH` | duyệt · [be-cqrs-handler.md](../../quy-uoc/be-cqrs-handler.md) §7.4 |
| Lỗi dưới ô bị bỏ trống | Câu của validator bắt buộc | `loi.CORE.CLIENT.VALIDATION_REQUIRED` | [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §5.3 |
| Khu lỗi — gọi quá nhanh | Như màn Đăng nhập | `loi.CORE.RATE_LIMIT.EXCEEDED` | [auth.md](../../contracts/auth.md) §10 |
| Tiêu đề khu lỗi, lỗi mất kết nối, chọn ngôn ngữ, `Footer` | Như màn Đăng nhập | Như màn Đăng nhập | — |

### Trạng thái

Căn cứ: [auth.md](../../contracts/auth.md) §1.2, §4, §6, §7, §10 · [D6](../../luong/D6-dang-xuat.md) §2–§4 · [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §1, §5.3, §8 · [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 · [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §6.3, §6.5 · [FormField.md](../Components/FormField.md) · [09-forms-validation.md](../../wiki-core/fe/09-forms-validation.md) §4 · [08-i18n.md](../../wiki-core/fe/08-i18n.md) §7.

- **mặc định** — ba ô trống, focus vào ô mật khẩu hiện tại; mô tả nêu tên đăng nhập.
- **đang tải** — không tải dữ liệu riêng (cờ, tên đăng nhập đã có trong DTO phiên). Đang gửi → trạng thái `loading` của khung do trang đặt, như màn Đăng nhập. Nút Đăng xuất **vẫn bấm được** lúc form đang gửi.
- **rỗng** — không áp dụng.
- **lỗi** — request đổi mật khẩu mang `MAN_TU_HIEN_LOI`, màn tự hiện, trừ lớp xuyên suốt như màn Đăng nhập:
  - `CORE.AUTH.CHANGE_PASSWORD_FAILED` → lỗi vào **ô** theo `fieldErrors` — ánh xạ theo mã, không theo endpoint.
  - Khoá `fieldErrors` không khớp ô nào (ví dụ `$record`) → khu lỗi, không hộp lỗi chồng; mỗi mã một dòng.
  - `CORE.AUTH.PASSWORD_CHANGE_NOT_REQUIRED` → cờ đã hạ ở chỗ khác: gọi lại `me` rồi rời màn như khi thành công; không hiện lỗi.
  - `CORE.RATE_LIMIT.EXCEEDED` (429) → khu lỗi, câu mang số giây chờ; hạn mức áp cho mọi endpoint; không hộp lỗi chồng.
  - `CORE.AUTH.CSRF_REJECTED`, mất mạng → như màn Đăng nhập.
  - Hết phiên (401) → `SessionExpiryHandler` về Đăng nhập kèm `returnUrl`; mật khẩu vừa gõ mất.
  - Đăng xuất nhận 200 hoặc 401 → đã đăng xuất: dọn trạng thái, lấy lại token chống giả mạo, về Đăng nhập. Hỏng kiểu khác → thông điệp lỗi do interceptor (kênh theo Q3) (cùng đường với đăng xuất ở khung ứng dụng — [00-khung-ung-dung.md](./00-khung-ung-dung.md) §Trạng thái); **không** dọn trạng thái, ở lại màn, thử lại được.
  - Gửi đổi mật khẩu hỏng mà màn ở lại → form mở khoá rồi focus trở về chỗ cũ, như màn Đăng nhập ([AuthCard.md](../Components/AuthCard.md) §Accessibility, dòng *Focus sau khi gửi hỏng*).
- **kiểm tra dữ liệu** — ô mật khẩu hiện tại nhận focus lúc màn mở nên theo cùng ngoại lệ của màn Đăng nhập; không có khối tóm tắt lỗi đầu form. Ba ô bắt buộc; ô nhập lại khớp ô mật khẩu mới (kiểm ở FE, `CORE.CLIENT.VALIDATION_MISMATCH`); mật khẩu mới khác mật khẩu hiện tại do BE kiểm (`CORE.AUTH.NEW_PASSWORD_SAME_AS_CURRENT` trong `fieldErrors.NewPassword`). Lỗi dưới đúng ô theo luật ba nhánh; lỗi máy chủ gắn qua `applyFieldErrors`, gỡ khi người dùng sửa ô. Ô mật khẩu mới nhận **nhiều** mã cùng lúc: hiện từng mã, mã đầu theo thứ tự BE trả; sửa ô hoặc gửi lại thì mã kế hiện ra (`fieldErrorText`).

Thành công: BE cấp lại cookie cho phiên đang dùng. FE gọi lại `me` **trước** khi điều hướng. Ngôn ngữ chọn ở màn này chỉ ghi được `localStorage` (`PUT` hồ sơ bị chặn khi cờ còn bật); nếu khác `preferredLanguage` mà `me` vừa trả, **FE ghi lựa chọn đó vào hồ sơ** sau khi đổi mật khẩu — thứ tự và nhánh hỏng ở 08-i18n.md §7. Hôm nay hai màn chưa có chỗ đổi ngôn ngữ nên bước ghi này chưa có gì để ghi. Không bắt đăng nhập lại.

### Responsive

Như màn Đăng nhập. Nút Đăng xuất giữ nguyên ở mọi ngưỡng, căn giữa dưới nút chính.

### Icon

| Chỗ | Icon | Căn cứ |
| --- | --- | --- |
| Icon dẫn cả ba ô mật khẩu | `key` | Màn đặt `Icon` mang `corePrefix` trong `FormField` ([FormField.md](../Components/FormField.md), *Danh sách hành vi của bản cũ*, hàng 20) |
| Nút hiện/ẩn · icon vai khu lỗi | `show`/`hide` · `error` | [Icons.md](../Icons.md) §5.4, §5.5 |
| Nút Đăng xuất | Không có icon | Nút có chữ; không thêm icon trang trí |

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có `Assets/` ([CLAUDE.md](../CLAUDE.md) §3).

### Cần chốt

Không còn. Chỗ đổi ngôn ngữ của màn này chờ thiết kế ([AuthCard.md](../Components/AuthCard.md) *Cần chốt* 1), ghi ở mục Cần chốt của màn Đăng nhập phía trên (cùng một chỗ giữ, cùng một việc).

---

## Hành vi giữ

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, cho phần của **hai màn**. Hành vi của `AuthField`, `Button`, khung ghim ở `FormField.md`, `Button.md`, `AuthCard.md`; bảng này giữ phần nơi dùng — luồng, mã lỗi, chế độ. Mục *bỏ có chủ đích* thuộc giao diện và đã được người dùng duyệt theo dòng nhật ký 2026-11-10 ([nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md)), nên không mang tiền tố chờ duyệt. Mục nghiệp vụ — mã lỗi, che thông tin, giới hạn tần suất, khoá tài khoản, rẽ nhánh sau đăng nhập, đổi mật khẩu bắt buộc, đăng xuất — là **giữ**; hai chế độ đăng nhập thay bằng một form có ô Đơn vị theo ADR-0162 (hàng 1–4, 6): ca ghim của chúng viết lại theo hành vi mới, không giữ hành vi cũ.

Tệp ca ghim — khoá `P<n>`, đường dẫn tính từ `src/FE/`:

| Khoá | Tệp |
| --- | --- |
| P1 | `src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.page.spec.ts` |
| P2 | `src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.page.che-do.spec.ts` |
| P3 | `src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.giu-hanh-vi-icon.spec.ts` |
| P4 | `src/app/platform/xac-thuc/pages/doi-mat-khau-bat-buoc/doi-mat-khau-bat-buoc.page.spec.ts` |
| P5 | `e2e/man/01-dang-nhap.spec.ts` |
| P6 | `e2e/man/01-doi-mat-khau-bat-buoc.spec.ts` |
| P7 | `src/app/core/guards/must-change-password.guard.spec.ts` |

| # | Hành vi | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Hai chế độ trên một tuyến: thường hai ô, `tenantCode` lấy từ cấu hình; vận hành ba ô, mã đơn vị gõ tay, đứng đầu, có mô tả, focus vào mã đơn vị | **Bỏ có chủ đích** — ADR-0162 quyết định 3, 4: một form, ô Đơn vị theo bảng *Ô Đơn vị theo danh sách*; ca P2 viết lại theo bảng đó | P2 «không có ô mã đơn vị, có hai ô còn lại, không có mô tả» · «focus vào ô tên đăng nhập» · «body gửi mang mã cấu hình» · «ba ô, ô mã đơn vị đứng đầu, có mô tả, focus vào ô mã đơn vị» · «body gửi mang mã gõ tay, không phải mã cấu hình» |
| 2 | Liên kết chuyển chế độ là `<a>` có `href`, đứng sau nút chính trong thứ tự Tab; chuyển chế độ giữ `returnUrl`, tên đăng nhập, mật khẩu; ô mã đơn vị trống; xoá lỗi; focus ô đầu còn trống | **Bỏ có chủ đích** — liên kết gỡ (ADR-0162 quyết định 3); ca tương ứng gỡ | P2 «liên kết là <a> có href, đứng sau nút chính trong thứ tự Tab» · «giữ returnUrl, tên đăng nhập, mật khẩu; ô mã đơn vị trống; xoá lỗi; focus ô đầu còn trống» · P5 trạng thái *chuyển chế độ* |
| 3 | Đang gửi: liên kết chuyển chế độ `aria-disabled`, không `href`, bấm không đổi URL; ô giữ giá trị đã gõ và bị khoá | **Đổi** — vế liên kết bỏ; vế *ô giữ giá trị và bị khoá khi đang gửi* giữ, gồm ô Đơn vị | P2 «lúc đang gửi: aria-disabled, không href, bấm không đổi URL, ô giữ giá trị và bị khoá» |
| 4 | `INVALID_CREDENTIALS`: một câu theo chế độ ở khu lỗi chung; **không** ô nào bị tô, không `aria-invalid`, kể cả khi máy chủ gửi `fieldErrors` trỏ `TenantCode` — bất biến che thông tin | **Giữ** bất biến che thông tin, kể cả ô Đơn vị; câu thành **một** câu (ADR-0162 quyết định 3) — hai ca về câu theo chế độ viết lại | P1 khối «bất biến che thông tin: lỗi thông tin đăng nhập chỉ vào khu lỗi CHUNG, không ô nào bị tô» · P2 «INVALID_CREDENTIALS dùng câu của mã (không nhắc mã đơn vị) và không tô ô nào» · «INVALID_CREDENTIALS dùng câu riêng của chế độ vận hành, không tô ô nào» · P5 trạng thái *lỗi đăng nhập* |
| 5 | Tài khoản bị khoá (`LOCKED_OUT`) và giới hạn tần suất (429 `RATE_LIMIT.EXCEEDED`): câu riêng ở khu lỗi chung, không ô nào bị tô; 429 mang số giây chờ | **Giữ** | P1 «CORE.AUTH.LOCKED_OUT … CORE.RATE_LIMIT.EXCEEDED (fieldErrors = …) → câu ở khu chung, không ô nào bị tô» · `src/FE/src/app/core/http/dich-loi.spec.ts` ca có `RetryAfterSeconds` |
| 6 | `TenantCode`: chế độ thường → khu lỗi với câu cấu hình, không tô ô; chế độ vận hành → lỗi dưới ô mã đơn vị; vượt trần độ dài → câu có con số dưới ô | **Đổi** — dưới ô Đơn vị khi ô hiện, khu lỗi câu của mã khi ô ẩn; câu cấu hình gỡ cùng mã nhúng lúc build (ADR-0162 quyết định 4) | P2 «fieldErrors.TenantCode → khu lỗi với câu cấu hình, không ô nào bị tô» · «fieldErrors.TenantCode → lỗi dưới ô mã đơn vị» · P1 «câu "Vượt quá 50 ký tự." hiện dưới ô mã đơn vị, ô mang aria-invalid, khu lỗi chung trống» |
| 7 | `VALIDATION.FAILED` không gắn được vào ô nào vẫn phải hiện, ở khu lỗi chung, không hộp lỗi chồng | **Giữ** | P1 khối «lỗi 422 không gắn được vào ô nào vẫn phải HIỆN» |
| 8 | Lớp lỗi xuyên suốt (5xx, 403 `CORE.AUTH.*`) luôn hộp thông báo lỗi kèm `traceId`; khu lỗi của khung trống | **Giữ** — kênh theo Q3; khẳng định *khu lỗi trống*, *có `traceId`* giữ | P1 «500 CORE.SYSTEM.UNEXPECTED → khu lỗi của AuthCard trống» · «403 CORE.AUTH.ORIGIN_REJECTED → khu lỗi của AuthCard trống» · P5 «lỗi hệ thống 500 (toast)» |
| 9 | `CSRF_REJECTED`: interceptor lấy token mới, gửi lại một lần; vẫn hỏng → hộp thông báo lỗi | **Giữ** — kênh theo Q3 | Ca ở tầng interceptor, không ở mức màn: `src/FE/src/app/core/interceptors/error.interceptor.spec.ts` |
| 10 | Hết phiên: người bị đẩy về đăng nhập kèm `returnUrl` không thấy lời giải thích thêm | **Giữ** | `src/FE/src/app/core/auth/session-expiry.handler.spec.ts` (phần chuyển hướng); chưa có ca khẳng định *không có lời giải thích* |
| 11 | Thành công: phiên từ response `login`, không gọi `me`; lấy lại token chống giả mạo; rẽ nhánh theo cờ buộc đổi mật khẩu; `returnUrl` chỉ nhận đường dẫn nội bộ | **Giữ** | Chưa có ca ở mức màn; `src/FE/src/app/core/guards/auth.guard.spec.ts` ghim `returnUrl` ở phía guard |
| 12 | Mọi ô đang hiện bắt buộc; bấm gửi khi còn ô trống → không gọi API, focus về ô lỗi đầu, lỗi dưới đúng ô; không tóm tắt lỗi đầu form | **Giữ** | P5 trạng thái *kiểm tra dữ liệu* (lưới A12) · P4 «gửi khi ô mật khẩu mới trống → focus về ô sai ĐẦU TIÊN (mật khẩu mới), không gọi API» · «gửi rỗng cả ba ô → focus về ô mật khẩu hiện tại» |
| 13 | Focus lúc mở vào ô đầu còn trống; ô tự nhận focus rời khi chưa sửa thì không báo lỗi; gõ rồi xoá hết rồi rời thì báo | **Giữ** | P5 «ô tên đăng nhập tự nhận focus: Tab rời ô khi chưa gõ → không dòng lỗi, không aria-invalid» · «ô tên đăng nhập: gõ rồi xoá hết rồi Tab rời ô → báo lỗi» |
| 14 | Gửi hỏng mà màn ở lại → focus về phần tử đang giữ focus trước lúc gửi; không còn thì ô lỗi đầu; rồi ô đầu form; không bao giờ ở `<body>` | **Giữ** | P1 khối «focus sau khi gửi hỏng» · P4 khối «focus sau khi gửi hỏng» · P5 «lỗi máy chủ khi Enter ở ô mật khẩu … ô tên đăng nhập → focus về đúng ô đó, không ở body» |
| 15 | Mỗi ô có đúng một icon dẫn trang trí đứng trước ô; ô tên đăng nhập không có nút; nút hiện/ẩn có `aria-label` đổi theo trạng thái, một icon trang trí, ô đổi kiểu | **Giữ** — `Icon` mang `corePrefix` và nút do `FormField` vẽ thay `AuthField` | P3 khối «icon dẫn của ô nhập» và khối «nút hiện/ẩn mật khẩu (nút chỉ có icon)» (bộ chọn `.auth-field__khung` đổi sang DOM của `FormField`) |
| 16 | Dòng lỗi dưới ô mang `role="alert"` và một icon trang trí; sửa xong thì biến mất, ô còn sai giữ | **Giữ** | P3 khối «dòng lỗi dưới ô nhập» |
| 17 | Nút gửi đang tải: `aria-busy`, bị khoá, đúng một phần tử trang trí, chữ không đổi; xong thì trở lại | **Giữ** | P3 khối «nút gửi đang tải» |
| 18 | Ô trống không hiện chữ nào; ô trình duyệt tự điền giữ nền; một đường biên focus kể cả ô lỗi | **Giữ** — là hành vi của `FormField` | [FormField.md](../Components/FormField.md), *Danh sách hành vi của bản cũ*, hàng 12, 23, 24 · lưới A2, A5, A7 |
| 19 | Đổi mật khẩu: hai ô `new-password`; ô nhập lại khớp ô mật khẩu mới, kiểm ở FE, không gửi ô thứ ba | **Giữ** | P4 khối «ô nhập lại mật khẩu mới, kiểm khớp ở FE» |
| 20 | `CHANGE_PASSWORD_FAILED` vào ô theo `fieldErrors`; khoá không khớp ô nào → khu lỗi, mỗi mã một dòng; mã ngoài danh sách kèm khoá khớp vẫn vào ô | **Giữ** | P4 khối «lỗi 422 không gắn được vào ô nào vẫn phải HIỆN» · «CHANGE_PASSWORD_FAILED chỉ có khoá lạ → khu lỗi mang câu của từng MÃ CON, mỗi mã một dòng» · «mã NGOÀI danh sách cũ kèm fieldErrors khoá khớp (NewPassword) → lỗi vào ô, khu lỗi chung trống» |
| 21 | `PASSWORD_CHANGE_NOT_REQUIRED` coi như thành công: gọi lại `me`, rời màn, không hiện lỗi | **Giữ** | P4 «PASSWORD_CHANGE_NOT_REQUIRED → gọi lại me rồi rời màn, không hiện lỗi» |
| 22 | Đổi xong: gọi lại `me` **trước** khi điều hướng; đi `returnUrl` hợp lệ hoặc `sauDangNhap`; không đăng nhập lại | **Giữ** | Chưa có ca ở mức màn |
| 23 | Phiên mang cờ buộc đổi mật khẩu mở màn khác → bị đưa về màn đổi mật khẩu | **Giữ** | P6 «mustChangePassword: mở màn khác bị đưa về màn đổi mật khẩu, vẫn đúng một h1» · P7 |
| 24 | Nút Đăng xuất bấm được lúc form đang gửi; thành công → về đăng nhập; hỏng → hộp thông báo lỗi, ở lại màn, không dọn trạng thái | **Giữ** — kênh thông điệp lỗi theo Q3 | Chưa có ca |
| 25 | Hình thức khung: thẻ có viền, bo góc, bóng; khe riêng 6/7; cỡ ô `lg` | **Bỏ có chủ đích** — khung phẳng, một khe `--core-auth-card-form-gap`, ô cỡ `md` theo NXT | Phép đo hình thức đổi theo spec mới: [AuthCard.md](../Components/AuthCard.md) *Hành vi giữ* hàng 11, 12; lưới A5, A6a, A9 |

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Xét theo Fiori (2026-11-11, Q8 của ADR-0141, người dùng duyệt) | Bố cục hai màn giữ template NXT — Fiori không có chuẩn trang đăng nhập. Đổi: icon dẫn `user` → `account`, nút hiện/ẩn `eye`/`eye-off` → `show`/`hide`, icon vai lỗi `alert-circle` → `error` (bộ SAP-icons); thông điệp lỗi của lớp xuyên suốt đổi kênh theo Q3. Vì sao: Fiori quyết thị giác của control; nghiệp vụ, câu, ca ghim giữ (ADR-0141 quyết định 42) |
| Đối chiếu bảng *có thật hôm nay* (2026-11-12, phiên chính chốt theo uỷ quyền 2026-11-12) | Ô nhập `core-form-field` + `coreInput`, nút `coreButton`, nút hiện/ẩn `core-password-reveal`; cờ `BO_QUA_TOAST_LOI` → `MAN_TU_HIEN_LOI`; lỗi xuyên suốt hiện bằng hộp thông báo (ADR-0142). Vì sao: mã đã về ở lô 2–3c |
| Một form chọn đơn vị (2026-11-18, ADR-0162, người dùng chốt) | Hai chế độ (thường hai ô, vận hành ba ô gõ mã) → một form: ô Đơn vị là `Combobox` dựng từ danh sách công khai mọi đơn vị đang hoạt động, đơn vị hệ thống ở nhóm riêng cuối danh sách; nhớ lựa chọn trên trình duyệt; ẩn ô khi một mục; thêm trạng thái đang tải, tải hỏng, rỗng, một mục; một câu `INVALID_CREDENTIALS`; liên kết, mô tả và hai câu riêng của chế độ vận hành gỡ. Vì sao: người dùng gõ nhầm mã đơn vị khi đăng nhập vận hành, và chọn ô chọn đơn vị cho mọi tài khoản |
| Theo HIG (2026-11-17) | Nút gửi chính cỡ `lg` → cỡ `md` như ô (mã đã dùng cỡ mặc định); đoạn *Xét lại theo Fiori* và mục *Ngoại lệ so với Fiori* → đo theo bảng dịch, như `AuthCard`; "chờ thiết kế bên NXT" → chờ `AuthCard.md` *Cần chốt* 1. Vì sao: control chỉ hai cỡ, nút cạnh ô cùng cỡ (bảng dịch hàng 2, 40); Fiori, NXT không còn là nguồn ([../CLAUDE.md](../CLAUDE.md) §5) |
