---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Khuôn — spec một component

> **Khuôn này có HAI phần.** Phần A thành `COMPONENTS.md` (mục lục thư viện) của một dự án; phần B thành `Components/<Tên>.md` (một file một component). Cắt ở dòng phân cách giữa hai phần.
>
> 🛑 **Ba khoá frontmatter ĐỔI khi khuôn được đem đi dùng:** khuôn mang `scope: core`; file sinh ra cho một dự án mang **`scope: du-an`** và **`verified: chua-doi-chieu`**. `kind: luat` giữ nguyên.
>
> Component **Core** thì spec sống ở `docs/Design/Components/` và giữ `scope: core`. Component **nghiệp vụ** thuộc thư viện riêng của dự án. Phép thử phân biệt ở [`../CLAUDE.md`](../CLAUDE.md) §1.

---

## PHẦN A — khuôn `COMPONENTS.md`

### Dàn bài

1. **Câu mở đầu nói rõ file này là CỔNG** — screen spec chỉ được ghép component có tên trong bảng; thêm file vào `Components/` mà không thêm dòng thì component đó chưa tồn tại.
2. **`## Luật mà mục lục này ép`** — một component một định nghĩa; mở rộng thay vì đẻ mới; chỉ chứa component đúng phạm vi.
3. **`## Nguyên tắc chung`** — trạng thái bắt buộc, kích thước, biến thể, tầng lồng nhau.
4. **`## Mục lục`** — bảng chính.
5. **`## Nền của component — tự dựng trên CDK`** — quy tắc nền của thư viện: mọi component tự dựng, hành vi khó giao cho gói CDK, ngoại lệ thư viện chuyên dụng theo một ADR riêng mỗi ca; tiêu chí, không phải danh sách tuỳ hứng.
6. **`## Dumb và smart`**.
7. **`## Quy tắc đặt tên`**.
8. **`## Danh sách kiểm khi thêm component mới`**.

### Bảng mục lục — bốn cột, không hơn

| Component | Là gì | Spec | Nền |
| --- | --- | --- | --- |
| `Button` | Nút có nhãn chữ, bốn vai, ba cỡ | [Components/Button.md](../Components/Button.md) | tự dựng |

🛑 **Không thêm cột `Trạng thái`.** Trạng thái thi công của một component đọc ở nhãn cấp tệp đầu spec của nó ([`../CLAUDE.md`](../CLAUDE.md) §2), không ở mục lục — cùng luật với [`ProjectReadme.md`](./ProjectReadme.md) §1: mục lục giữ nhãn **cấp khu**, không giữ nhãn cấp file. Cách đọc bằng lệnh kèm tiêu chí PASS ở [`../COMPONENTS.md`](../COMPONENTS.md) §3.

Cột `Là gì` là **một câu**, và câu đó phải phân biệt được component này với component gần giống nó. "Thông báo" không đủ; "thông báo nằm trong trang, ở lại cho tới khi bối cảnh đổi" thì đủ — vì nó nói luôn cái khác với `Toast`.

🛑 **Không chép số lượng component vào tài liệu.** Đếm bằng lệnh.

---

## PHẦN B — khuôn `Components/<Tên>.md`

### Frontmatter

```text
---
kind: luat
scope: core
verified: chua-doi-chieu
---
```

### Dàn bài bắt buộc — đúng thứ tự này

