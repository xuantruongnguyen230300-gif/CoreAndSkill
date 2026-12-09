---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0165 — Nhánh dự án `projects/trung-tam-day-them/dev` đặt bộ màu Navy + Đồng, nền mức Vừa thẳng vào giá trị mặc định của bảng token Core, nền trung tính suy ra từ một token gốc nội bộ; Core trên nhánh thêm token nhấn và dải sáu màu phân loại cho Tag, Badge, Avatar, thẻ số liệu; nhánh không gộp về `main`

> **Trạng thái:** Đã chấp nhận (2026-11-19) · Sửa một phần bởi [ADR-0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) (2026-11-23) · Bổ sung bởi [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) (2026-11-28)

## Bối cảnh

[ADR-0164](0164-bo-mau-du-an-qua-tep-theme-ngoai-core-core-them-lop-nen-nga-sac-tuy-chon-mot-token-cong-khai-nhan-va-phan-loai-la-token-du-an.md), viết sáng cùng ngày, chọn đường giữ Core sạch: tệp theme của dự án ngoài vùng Core, lớp nền ngả sắc tuỳ chọn dựng ở Core trên `main`, màu nhấn và dải phân loại là token của dự án, chưa component Core nào dùng. Bối cảnh, hiện trạng đọc và các neo vào `src/` ở đó vẫn đúng.

Người dùng trả lời hai câu còn mở của ADR-0164 ngày 2026-11-19, khác đề xuất:

| Câu | Người dùng chốt |
| --- | --- |
| Phần Core commit ở đâu | *"Phần này thuộc dự án, không đụng tới core"*: mọi việc làm trên nhánh dự án; không tách phần nào sang `main`; nhánh không gộp ngược về Core |
| Component Core có mang tông nhấn, tông phân loại ngay không | *"Đưa vào core nhưng ở nhánh này thôi"*: token nhấn và dải phân loại vào bảng token Core; Tag, Badge, Avatar, thẻ số liệu dùng chúng — chỉ trên nhánh này. Người dùng nhận xung đột khi gộp `main` vào nhánh về sau |

Cái đổi so với lập luận của ADR-0164: lý do dựng cơ chế ở Core là để `main` và nhánh dự án không lệch nhau. Người dùng nhận cho nhánh lệch `main` ở vùng Core, đổi lấy việc không dựng cơ chế nào và có màu trên component ngay.

Đọc thêm ngày 2026-11-19, ngoài hiện trạng của ADR-0164:

| Đo gì | Kết quả |
| --- | --- |
| Bộ sinh nhận chuỗi `mix()` | `scripts/sinh-token.mjs`, chuỗi `if (!nguyenThuy.has(giaTri.a) && !nguNghia.has(giaTri.a))`: vế một của `mix()` là bất kỳ token màu nào, kể cả một token `mix()` khác; vế hai phải là nguyên thuỷ |
| Avatar | Mười tông băm từ tên: `src/FE/src/app/shared/components/avatar/src/avatar.ts`, chuỗi `return (h % 10) + 1;`; mặc định tông là nền nhạt chủ đạo (`docs/Design/Components/Avatar.md:93`) |
| Thẻ số liệu | `src/FE/src/app/shared/components/card/_token.scss`, chuỗi `$stat-icon-bg: var(--core-card-stat-icon-bg, var(--core-color-bg-primary-subtle));` |
| Ca unit khẳng định giá trị cũ | `src/FE/src/app/core/theme/token-core.spec.ts`, chuỗi `expect(mau('--core-color-bg-canvas')).toBe(mau('--core-color-neutral-150'));` và chuỗi `expect(mau('--core-color-text-link')).toBe(mau('--core-color-bg-primary'));` |

## Quyết định

