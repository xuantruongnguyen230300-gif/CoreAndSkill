---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0164 — Dự án đổi bộ màu bằng tệp theme ngoài vùng Core; Core thêm lớp nền ngả sắc tuỳ chọn, điều khiển bằng một token công khai `--core-color-tint-base`, và token nền thanh trên `--core-color-bg-header`; màu nhấn và dải phân loại là token của dự án, component Core chưa dùng

> **Trạng thái:** Đã thay thế bởi [ADR-0165](0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) (2026-11-19)

## Bối cảnh

### Người dùng chốt ngày 2026-11-19

Dự án hạ nguồn đầu tiên sống trên nhánh `projects/trung-tam-day-them/dev` của chính repo này. Người dùng chốt cho nhánh đó bộ màu **Navy + Đồng**, nền mức **Vừa** (ngả sắc xanh lạnh), cả theme sáng lẫn tối, áp cho toàn bộ ứng dụng của nhánh. Giá trị lấy từ bản xem trước đã duyệt, không nằm trong git: mảng cặp phối, dải phân loại, bảng phần trăm nền mức Vừa. Bản xem trước đã đo mọi cặp chữ trên nền đạt AA ở cả hai theme, với màu gốc nền của cặp navy.

Cách bản xem trước áp màu: gán ba token màu chủ đạo; gán thẳng token nền trung tính, token viền, hai token chữ và token tầng component `--core-topbar-bg` trên `:root`, mỗi cái bằng `color-mix` giữa **một** màu gốc nền và bậc trung tính gốc, theo một bảng phần trăm; khai năm token nhấn và dải phân loại dưới tiền tố `--core-`. Bảng phần trăm dùng chung cho cả năm cặp phối của bản xem trước, mỗi cặp chỉ khác màu gốc nền.

### Hiện trạng đọc ngày 2026-11-19

