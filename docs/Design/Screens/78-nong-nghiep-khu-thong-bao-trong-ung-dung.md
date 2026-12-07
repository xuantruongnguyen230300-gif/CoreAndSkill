---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Khu thông báo trong ứng dụng (A16) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28. **Đây là màn của Core**, đi theo bộ khung sang mọi dự án (`scope: core`); tệp mang tiền tố `nong-nghiep` vì lượt thi công đầu tiên nằm ở pha 6 của module `nong-nghiep` ([ADR-0181](../../adr/0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md) quyết định 6; việc 1 *Spec khu thông báo A16* của bảng *Thi công*). Mã đã về ở `src/FE/src/app/platform/notifications/`; bảng dưới khai phần đã mở source ra so (2026-12-01), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**; lựa chọn là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi". Chỉ dùng token ngữ nghĩa.

| Có thật hôm nay (đối chiếu 2026-12-01) | Sẽ thành |
| --- | --- |
| Chuông dựng ở khe thanh đầu: `src/FE/src/app/platform/notifications/pages/notification-bell/notification-bell.page.ts` — `selector: 'app-notification-bell'`; `src/FE/src/app/platform/shell/shell.component.html` — `<app-notification-bell coreTopbarEnd />` | Bố cục panel, trạng thái, responsive, accessibility của chuông đối chiếu từng mục với các mục dưới |
| Tuyến `/thong-bao` nạp khu: `src/FE/src/app/app.routes.ts` — `path: 'thong-bao',` và `import('./platform/notifications/notifications.routes')` | Bố cục, trạng thái, URL giữ trạng thái của trang đối chiếu với mục *Trang thông báo* |
| Bốn endpoint: `src/FE/src/app/platform/notifications/services/notifications.service.ts` — `${this.path}/unread-count`, `${this.path}/${id}/read`, `${this.path}/read-all`, `.set('page', page).set('pageSize', pageSize)` | Xử lý lỗi từng lệnh đối chiếu với mục *Mã lỗi → chỗ hiện* |
| Chu kỳ hỏi 60 giây, panel 10 dòng: `src/FE/src/app/platform/notifications/models/notification.model.ts` — `export const UNREAD_POLL_MS = 60_000;`, `export const PANEL_PAGE_SIZE = 10;`; chỉ hỏi khi tab hiện: `src/FE/src/app/platform/notifications/pages/notification-bell/notification-bell.page.ts` — `return this.doc.visibilityState === 'visible';` (phía kho: `src/FE/src/app/platform/notifications/state/notifications.store.ts` — `if (isVisible()) this.refresh();`) | Dừng khi đăng xuất, hỏi ngay sau đánh dấu đọc: chưa đối chiếu |
| Vùng đọc khi có thông báo mới: `src/FE/src/app/platform/notifications/pages/notification-bell/notification-bell.page.ts` — `void this.announcer.announce(` (`LiveAnnouncer` của CDK, vùng đọc `polite`) | Điều kiện chỉ đọc khi số tăng, không đọc lần đầu: chưa đối chiếu |
| Dựng câu từ mã: `src/FE/src/app/platform/notifications/state/notification-text.ts` — `khuThongBao.mau.${item.code}` và `'khuThongBao.mau.khongRo.tieuDe'` | Câu chữ đã duyệt 2026-12-04 (*Cần chốt* 9 đã đóng) |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp.

Hai nơi người dùng đọc thông báo gửi cho **chính mình**: **chuông ở thanh đầu** (số chưa đọc, panel nổi liệt kê, đánh dấu đã đọc) và **trang `/thong-bao`** (danh sách đầy đủ có phân trang). Thông báo đến từ Core (việc nền kết thúc, khoá tài khoản…) và từ module (thông báo hệ thống của quản trị — [77](./77-nong-nghiep-thong-bao-he-thong-lich-su.md)). Khu dựng ở `platform/notifications`, gọi bốn endpoint của [`../../contracts/notifications.md`](../../contracts/notifications.md); **không component mới**: ghép từ `Button`, `Tag` (badge), `Popover`, `Segmented`, `Skeleton`, `EmptyState`, `PageHeader`, `Pagination` ([COMPONENTS.md](../COMPONENTS.md) §3.2). *Cần chốt* 8 hỏi có nên tách panel thành component Core.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)) — chuông ở khe `[coreTopbarEnd]` của thanh đầu (theo tệp 00, mục thanh đầu); trang `/thong-bao` trong vùng nội dung
> **Quyền:** **không xét khoá nào** — mọi người dùng đã đăng nhập thấy chuông và trang; chỉ thấy thông báo của chính mình (hợp đồng `AuthenticatedOnly`, `contracts/notifications.md` §1). Không mục menu cho trang (lối vào là chuông). Màn xác thực (`AuthCard`) không có chuông