1. **Người dùng chốt: bộ màu làm trọn trên nhánh dự án, nhánh không gộp về `main`.** `main` giữ xanh dương và mọi giá trị Core hiện có. ADR này chỉ sống trên nhánh, nên mang `scope: du-an`.
2. **Màu chủ đạo, màu nhấn là giá trị mặc định của bảng token.** Bảng nguyên thuỷ ở `DESIGN.md` §12.2 thêm bậc navy, bậc đồng, sáu cặp màu phân loại, và bậc mực đặc mà viền cần. `--core-color-bg-primary`, `--core-focus-ring-color` trỏ bậc navy cho cả hai theme; `--core-color-text-on-primary` giữ. Mọi màu suy ra từ nền chủ đạo tự đổi theo.
3. **Nền mức Vừa: kiến trúc sư chọn giữ một token gốc nội bộ, không ghi giá trị trộn sẵn.**
   - Bảng ngữ nghĩa thêm `--core-color-tint-base`, sáng và tối trỏ bậc màu gốc nền.
   - Mỗi token nền trung tính có giá trị `mix(--core-color-tint-base P%, <bậc trung tính gốc>)`, P theo bảng mức Vừa của bản xem trước.
   - Viền trộn qua token mực trung gian; `--core-color-text-subtle` và `--core-color-text-link` nhích để giữ 4.5:1.
   - Thêm `--core-color-bg-header` (thanh trên đậm hơn thân một bậc); partial thanh trên đọc nó làm mặc định.
   - Token gốc **không** công khai: không có dự án hạ nguồn nào ghi đè nó.
   - Bộ sinh không đổi: cú pháp `mix()` đang có đủ. Bộ sinh dừng ở hàng nào thì `frontend-expert` báo, không đoán.