| Đo gì | Kết quả |
| --- | --- |
| Đường dự án đổi theme | [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 5: tệp ngoài `core-paths`, chỉ gán token công khai — danh sách ở `docs/Design/DESIGN.md:781`: ba token màu, thang bán kính, họ phông. Thư mục và cách nạp chưa ai đặt: mảng `styles` của `src/FE/angular.json` chỉ có chuỗi `"src/styles/styles.scss"`; `docs/quy-uoc/repo-artifact.md:421` còn ghi dự án chờ cơ chế bảng màu |
| Màu chủ đạo Core | `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-color-bg-primary: var(--core-color-blue-600);` |
| Nền, viền, thanh trên | Token nền trung tính trỏ thẳng bậc `neutral-*` (`docs/Design/DESIGN.md:579`); viền trỏ mực trong suốt `ink-*` (`docs/Design/DESIGN.md:633`); thanh trên: `src/FE/src/app/shared/components/app-shell/_token.scss`, chuỗi `$topbar-bg: var(--core-topbar-bg, var(--core-color-bg-surface));` |
| Bộ sinh | `scripts/sinh-token.mjs` đọc hai bảng, phát ba tệp — chuỗi `["sinh-chuyen-dong.css", tepChuyenDong()],`; cú pháp `mix(<tên> N%, <nguyên thuỷ>)` đã có |
| Nhấn, phân loại | Không token nào. Tag chỉ có tông trạng thái: `src/FE/src/app/shared/components/tag/src/tag.ts`, chuỗi `export type CoreTone = 'none' \| 'info' \| 'success' \| 'warning' \| 'danger';`. Màu dữ liệu `--core-color-data-*` chưa nơi đọc: `grep -rl 'core-color-data-' src/FE/src/app` không in gì |
| Test | Ca unit `src/FE/src/app/core/theme/token-core.spec.ts`, chuỗi `expect(mau('--core-color-bg-canvas')).toBe(mau('--core-color-neutral-150'));`; build của test thừa kế mảng `styles` của build — `src/FE/angular.json`, chuỗi `"buildTarget": "fe:build:test"`. Lưới giao diện đọc token lúc chạy: `src/FE/e2e/ha-tang/lop-a/chung.ts`, chuỗi `export async function docToken(`. Không ca nào viết cứng màu xanh cũ: `grep -rniE '#2563eb\|#3b82f6' src/FE/src/app src/FE/e2e` không in gì |
| Nhánh | `projects/trung-tam-day-them/dev` cùng commit với `main` lúc viết |

Hai điều kiện kích hoạt đã ghi trước đã tới: dấu hiệu sai thứ hai của ADR-0144 — *dự án hạ nguồn đầu tiên cần ghi đè token ngoài danh sách công khai* —, và quyết định 3 của [ADR-0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md), vốn nêu *cả thang trung tính* là một hướng cơ chế bảng màu có thể phải phủ.

## Quyết định

Kiến trúc sư chốt đường áp; người dùng chốt giá trị.

1. **Màu chủ đạo đi qua tệp theme của dự án**, gán ba token công khai cho sáng và tối. Bảng token Core không đổi giá trị: `main` giữ xanh dương.
2. **Tệp theme của dự án là `src/FE/src/du-an/theme.css`**, vùng dự án, CSS thuần, không nằm trong lớp nào.
   - Nạp bằng mảng `styles` trong `options` của target `build` ở `src/FE/angular.json`, đứng sau `src/styles/styles.scss`. Cấu hình `test` khai lại mảng chỉ gồm stylesheet Core, để ca unit Core đo mặc định Core.
   - Giá trị tối ghi ở hai bộ chọn như bộ sinh: `:root[data-core-color='dark']`, và `:root[data-core-color='auto']` trong `@media (prefers-color-scheme: dark)`.
   - Tệp được mang literal màu — một dòng miễn màu F71 ở bảng miễn trừ của `05-gate.md` §8.4. Tệp không đọc token nguyên thuỷ của Core.
   - Giá trị của dự án sống ở `DESIGN.md` của dự án, thư mục `du-an/` dưới `docs/Design/` (`scope: du-an`, khuôn [`../Design/Templates/DesignMd.md`](../Design/Templates/DesignMd.md)). Tệp theme chỉ áp, review canh hai bên khớp.
3. **Core thêm lớp nền ngả sắc, tuỳ chọn.**
   - `DESIGN.md` §12 thêm bảng máy đọc thứ ba, giá trị mức Vừa của bản xem trước. Mỗi token nền trung tính, mỗi token viền, `--core-color-text-subtle`, `--core-color-text-link` và `--core-color-bg-header` mang giá trị trộn từ `--core-color-tint-base`. Bảng khai cả `--core-color-tint-base`, mặc định một bậc trung tính, và các token mực viền trung gian nó cần.
   - Bộ sinh phát bảng này ra một tệp `sinh-*.css` riêng, `styles.scss` **không** nạp tệp đó. CSS mà ứng dụng Core đang nạp không đổi byte nào. Cổng F78 phủ tệp mới.
   - Dự án bật lớp bằng cách đặt tệp đó vào mảng `styles`, trước tệp theme, rồi gán `--core-color-tint-base` cho sáng và tối. `--core-color-tint-base` vào danh sách công khai.
   - Từ nay, token nền trung tính mới của bảng ngữ nghĩa có hàng ở bảng ngả sắc, hoặc cột vai ghi lý do không ngả. `design-expert` giữ điều đó; chưa có cổng ([ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md)).
4. **Core thêm token ngữ nghĩa `--core-color-bg-header`**, sáng và tối đều là bí danh `--core-color-bg-surface`; partial thanh trên đọc nó làm mặc định. Không lớp nào gán token tầng component trên `:root` ([ADR-0138](0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md)).
5. **Màu nhấn và dải phân loại là token của dự án**, tiền tố `--du-an-color-`, khai trong tệp theme, giá trị ở `DESIGN.md` của dự án. Mã Core không đọc tiền tố `--du-an-`. Component Core không thêm tông nhấn hay tông phân loại.
   - **Điều kiện nâng:** module thứ hai cần một component Core mang các màu đó ([`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2). Lượt nâng là một ADR: token ngữ nghĩa Core có mặc định Core, công khai cho dự án, component thêm tông; `--core-color-data-*` xét cùng lượt.
6. **Test không viết cứng giá trị màu, cũ hay mới.** Ca Core đo mặc định Core. Hình của dự án do lưới giao diện đo trên bản build của nhánh dự án; axe chấm tương phản chữ.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Đổi mặc định Core sang navy, sửa bảng §12 trên nhánh dự án

Đây là phương án đơn giản nhất.

**Được:** không cơ chế mới; một nguồn giá trị; cổng F78 phủ sẵn.

**Mất:** mỗi lần gộp `main` vào nhánh dự án là xung đột ở `DESIGN.md` và `sinh-*.css`, đúng chỗ Core đổi nhiều nhất. Gộp ngược thì Core mang màu của một dự án — dấu hiệu Core phình *tham số Core có giá trị chỉ đúng cho một dự án*. Trái luật 1 của [ADR-0016](0016-phan-phoi-core-bang-clone.md).

**Vì sao loại:** Core mất đúng lý do nó tồn tại — mang đi được.

### Phương án B — Tệp theme gán thẳng token nền, viền, chữ và token tầng component, như bản xem trước

Đơn giản nhất mà không sửa Core.

**Được:** Core không đổi; tái tạo đúng bản xem trước.

**Mất:**

- Dựa vào chi tiết nội bộ — ADR-0144 quyết định 5.
- Tệp theme phải đọc bậc nguyên thuỷ của Core, hoặc chép giá trị đã trộn thành literal: đổi màu gốc là tính lại tay mọi ô.
- Core thêm token nền — như nhóm `-raised` ngày 2026-11-17 — thì vùng mới không ngả trên dự án, không ai báo.
- Gán `--core-topbar-bg` trên `:root` trái ADR-0138.

**Vì sao loại:** vỡ im lặng ở mỗi lần kéo Core.

### Phương án C — Mở rộng danh sách công khai tới mọi token nền, viền, hai token chữ

**Được:** hợp thức hoá B.

**Mất:** hợp đồng công khai lớn: mọi đổi token nền của Core thành thay đổi phá vỡ, phải có mục *dự án phải làm gì* ở `CHANGELOG.md`. Dự án vẫn tự giữ bảng phần trăm và vẫn phải đọc nguyên thuỷ hay chép literal.

**Vì sao loại:** cái giá vận hành trả mãi, cho đúng thứ một bảng Core giữ được.

### Phương án D — Ngả sắc ngay trong bảng ngữ nghĩa bằng `var(--core-color-tint-base, <bậc gốc>)`

**Được:** không tệp phát thứ tư; không gán màu gốc thì ra đúng bậc gốc.

**Mất:** chỉ phủ được token nền. Viền của bản xem trước đổi cả độ trong suốt. Hai token chữ phải nhích để giữ 4.5:1 trên nền ngả — dự phòng của `var()` không biểu diễn được hai điều đó. Hoặc đổi mặc định Core, chữ phụ đậm hơn cho mọi dự án mà người dùng chưa chốt; hoặc bỏ phần đã duyệt. Bộ sinh cần thêm cú pháp.

**Vì sao loại:** không giữ được mặc định Core mà vẫn đúng hình đã duyệt.

### Phương án E — Nhấn và dải phân loại thành token Core công khai, component Core thêm tông ngay

**Được:** Tag, Badge, Avatar, Button mang màu đó được ngay.

**Mất:** số module đang cần là không, ngưỡng là hai. Core thêm hơn hai chục token và tông component cho một dự án; mặc định Core của màu nhấn và dải phân loại phải bịa.

**Vì sao loại:** dự đoán nhu cầu; điều kiện nâng ở quyết định 5.

### Phương án F — Giữ tiền tố `--core-` cho token nhấn và phân loại của dự án, đúng tên bản xem trước

**Được:** tên đã thấy ở bản xem trước.

**Mất:** tên mang tiền tố Core mà Core không khai. Core thêm token cùng tên về sau thì va im lặng. Không lệnh nào tách được token Core khỏi token dự án.

**Vì sao loại:** sở hữu phải đọc được từ tên.

## Hệ quả

### Tích cực

- Nhánh dự án hiện Navy + Đồng mức Vừa ở cả hai theme mà không sửa giá trị Core; `main` giữ xanh dương.
- Dự án gán ít: ba token chủ đạo và một màu gốc nền cho mỗi theme. Dự án sau dùng lại lớp ngả sắc bằng đúng một token.
- Bảng phần trăm sống ở `DESIGN.md`, phát bằng bộ sinh, cổng F78 canh.
- Tiền tố tách sở hữu: `grep -- '--du-an-'` trả lời *token nào của dự án*.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Core thêm một cơ chế mà đúng một dự án dùng** | Bộ sinh thêm một bảng, một tệp phát, một nhánh kiểm; `DESIGN.md` thêm một bảng phải giữ. Đúng dấu hiệu *abstraction có một implementation*. Nhận vì không đường hợp lệ nào khác cho thang trung tính (B, C) |
| **Hai bảng phải đi cùng nhau** | Token nền mới ở bảng ngữ nghĩa mà thiếu hàng ở bảng ngả sắc thì vùng đó không ngả trên dự án. Không cổng nào bắt; chỉ `design-expert` và review |
| **Tương phản của lớp tuỳ màu gốc** | Bảng phần trăm đã đo đạt AA với màu gốc của cặp navy. Màu gốc khác có thể hỏng; Core không bảo đảm. Axe trong lưới giao diện chỉ chấm màn có ca |
| **Giá trị dự án nằm hai chỗ** | `DESIGN.md` của dự án và tệp theme viết tay; không bộ sinh, không cổng; lệch chỉ review bắt |
| **Nhấn và phân loại chưa hiện ở đâu** | Sau đợt này chưa màn nào mang màu đồng hay màu phân loại. Module đầu tiên cần nhãn phân loại tự dựng phần tử của mình — trùng vai Tag tới lượt nâng |
| **Ca unit Core không thấy theme dự án** | Hình của dự án chỉ đo ở lưới giao diện. Quên khai lại mảng `styles` của cấu hình `test` thì ca `token-core` đỏ trên nhánh dự án |
| **`angular.json` chưa phân vùng nay mang dòng của dự án** | Gộp `main` vào nhánh dự án có thể xung đột ở mảng `styles` |

### Dấu hiệu quyết định này bắt đầu sai

- Dự án thứ hai cần mức ngả khác hay bảng phần trăm khác: bảng là giá trị dự án, không phải của Core.
- Màu gốc khác navy làm axe đỏ ở cặp chữ trên nền ngả dù bảng giữ nguyên.
- Sau một lần kéo Core, một vùng nền trên nhánh dự án không ngả: hai bảng đã trôi — vi phạm thật đầu tiên, dựng phép kiểm ở bộ sinh.
- Module thứ hai sắp dựng lại phần tử nhãn phân loại mà module đầu đã dựng: tới lượt nâng của quyết định 5.
- Tệp theme lệch `DESIGN.md` của dự án quá một lần: cho bộ sinh đọc bảng của dự án.

### Rút lui nếu sai

1. **Bỏ ngả sắc ở dự án:** gỡ dòng lớp ngả sắc khỏi mảng `styles`, gỡ `--core-color-tint-base` khỏi tệp theme. Nền về trung tính ngay.
2. **Bỏ cả bộ màu:** gỡ hai dòng của dự án ở `angular.json`, xoá `src/FE/src/du-an/`. Ứng dụng về màu Core.
3. **Gỡ cơ chế khỏi Core:** xoá bảng ngả sắc ở `DESIGN.md`, nhánh đọc bảng của bộ sinh và tệp nó phát, `--core-color-tint-base` khỏi danh sách công khai; chạy `node scripts/sinh-token.mjs`, rồi `bash scripts/fe-gate.sh`. `--core-color-bg-header` là bí danh, giữ hay gỡ đều vô hại. Một ADR mới đổi trạng thái ADR này.
4. **Nâng nhấn, phân loại về Core:** ADR theo quyết định 5; dự án đổi `--du-an-color-*` sang tên Core trong tệp theme và CSS module.

Không bước nào chạm database, hợp đồng API hay dữ liệu. Chi phí bước 3: một lượt `design-expert`, một lượt `frontend-expert`.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đo:** người dùng duyệt bộ màu trên bản xem trước; danh sách công khai không có đường cho nền; bản xem trước đạt AA với navy ở cả hai theme. **Chưa đo:** tương phản với màu gốc khác; thứ tự nạp và giá trị tính được trên bản build thật |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — đổi mặc định Core — làm Core không mang đi được. B — gán thẳng token nội bộ — vỡ im lặng mỗi lần kéo Core |
| 3 | Chi phí vận hành thêm | Một bảng, một tệp phát, một nhánh kiểm của bộ sinh, canary của chúng; một hàng ngả sắc cho mỗi token nền mới; tệp theme và `DESIGN.md` dự án giữ tay. Không phụ thuộc, không hạ tầng mới |
| 4 | Ai bảo trì | `design-expert`: bảng ngả sắc, `--core-color-bg-header`, `Topbar.md`, `DESIGN.md` dự án. `frontend-expert`: bộ sinh, partial thanh trên, tệp theme, `angular.json`. `test-engineer`: canary, ca lớp ngả sắc. Kiến trúc sư: danh sách công khai, vùng sở hữu, dòng miễn F71, chữ của D30 và F78 |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — bốn bước, đều đổi được trong repo |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Màu gốc nền và nền thanh trên là hạ tầng giao diện; navy, đồng, dải phân loại nằm ở vùng dự án; Core không đọc `--du-an-*` |

## Câu hỏi còn mở — người dùng trả lời

Trả lời khớp đề xuất thì ghi một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md); khác thì viết ADR mới sửa một phần ADR này.

1. **Commit phần Core ở đâu.** Phần Core — tệp này, bảng token, bộ sinh, partial thanh trên, tài liệu — vào `main` rồi gộp sang nhánh dự án; phần dự án — `src/FE/src/du-an/`, hai dòng `angular.json`, thư mục `du-an/` dưới `docs/Design/` — chỉ ở nhánh dự án. **Đề xuất của kiến trúc sư:** làm như vậy. Để cả hai ở nhánh dự án thì `main` thiếu cơ chế, và lần gộp ngược kéo tệp dự án vào Core.
2. **Component Core có mang tông nhấn, tông phân loại ngay không.** **Đề xuất của kiến trúc sư:** không — quyết định 5.

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) | Sửa một phần | **Hết:** quyết định 5 vế liệt kê *ba token màu chủ đạo, thang bán kính, họ phông* là toàn bộ danh sách công khai — nay thêm `--core-color-tint-base`, có tác dụng khi dự án nạp lớp ngả sắc; vế *thư mục và cách nạp do `frontend-expert` đặt* — quyết định 2 ở đây đặt. **Còn:** tệp ghi đè ngoài `core-paths`, nạp sau Core, không lớp; chỉ gán token công khai; mọi quyết định khác |
| [0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) | Không đổi dòng trạng thái | Quyết định 3 đã được ADR-0144 quyết định 5 nhận; ở đây cùng cơ chế mở tới thang trung tính |
| [0138](0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) | Không đổi | Lý do của quyết định 4 |
| [0016](0016-phan-phoi-core-bang-clone.md) | Không đổi | Luật 1 là lý do loại phương án A |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo đọc 2026-11-19. **Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0144.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Hai bảng máy đọc, khuôn ở `docs/Design/DESIGN.md:412`; danh sách công khai `docs/Design/DESIGN.md:781` không có màu gốc nền | Bảng lớp ngả sắc; `--core-color-bg-header`; `--core-color-tint-base` công khai; ghi chú tương phản §12.6 | W1 | `design-expert` (Opus) |
| Chưa có `DESIGN.md` của dự án | `DESIGN.md` ở thư mục `du-an/` dưới `docs/Design/`: ghi đè, token `--du-an-color-*`, bảng tương phản | W1, phần dự án | `design-expert` |
| Thanh trên: `src/FE/src/app/shared/components/app-shell/_token.scss`, chuỗi `$topbar-bg: var(--core-topbar-bg, var(--core-color-bg-surface));` | Mặc định đọc `--core-color-bg-header`; `Topbar.md` ghi token | W1 spec, W2 mã | `design-expert`, `frontend-expert` |
| Bộ sinh phát ba tệp: `scripts/sinh-token.mjs`, chuỗi `["sinh-chuyen-dong.css", tepChuyenDong()],` | Đọc bảng thứ ba, phát tệp lớp ngả sắc `styles.scss` không nạp; canary | W2, W3 | `frontend-expert`, `test-engineer` |
| Mảng `styles` chỉ Core: `src/FE/angular.json`, chuỗi `"src/styles/styles.scss"` | Nhánh dự án: thêm lớp ngả sắc, rồi `src/du-an/theme.css`; cấu hình `test` chỉ Core | W2, phần dự án | `frontend-expert` |
| Bảng miễn F71 không có tệp theme: `docs/wiki-core/fe/trien-khai/05-gate.md:369` | Dòng `src/du-an/theme.css` miễn màu | Trước W2 | Kiến trúc sư |
| Vùng sở hữu `docs/quy-uoc/repo-artifact.md:417`, `:418`, `:421` chưa có thư mục theme, `angular.json` chưa phân vùng, còn câu chờ cơ chế bảng màu | Vùng dự án có `src/FE/src/du-an/`; mảng `styles` là dùng chung có thủ tục — dự án chỉ thêm dòng; gỡ câu chờ | Cùng W1 | Kiến trúc sư |
| D30 `docs/RULES-DOCS.md:43` nói giá trị chỉ ở `Design/DESIGN.md`; F78 `docs/RULES-FE.md:91` nói ba tệp | D30 nhận `DESIGN.md` của dự án cho token dự án; F78 gồm tệp lớp ngả sắc | Sau W2 | Kiến trúc sư |
| Ca unit `src/FE/src/app/core/theme/token-core.spec.ts`, chuỗi `expect(mau('--core-color-bg-canvas')).toBe(mau('--core-color-neutral-150'));` | Giữ nguyên; thêm ca có và không có lớp ngả sắc | W3 | `test-engineer` |

## Liên quan

- [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 1–5 — bảng máy đọc, bộ sinh, cổng F78, tệp ghi đè của dự án.
- [ADR-0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) quyết định 3; [ADR-0016](0016-phan-phoi-core-bang-clone.md) luật 1; [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.4, §15.5.
- [`../Design/DESIGN.md`](../Design/DESIGN.md) §2, §12; [`../Design/Templates/DesignMd.md`](../Design/Templates/DesignMd.md); [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2.
