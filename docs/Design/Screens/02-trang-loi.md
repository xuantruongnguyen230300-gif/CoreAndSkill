---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Trang lỗi điều hướng — không có quyền, không tìm thấy, không tải được phần ứng dụng — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Hình thức theo HIG đã dịch ([DESIGN.md](../DESIGN.md) §1.2), xét lại 2026-11-17: thân là [EmptyState](../Components/EmptyState.md) **không hình** — tiêu đề, mô tả, đường đi tiếp; trang lỗi trong khung mang **đúng một** tiêu đề — tiêu đề của `EmptyState` là `<h1>` duy nhất, không `PageHeader` lặp cùng câu (mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng — mục *Quyết định chung*). Q3 của [ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) giữ: lỗi đi hộp thông điệp, `Toast` chỉ cho thành công, thông tin. **Nghiệp vụ giữ nguyên**: điều kiện hiện, câu đã duyệt, đường đi tiếp, hành động tải lại toàn trang (ADR-0141 quyết định 42). Bảng dưới khai hình dạng mã hôm nay và đích của nó.

**Không có quyền** hiện khi `permissionGuard` từ chối một tuyến ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §3.3); **Không tìm thấy** hiện khi URL không khớp tuyến nào của FE (guard §1, tuyến `/**`). Cả hai không gọi API; gộp một file vì dùng chung phần thân và đường đi tiếp. **Không tải được phần ứng dụng** không phải một tuyến: nó thay chỗ màn khi phần mã của tuyến không tải về được; gộp vào đây vì cũng là một lần điều hướng hỏng.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)) — hai màn đầu **trong** nhánh shell, sau `authGuard` (guard §1); người dùng còn dải điều hướng để đi tiếp ([AuthCard.md](../Components/AuthCard.md) §Khi nào dùng). Mục thứ ba chạy **không khung nào** — lý do ở chính mục đó.
> **Quyền:** không cần permission, nhưng **cần đăng nhập**: chưa đăng nhập thì `authGuard` đưa về đăng nhập kèm `returnUrl` (guard §3.2).

## Có thật hôm nay → sẽ thành

Chỉ đọc mã. Đường dẫn tính từ `src/FE/src/app/`. Hai trang cùng một khuôn — mỗi trang một `.page.ts` và một `.page.html` cùng tên dưới `platform/loi/pages/`.

| Khoản | Có thật hôm nay (neo bằng chuỗi) | Sẽ thành |
| --- | --- | --- |
| Tuyến trong khung, sau `authGuard`; `title` | ✅ Đọc mã 2026-11-10: `app.routes.ts` § `path: 'khong-co-quyen'` và § `path: '**'` nằm trong nhánh `ShellComponent` mang `authGuard`; `title` là `trangLoi.khongCoQuyen.tieuDe` / `trangLoi.khongTimThay.tieuDe` | Giữ |
| `PageHeader` chỉ có tiêu đề, mang `<h1>` | ✅ Đọc mã 2026-11-10: `platform/loi/pages/khong-co-quyen/khong-co-quyen.page.html` và `khong-tim-thay.page.html` mở đầu bằng chuỗi `<core-page-header [title]=`; đo 2026-11-16: cùng câu hiện hai lần (`<h1>` của `PageHeader`, `<h2>` của `EmptyState`) | **Bỏ** `PageHeader` ở hai trang lỗi: tiêu đề chỉ một lần, là heading của `EmptyState` — mục *Quyết định chung*; ca *một h1* giữ — `frontend-expert` |
| Thân là `EmptyState`, `headingLevel` 2 | ✅ Đọc mã 2026-11-10: chuỗi `<core-empty-state` với `variant="no-permission"` / `variant="not-found"` và chuỗi `[headingLevel]="2"` | Giữ biến thể; `headingLevel` 2 → 1 — tiêu đề duy nhất của trang; không hình ([EmptyState.md](../Components/EmptyState.md)) |
| Đường đi tiếp là liên kết tới `sauDangNhap`, không phải nút | ✅ Đọc mã 2026-11-10: chuỗi `<a coreEmptyActions coreButton variant="secondary" [routerLink]="routes.sauDangNhap">` | Giữ |
| Ca kiểm tự động | ✅ Đọc mã 2026-11-10: `src/FE/src/app/platform/loi/pages/trang-loi.page.spec.ts` — ba ca mỗi màn | Giữ khẳng định; phép đo *icon* đổi theo [EmptyState.md](../Components/EmptyState.md) — không hình, không icon; ca *tiêu đề `<h2>`* đổi thành *`<h1>` duy nhất* |
| Không tải được phần ứng dụng | ✅ Đọc mã 2026-10-08: `core/navigation/loi-tai-phan-ma.ts` § `LoiTaiPhanMaService`, § `laLoiTaiPhanMa`, § `khoiToanTrang`; `app.html` § `@if (loiTaiPhanMa.khoiToanTrang())` thay `<router-outlet />` bằng `<main class="khoi-loi-tai">` chứa `<core-empty-state` `variant="error"`, `[headingLevel]="1"`; § `taiLaiTrang` gọi `location.reload()`. Ca: `loi-tai-phan-ma.spec.ts`, `app.spec.ts` | Giữ hành vi; không hình ([EmptyState.md](../Components/EmptyState.md)) |
| Điều hướng hỏng khi đã có màn đang hiện | ✅ Đọc mã 2026-10-08: `core/navigation/loi-tai-phan-ma.ts` § `this.toast.loi(this.translate.instant('loi.CORE.CLIENT.RESOURCE_LOAD_FAILED'), null, {` kèm hành động `trangLoi.khongTaiDuoc.taiLai`. Ca: `loi-tai-phan-ma.spec.ts` (`phần mã hỏng SAU NavigationEnd đầu → toast danger kèm nút "Tải lại trang", không khối`, `nút trong toast gọi tải lại toàn trang đúng một lần`) | Hộp thông điệp lỗi kèm nút "Tải lại trang" — Q3; mục cuối tệp |