**Nguồn:** [`thong-bao-he-thong/business-rules.md`](../../../spec/nong-nghiep/thong-bao-he-thong/business-rules.md) `THT-US-05`, `THT-AC-05.1…05.12`, `THT-BR-10` (BA chốt 2026-11-28, `P6-Q23`: chuông có số, ẩn khi 0, `99+` từ 100, hỏi lại mỗi 60 giây, đánh dấu đã đọc từng cái và tất cả, không xét khoá, chỉ thấy thông báo của chính mình, danh sách đầy đủ có phân trang, thông báo của Core cùng danh sách); `contracts/notifications.md` §1–§4 (hợp đồng, `Status: DRAFT`); ADR-0181 quyết định 4, 6 và `THT-BR-08` ([`thong-bao-he-thong`](../../../spec/nong-nghiep/thong-bao-he-thong/business-rules.md)): người nhận **đọc trọn nội dung ngay trong khu thông báo**, không liên kết sang màn khác (`link_route` chưa dùng ở v1); `code` + `params` là khoá và tham số, **không có câu ghép sẵn**. **Tên không gian dịch:** `khuThongBao.*` (thuộc Core); câu của từng mã thông báo ở `khuThongBao.mau.<mã>.*` — của Core ở `vi.json` của Core, của module ở `public/i18n-app/vi.json` ([`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) §2.3).

## Dựng câu từ mã và tham số

Hợp đồng trả `code` (vd `core.user.locked`, `nong-nghiep.system-notice`) và `params` (khoá **PascalCase**, vd `UserName`, `Title`, `Content`). FE dựng câu bằng bảng dịch, **đúng khuôn khoá lỗi** ([`../../wiki-core/be/16-i18n-va-ma-loi.md`](../../wiki-core/be/16-i18n-va-ma-loi.md)):

| Phần | Khoá | Ghi chú |
| --- | --- | --- |
| Tiêu đề thông báo | `khuThongBao.mau.<mã>.tieuDe` | `<mã>` giữ nguyên dấu chấm và dấu gạch ngang làm các cấp lồng của JSON; nội suy `{{ThamSo}}` từ `params` |
| Nội dung thông báo | `khuThongBao.mau.<mã>.noiDung` | như trên; **chữ thuần**: render bằng nội suy (thoát ký tự), **không `innerHTML`**; xuống dòng giữ (`white-space: pre-wrap`) |
| Mã chưa có khoá (module cũ/mới hơn FE, hay mã lạ) | `khuThongBao.mau.khongRo.tieuDe` · `.noiDung` | Một câu chung; không lộ mã thô, không vỡ |
| Mã của thông báo hệ thống module | `khuThongBao.mau.nong-nghiep.system-notice.tieuDe` = `{{Title}}`; `.noiDung` = `{{Content}}` | khai ở `i18n-app/vi.json` (ADR-0181 quyết định 4.2); tiêu đề, nội dung do quản trị soạn **không qua bảng dịch** — chỉ qua tham số |

Tên mã và tham số cụ thể của thông báo Core do `backend-expert` khai ở bảng mã thông báo; spec này không đặt mã nào. Câu của thông báo Core mà module chưa dùng là việc của lượt thi công, **không chặn** khu A16.

---

## Chuông thông báo (thanh đầu)

### Sơ đồ bố cục

```text
- thanh đầu của Khung ứng dụng — khe [coreTopbarEnd], nhóm bên phải: [chuông] · [Thoát (nếu làm việc trong đơn vị)] · [nhóm tài khoản: theme, tài khoản] (chuông đổ vào khe, nên đứng TRƯỚC "Thoát" — khớp tệp 00)
  - chuông — Button chỉ-icon `bell`, variant ghost, size theo nút của nhóm tài khoản (cùng cỡ với nút theme)
    - badge — core-badge (Tag.md) đặt chồng góc trên bên phải của nút, KHÔNG làm đổi cỡ nút; "n" từ 1 đến 99, "99+" từ 100; ẨN khi 0 hay khi chưa biết số
    - Tooltip (coreTooltip) — "Thông báo"
    - corePopoverTriggerFor — mở panel (Popover non-modal, aria-haspopup="dialog", aria-expanded)
  - vùng đọc ẩn thị giác (role="status", aria-live="polite") — đọc câu khi SỐ CHƯA ĐỌC TĂNG
  - core-popover (panel) — aria-labelledby = h2 "Thông báo"; bề rộng co theo nội dung đến --core-popover-width (Popover.md mục Kích thước)
    - đầu panel — core-inline, xuống dòng khi hẹp:
        <h2> "Thông báo" (--core-typography-heading-xs-*) · Button ghost size sm "Đánh dấu tất cả đã đọc" (ẨN khi 0 chưa đọc)
    - Segmented "Tất cả" · "Chưa đọc" (aria-label "Lọc thông báo"; mặc định "Tất cả")
    - thân panel — cuộn trong panel khi dài, cao tối đa `--core-size-dialog-md` (token kích thước sẵn có dùng làm chiều cao tối đa, Cần chốt 4); vùng danh sách role="region" aria-labelledby = h2; aria-busy khi đang tải
        <ul> tối đa 10 thông báo mới nhất theo bộ lọc — mỗi <li>:
          Button dạng dòng (a11y: disclosure, aria-expanded, aria-controls) chứa:
            dấu "chưa đọc" (chấm tông --core-color-* của nhấn + chữ ẩn thị giác "Chưa đọc"; thông báo đã đọc không chấm, chữ nhạt hơn) · tiêu đề (một dòng, cắt "…") · thời gian (coreDate { time: true }, chữ phụ)
            nội dung THU GỌN: tối đa hai dòng, cắt "…"
          vùng mở rộng (id = aria-controls): nội dung ĐỦ, pre-wrap
        — mở một dòng KHÔNG đóng dòng khác; mở dòng chưa đọc thì ĐÁNH DẤU ĐÃ ĐỌC (mục dưới)
    - [corePopoverFooter] — liên kết a[coreButton] ghost size sm "Xem tất cả" + icon `slim-arrow-right` → /thong-bao (đóng panel khi đi)
```

- **Thời gian:** `coreDate { time: true }` (ngày giờ tuyệt đối theo ngôn ngữ), không "5 phút trước" ở bản đầu (*Cần chốt* 3).
- **Số chưa đọc** lấy từ `GET …/unread-count`; **danh sách** từ `GET …/notifications` (`page=1`, `pageSize=10`, `unreadOnly` theo `Segmented`) **chỉ khi mở panel**, và tải lại khi đổi `Segmented`. Panel **không** tự làm mới khi đang mở; số trên badge vẫn cập nhật theo chu kỳ hỏi (mục dưới) và panel đọc cùng số ở đầu danh sách: khi số chưa đọc tăng lúc panel mở, hiện một dòng chữ phụ `role="status"` dưới `Segmented` "Có thông báo mới." kèm nút "Tải lại" (tải lại danh sách, giữ `Segmented`) — *Cần chốt* 5.
- **Mở thông báo = đánh dấu đã đọc:** mở một dòng chưa đọc gửi `PUT …/{id}/read`; **cập nhật lạc quan** (dòng hết chấm, số trên badge giảm 1 ngay); lỗi thì khôi phục dòng và số cũ (chỗ hiện lỗi: mục *Mã lỗi → chỗ hiện*). `CORE.NOTIFICATION.NOT_FOUND` (đã bị dọn) → dòng biến khỏi danh sách im lặng, số tải lại. Thông báo đã đọc mở/đóng không gọi gì.
- **"Đánh dấu tất cả đã đọc":** `PUT …/read-all`; lạc quan (mọi dòng hết chấm, badge ẩn); lỗi thì khôi phục (như trên); đang gửi nút `loading`. Ở `Segmented` "Chưa đọc" sau khi đánh dấu: danh sách thành rỗng ngay (mục *Trạng thái*, ca rỗng), không chớp.
- **Hỏi định kỳ số chưa đọc** ([`contracts/notifications.md`](../../contracts/notifications.md) §2): ngay khi khung dựng xong; rồi **mỗi 60 giây** chỉ khi tab đang hiện (`document.visibilityState === 'visible'`); dừng khi tab ẩn, **hỏi ngay một lần** khi tab hiện lại; hỏi ngay sau mỗi lần đánh dấu đọc; dừng hẳn khi đăng xuất hay hết phiên. Chu kỳ **60 giây đã chốt** (người dùng, qua phiên chính 2026-11-28). Không đẩy thời gian thực ở v1 (cùng tài liệu §2).
- **Đọc lên khi có thông báo mới:** chỉ khi số chưa đọc **tăng** so với lần đọc trước **và** không phải lần hỏi đầu: vùng `aria-live="polite"` đọc `khuThongBao.chuong.moi`. Không toast, không âm thanh, không rung (thông báo trong ứng dụng không phải việc khẩn).
- **Lỗi hỏi số** (mất mạng, 5xx, 429): **lặng lẽ giữ số cũ**, không toast (vì hỏi nền lặp theo chu kỳ), bỏ lượt hỏi; 401 → đường chung về đăng nhập. Lần đầu chưa có số mà lỗi: badge **không vẽ**; chuông vẫn dùng được.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tên truy cập · lời chú nút chuông (không có chưa đọc) | Thông báo | `khuThongBao.chuong.nhan` |
| Tên truy cập nút khi có chưa đọc | Thông báo, {{count}} chưa đọc | `khuThongBao.chuong.nhanChuaDoc` |
| Chữ badge khi từ 100 | 99+ | `khuThongBao.chuong.nhieu` |
| Câu đọc lên khi có thông báo mới | Bạn có {{count}} thông báo chưa đọc. | `khuThongBao.chuong.moi` |
| Tiêu đề panel · nút đánh dấu tất cả | Thông báo · Đánh dấu tất cả đã đọc | `khuThongBao.panel.tieuDe` · `.danhDauTatCa` |
| Nhãn nhóm lọc · hai mục | Lọc thông báo · Tất cả · Chưa đọc | `khuThongBao.panel.loc` · `.tatCa` · `.chuaDoc` |
| Chữ ẩn "chưa đọc" của dấu | Chưa đọc | `khuThongBao.dong.chuaDoc` |
| Liên kết chân panel | Xem tất cả | `khuThongBao.panel.xemTatCa` |
| Dòng có thông báo mới khi panel mở · nút | Có thông báo mới. · Tải lại | `khuThongBao.panel.coMoi` · `.taiLai` |
| Rỗng — chưa có thông báo nào | Chưa có thông báo nào. | `khuThongBao.panel.rong` |
| Rỗng — đã đọc hết (bộ lọc "Chưa đọc") | Bạn đã đọc hết thông báo. | `khuThongBao.panel.hetChuaDoc` |
| Lỗi tải danh sách · nút | Không tải được thông báo. · Thử lại | `khuThongBao.panel.loi` · `chung.thuLai` |
| Câu chung khi mã chưa có khoá | Thông báo mới · Bạn có một thông báo mới. | `khuThongBao.mau.khongRo.tieuDe` · `.noiDung` |
| Việc nền chạy xong — tiêu đề · nội dung | Việc nền đã hoàn thành · Việc {{JobType}} đã chạy xong. | `khuThongBao.mau.core.job.succeeded.tieuDe` · `.noiDung` |
| Việc nền chạy xong — nội dung khi loại việc chưa có nhãn | Việc nền đã chạy xong. | `khuThongBao.mau.core.job.succeeded.noiDungKhongTen` |
| Việc nền lỗi — tiêu đề · nội dung | Việc nền không thành công · Việc {{JobType}} gặp lỗi và chưa hoàn thành. | `khuThongBao.mau.core.job.failed.tieuDe` · `.noiDung` |
| Việc nền lỗi — nội dung khi loại việc chưa có nhãn | Việc nền gặp lỗi và chưa hoàn thành. | `khuThongBao.mau.core.job.failed.noiDungKhongTen` |

`{{JobType}}` là tên việc đã dịch qua nhãn thao tác `nhatKy.thaoTac.<mã>`; loại việc chưa có nhãn thì dùng câu `noiDungKhongTen`, không bao giờ hiện mã thô. Hiện trạng: `src/FE/src/app/platform/notifications/state/notification-text.ts` — `resolveJobType`.

Câu của từng mã thông báo (`khuThongBao.mau.<mã>.*`) khai theo bảng *Dựng câu*; hôm nay có một mã module (`nong-nghiep.system-notice`) và các mã Core do backend khai.

### Trạng thái

Panel có trạng thái; nút chuông có `default`, `hover`, `focus-visible`, `active` (theo [Button.md](../Components/Button.md)), `aria-expanded` khi mở; `disabled` **không áp dụng** (luôn dùng được).

- **mặc định:** badge theo số chưa đọc; panel hiện tối đa 10 dòng, dòng chưa đọc có chấm.
- **đang tải:** lần mở đầu — thân panel ở `aria-busy`; hàng giữ chỗ (`Skeleton`, ba hàng cùng chiều cao dòng) **chỉ hiện sau khoảng trễ LW14** ([Skeleton.md](../Components/Skeleton.md) mục *Thời gian*) để mở nhanh không chớp; không bao giờ hiện câu "chưa có" lúc này. Các lần đổi `Segmented`: giữ dòng cũ, làm mờ `--core-opacity-busy`, `aria-busy`.
- **rỗng — chưa có thông báo nào** (`Segmented` "Tất cả"): `EmptyState` cỡ gọn, icon `inbox`, câu `khuThongBao.panel.rong`, **không nút** (người xem không tạo thông báo); **rỗng — đã đọc hết** (`Segmented` "Chưa đọc"): `EmptyState` cỡ gọn, câu khác hẳn `khuThongBao.panel.hetChuaDoc`, không nút. Hai câu khác nhau (Screen.md §2).
- **lỗi:** `EmptyState` `error` cỡ gọn trong thân panel, nút "Thử lại" tải lại đúng truy vấn cũ; đầu panel, `Segmented` giữ nguyên; badge không đổi.
- **kiểm tra dữ liệu:** không áp dụng — không ô nhập chữ.
- **không quyền:** không áp dụng — mọi người dùng đã đăng nhập (`AuthenticatedOnly`); chưa đăng nhập thì không có khung nên không có chuông.
- **đang làm việc trong đơn vị** (tài khoản vận hành, tệp 00): thông báo vẫn là của **chính phiên đăng nhập**; chuông đứng trước nút "Thoát" và nhóm tài khoản.

Không trạng thái nào đổi cỡ nút chuông hay dời nút liền kề: badge chồng lên nút, số đổi chữ không đổi cỡ (số tối đa "99+" cùng bề rộng ô badge).

### Responsive

Chuông ở thanh đầu **ở mọi khổ**, không bao giờ ẩn (từ 600px nằm trong thẻ thanh đầu cùng nhóm tài khoản; dưới 600px thanh đầu giữ nhóm hành động toàn cục — [AppShell.md](../Components/AppShell.md) mục *Responsive*). Panel co theo nội dung đến `--core-popover-width`, **không vượt màn hình trừ hai gutter**, bị đẩy vào trong màn hình (`withPush`, [Popover.md](../Components/Popover.md) mục *Responsive*); dưới 600px panel gần toàn bề rộng khung nhìn. `Segmented` hai mục giữ trên một hàng; hàng đầu panel xuống dòng khi hẹp (nút "Đánh dấu tất cả đã đọc" xuống dưới tiêu đề). Dòng thông báo: tiêu đề và thời gian xuống hai dòng khi hẹp; nội dung thu gọn vẫn hai dòng. **Không gì ẩn:** nội dung đủ ở vùng mở rộng và ở trang `/thong-bao`.

### Icon

`bell` (đã có ở [Icons.md](../Icons.md) §5.1, nhóm *Tài khoản, hệ thống*), `inbox` (thân rỗng), `slim-arrow-right` (liên kết "Xem tất cả"), `navigation-down-arrow`/`navigation-right-arrow` nếu dòng có mũi thu/mở (không bắt buộc — dòng đã là nút disclosure). Không thêm icon.

### Ảnh màn hình

chưa có ảnh nào — mã đã có ở `src/FE/src/app/platform/notifications/` nhưng khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Accessibility

- **Nút chuông:** `button` gốc, tên truy cập nêu số chưa đọc (`khuThongBao.chuong.nhanChuaDoc`), `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls` = id panel khi mở; `focus-visible` theo token chung. Badge là trang trí (`aria-hidden`) vì số nằm trong tên nút.
- **Panel** (Popover non-modal, [Popover.md](../Components/Popover.md) mục *Accessibility*): `role="dialog"`, tên `aria-labelledby` trỏ `h2`; focus vào panel khi mở; `Tab` đi: `Segmented` → "Đánh dấu tất cả đã đọc" → từng dòng → vùng mở rộng (nội dung văn bản, không điểm dừng) → "Xem tất cả"; `Esc` đóng và trả focus về chuông; bấm ra ngoài đóng.
- **Dòng thông báo:** mẫu disclosure — `button` có `aria-expanded`, `aria-controls`; `Enter`/`Space` mở/đóng; trạng thái chưa đọc **không chỉ bằng màu**: chấm kèm chữ ẩn "Chưa đọc" đọc ở đầu dòng, thông báo chưa đọc còn đậm hơn chữ đã đọc.
- **Đổi số chưa đọc:** vùng `aria-live="polite"` chỉ đọc khi tăng, không đọc khi giảm (người dùng vừa tự đánh dấu) và không đọc lần hỏi đầu — tránh đọc lặp mỗi 60 giây.
- **Reduced motion:** panel mở/đóng theo chuyển động của `Popover`, không thêm hiệu ứng riêng; badge đổi số không hoạt hoạ.
- **Tương phản:** badge, chấm chưa đọc, chữ phụ dùng token ngữ nghĩa đạt tỉ lệ theo [`../../wiki-core/fe/15-accessibility.md`](../../wiki-core/fe/15-accessibility.md); chấm không đứng một mình.

### Cần chốt

1. **Vị trí chuông** (khe `[coreTopbarEnd]`, trước "Thoát" và nhóm tài khoản): **đã ghi vào tệp 00** (hàng *Hành động toàn cục*, sơ đồ thanh đầu, *Cần chốt* 14, 2026-11-28) và [AppShell.md](../Components/AppShell.md) mục cấu trúc thanh đầu. *Ai trả lời:* đã trả lời.
2. **Chu kỳ hỏi 60 giây — đã chốt** (người dùng, qua phiên chính 2026-11-28; hợp đồng dặn endpoint phải rẻ, `notifications.md` §2). Đo sau khi có mã, đổi thì sửa một dòng. *Ai trả lời:* đã trả lời.
3. **Thời gian tuyệt đối hay tương đối** ("5 phút trước"): `Format` chưa có hàm tương đối ([Format.md](../Components/Format.md)); mặc định tuyệt đối. *Ai trả lời:* người dùng.
4. **Chiều cao tối đa của thân panel — đã chọn** `--core-size-dialog-md` (người dùng giao chọn một token sẵn có, không thêm token mới; [Popover.md](../Components/Popover.md) chỉ có `--core-popover-width`). Token này là thang kích thước chung nên dùng được làm chiều cao; nếu thấy sai nghĩa thì thêm token tầng component ở `DESIGN.md` §12 (mở rộng hệ token, hỏi người dùng). Panel vẫn không vượt khung nhìn trừ hai gutter. *Ai trả lời:* đã trả lời.
5. **Panel mở khi có thông báo mới:** mặc định hiện dòng "Có thông báo mới. [Tải lại]" thay vì tự chèn dòng (tránh dịch vị trí dòng đang đọc). *Ai trả lời:* người dùng.
6. **Mở dòng = đánh dấu đã đọc** (panel); trang `/thong-bao` dùng nút riêng "Đánh dấu đã đọc" (mục dưới) vì dòng ở đó đã hiện đủ nội dung, không có hành động "mở". Hai cách khác nhau cố ý. *Ai trả lời:* người dùng.
7. **Thông báo `severity`, `linkRoute`** chưa có ở v1 (`notifications.md` §1): dòng không biểu tượng theo mức, không liên kết; khi có thì thêm tông `core-tag`/icon. *Ai trả lời:* `backend-expert`.
8. **Panel là khối ghép của khu, không component Core riêng**; nếu dự án hạ nguồn cần dùng lại ở nơi khác thì đề xuất `NotificationPanel` — hiện chưa thêm vào [COMPONENTS.md](../COMPONENTS.md). *Ai trả lời:* người dùng; `frontend-expert` báo khi dựng.
9. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

### Mã lỗi → chỗ hiện

Theo [Screen.md](../Templates/Screen.md) §4; cờ `MAN_TU_HIEN_LOI` ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §1).

> 📖 Kênh hiện lỗi của interceptor (hàng cờ *Không*): [`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2 — không chép bảng kênh vào đây.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Hỏi số chưa đọc hỏng (mất mạng, 5xx, 429) | — | Lặng lẽ giữ số cũ (không toast) | Có — lời đọc số chưa đọc |
| Tải danh sách hỏng | — (mất mạng, 5xx, 429 `CORE.RATE_LIMIT.EXCEEDED`) | `EmptyState` `error` trong thân panel hay trang + "Thử lại"; câu lỗi đi kênh của interceptor | Không |
| Tham số phân trang sai | `CORE.VALIDATION.FAILED` | Không xảy ra từ giao diện; nếu có: `EmptyState` `error`, kèm `fieldErrors` thì không câu nào hiện | Không |
| Đánh dấu một thông báo: không có hay không của mình | `CORE.NOTIFICATION.NOT_FOUND` | Dòng biến khỏi danh sách im lặng, tải lại số | Có — lệnh đánh dấu |
| Đánh dấu hỏng (mất mạng, 5xx) | — | Khôi phục dòng/số; lỗi đi kênh của interceptor | Có — lệnh đánh dấu; màn tự hiện theo phép chia kênh (`HienLoiThaoTac`) |
| Chưa đăng nhập / hết phiên | `CORE.AUTH.NOT_AUTHENTICATED` | Đường chung về đăng nhập, không thông điệp ở khu | Không |
| `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED` (lệnh PUT) | như Core | Đường chung | Không |

---

## Trang thông báo (`/thong-bao`)

Danh sách đầy đủ của người dùng, mở từ liên kết "Xem tất cả" ở panel (hay gõ địa chỉ). **Không mục menu.** Trang của Core, nằm trong khung ứng dụng.

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — cuộn theo nội dung (không phải màn danh sách lấp chiều cao); đệm theo AppShell.md mục Kích thước
    - PageHeader — tiêu đề "Thông báo" + mô tả một dòng; KHÔNG đường dẫn
      - [corePageActions] — Button secondary "Đánh dấu tất cả đã đọc" (ẨN khi 0 chưa đọc)
    - trang — cột, khe giữa các khối --core-space-section-sm
      - Segmented "Tất cả" · "Chưa đọc" (aria-label "Lọc thông báo")
      - core-card (không title) — danh sách; headingLevel 2 cho tiêu đề từng thông báo
        - <ul> — mỗi <li> một thông báo, NỘI DUNG ĐỦ (không thu gọn):
            dấu "chưa đọc" (chấm + chữ ẩn) · <h2> tiêu đề · thời gian (coreDate { time: true }) · nội dung (pre-wrap)
            · Button ghost size sm "Đánh dấu đã đọc" (CHỈ thông báo chưa đọc), aria-label nêu tiêu đề
        - emptyTemplate — EmptyState cỡ md, hai ca (mục Trạng thái)
        - errorTemplate — EmptyState error cỡ md + "Thử lại"
      - Pagination (đứng ngoài thẻ, dưới danh sách) — cỡ trang 20 · 50 · 100 (mặc định 20), dòng "a–b / N"
```

- **URL giữ trạng thái:** tham số truy vấn `page`, `pageSize`, `chuaDoc` (`true` = chỉ chưa đọc); mặc định không lên URL; đổi bộ lọc hay cỡ trang thì về trang 1. Map sang `page`, `pageSize`, `unreadOnly` của hợp đồng. (Không dùng `ListStateStore` — ngoại lệ có tên ở [`fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8.)
- **Đánh dấu đã đọc:** nút riêng từng dòng gọi `PUT …/{id}/read`, lạc quan; nút biến mất khi đã đọc; focus sang nút kế (không còn thì về tiêu đề trang). **"Đánh dấu tất cả đã đọc"** gọi `read-all`, lạc quan; ở bộ lọc "Chưa đọc" danh sách thành rỗng. Số trên badge của chuông cập nhật cùng lúc (cùng một kho trạng thái).
- Cỡ trang tối đa 100 nên số dòng DOM bị chặn (ADR-0146 ngân sách 100 dòng lưới; mỗi thông báo một khối nhỏ).
- **Không** ô tìm, **không** bộ lọc khác, **không** xoá thông báo (hợp đồng không có endpoint xoá — dọn đi theo chính sách vòng đời dữ liệu).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả trang | Thông báo · Thông báo gửi cho bạn. | `khuThongBao.trang.tieuDe` · `.moTa` |
| Nút đánh dấu tất cả · đánh dấu một | Đánh dấu tất cả đã đọc · Đánh dấu đã đọc | `khuThongBao.panel.danhDauTatCa` · `khuThongBao.dong.danhDauDaDoc` |
| Tên truy cập nút một dòng | Đánh dấu đã đọc: {{title}} | `khuThongBao.dong.danhDauDaDocNhan` |
| Nhóm lọc · hai mục | như panel | `khuThongBao.panel.loc` · `.tatCa` · `.chuaDoc` |
| Rỗng — chưa có thông báo nào | Chưa có thông báo nào. Thông báo gửi cho bạn sẽ hiện ở đây. | `khuThongBao.trang.rong` |
| Rỗng — đã đọc hết | Bạn đã đọc hết thông báo. | `khuThongBao.panel.hetChuaDoc` |
| Nút ở ca "đã đọc hết" | Xem tất cả thông báo | `khuThongBao.trang.xemTatCa` |
| Lỗi tải · nút | Không tải được thông báo. · Thử lại | `khuThongBao.panel.loi` · `chung.thuLai` |

### Trạng thái

- **mặc định:** tối đa 20 dòng, Pagination báo "a–b / N".
- **đang tải:** lần đầu — thân thẻ ở `aria-busy`, `Skeleton` ba hàng giữ chỗ **sau khoảng trễ LW14**, cùng chiều cao với lúc có dữ liệu để không dời Pagination; các lần sau giữ dòng cũ, làm mờ, nút Pagination `aria-disabled`.
- **rỗng — chưa có thông báo nào** (`Segmented` "Tất cả", không lọc): `EmptyState` `first-use` cỡ md, câu `khuThongBao.trang.rong`, **không nút**; **rỗng — đã đọc hết** (`Segmented` "Chưa đọc"): `EmptyState` `no-results`, câu `khuThongBao.panel.hetChuaDoc`, nút `secondary` "Xem tất cả thông báo" (về bộ lọc "Tất cả"). Hai câu khác nhau.
- **lỗi:** `errorTemplate` — `EmptyState` `error` + "Thử lại" (giữ trang đang xem); Pagination giữ khung và vô hiệu.
- **kiểm tra dữ liệu:** không áp dụng. **không quyền:** không áp dụng (`AuthenticatedOnly`); hết phiên → đường chung.
- Trang vượt trang cuối (sau khi đánh dấu làm đổi tập) → lùi về trang cuối còn dòng, như K9 tệp 44; URL thay bằng `replaceUrl`.

### Responsive

Trang một cột ở mọi khổ; thẻ danh sách tràn theo bề rộng vùng nội dung. Dưới `$bp-md`: tiêu đề và thời gian xuống hai dòng; nút "Đánh dấu đã đọc" xuống dưới nội dung; Pagination tự bỏ nút theo bề rộng (dưới 520px bỏ ô cỡ trang — [Pagination.md](../Components/Pagination.md) mục *Responsive*). Nút "Đánh dấu tất cả đã đọc" ở `[corePageActions]`: từ 600px trong thẻ thanh đầu, dưới 600px ở đầu vùng nội dung ([AppShell.md](../Components/AppShell.md)). Không gì ẩn.

### Icon

`inbox`, `accept` (nút đánh dấu có thể kèm icon `accept`), `slim-arrow-right` — đã có ở [Icons.md](../Icons.md) §5. Không thêm icon.

### Ảnh màn hình

chưa có ảnh nào — mã đã có ở `src/FE/src/app/platform/notifications/` nhưng khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

10. **Trạng thái danh sách trên URL** dùng `page`, `pageSize`, `chuaDoc`, không qua `ListStateStore` — đã trả lời (kiến trúc sư, 2026-12-02): ngoại lệ có tên ở [`fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8. *Ai trả lời:* đã trả lời.
11. **Mã lỗi, phân quyền, điểm mở rộng:** trang dùng lại bảng *Mã lỗi → chỗ hiện* của chuông; không có quyền riêng; **điểm mở rộng cho dự án hạ nguồn:** bản đồ `khuThongBao.mau.<mã>.*` ở `i18n-app/vi.json` là chỗ dự án thêm câu cho mã thông báo của mình; không seam `CORE_SCREEN_EXT` (khu không có khe nhúng). *Ai trả lời:* không cần.

## Điểm mở rộng cho dự án hạ nguồn

Chỉ qua bảng dịch (`khuThongBao.mau.<mã>.*` ở tầng dự án) — nội dung nghiệp vụ nào cũng đi qua mã và tham số, khu không biết nghiệp vụ.
