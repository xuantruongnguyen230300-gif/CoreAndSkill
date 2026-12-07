---
kind: luat
scope: core
verified: 2026-11-05
---

# 05. Thư viện component dùng chung

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG** chỉ còn ở các hàng ghi `✅ sẽ có` trong §10, ở luật §2.1, ở checklist §6.1 và ở thủ tục lượt thay §11. Hàng ghi `✅ CÓ THẬT` đã đối chiếu với `src/` ở ngày ghi trên hàng, neo ở từng hàng. Hiện trạng repo: [`../../README.md`](../../README.md) mục *Trạng thái repo*.
>
> Đặc tả giao diện từng component (bố cục, trạng thái, câu chữ) thuộc [`../../Design/COMPONENTS.md`](../../Design/COMPONENTS.md). File này nói *cần component nào, vì sao, và ranh giới của chúng*.

---

## 1. Bộ component tối thiểu của một Core FE

Danh sách này sinh ra từ nhu cầu thật của hệ quản trị, không phải từ mong muốn có một thư viện đầy đủ. Mỗi dòng trả lời được câu *"màn nào cần nó, và nếu không có thì màn đó viết lại cái gì"*.

| Component | Vai | Không có thì sao |
| --- | --- | --- |
| **Bảng dữ liệu** (`Table`, server-side) | Bảng dữ liệu có phân trang, sắp xếp, lọc ở server | Mỗi màn danh sách tự nối phân trang với API theo cách riêng — và sai theo cách riêng |
| **Form field** | Nhãn, ô nhập, chú thích, thông báo lỗi, dấu bắt buộc | Mỗi form đặt lỗi ở một chỗ khác nhau; người dùng phải học lại ở mỗi màn |
| **Modal / dialog** | Khung hộp thoại, quản lý focus, đóng bằng phím Esc | Focus lọt ra sau nền mờ — lỗi tiếp cận nghiêm trọng và không ai thấy khi dùng chuột |
| **Confirm** | Hỏi xác nhận trước thao tác không hoàn tác được | Mỗi màn tự dựng một dialog xác nhận, câu chữ mỗi nơi một kiểu |
| **Toast** | Thông báo ngắn cho thành công và lỗi | Không có nơi để interceptor lỗi hiển thị thông báo — cả §4 của [`02-http-envelope.md`](02-http-envelope.md) sụp theo |
| **Page header** | Tiêu đề màn, breadcrumb, vùng nút hành động | Bố cục đầu trang lệch nhau giữa các màn |
| **Empty state** | Màn hình khi không có dữ liệu | Người dùng thấy một bảng trắng và không biết là lỗi hay là chưa có dữ liệu |
| **Skeleton / loading** | Trạng thái đang tải | Giao diện nhảy khi dữ liệu về; xem [`13-performance.md`](13-performance.md) §5 |
| **Badge / tag** | Hiển thị trạng thái | Mỗi màn tự tô màu trạng thái, và màu đó là hex trần |
| **Upload** | Chọn tệp, hiển thị tiến trình, báo lỗi kích thước và định dạng | Xem §7 |

**Một thứ cố ý không có trong danh sách:** trình soạn thảo văn bản đa dạng thức. Nó nặng, và **chưa có màn Core nào cần**. Thêm khi có màn thật cần, và cân nhắc đặt ở module thay vì Core nếu chỉ một module cần.

> 📖 Ba thứ từng nằm cùng nhóm này — biểu đồ, bộ chọn khoảng ngày, bảng chỉnh sửa tại chỗ — **nay thuộc Core**, kèm ba ràng buộc kỹ thuật. Lý do và cái giá: [`../../adr/0019-ba-component-nang-thuoc-core.md`](../../adr/0019-ba-component-nang-thuoc-core.md).

---

## 2. Thư viện chuyên dụng — bọc trong component của Core

### 2.1 Luật

> **Component khó thì thành component của CoreAndSkill; hiện thực bên trong được bọc một thư viện chuyên dụng.** Màn chỉ thấy API của CoreAndSkill — kiểu, sự kiện, tên slot của thư viện không lọt ra ngoài. Mỗi ca một ADR, vì đó là thêm phụ thuộc ngoài; ADR của ca đó chốt thư mục của component và luật giới hạn chỗ import thư viện, bằng mã luật mới ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 6).

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Ca đầu đã chốt, chưa thi công: biểu đồ `core-chart` bọc Apache ECharts — [ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md), thư mục `shared/components/chart/`, luật import F88. Mục `dependencies` của `src/FE/package.json` chưa khai thư viện UI nào ngoài `@angular/cdk` (đối chiếu 2026-11-27). Component dùng chung hôm nay đều tự dựng trên Angular CDK hoặc HTML thuần — §3. Luật bọc PrimeNG cũ, F5, hết áp dụng ngày 2026-11-10.