| # | Mục | Nội dung |
| --- | --- | --- |
| 0 | Tiêu đề + nhãn fidelity + dòng **Nền** | Nhãn theo [`../CLAUDE.md`](../CLAUDE.md) §2. Dòng Nền nói component tự dựng, dùng gói CDK nào cho hành vi khó (hay không dùng gì), kèm một câu lý do; bọc thư viện chuyên dụng chỉ khi một ADR đã cho phép |
| 0b | Bảng `Mục trong spec \| Có thật hôm nay \| Sẽ thành` | **Chỉ spec mang nhãn `🚧`.** Khai đúng những mục đã mở source ra so, kèm ngày và neo bằng chuỗi tìm được trong `src/FE` ([`../CLAUDE.md`](../CLAUDE.md) §3); mục không có tên trong bảng là chưa ai đối chiếu. Một dạng cột duy nhất, khớp nhãn `🚧` của [`../../../.claude/CLAUDE.md`](../../../.claude/CLAUDE.md) §4. Spec `📐` chưa có code nên không có bảng này |
| 0c | Dòng **Mốc nguồn** | Một đoạn một dòng mở bằng `**Mốc nguồn:**`, đặt ngay dưới dòng Nền, trước dấu `---` đầu tiên: trang HIG component theo, ngày đọc, rồi giá trị lấy từ đâu. Hai dạng — có trang HIG tương ứng, hay *không có trang tương ứng* kèm *suy diễn*: [`../CLAUDE.md`](../CLAUDE.md) §6, mục *Khuôn dòng mốc nguồn* — không chép lại ở đây. Spec `📐` miễn |
| 1 | `## Mục đích` | **Một câu.** Dài hơn một câu là dấu hiệu component đang gánh hai vai |
| 2 | `## Khi nào dùng / khi nào KHÔNG dùng` | Bảng hai cột. Mỗi dòng "không dùng" **phải trỏ sang component thay thế** |
| 3 | `## Biến thể` | Bảng. Mỗi biến thể nói vai và khi nào dùng |
| 4 | `## Kích thước` | Bảng. Dùng đúng ba cỡ `sm`/`md`/`lg` |
| 5 | `## Trạng thái` | Bảng **đủ tám dòng** |
| 6 | `## Token dùng` | Bảng nhóm → token. Chỉ tên token; token tầng component `--core-<tên>-*` kèm token ngữ nghĩa làm mặc định |
| 7 | `## Responsive` | Bảng ngưỡng → hành vi |
| 8 | `## Accessibility` | Bảng khoản → yêu cầu |
| 9 | `## API` | Bảng đúng **tám dòng**, theo checklist ở [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1 — cột `# · Mục · Có / không áp dụng · Tên input, output, slot, khoá dịch, token hoặc lý do`. Mỗi dòng ghi *có* kèm tên, hay *không áp dụng* kèm lý do. Sau bảng là bảng chi tiết: Tên · Chiều · Kiểu · Mặc định · Ghi chú |
| 9b | `## Ngoại lệ so với nguồn hình thức` | Bảng, mỗi chỗ component khác trang HIG ở dòng *Mốc nguồn* — đã dịch theo bảng dịch của [`../DESIGN.md`](../DESIGN.md) §1 — một hàng, cột `# · Chỗ · Nguồn hình thức · CoreAndSkill · Lý do · Vì sao`; cột *Lý do* là đúng một mã của ADR-0143 quyết định 11 (`nghiep-vu`, `tro-nang`, `hieu-nang`, `phap-ly`). Chỗ khác đã có hàng `luật web LW<n>` ở bảng dịch thì không lặp. Không có chỗ nào thì ghi một câu *Không có* — mục vẫn có mặt để người đọc biết đã xét. Đặt sau `## API` (và sau mọi mục riêng của spec đứng giữa hai mục này), trước `## Do / Don't`. Định nghĩa: [`../CLAUDE.md`](../CLAUDE.md) §6 |
| 9c | `## Ổn định bố cục, hiệu năng` | Hai ý: trạng thái nào của component (tải, chọn, lỗi, rỗng, mở lớp nổi) đổi kích thước hay vị trí của component liền kề — mục tiêu là không trạng thái nào; và tuân luật CSS của [ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) — không `backdrop-filter`, bóng tối đa hai lớp, chuyển động chỉ trên `transform` và `opacity`. Component có danh sách khai thêm ngân sách DOM. Không áp dụng thì ghi lý do. Đứng ngay sau mục 9b |
| 10 | `## Do / Don't` | Bullet ✅ và ❌ |
| 11 | `## Cần chốt` | Bảng câu hỏi để ngỏ. Không còn thì ghi `Không còn` |

### Bảng trạng thái — tám dòng, không được bỏ trống

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | | |
| `hover` | Bọc trong `@media (hover: hover)` | |
| `focus-visible` | Dùng `:focus-visible`; hình vòng focus theo [`../DESIGN.md`](../DESIGN.md) | |
| `active` | | |
| `disabled` | Thuộc tính thật, không chỉ đổi màu | |
| `loading` | `aria-busy`, khoá thao tác | |
| `error` | | |
| `empty` | | |

**Không áp dụng thì ghi `Không áp dụng.` kèm lý do** — ví dụ: *"Không áp dụng. Component này không nhận dữ liệu ngoài nên không có trạng thái chờ."*

Bỏ trống một dòng nguy hiểm hơn viết sai nó: dòng sai thì có người cãi, dòng trống thì mỗi người dựng tự bịa một kiểu.

### Bảng API — hai điều bắt buộc

- Cột `Mặc định` **luôn có giá trị**. "Không có mặc định" cũng là một quyết định và phải viết ra.
- Giá trị mặc định phải **sai theo hướng an toàn**. Ví dụ `variant` mặc định là `secondary` chứ không phải `primary`: quên khai thì ra nút phụ, không ra một màn có bốn nút chính.

Component **tự dựng**, và **không nhận component của nơi dùng qua import**: nội dung do màn quyết — khối trống, đang tải, lỗi và nút trong các khối đó — vào qua input `<vai>Template`; phần cấu trúc của chính component (nút đóng, chip, thanh tiến trình…) do component vẽ, tạo hình bằng token. Hành vi khó (bẫy focus, định vị lớp nổi, phím mũi tên) giao cho gói CDK, không tay viết. Ngoại lệ duy nhất là **thư viện chuyên dụng** cho một component khó — [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 6: mỗi ca một ADR, màn chỉ thấy API của CoreAndSkill, kiểu và sự kiện của thư viện không lọt ra ngoài. Khuôn và phép thử ở [`../COMPONENTS.md`](../COMPONENTS.md) §4.

---

## Ví dụ điền

Mục 2, viết đúng:

| Dùng | Không dùng |
| --- | --- |
| Hành động xảy ra tại chỗ: lưu, huỷ, mở dialog | 🛑 Điều hướng sang tuyến khác → dùng `<a routerLink>`. Giả liên kết bằng nút lấy đi thao tác "mở tab mới" của người dùng |
| Hành động cần nhãn chữ để hiểu | 🛑 Hành động rõ nghĩa bằng icon, lặp mỗi hàng bảng → `IconButton` |

Mục 5, một dòng viết đúng:

| `loading` | Icon quay thay icon dẫn; nhãn **giữ nguyên**; nút bị vô hiệu hoá; `aria-busy="true"`. Bề rộng nút không đổi | Có |

Mục 11, viết đúng:

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Có cần biến thể `link` không? Hôm nay `ghost` gánh vai đó. Rủi ro: hai thứ gần giống nhau mà không ai phân biệt được | Dự án đầu tiên gặp nhu cầu thật |

---

## Bắt buộc và tuỳ chọn

| Phần | Bắt buộc? | Ghi chú |
| --- | --- | --- |
| Ba khoá frontmatter | ✅ **Bắt buộc** | |
| Nhãn fidelity + dòng Nền | ✅ **Bắt buộc** | |
| Dòng **Mốc nguồn** (mục 0c), mục **Ngoại lệ so với nguồn hình thức** (mục 9b) | ✅ **Bắt buộc** cho spec viết hay viết đè từ W2 | Spec chưa tới lượt giữ hình cũ tới lượt của nó; spec `📐` miễn dòng mốc ([`../CLAUDE.md`](../CLAUDE.md) §6) |
| Mục **Ổn định bố cục, hiệu năng** (mục 9c) | ✅ **Bắt buộc** cho spec viết hay viết đè từ W2 | Không áp dụng thì ghi lý do |
| Mười một mục theo đúng thứ tự | ✅ **Bắt buộc** | Mục `9b`, `9c` đứng giữa mục 9 và 10 mà không đánh số lại các mục sau |
| Tám dòng trạng thái | ✅ **Bắt buộc** | Không áp dụng thì ghi lý do |
| Chỉ dùng tên token, không giá trị thô | ✅ **Bắt buộc** | Ngoại lệ: nhắc lại giá trị của một token kích thước khi đang giải thích |
| Ít nhất một đoạn giải thích đánh đổi | ✅ **Bắt buộc** | Spec không nói được vì sao thì không ai theo |
| Khối markup mẫu | ⬜ Tuỳ chọn | Chỉ khi cấu trúc DOM khó tả bằng lời. Dùng khối `text`, không dùng khối `html` — nó là minh hoạ hình dạng, không phải code chạy được |
| Sơ đồ giải phẫu | ⬜ Tuỳ chọn | |
| Bảng so sánh với component gần giống | ⬜ Tuỳ chọn | Rất nên có với cặp dễ nhầm (`Toast` ↔ `Alert`, `Tabs` ↔ `Segmented`) |
| `Normalize on redesign` | 🛑 **Cấm** trước khi component đã có code thật | |

---

## Danh sách kiểm

- [ ] Đã kiểm rằng không component nào đang có mở rộng được để làm việc này.
- [ ] Đúng phạm vi (Core hay nghiệp vụ) theo phép thử ở [`../CLAUDE.md`](../CLAUDE.md) §1.
- [ ] Đủ mười một mục.
- [ ] Có dòng **Mốc nguồn** ngay dưới dòng Nền, trỏ trang HIG kèm ngày đọc, đúng khuôn ở [`../CLAUDE.md`](../CLAUDE.md) §6 (spec `📐` miễn).
- [ ] Mục **API** đủ tám dòng của checklist §6.1, mỗi dòng *có* hay *không áp dụng* kèm lý do.
- [ ] Có mục **Ngoại lệ so với nguồn hình thức** — mỗi chỗ khác trang HIG của dòng *Mốc nguồn* một hàng, cột *Lý do* mang đúng một mã của ADR-0143 quyết định 11; chỗ đã có hàng `luật web` ở bảng dịch thì không lặp; không có chỗ nào thì một câu *Không có*.
- [ ] Có mục **Ổn định bố cục, hiệu năng**.
- [ ] Đủ tám dòng trạng thái, không dòng nào trống.
- [ ] Chỉ tên token, không giá trị thô.
- [ ] Đã khai nền: tự dựng, gói CDK dùng cho hành vi khó, kèm lý do theo bảng ở [`../COMPONENTS.md`](../COMPONENTS.md) §4; nếu là ngoại lệ thư viện chuyên dụng thì trỏ ADR của ca đó.
- [ ] Đã khai vai trò ARIA, phím tắt, hành vi focus, vùng bấm.
- [ ] Đã thêm một dòng vào bảng mục lục.
- [ ] Không trích dẫn `src/`, không trích dẫn ảnh không tồn tại.
- [ ] `bash .claude/check-docs.sh` xanh.