---

## Quyết định chung

- Thân là [EmptyState](../Components/EmptyState.md) biến thể **`no-permission`** (403) / **`not-found`** (404), **không hình** — `EmptyState` chỉ có tiêu đề, mô tả, đường đi tiếp. Câu `no-permission` nói rõ người dùng không có quyền xem trang này (Q5 giữ vế câu chữ).
- **Một tiêu đề, không lặp.** Hai trang lỗi trong khung **không** đặt `PageHeader`: tiêu đề của `EmptyState`, `headingLevel` = 1, là `<h1>` duy nhất của trang và trùng `title` của tuyến; `PageHeader` cùng câu phía trên chỉ lặp lại đúng câu đó (`toolbars` — Titles: một tiêu đề hữu ích cho mỗi cửa sổ, bảng dịch hàng 19). Đây là ngoại lệ có tên của luật *mọi trang trong khung mở đầu bằng `PageHeader`* ([PageHeader.md](../Components/PageHeader.md) mục *Khi nào dùng*). Mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng.
- Đường đi tiếp là `<a coreButton variant="secondary" [routerLink]="routes.sauDangNhap">` trong khe `[coreEmptyActions]`, với `sauDangNhap` của seam `CORE_ROUTES` ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §6, luật F21). Là liên kết chứ không phải nút: điều hướng là `<a>`. Không quay lại theo lịch sử trình duyệt: người mở thẳng URL không có trang trước.
- **Câu đã duyệt giữ nguyên.** Q5 nói trang 403 phải cho biết *người dùng không có quyền xem trang này* — câu đã duyệt 2026-09-15 ở mục *Câu chữ* nói đúng điều đó, nên không thay.

---

## Không có quyền (`/khong-co-quyen`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md (thanh đầu · dải điều hướng có Footer `sidebar` ở đáy · main)
  - main — vùng nội dung: đệm ngang --core-layout-page-padding-inline, đệm dọc --core-space-section-md (AppShell.md §Kích thước)
    - KHÔNG PageHeader — tiêu đề của trang là tiêu đề của EmptyState
      - EmptyState biến thể `no-permission`, headingLevel 1, không hình
        - tiêu đề <h1> · mô tả
        - [coreEmptyActions]: a[coreButton] secondary "Về trang chủ" → sauDangNhap