### 2.2 Bốn lý do, xếp theo sức nặng

**(1) Nâng cấp thư viện.** Thư viện ngoài đổi API giữa các major: tên thuộc tính đổi, một component bị gộp, một cách khai theme bị bỏ. Nếu ba mươi màn import thẳng, mỗi thay đổi như thế là ba mươi chỗ phải sửa và ba mươi cơ hội làm hỏng. Nếu có lớp bọc, đó là một file.

**(2) Hình dạng bundle.** Một component nặng của thư viện được import ở đúng một chỗ vẫn kéo cả thư viện đó vào chunk chứa nó. Khi lời gọi rải khắp nơi, không ai biết chunk nào nặng vì cái gì. Lớp bọc cho **một chỗ duy nhất** để quyết định tải sao và tải lúc nào.

Ở dự án tiền nhiệm, một lazy chunk nặng hơn cả bundle khởi động, và nguyên nhân là đúng một component bảng của thư viện được dùng ở một nhánh. Nó đi qua cổng im lặng vì ngân sách chỉ khai cho phần khởi động.

**(3) Áp token và tiếp cận một lần.** Ràng buộc "mọi ô nhập có nhãn liên kết đúng", "mọi nút có trạng thái focus thấy được", "mọi bảng có `aria-label`" — nếu ép ở từng nơi gọi thì sẽ có nơi quên. Ép trong lớp bọc thì nó đúng ở mọi nơi.

**(4) Khả năng thay thế.** Đây là lý do yếu nhất và hay bị nêu đầu tiên. Đừng bọc **vì** lý do này — nhưng lớp bọc dựng cho ba lý do trên thì tự nhiên có thêm tính chất này.

### 2.3 Cái giá — nói thẳng

| Chi phí | Thực tế |
| --- | --- |
| Một tầng gián tiếp nữa | Đọc code phải nhảy thêm một file |
| Bề mặt API phải quyết định | Bọc lại bao nhiêu thuộc tính? Bọc ít thì phải sửa lớp bọc liên tục; bọc hết thì lớp bọc chỉ là bản sao |
| Cám dỗ "chỉ lần này thôi" | Mỗi ngoại lệ là một chỗ lớp bọc không còn bảo vệ |

**Quy tắc cân bằng cho bề mặt API:** component dùng chung phơi ra **thứ sản phẩm cần**, không phơi ra thứ thư viện hay bản thiết kế gốc có. Cần thêm một thuộc tính thì thêm — đó là một sửa đổi nhỏ có chủ đích, không phải dấu hiệu component sai. Quy tắc này áp cho mọi component dùng chung, bọc thư viện hay tự dựng — checklist §6.1 dựa vào nó.

---

## 3. Component dùng chung nằm ở `shared/components/`

```
shared/components/   ← component dùng chung, tự dựng trên Angular CDK hoặc HTML thuần. Không biết nghiệp vụ, không biết API.
shared/directives/   ← hành vi tái dùng (hiển thị theo quyền).
shared/forms/        ← hạ tầng form: gắn lỗi, đặt focus.
```