4. **Người dùng chốt, đi trước ngưỡng [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2: Core trên nhánh thêm token nhấn và dải phân loại, và component dùng chúng.**
   - Token: `--core-color-bg-accent`, `-bg-accent-subtle`, `-text-on-accent`, `-text-on-accent-subtle`, `-border-accent`; `--core-color-cat-1` tới `-cat-6`, mỗi cái kèm `-subtle` và `-text`. Nền nhạt và chữ suy ra từ màu đặc bằng `mix()`, theo cách của bản xem trước.
   - Tag, Badge, thẻ số liệu nhận tông nhấn và tông phân loại qua input — nơi gọi chọn tông. Avatar giữ phép băm tên; bảng tông của nó trỏ sang dải phân loại. Tên tông, tên input, ánh xạ tông Avatar do `design-expert` chốt ở spec.
   - Hai ràng buộc: tông phân loại không mang nghĩa trạng thái; màu không là kênh thông tin duy nhất (`DESIGN.md` §2).
   - Button không thêm tông nhấn: người dùng không nêu.
5. **Mọi giá trị vẫn chỉ ở bảng `DESIGN.md` §12; CSS do bộ sinh phát; cổng F78 canh** — [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 1–4 giữ. `design-expert` tính lại §12.6 cùng lượt. Ca test đo theo token, không viết literal. Ca đang khẳng định token trỏ bậc cũ thì đổi theo bảng mới.
6. **Gộp `main` vào nhánh:** giải xung đột ở bảng §12 trước. Không sửa tay `sinh-*.css`: chạy lại bộ sinh. Token nền trung tính mới đến từ `main` được trộn từ token gốc ngay trong lượt gộp đó.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Đường của ADR-0164: tệp theme ngoài Core, lớp ngả sắc tuỳ chọn dựng trên `main`

**Được:** `main` và nhánh không lệch ở vùng Core; kéo Core không xung đột; dự án sau dùng lại được.

**Mất:** một lượt dựng cơ chế ở Core cho một dự án; màu nhấn, phân loại chưa lên component.

**Vì sao loại:** người dùng chốt phần này thuộc dự án, không đụng Core trên `main`.

### Phương án B — Ghi giá trị đã trộn thành literal ở bảng nguyên thuỷ, mỗi token nền một bậc

Đơn giản nhất để đọc: không chuỗi `mix()`.

**Được:** mỗi token nền trỏ thẳng một bậc; không token gốc.

**Mất:** vài chục bậc nguyên thuỷ mới. Đổi màu gốc là tính lại tay từng ô cho cả hai theme. Diff với `main` ở bảng nguyên thuỷ lớn hơn, nên lượt gộp xung đột nhiều hơn.

**Vì sao loại:** một token gốc cho một chỗ đổi; cú pháp đã có.

### Phương án C — Nhấn và phân loại chỉ là token, chưa component nào dùng

**Được:** Core trên nhánh nhỏ hơn; đúng ngưỡng §4.2.

**Vì sao loại:** người dùng chốt component dùng ngay.

### Phương án D — Thêm tông nhấn cho Button cùng lượt, như bản xem trước

**Được:** đủ mọi chỗ bản xem trước dùng màu nhấn.

**Vì sao loại:** người dùng không nêu; thêm một component lệch `main` mà chưa ai cần.

## Hệ quả

### Tích cực

- Toàn bộ ứng dụng trên nhánh mang Navy + Đồng, nền mức Vừa ở cả hai theme; không tệp theme, không `angular.json` đổi, không dòng miễn F71 mới.
- Một nguồn giá trị, một cổng như cũ; đổi màu gốc là sửa hai hàng.
- Tag, Badge, Avatar, thẻ số liệu có màu nhấn, phân loại ngay; module đầu tiên không tự dựng phần tử trùng vai.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Nhánh lệch `main` trong vùng Core** | Bảng §12 và §12.6 của `DESIGN.md`, `sinh-*.css`, partial và spec của Tag, Avatar, Card, AppShell, các ca test của chúng. Mỗi lần gộp `main` vào nhánh là xung đột ở đó. Người dùng nhận |
| **Core trên nhánh không mang đi được** | Lấy Core từ nhánh này cho dự án khác là mang theo navy, đồng, dải phân loại. Luật 1 của ADR-0016 (A17) không áp trên nhánh cho các tệp kể trên |
| **Token nền mới từ `main` đến dạng trung tính** | Quên trộn trong lượt gộp thì vùng đó không ngả; không cổng nào bắt |
| **Token, tông đi trước ngưỡng** | Chưa module nào dùng. Nếu một ngày nâng lên `main`, tên và API chốt ở đây phải xét lại theo ngưỡng |
| **Số ADR chỉ có trên nhánh** | ADR-0164 và ADR-0165 không có trên `main`; `main` sẽ dùng lại hai số đó. Lần gộp đầu cho ra hai tệp cùng số khác tên, và `muc-luc.md` xung đột. Chưa có quy ước xử lý |
| **Tương phản đo lại** | Giá trị đã đo ở bản xem trước; §12.6 phải tính lại; axe chỉ chấm màn có ca |

### Dấu hiệu quyết định này bắt đầu sai

- Một lượt gộp `main` mất hơn một lượt giải xung đột ở bảng token, hay xung đột lan ra ngoài bảng và bốn component kể trên.
- Có người muốn lấy Core từ nhánh này cho một dự án khác.
- Nhánh phải gộp về `main`.

### Rút lui nếu sai

1. **Về màu Core:** lấy lại bảng §12 và các tệp component, spec, test kể trên từ `main` — lệnh git của người dùng —, chạy `node scripts/sinh-token.mjs`, rồi `bash scripts/fe-gate.sh`.
2. **Chuyển sang đường ADR-0164** khi nhánh phải gộp về `main` hay có dự án thứ hai: ADR mới lật ADR này; giá trị đã chốt chuyển sang `DESIGN.md` của dự án và tệp theme.

Không bước nào chạm database, hợp đồng API hay dữ liệu. Chi phí bước 2: một lượt `design-expert`, một lượt `frontend-expert`.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đo:** người dùng duyệt bộ màu; bản xem trước đạt AA ở cả hai theme; bộ sinh nhận chuỗi `mix()`. **Chưa đo:** giá trị tính được trên bản build; tương phản trên các tông mới của component |
| 2 | Phương án đơn giản hơn, vì sao không đủ | B — literal cho từng token nền — đủ về hình nhưng nhân chỗ đổi và diff với `main` |
| 3 | Chi phí vận hành thêm | Mỗi lần gộp `main`: giải xung đột ở bảng, chạy bộ sinh, trộn token nền mới. Không phụ thuộc, không hạ tầng mới |
| 4 | Ai bảo trì | `design-expert`: bảng §12, §12.6, spec Tag, Avatar, Card, AppShell. `frontend-expert`: CSS sinh, partial, component. `test-engineer`: ca đổi theo bảng mới. Người dùng: lệnh gộp |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* |
| 6 | Có buộc Core biết nghiệp vụ không | Không: tông nhấn, tông phân loại là tông trình bày đánh số, không mang tên nghiệp vụ. Nhưng Core trên nhánh **mang giá trị chỉ đúng cho một dự án** — cái giá ở *Tiêu cực*, người dùng nhận |

## ADR cũ — phần nào còn hiệu lực

Mọi quan hệ dưới đây chỉ đúng trên nhánh này; trên `main` các ADR đó giữ nguyên.

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0164](0164-bo-mau-du-an-qua-tep-theme-ngoai-core-core-them-lop-nen-nga-sac-tuy-chon-mot-token-cong-khai-nhan-va-phan-loai-la-token-du-an.md) | Thay thế | Không phần nào; `--core-color-bg-header` và nguyên tắc test không literal được ghi lại ở quyết định 3, 5 tại đây |
| [0016](0016-phan-phoi-core-bang-clone.md) | Tạm hoãn một phần | **Hoãn:** luật 1 cho bảng token §12, `src/FE/src/styles/sinh-*.css`, các tệp component, spec và ca test kể ở *Tiêu cực*. **Còn:** mọi phần khác |
| [0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) | Tạm hoãn một phần | **Hoãn:** quyết định 2 vế *dự án không sửa tệp nào trong thư mục*; quyết định 3. **Còn:** quyết định 1 — sửa thư mục vẫn kéo `core-reviewer` —, 4, 5 |
| [0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) | Tạm hoãn một phần | **Hoãn:** quyết định 5 — nhánh không đổi theme bằng tệp ghi đè. **Còn:** quyết định 1–4, 6–8 |
| [0138](0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) | Không đổi | Lý do của `--core-color-bg-header` |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo đọc 2026-11-19. **Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0164, 0016, 0125, 0144.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Bảng §12 mang xanh dương và nền trung tính: `docs/Design/DESIGN.md:602`, `docs/Design/DESIGN.md:579` | Bậc navy, đồng, phân loại, mực đặc; `--core-color-tint-base`, nền trộn, viền, hai token chữ nhích, `--core-color-bg-header`, token nhấn và phân loại; §12.6 tính lại | W1 | `design-expert` (Opus) |
| Tag chỉ có tông trạng thái; Avatar mười tông mặc định nền nhạt chủ đạo; thẻ số liệu một tông; thanh trên đọc `bg-surface` — neo ở *Bối cảnh* và ADR-0164 | Spec `Tag.md`, `Avatar.md`, `Card.md`, `AppShell.md` khai tông và token mới | W1 | `design-expert` |
| `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-color-bg-primary: var(--core-color-blue-600);` | CSS sinh từ bảng mới; partial và component theo spec | W2 | `frontend-expert` |
| Ca unit khẳng định giá trị cũ — neo ở *Bối cảnh* | Đo theo bảng mới, không literal | W3 | `test-engineer` |

## Liên quan

- [ADR-0164](0164-bo-mau-du-an-qua-tep-theme-ngoai-core-core-them-lop-nen-nga-sac-tuy-chon-mot-token-cong-khai-nhan-va-phan-loai-la-token-du-an.md) — đường đã loại, giữ nguyên làm lối rút lui.
- [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) — bảng máy đọc, bộ sinh, F78.
- [`../Design/DESIGN.md`](../Design/DESIGN.md) §2, §12; [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2.