```

### Câu chữ

Mọi câu do người dùng duyệt 2026-09-15; không đổi ở lượt đổi nguồn hình thức.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang (`title` tuyến) và tiêu đề thân `<h1>` — một câu, hiện một lần | Không có quyền truy cập — nói rõ là **không có quyền** | `trangLoi.khongCoQuyen.tieuDe` |
| Mô tả | Tài khoản của bạn không có quyền mở trang này. Liên hệ quản trị viên của đơn vị để được cấp quyền. | `trangLoi.khongCoQuyen.moTa` |
| Nhãn đường đi tiếp | Về trang chủ | `trangLoi.khongCoQuyen.diTiep` |

### Trạng thái

- **mặc định** — nội dung tĩnh: tiêu đề, mô tả, đường đi tiếp.
- **403** — chính màn này: `permissionGuard` hoặc `systemOperatorGuard` từ chối một tuyến thì điều hướng tới đây. Khác với 403 của một request API, thứ chỉ có thông điệp lỗi của lớp xuyên suốt ([00-khung-ung-dung.md](./00-khung-ung-dung.md) §Trạng thái).
- **429** — không áp dụng: màn không gọi API.
- **rỗng** — không áp dụng: bản thân màn **là** một trạng thái rỗng có nghĩa.
- **lỗi tải** — không áp dụng: màn không gọi API. Phần mã của màn hỏng khi tải là ca của mục *Không tải được phần ứng dụng*.
- **đang tải** — không áp dụng: nội dung tĩnh.
- **kiểm tra dữ liệu (`fieldErrors`)** — không áp dụng: không có form.

Màn **không** hiện thông điệp "không có quyền" — thông điệp đó thuộc nhánh 403 của một request API, còn đây là guard chặn tuyến ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8).

### Responsive

Khung theo [00-khung-ung-dung.md](./00-khung-ung-dung.md). Thân theo [EmptyState.md](../Components/EmptyState.md) §Kích thước — chữ xuống dòng, dải hành động tự xuống dòng khi hẹp. Không có gì mất đi.

### Icon

| Chỗ | Hình, icon | Căn cứ |
| --- | --- | --- |
| Thân trang lỗi | Không hình, không icon — `EmptyState` chỉ có chữ và đường đi tiếp | [EmptyState.md](../Components/EmptyState.md) §Biến thể |
| Đường đi tiếp | Không có icon | Liên kết có chữ |

### Ảnh màn hình

Chưa có — hai trang lỗi đã dựng ở `src/FE` nhưng chưa ai chạy ứng dụng để chụp.

### Cần chốt

Không còn.

---

## Không tìm thấy (`/**`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — vùng nội dung: đệm như màn Không có quyền
    - KHÔNG PageHeader — tiêu đề của trang là tiêu đề của EmptyState
      - EmptyState biến thể `not-found`, headingLevel 1, không hình
        - tiêu đề <h1> · mô tả
        - [coreEmptyActions]: a[coreButton] secondary "Về trang chủ" → sauDangNhap
```

### Câu chữ

Mọi câu do người dùng duyệt 2026-09-15; không đổi ở lượt đổi nguồn hình thức.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang (`title` tuyến) và tiêu đề thân `<h1>` — một câu, hiện một lần | Không tìm thấy trang — nói về **đường dẫn**, không về bản ghi | `trangLoi.khongTimThay.tieuDe` |
| Mô tả | Đường dẫn bạn mở không khớp trang nào của hệ thống. | `trangLoi.khongTimThay.moTa` |
| Nhãn đường đi tiếp | Về trang chủ | `trangLoi.khongTimThay.diTiep` |

Chỉ dành cho URL không khớp tuyến nào; ca "bản ghi không tồn tại" thuộc spec màn chi tiết đó (ví dụ [10-nguoi-dung.md](./10-nguoi-dung.md)).

### Trạng thái

- **mặc định** — nội dung tĩnh.
- **403 · 429 · rỗng · lỗi tải · đang tải · kiểm tra dữ liệu (`fieldErrors`)** — không áp dụng, như màn Không có quyền.

### Responsive

Như màn Không có quyền.

### Icon

| Chỗ | Hình, icon | Căn cứ |
| --- | --- | --- |
| Thân trang lỗi | Không hình, không icon | [EmptyState.md](../Components/EmptyState.md) §Biến thể |
| Đường đi tiếp | Không có icon | Liên kết có chữ |

### Ảnh màn hình

Chưa có.

### Cần chốt

Không còn.

---

## Không tải được phần ứng dụng (mọi URL — không có tuyến riêng)

Chốt 2026-10-08: **hiện câu báo lỗi kèm nút tải lại, thay cho trang trắng.**

**Khi nào hiện.** Một lần điều hướng hỏng vì không tải được phần mã của tuyến (mã phía client `CORE.CLIENT.RESOURCE_LOAD_FAILED`, [be-cqrs-handler.md](../../quy-uoc/be-cqrs-handler.md) §7.4) **trước khi màn nào kịp hiện** trong lần tải trang đó. Điều hướng hỏng khi **đã có** màn đang hiện là ca khác — mục kế tiếp.

| Quyết định | Vì sao |
| --- | --- |
| Không thanh đầu, không dải điều hướng, không `AuthCard` | Phần mã của khung có thể chính là phần vừa hỏng; và lúc này chưa biết người dùng đang hướng tới màn xác thực hay màn trong khung |
| Khối báo lỗi và mọi thứ nó dùng — `EmptyState`, `Button`, ba câu dịch — nằm trong phần tải lúc khởi động, không trong phần tải theo tuyến | Đặt nó trong phần tải theo tuyến thì nó hỏng cùng lúc với thứ nó báo |
| Nút tải lại **toàn trang** tại đúng địa chỉ đang ở trên thanh địa chỉ | Điều hướng trong ứng dụng lại xin đúng phần mã cũ vừa hỏng |

### Sơ đồ bố cục

```text
- body
  - main — cao tối thiểu 100dvh, nền --core-app-shell-bg, đệm theo token đệm trang;
      căn khối giữa cả dọc lẫn ngang
    - EmptyState biến thể `error`, headingLevel 1, không hình —
        trang này không có PageHeader nên tiêu đề của khối là <h1> duy nhất
      - tiêu đề · mô tả
      - [coreEmptyActions]: button[coreButton] type="button" "Tải lại trang" — tải lại toàn trang tại địa chỉ hiện tại
```

### Câu chữ

Ba câu do người dùng duyệt 2026-10-08; không đổi ở lượt đổi nguồn hình thức. Cả ba khoá cũng dùng cho ca ở mục kế tiếp.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề khối | Không tải được trang | `trangLoi.khongTaiDuoc.tieuDe` |
| Mô tả | Hệ thống vừa được cập nhật hoặc kết nối bị gián đoạn nên trang chưa tải xong. Tải lại trang để tiếp tục. | `loi.CORE.CLIENT.RESOURCE_LOAD_FAILED` |
| Nút | Tải lại trang | `trangLoi.khongTaiDuoc.taiLai` |

### Trạng thái

- **mặc định** — nội dung tĩnh: tiêu đề, mô tả, nút.
- **đang tải** — không áp dụng ở mức khối: bấm nút là trình duyệt tải lại cả trang.
- **lỗi tải** — khối này chính là trạng thái lỗi tải phần mã. Tải lại mà vẫn hỏng thì khối hiện lại, cùng câu.
- **403 · 429** — không áp dụng: khối không gọi API.
- **rỗng · kiểm tra dữ liệu (`fieldErrors`)** — không áp dụng.

### Responsive

Thân theo [EmptyState.md](../Components/EmptyState.md) §Kích thước. Không phần tử nào bị ẩn.

### Icon

| Chỗ | Hình, icon | Căn cứ |
| --- | --- | --- |
| Thân | Không hình, không icon | [EmptyState.md](../Components/EmptyState.md) §Biến thể |
| Nút tải lại | Không có icon | Nút có chữ |

### Ảnh màn hình

Chưa có.

### Cần chốt

Không còn. Ba câu hỏi cũ đã trả lời 2026-10-08 (người dùng).

---

## Điều hướng hỏng khi đã có màn đang hiện (hộp thông điệp, không có tuyến)

Chốt 2026-10-08: **giữ nguyên màn đang hiện** và báo lỗi kèm nút "Tải lại trang" — không thay màn bằng khối toàn trang, vì người dùng có thể đang có dữ liệu dở. **Kênh theo Q3** (2026-11-11): `Toast` chỉ cho thành công, thông tin (bảng dịch hàng 67); lỗi đi **hộp thông điệp lỗi** của `Dialog`. Nội dung, điều kiện hiện và hành động giữ nguyên.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Nội dung hộp | Hệ thống vừa được cập nhật hoặc kết nối bị gián đoạn nên trang chưa tải xong. Tải lại trang để tiếp tục. | `loi.CORE.CLIENT.RESOURCE_LOAD_FAILED` |
| Nút chính | Tải lại trang | `trangLoi.khongTaiDuoc.taiLai` |
| Nút đóng | Đóng | `chung.dong` |

| Quyết định | Quy định |
| --- | --- |
| Hộp | Hộp thông điệp lỗi của [Dialog.md](../Components/Dialog.md): icon vai `error`, không tự đóng; đầu hộp không nút X |
| Nút | Chân dồn phải [Đóng][Tải lại trang]: "Đóng" trước, "Tải lại trang" là nút chính ngoài cùng ở mép cuối (bảng dịch hàng 35, 39); focus lúc mở ở "Đóng" (hàng 36). "Đóng" giữ màn đang hiện và dữ liệu dở |
| "Tải lại trang" | Tải lại **toàn trang** tại địa chỉ hiện tại, như nút của khối toàn trang. Dữ liệu dở trên màn bị mất — vì vậy đây là hành động người dùng chủ động bấm, không bao giờ tự chạy |
| Tiêu đề hộp | Câu `trangLoi.khongTaiDuoc.tieuDe` ("Không tải được trang") — nói chuyện gì xảy ra, không tiêu đề chung chung kiểu "Lỗi" (bảng dịch hàng 38); câu đã duyệt cho cùng một tình huống |
| Focus, a11y | [Dialog.md](../Components/Dialog.md) §Accessibility |

Ca này **không** có sơ đồ bố cục riêng và không có tuyến: màn đang hiện giữ nguyên, hộp mở trên nó.

**Ca ghim giữ khẳng định** (ADR-0141 quyết định 42): `loi-tai-phan-ma.spec.ts` — *hỏng sau `NavigationEnd` đầu → báo lỗi kèm nút "Tải lại trang", không khối*; *nút gọi tải lại toàn trang đúng một lần*. Chỉ phép đo kênh (toast → hộp) đổi.

## Ngoại lệ so với nguồn hình thức

Fiori không còn là nguồn ([../CLAUDE.md](../CLAUDE.md) §5). HIG không có trang cho trang lỗi; chuẩn đo là các hàng của bảng dịch ([DESIGN.md](../DESIGN.md) §1.2) mà màn chạm: một tiêu đề hữu ích cho mỗi cửa sổ (hàng 19), hộp thông điệp lỗi — thứ tự nút, focus, câu chữ (hàng 35, 36, 38), `Toast` chỉ cho tin bỏ lỡ được (hàng 67), heading thật cho trình đọc màn hình (hàng 74, LW9).

- **Không có hàng đã chốt.** Hai hàng cũ đo khác Illustrated Message của Fiori — tiêu đề thân là heading thật (`tro-nang`), câu đã duyệt qua khoá dịch — nay thuộc hàng 74 (LW9) và LW10 của bảng dịch, không lặp.

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Thân trang lỗi (2026-11-11, ADR-0140, người dùng duyệt) | `EmptyState` vòng icon `lock` / `compass` / `alert-circle` → Illustrated Message `ErrorScreen` (Q5) / `PageNotFound` / `UnableToLoad`, cỡ tự chọn. Vì sao: Fiori quyết thị giác; câu và đường đi tiếp giữ |
| Lỗi tải phần mã khi đã có màn (2026-11-11, Q3 của ADR-0141) | Thông báo nổi vai `danger` không tự tắt kèm nút → hộp thông điệp lỗi, "Tải lại trang" nhấn mạnh trước, "Đóng" sau. Vì sao: MessageToast của Fiori chỉ cho thành công, thông tin; nội dung và hành động giữ |
| Theo HIG, một tiêu đề (2026-11-17) | Hình `ErrorScreen` / `PageNotFound` / `UnableToLoad` của Illustrated Message → không hình, theo [EmptyState.md](../Components/EmptyState.md); `PageHeader` `<h1>` cộng tiêu đề `EmptyState` `<h2>` cùng câu → chỉ tiêu đề `EmptyState` `<h1>`, không `PageHeader`; hộp lỗi tải phần mã "Tải lại trang" trước "Đóng" → [Đóng][Tải lại trang], nút chính ở mép cuối; mục *Ngoại lệ so với Fiori* → *Ngoại lệ so với nguồn hình thức*. Vì sao: bảng dịch hàng 19, 35, 36; kiểm HIG-web 2026-11-16 thấy tiêu đề lặp hai lần. Một tiêu đề: mặc định theo đề xuất, người dùng chưa duyệt riêng |