Sơ đồ đầy đủ của `shared/` và chiều import: [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.2. `shared/` có **một** tầng component.

**Component thuộc thư mục nào — quy tắc máy kiểm được:** đọc cột **"Nền"** ở bảng component của [`../../Design/COMPONENTS.md`](../../Design/COMPONENTS.md). Cột đó nhận một giá trị, `tự dựng`, ứng với `shared/components/<tên-component>/`; entry point không có giao diện thì theo ngoại lệ ghi ở chính định nghĩa cột. Component bọc thư viện chuyên dụng (§2) nằm ở thư mục do ADR của ca đó chốt. Cột đó là nguồn, thư mục đuổi theo: muốn đổi thư mục của một component thì đổi cột "Nền" ở `Design/` trước.

Một component dùng chung được ghép component dùng chung khác — `Table` dùng `Pagination`, `Dialog` dùng `Button`. Nội dung trống và đang tải thì nó **nhận qua slot** `TemplateRef` do màn cấp, để màn quyết hiện gì. Khuôn slot: [`../../Design/Components/Table.md`](../../Design/Components/Table.md), mục *Slot nội dung trạng thái*.

Thứ giữ component dùng chung "mỏng" không phải số component bên trong, mà là hai thứ nó không được biết: **nghiệp vụ** và **API**. Component biết một trong hai thì nó đã thành màn hình.

---

## 4. Directive theo quyền — thay cho `@if` lặp lại

Ẩn/hiện theo permission xuất hiện ở mọi màn quản trị. Viết bằng `@if` ở từng chỗ dẫn tới hai vấn đề: lặp lại, và mỗi chỗ tự chọn cách hỏi permission hơi khác nhau.

```html
<button coreButton *coreHasPermission="'core.user.write'" type="button" (click)="openCreate()">
  {{ 'user.them' | translate }}
</button>
```

Directive này thuộc `shared/directives/`, hỏi `AuthService` ở `core/auth` ([`../../quy-uoc/fe-routing-guard.md`](../../quy-uoc/fe-routing-guard.md) §3.3–§3.4), và **không** biết tên permission nào tồn tại — chuỗi do nơi gọi truyền vào.

**Chuỗi truyền vào phải là một khoá có thật trong danh mục quyền** ([`../../database/schema-core.md`](../../database/schema-core.md) §5.2). Một khoá tự chế trông vô hại: directive nhận chuỗi lạ, `AuthService` không tìm thấy, và vì phân quyền là deny-by-default nên nút **biến mất với mọi người, kể cả tài khoản đủ quyền** — không lỗi, không cảnh báo, và người đọc template không có cách nào biết chuỗi đó sai.

> 🛑 **Đây là tiện nghi giao diện, không phải bảo mật.** Người dùng vẫn gọi được API bằng công cụ khác. Kiểm quyền thật nằm ở BE ([`../../RULES.md`](../../RULES.md) S2), và luôn phải có kể cả khi FE đã ẩn nút. Xem [`14-security.md`](14-security.md) §2.

---

## 5. Component dumb và component smart

| | Dumb (`components/`) | Smart (`pages/`) |
| --- | --- | --- |
| Nhận dữ liệu | `input()` | Tự gọi service / store |
| Báo ra ngoài | `output()` | Điều hướng, gọi API |
| Được inject service dữ liệu | **Không** (luật F11) | Có |
| Được import DTO | **Không** (luật F10) | Không — chỉ `services/` được |
| Test | Dựng với input, đọc DOM | Test luồng, mock service |

### 5.1 Vì sao ép ranh giới này bằng cổng

Một component dumb tự gọi API là một component **không dùng lại được** — nó đã gắn với một endpoint. Nó cũng khó test hơn nhiều: muốn kiểm một trạng thái hiển thị phải dựng cả tầng HTTP giả.

Điều làm quy tắc này khó giữ là nó **không gây lỗi gì cả** khi vi phạm. Component vẫn chạy, màn hình vẫn đúng. Chi phí chỉ hiện ra sáu tháng sau, khi có người muốn dùng lại nó ở màn thứ hai và phát hiện không tách ra được. Vì thế nó cần một cổng, không phải một lời nhắc trong review.

### 5.2 Layout shell — smart ở `platform/`, dumb ở `shared/`

Layout shell cần biết người dùng hiện tại và menu. Nhu cầu đó nằm ở tầng smart, nên **không** component nào trong `components/` phải inject service:

| Phần | Nằm ở | Vai |
| --- | --- | --- |
| Khung shell | `platform/shell` | **Smart** — inject phiên và menu, truyền dữ liệu xuống |
| `core-app-shell`, `core-sidenav`, `core-topbar` | `shared/components/app-shell/` | **Dumb** — "tự dựng" theo cột Nền (§3); nhận dữ liệu qua `input()`, báo ra qua `output()`. Khung giữ `<header>`, `<nav>`, `<main>`, liên kết bỏ qua; template của `ShellComponent` không viết tay thẻ nào trong số đó (luật F27) |

Vì vậy luật F11 **không có allowlist đường dẫn**: cổng quét đúng `shared/components/` — phạm vi câu luật F11 ở [`../../RULES-FE.md`](../../RULES-FE.md) — và không tha đường dẫn nào trong đó. Thứ duy nhất được tha là các token không lấy dữ liệu — DOM, vòng đời, lớp nổi, component cha của chính component — ở bảng token của [`trien-khai/05-gate.md`](trien-khai/05-gate.md) §8.8. `components/` của từng feature chịu cùng cấm đoán ([`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §3.1) nhưng cổng không quét — review canh, lỗ mù ghi ở cùng §8.8. Spec giao diện của khung: [`../../Design/Components/AppShell.md`](../../Design/Components/AppShell.md).

Nguyên tắc chung khi một cổng FE thật sự cần ngoại lệ: **loại trừ một đường dẫn cụ thể kèm lý do, đừng làm rule lỏng đi.** Rule lỏng thì lần sau không ai biết vì sao nó lỏng.

---

## 6. Quy ước và checklist API cho component dùng chung

| Quy ước | Vì sao |
| --- | --- |
| Dùng `input()` / `output()` dạng hàm, không dùng decorator | Luật F9. `input()` cho signal đọc được trong `computed()` mà không cần `ngOnChanges` |
| `input.required<T>()` cho thứ thật sự bắt buộc | Thiếu là lỗi lúc chạy ngay ở lần dựng đầu, thay vì một `undefined` lan xuống dưới |
| Thuộc tính đặt tên **trung tính về nghiệp vụ** | `variant="danger"` dùng lại được; một danh sách trạng thái nghiệp vụ thì không |
| Không dùng `ViewChild` để với vào bên trong component con | Nó biến chi tiết nội bộ thành API công khai, và không có gì báo khi nội bộ đổi |

Về `@for`: **mọi `@for` phải có `track`** (luật F13). Thiếu `track`, Angular dựng lại toàn bộ danh sách sau mỗi lần đổi — mất trạng thái focus của ô đang gõ và tốn vô ích. Khoá `track` phải là định danh ổn định; dùng chỉ số mảng là gần như vô hiệu hoá nó khi danh sách sắp xếp lại.

### 6.1 Checklist API component — định nghĩa gốc

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Chưa component nào dựng theo checklist này. Nó áp cho component dựng hay viết lại dưới `shared/components/` từ lô gỡ PrimeNG ([`../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md`](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 18) — luật F70. Component tự dựng chưa tới lượt thay giữ API đang có.

Checklist áp cho mục API trong spec Design của `design-expert` và cho mã của `frontend-expert`; `core-reviewer` canh. Trong spec, mỗi mục ghi *có* — kèm tên input, slot, khoá dịch, token — hoặc *không áp dụng* kèm lý do. Không bỏ trống mục nào.

| # | Mục | Đạt khi |
| --- | --- | --- |
| 1 | Bốn quy ước ở bảng trên | Đủ cả bốn |
| 2 | Điểm mở rộng bằng content projection và `ng-template` | Phần nội dung do nơi dùng quyết — thân hộp thoại, ô bảng, mục danh sách — vào qua `<ng-content>` hay một `ng-template` nơi dùng truyền vào, không qua input mang chuỗi hay HTML |
| 3 | Control form cài `ControlValueAccessor` | Control nhận giá trị của form gắn được bằng `formControl`, `formControlName` — [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §6.1 |
| 4 | `input()`, `model()`, `output()` | Trạng thái hai chiều — đang mở, giá trị đang chọn — đi `model()`; còn lại `input()`, `output()` |
| 5 | Chuỗi giao diện ghi đè được qua khoá dịch | Mọi chuỗi mặc định của component — nhãn nút đóng, câu *không có kết quả* — đến từ khoá dịch, nên dự án ghi đè bằng tệp dịch của mình |
| 6 | Tuỳ biến bằng token tầng component | Hình thức đổi được qua token tầng component `--core-<tên>-*` ([`../../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md`](../../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 1, 2) |
| 7 | Harness để test | Component có lớp harness dựng trên `@angular/cdk/testing`, để spec của nơi dùng thao tác component mà không bám DOM bên trong nó |
| 8 | API công khai ổn định | Đổi tên hay bỏ một input, output, slot, hay đổi kiểu của chúng là thay đổi phá vỡ: ghi mục *Dự án phải làm gì* trong `CHANGELOG.md` theo [`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2 |

**Học API ở đâu.** Angular Material và CDK; thư viện headless như Radix, ng-primitives; bộ tính năng PrimeNG app dùng tới lô gỡ ngày 2026-11-10, để không mất tính năng (§11); mẫu WAI-ARIA APG cho vai, trạng thái, bản đồ phím. Học là học thiết kế, không import: không thêm gói ngoài nào. `@angular/cdk/testing` thuộc gói `@angular/cdk` đã có.

**Không chép hết bộ tính năng.** Thêm một input khi một nơi dùng hay một spec cần; phần còn lại mở qua điểm mở rộng ở mục 2 — quy tắc cân bằng ở §2.3. API đang có là điểm xuất phát và giữ qua lượt viết lại hình thức ([ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 12): chỗ thiếu một mục của checklist thì thêm, và spec ghi lại.

---

## 7. Upload — cơ chế thuộc Core, giao diện đặc thù thuộc module

Tải tệp lên thuộc Nhóm B ([`01-core-components.md`](01-core-components.md) §3): làm khi có nghiệp vụ đầu tiên cần. Nhưng khi làm thì phần thuộc Core phải rõ:

| Thuộc Core | Thuộc module |
| --- | --- |
| Component chọn tệp, hiển thị tiến trình, báo lỗi | Ràng buộc số lượng và ngữ cảnh nghiệp vụ |
| Kiểm kích thước và kiểu tệp phía client | Danh sách kiểu tệp cho phép của nghiệp vụ đó |
| Hợp đồng gọi API tải lên | Endpoint cụ thể |

Ba điều phải nói ngay từ khi thiết kế, vì bỏ sót thì sửa rất đắt:

1. **Kiểm ở client là trải nghiệm, không phải bảo vệ.** Kiểm thật ở BE — xem [`../be/14-file-storage.md`](../be/14-file-storage.md).
2. **Phải huỷ được.** Người dùng chọn nhầm một tệp lớn và không có cách dừng là một lỗi trải nghiệm thường bị bỏ quên.
3. **Tên tệp là dữ liệu không tin cậy.** Hiển thị tên tệp do người dùng đặt phải qua escape như mọi chuỗi khác ([`14-security.md`](14-security.md) §1).

---

## 8. Test component dùng chung

Component `shared/` là thứ **đáng test nhất** trên FE: chúng được dùng ở nhiều nơi, nên một lỗi ở đây nhân lên theo số màn.

| Test gì | Không test gì |
| --- | --- |
| Trạng thái theo `input()` (rỗng, đang tải, có lỗi, có dữ liệu) | Rằng thư viện UI bên dưới hoạt động |
| `output()` phát đúng lúc và đúng dữ liệu | Bố cục pixel |
| Hành vi bàn phím của modal, menu, dropdown | Màu sắc — đó là việc của token |
| Nhãn liên kết đúng ô nhập | |

Chi tiết ngưỡng và cách viết: [`06-testing-strategy.md`](06-testing-strategy.md).

---

## 9. Kiểm chứng

- [ ] Không component nào trong `shared/components/` inject service lấy dữ liệu (luật F11, có cổng) — kể cả `core-app-shell`, `core-sidenav`, `core-topbar`; `components/` của từng feature kiểm bằng mắt, cổng không quét (§5.2)
- [ ] Mỗi component ở `shared/components/` có cột Nền "tự dựng" ở `Design/COMPONENTS.md` (§3)
- [ ] Không file nào trong `components/` hay `pages/` nhắc tới kiểu DTO (luật F10)
- [ ] Không còn cú pháp Angular cũ trong toàn bộ `src/app` (luật F9)
- [ ] Mọi `@for` có `track` với khoá ổn định (luật F13)
- [ ] Mỗi component `shared/` có đủ trạng thái hover, focus thấy được, và vô hiệu hoá
- [ ] Modal giữ focus bên trong, đóng bằng phím Esc, trả focus về phần tử đã mở nó

---

## 10. §Áp dụng — Core này có gì, cố ý thiếu gì

> Hàng `✅ CÓ THẬT` đã đối chiếu với `src/` ở ngày ghi trên hàng, neo ở cột *Ghi chú*; hàng còn ghi `✅ sẽ có` là 📐 **đích đến của giai đoạn 2**, chưa có code. Ý nghĩa ba ký hiệu trạng thái: [`../README.md`](../README.md) §9.

| Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- |
| Bộ component ở §1 trừ upload | ✅ CÓ THẬT (2026-11-10) | Sinh ra từ nhu cầu thật của F3, dựng lại trong lô gỡ PrimeNG — `ls src/FE/src/app/shared/components`: mỗi dòng §1 trừ Upload ứng với một thư mục (Confirm nằm trong `dialog`, chuỗi `selector: 'app-dialog-confirm'`; Skeleton là `skeleton-loader`) |
| Directive hiển thị theo permission | ✅ CÓ THẬT (2026-11-12) | §4 — tiện nghi giao diện, không phải bảo mật; `src/FE/src/app/shared/directives/has-permission.directive.ts`, chuỗi `selector: '[coreHasPermission]'` |
| Ranh giới dumb / smart có cổng | ✅ CÓ THẬT (2026-11-05) | Luật F10, F11 — F11 không allowlist đường dẫn (§5.2); `scripts/fe-gate.sh`, chuỗi `section "F10 - ` và `section "F11 - `. Cổng F11 quét `shared/components/` |
| Upload | ❌ chưa | Điều kiện: nghiệp vụ đầu tiên cần đính kèm (§7) |
| Trình soạn thảo văn bản đa dạng thức | ❌ chưa | Điều kiện: có màn thật cần — kèm làm sạch HTML ở BE; cân nhắc đặt ở module nếu chỉ một nơi dùng (§1) |
| Bảng chỉnh sửa tại chỗ | ❌ chưa | Điều kiện: có thiết kế lưới sửa tại chỗ — spec `EditableGrid` đã rút theo TK-D8 ([`../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md`](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 5); dựng lại thì viết spec trước như mọi component. Khi trở lại, nó thuộc Core và là component riêng, không phải chế độ của lưới đọc ([`../../adr/0019-ba-component-nang-thuoc-core.md`](../../adr/0019-ba-component-nang-thuoc-core.md)) |
| Bộ chọn ngày, khoảng ngày | ✅ sẽ có | [`../../Design/Components/DatePicker.md`](../../Design/Components/DatePicker.md) — tự dựng ở pha 3. Thuộc Core theo [`../../adr/0019-ba-component-nang-thuoc-core.md`](../../adr/0019-ba-component-nang-thuoc-core.md) |
| Catalog component chạy được (Storybook hoặc tương đương) | ❌ chưa | Điều kiện: từ hai người trở lên cùng làm UI, hoặc có sản phẩm thứ hai dùng lại bộ này |
| Base class cho component hoặc cho service | ❌ loại, không hoãn `K19` | [`01-core-components.md`](01-core-components.md) §9 — dùng composition; hàm dùng chung cho CRUD ở [`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §5 |
| Import thẳng thư viện UI từ màn nghiệp vụ | ❌ loại, không hoãn `K20` | Thư viện chuyên dụng chỉ vào qua component của Core, luật giới hạn import theo ADR của từng ca — §2. Luật F5 cho PrimeNG hết áp dụng ngày 2026-11-10 |

> Cách đọc ba ký hiệu của bảng trên — và khi nào *"FE thiếu X"* là finding: [`../README.md`](../README.md) §9.

---

## 11. Lượt thay — component mới thay component cũ cùng vai

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Chưa lượt thay nào xong; lô gỡ PrimeNG là lượt đầu ([`../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md`](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 9, 10). Cột *thay cho* nằm ở bảng đối chiếu của [`../../Design/COMPONENTS.md`](../../Design/COMPONENTS.md) §3.1. Luật F67.

### 11.1 Một lượt thay gồm gì

Lượt thay đưa một component mới vào `shared/components/<tên>/` và xoá **mọi** component cũ cùng vai ghi ở cột *thay cho*, trong cùng lượt. Một component cũ ứng với nhiều component mới thì xoá ở lượt mang component mới cuối cùng của nó.

| Thứ tự | Việc | Ai |
| --- | --- | --- |
| 1 | Danh sách hành vi và ca ghim trên bản cũ — §11.2 | `test-engineer` |
| 2 | Spec mới, viết trước tệp mã đầu tiên. Trùng tên spec cũ thì viết đè; khác tên thì tạo mới và rút spec cũ theo [`../../Design/COMPONENTS.md`](../../Design/COMPONENTS.md) §8. Mục API theo §6.1; phân loại danh sách hành vi theo §11.2 | `design-expert` |
| 3 | Mã và unit test của component mới, theo §6.1 | `frontend-expert` |
| 4 | Xoá mã, unit test của mọi component cũ cùng vai; chuyển mọi nơi dùng dưới `src/FE/src/app/` và `src/FE/e2e/` | `frontend-expert`; `test-engineer` phần dưới `src/FE/e2e/` |
| 5 | Sửa neo `file:dòng` dưới `src/FE/e2e/` trỏ vào spec bị viết đè hay rút; sửa spec màn gọi tên component bị thay | `test-engineer`; `design-expert` |
| 6 | Kiểm theo §11.3 | người làm lượt; `core-reviewer` |

**Lượt xong ở điểm kiểm xanh:** mọi điều ở §11.3 đạt. Mặc định người dùng commit mỗi lượt xanh (ADR-0131 quyết định 10). Trong đợt NXT — Vitest tới hết pha 7 của ADR-0131 — lượt không kết thúc bằng commit: người dùng commit một lần sau pha 7 (dòng 2026-11-10 *Đợt NXT … một commit* ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)).

### 11.2 Lượt thay và ngang chức năng — định nghĩa gốc

Xoá một component cũ không được làm mất hành vi mà nơi dùng hay nghiệp vụ đã chốt đang dựa vào. Năm bước, theo thứ tự:

| Bước | Ai | Làm gì | Xong khi |
| --- | --- | --- | --- |
| Lập danh sách | `test-engineer`, trước khi xoá bản cũ | Đọc spec Design của bản cũ, unit test của bản cũ, unit test của màn dùng nó, lưới giao diện, và `spec/<feature>/` nếu có. Mỗi mục là một hành vi, kèm ca test đang ghim nó hoặc *chưa có ca*. Danh sách nộp trong báo cáo lượt | Mọi hành vi đọc được từ các nguồn trên có một mục |
| Ghim trên bản cũ | `test-engineer` | Mục *chưa có ca*: viết ca ở mức nơi dùng — màn hay luồng, không ở bản cũ sắp xoá | Ca xanh trên bản cũ trước khi xoá, và xanh lại trên bản mới |
| Phân loại | `design-expert`, trong spec mới | Mỗi mục là một trong ba: *giữ* — bản mới làm; *nơi dùng tự lo* — nêu nơi dùng; *bỏ có chủ đích* — ghi lý do, mang nhãn *Chờ duyệt:* theo [`../../Design/CLAUDE.md`](../../Design/CLAUDE.md) §8 tới khi người dùng duyệt | Không mục nào thiếu phân loại |
| Không nới khẳng định | người sửa test dưới `src/FE/src/app/platform/`, `src/FE/e2e/` | Được đổi cách tìm phần tử theo DOM mới, và đổi phép đo hình thức của component bị thay theo spec mới. Không xoá ca, không đổi giá trị mong đợi của khẳng định nghiệp vụ, không giảm số khẳng định | Lệnh đếm ở §11.3 không in dòng nào |
| Kiểm | `core-reviewer`, trong vòng review của lượt | Đối chiếu từng mục *giữ*, *nơi dùng tự lo* với ca đang xanh; chạy hai lệnh ở §11.3. Mục *bỏ có chủ đích* chưa duyệt: kiểm nó mang nhãn *Chờ duyệt:* nên lệnh gom ở đoạn dưới bảng thấy nó — thiếu nhãn là lỗi của lượt, còn chờ duyệt thì không | Mọi mục *giữ*, *nơi dùng tự lo* có ca xanh; mọi mục *bỏ có chủ đích* chưa duyệt mang nhãn *Chờ duyệt:* |

**Mục chờ duyệt chặn commit, không chặn lượt.** Lượt xong khi mọi bước trên xong, kể cả còn mục *bỏ có chủ đích* chưa duyệt; mục đó chặn commit chứa nó tới khi người dùng duyệt. `core-reviewer` không coi mục chờ là 🔴 của lượt. Mặc định commit mỗi lượt, nên mục chờ chặn commit của chính lượt. Trong đợt NXT, người dùng duyệt mọi mục chờ một lần, trước commit duy nhất sau pha 7; nguyên tắc tạm cho điểm lệch giữa NXT và bản cũ, cho lỗi của bản cũ: dòng 2026-11-10 *gom các mục cần duyệt về cuối* ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md). Lệnh gom là lệnh tìm nhãn ở [`../../Design/CLAUDE.md`](../../Design/CLAUDE.md) §8; trong đợt NXT, lệnh ở dòng nhật ký đó quét rộng hơn, gồm cả câu hỏi nghiệp vụ.

### 11.3 Kiểm của lượt

- `npx ng test --watch=false`, lưới giao diện và quét axe xanh, với mọi nơi dùng đã chuyển ([`../../adr/0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md`](../../adr/0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md); lệnh: [`trien-khai/05-gate.md`](trien-khai/05-gate.md) §5). Phép đo của component bị thay sửa theo spec mới trong cùng lượt; phép đo của component chưa tới lượt không được nới để lượt xanh.
- Nơi dùng component cũ còn sót, khi tên thư mục hay selector của bản cũ khác bản mới:

  ```bash
  # Chạy trong src/FE; <cũ> là thư mục hay selector của component cũ bị thay. PASS: không in gì.
  grep -rnE "shared/components/<cũ>/|<app-<cũ>[ >]" src e2e
  ```

- Ca và khẳng định không giảm, so với một mốc:
  - `GOC` — commit ngay trước lượt;
  - `MOC` — thư mục chụp ở điểm kiểm xanh ngay trước lượt, dùng khi lượt trước chưa commit. Có `MOC` thì `GOC` không được đọc.

  ```bash
  # Ở gốc repo. PASS: không in dòng nào.
  dem_ca() { grep -oE '(^|[^A-Za-z0-9_.$])(it|test)\(' | wc -l; }
  dem_kd() { grep -oE '(^|[^A-Za-z0-9_.$])expect(\.soft)?\(' | wc -l; }
  if [ -n "${MOC:-}" ]; then
    ds_goc() { (cd "$MOC" && find src/FE/src/app/platform src/FE/e2e -name '*.spec.ts'); }
    noi_dung_goc() { cat "$MOC/$1"; }
  else
    ds_goc() { git ls-tree -r --name-only "$GOC" -- src/FE/src/app/platform src/FE/e2e | grep '\.spec\.ts$'; }
    noi_dung_goc() { git show "$GOC:$1"; }
  fi
  ds_goc | while read -r f; do
    if [ ! -f "$f" ]; then echo "$f: mất tệp"; continue; fi
    a=$(noi_dung_goc "$f" | dem_ca); b=$(dem_ca < "$f"); [ "$b" -ge "$a" ] || echo "$f: ca trước $a, sau $b"
    a=$(noi_dung_goc "$f" | dem_kd); b=$(dem_kd < "$f"); [ "$b" -ge "$a" ] || echo "$f: khẳng định trước $a, sau $b"
  done
  ```

  Phiên chính chụp `MOC` ngay khi điểm kiểm xanh đạt, ở gốc repo, vào một thư mục rỗng ngoài repo, và ghi đường dẫn thư mục vào lời giao lượt sau:

  ```bash
  git ls-files -co --exclude-standard -- src/FE/src/app/platform src/FE/e2e | grep '\.spec\.ts$' | while read -r f; do
    mkdir -p "$MOC/$(dirname "$f")" && cp "$f" "$MOC/$f"
  done
  ```

  **Vì sao có `MOC`:** khi không commit giữa các lượt, `GOC` là commit trước cả đợt. Tệp spec viết sau commit đó — ca ghim của §11.2 — không có trong `GOC`, nên lệnh không canh chúng. Bản chụp ở mỗi điểm kiểm xanh đưa chúng vào mốc so. Phép thử 2026-11-10 trên cây làm việc: bản chụp vừa lấy không in dòng nào; thêm một ca vào bản chụp thì in dòng *ca trước, sau* và *khẳng định trước, sau* của đúng tệp đó; tệp chỉ có trong bản chụp thì in *mất tệp*.

  **Lệnh chỉ đếm.** Khẳng định bị nới mà giữ số lời gọi thì lọt; khẳng định nằm trong tệp hàm dùng chung của lưới — không mang đuôi `.spec.ts` — cũng lọt. Hai chỗ đó `core-reviewer` đọc.

---

## 12. Đọc tiếp

| Câu hỏi | File |
| --- | --- |
| Đặc tả giao diện từng component | [`../../Design/COMPONENTS.md`](../../Design/COMPONENTS.md) |
| Quy ước viết template và style | [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) |
| Bảng dữ liệu server-side | [`11-grid-and-metadata.md`](11-grid-and-metadata.md) |
| Form và hiển thị lỗi | [`09-forms-validation.md`](09-forms-validation.md) |
| Tiếp cận: focus, bàn phím, ARIA | [`15-accessibility.md`](15-accessibility.md) |
| Cổng ép F9, F10, F11, F13 | [`trien-khai/05-gate.md`](trien-khai/05-gate.md) |
