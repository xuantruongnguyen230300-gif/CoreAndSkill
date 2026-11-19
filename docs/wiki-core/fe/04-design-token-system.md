---
kind: luat
scope: core
verified: 2026-11-05
---

# 04. Hệ design token

> **Hiện trạng:** hàng ghi `✅ CÓ THẬT` ở §10 đã đối chiếu với `src/` vào ngày ghi ở từng hàng, neo ở từng hàng. Các khối SCSS ở §3.2, §6.2 là minh hoạ cơ chế, không trích code đang chạy; khối CSS ở §4.1 là trích rút gọn từ tệp token sinh. Hiện trạng repo: [`../../README.md`](../../README.md) mục *Trạng thái repo*.
>
> **Giá trị token — tên khoá, mã màu, thang chữ — nằm ở [`../../Design/DESIGN.md`](../../Design/DESIGN.md), không nằm ở file này.** File này mô tả *cơ chế* và *luật*. Mọi tên token viết dưới đây là **minh hoạ cách đặt tên**, không phải danh sách chốt.
>
> Cách viết style cho một component: [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md).

---

## 1. Token là gì và giải quyết vấn đề gì

Token là **một quyết định thiết kế có tên**. Không phải một biến CSS cho gọn — mà là chỗ duy nhất mà một quyết định được ghi.

Không có token, một câu hỏi rất thường gặp trở nên không trả lời được: *"màu viền của ô nhập là màu gì?"*. Câu trả lời trở thành "tuỳ màn hình" — vì mỗi màn có một giá trị hơi khác, và không ai biết cái nào đúng.

| Không có token | Có token |
| --- | --- |
| Đổi màu thương hiệu = tìm và sửa hàng trăm chỗ, sót vài chỗ | Sửa một dòng |
| Chế độ tối = viết lại toàn bộ style | Khai lại tập token dưới một điều kiện |
| Sản phẩm thứ hai đổi bảng màu = fork toàn bộ style | Thay tập giá trị, giữ nguyên code |
| "Màu này lấy ở đâu ra?" = không ai biết | Tên token trỏ về `Design/` |

---

## 2. Chiều nguồn — khu `Design/` là nguồn, code đuổi theo

> Đây là chiều **duy nhất**. Không có ngoại lệ theo pha, không có chiều riêng cho lúc mới dựng.

```
DESIGN.md (khu Design)   →   styles toàn cục (:root)   →   component SCSS
       (nguồn)                  (bản sao có kiểm)          (chỉ dùng var())
```

Vì sao chiều này chứ không phải chiều ngược lại (code là nguồn, tài liệu chép theo): một giá trị màu là **quyết định thiết kế**, và quyết định phải nằm ở nơi người ra quyết định làm việc. Để code làm nguồn thì mỗi lần một dev chọn đại một sắc độ, quyết định thiết kế đã đổi mà không ai duyệt.

Công cụ trích token từ code ra tài liệu — nếu có — chỉ dùng để **ghi nhận hiện trạng** trong một đợt đồng bộ lại, không phải chiều làm việc thường ngày, và không bao giờ quyết định giá trị mới.

**Hệ quả cho người thi công:** thấy trong `Design/` một token chưa có trong code thì thêm vào code. Thấy trong code một giá trị chưa có tên trong `Design/` thì **dừng lại và hỏi**, đừng tự đặt tên — token đặt tên tuỳ tiện sẽ tồn tại song song với token thật cho cùng một màu, và đó là cách một hệ token chết.

---

## 3. Bốn họ token

| Họ | Ví dụ tên | Quy tắc đặt tên | Bẫy |
| --- | --- | --- | --- |
| **Màu** | `--surface`, `--text`, `--brand`, `--line`, `--warn` | Đặt theo **vai trò**, không theo giá trị | `--xanh-duong` là tên chết ngay khi thương hiệu đổi màu |
| **Chữ** | `--font-body`, `--fs-300`, `--lh-tight`, `--fw-semibold` | Thang rời rạc, không giá trị tự do | Cho phép cỡ chữ tuỳ ý là mất luôn nhịp thị giác |
| **Khoảng cách** | `--sp-1` … `--sp-8` | Thang nhân từ một đơn vị gốc | Trộn thang với giá trị lẻ thì thang mất nghĩa |
| **Bóng & bo góc** | `--shadow-0` … `--shadow-4`, `--radius-sm`, `--radius-md` | Thang có thứ tự — bóng đánh số theo độ cao, bo góc theo cỡ; bậc nào dùng ở đâu khai ở cột *Dùng ở đâu* của [`DESIGN.md`](../../Design/DESIGN.md) §5.1, §5.2 | Đặt tên theo một component (`--shadow-card`) thì hai component cùng độ cao phải giữ hai token cho một giá trị |

### 3.1 Đặt tên theo vai trò — vì sao đây là quy tắc quan trọng nhất

`--brand` và `--xanh-duong` cùng trỏ tới một mã màu ở thời điểm hôm nay. Khác nhau ở chỗ: khi thương hiệu đổi sang màu cam, `--brand` vẫn đúng còn `--xanh-duong` biến thành lời nói dối nằm trong code.

Đây không phải chuyện thẩm mỹ. Sản phẩm thứ hai dựng trên Core này gần như chắc chắn có bảng màu khác — nếu tên token mang giá trị, mọi tên đều sai ngay ngày đầu, và người ta sẽ giữ tên sai vì đổi tên đắt hơn.

Cùng lý do, tránh tên gắn với **vị trí duy nhất**: `--mau-nen-sidebar` chỉ dùng được ở một chỗ. Đặt là `--surface-nav` thì dùng lại được cho thanh điều hướng thứ hai.

### 3.2 Tầng nguyên thuỷ và tầng ngữ nghĩa

> 📖 Ba tầng token và ai được dùng tầng nào: đọc [`../../Design/DESIGN.md`](../../Design/DESIGN.md) §1.

Tầng nguyên thuỷ là **mã màu thô và bậc px**, không phải một tập biến có tên: nó chỉ xuất hiện trong file khai token, làm giá trị của token ngữ nghĩa. Component chỉ đọc token ngữ nghĩa và token riêng của chính nó.

```scss
:root {
  /* Tầng ngữ nghĩa — mã thô (tầng nguyên thuỷ) chỉ nằm ở đây, làm giá trị */
  --color-brand: <một mã màu>;
  --color-focus: <một mã màu>;
}
```

Lợi ích: khi chế độ tối cần `--color-brand` sáng hơn để đủ tương phản, chỉ giá trị trong khối theme tối đổi; component đọc `var(--color-brand)` không sửa gì. Component viết thẳng mã màu thì không có chỗ nào để can thiệp.

Cái giá: hai token ngữ nghĩa trùng giá trị giữ hai bản mã thô — ở theme sáng `--color-focus` trùng `--color-brand` ([`DESIGN.md`](../../Design/DESIGN.md) §2.6). Đổi sắc độ thương hiệu phải sửa cả hai, và sót một chỗ thì không có gì báo.

---

## 4. Chế độ sáng và tối

### 4.1 Cơ chế

Theme chọn bằng thuộc tính `data-core-color` trên `<html>`, ba giá trị `light`, `dark`, `auto`; tệp token sinh phát khối theo đúng khuôn dưới đây ([ADR-0144](../../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 1, 2). Khối rút gọn từ `src/FE/src/styles/sinh-ngu-nghia.css`. Giá trị đổi ở bảng token của [`DESIGN.md`](../../Design/DESIGN.md), không sửa tay tệp sinh.

```css
:root,
[data-core-color="light"] {       /* sáng — cũng là giá trị khi thuộc tính vắng */
  color-scheme: light;
  --core-color-bg-canvas: <giá trị sáng>;
}

[data-core-color="dark"] {        /* lựa chọn tối tường minh */
  color-scheme: dark;
  --core-color-bg-canvas: <giá trị tối>;
}

@media (prefers-color-scheme: dark) {
  [data-core-color="auto"] {      /* theo hệ điều hành — cùng khối tối */
    color-scheme: dark;
    --core-color-bg-canvas: <giá trị tối>;
  }
}
```

Ba trạng thái, không phải hai: **sáng**, **tối**, và **theo hệ điều hành** — người dùng chọn được cả ba.

**Mặc định là sáng.** Người mở ứng dụng lần đầu mà chưa từng chọn gì nhận theme sáng; ứng dụng **không** đọc cờ tối của hệ điều hành để quyết hộ. Lý do và cái giá: [`../../adr/0018-thang-trung-tinh-sang-va-theme-mac-dinh.md`](../../adr/0018-thang-trung-tinh-sang-va-theme-mac-dinh.md), [`../../Design/DESIGN.md`](../../Design/DESIGN.md) §8.

Chỉ giá trị `auto` mới đi qua câu truy vấn hệ điều hành; `light` và `dark` là lựa chọn tường minh, không đọc cờ nào. Vì vậy người chọn "sáng" trên một máy đang để chế độ tối vẫn nhận giao diện sáng. Bẫy ngược lại: giá trị ngoài ba cái trên — nhất là `system`, tên người dùng thấy ở lựa chọn và là giá trị lưu — không khớp khối nào ngoài `:root`, nên người chọn "theo hệ điều hành" nhận sáng mà không báo lỗi nào; script đặt thuộc tính phải đổi `system` thành `auto` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §3.5).

### 4.2 Ba luật đi kèm

1. **Component không được biết đang ở chế độ nào.** Không có `@media (prefers-color-scheme: dark)` trong SCSS của component. Chế độ tối được xử lý trọn vẹn ở tầng token; component chỉ đọc `var()`. Vi phạm luật này là chế độ tối rò rỉ ra khắp codebase và không ai gom lại được nữa.
2. **Bóng đổ phải khai lại, không chỉ màu.** Bóng đen trên nền tối gần như vô hình; theme tối bù bằng bề mặt sáng dần, và mỗi bậc `--shadow-*` mang giá trị riêng cho từng chế độ ([`DESIGN.md`](../../Design/DESIGN.md) §5.2).
3. **Tương phản phải đo lại ở cả hai chế độ.** Một cặp màu đạt AA ở chế độ sáng không bảo đảm gì ở chế độ tối. Xem [`15-accessibility.md`](15-accessibility.md) §4.

### 4.3 Lưu lựa chọn ở đâu

Lựa chọn chế độ là **tuỳ chọn hiển thị của một máy**, không phải dữ liệu tài khoản. Lưu ở `localStorage` là đúng chỗ, và là một trong số ít thứ được phép lưu ở đó ([`14-security.md`](14-security.md) §6).

Bẫy khi thi công: đọc `localStorage` và đặt thuộc tính `data-core-color` phải xảy ra **trước khi khung hình đầu tiên vẽ**, nếu không người dùng thấy một nháy trắng rồi mới sang tối. Đặt ở `app.config.ts` sau khi Angular khởi động đã là quá muộn — việc này thuộc về một đoạn script nhỏ chạy sớm trong tài liệu HTML gốc.

Hệ quả của mặc định sáng (§4.1): khi chưa có lựa chọn nào được lưu, thuộc tính phải mang giá trị **sáng**. Thuộc tính vắng cũng rơi về khối `:root` — sáng — nhưng script vẫn luôn đặt nó, để thuộc tính phản ánh đúng lựa chọn và không phụ thuộc vào thứ tự khối. Cách áp: [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §3.5.

---

## 5. Vì sao cấm màu literal trong style của component (luật F71)

Một mã màu — hex hay hàm màu — trong file style của component là **một bản sao của một quyết định**. Ba hệ quả, xếp theo mức độ khó phát hiện:

1. **Đổi theme sẽ sót đúng những chỗ đó.** Tìm và sửa được, nhưng lần sau lại sót lần nữa.
2. **Chế độ tối không chạm tới được.** Token đổi, hex thì không — kết quả là một mảng màu sáng nằm giữa giao diện tối.
3. **Sản phẩm thứ hai mang theo màu của sản phẩm thứ nhất.** Đây là hệ quả đắt nhất và lâu lộ nhất.

Nơi **duy nhất** được phép giữ literal là chỗ khai token toàn cục — vì ở đó literal là **định nghĩa**, không phải bản sao.

> ⚠️ Ở dự án tiền nhiệm, luật này được dọn tay hai lần và tự tái sinh cả hai lần: hex mới xuất hiện ngay ở đợt màn hình kế tiếp. Nó chỉ dừng lại khi có script kiểm. **Luật chưa có cổng chỉ còn người canh** — dòng 🕳️, cột *Ép bằng gì* ở [`../../RULES-FE.md`](../../RULES-FE.md).

---

## 6. Vì sao luật F71 bắt cả hàm màu `rgb()` / `rgba()`, không chỉ hex — và vì sao miễn trừ theo CÚ PHÁP

### 6.1 Cổng hex mù đúng một nửa bài toán

Cổng chỉ tìm `#rrggbb` sẽ bỏ lọt **cùng một quyết định màu** viết bằng thập phân. `rgba(15, 91, 215, .08)` chính là màu thương hiệu pha loãng — cùng một quyết định, cùng một bản sao, chỉ khác cách viết.

Ở dự án tiền nhiệm, chỗ nặng nhất phát hiện được là **nền của mục menu đang chọn** — thấy ở mọi màn hình, và dòng ngay bên dưới nó đã dùng `var()` cho một màu khác. Tức là **sót**, không phải chủ đích.

### 6.2 Miễn trừ theo cú pháp, tuyệt đối không theo giá trị

Dạng duy nhất được tha:

```scss
background: rgb(var(--brand-rgb) / 8%);   /* đọc token ra rồi pha alpha — HỢP LỆ */
background: rgba(15, 91, 215, .08);       /* bản sao của một quyết định — CẤM */
background: rgba(0, 0, 0, .5);            /* CẤM — xem lý do dưới */
```

**Vì sao `rgba(0, 0, 0, .5)` cũng bị cấm dù trông vô hại:** nó vẫn là một quyết định thiết kế. Độ tối của lớp phủ sau modal là thứ nhà thiết kế chọn, thứ phải đổi ở chế độ tối, và thứ sản phẩm thứ hai có thể muốn khác. Nó thuộc `Design/` như mọi màu khác — tên nó là `--color-overlay` ([`DESIGN.md`](../../Design/DESIGN.md) §2.6), không phải "đen 50%".

**Vì sao miễn trừ phải theo cú pháp:** miễn trừ theo giá trị đòi hỏi một danh sách "giá trị vô hại". Danh sách đó không có tiêu chí khách quan nào để từ chối thêm một giá trị nữa, nên nó sẽ dài ra sau mỗi lần ai đó thấy phiền — và tới lúc nào đó, cổng tha nhiều hơn bắt. Miễn trừ theo cú pháp thì khác: dạng `rgb(var(--x) / a)` **không mang giá trị màu nào**, nên nó không có gì để lệch khi đổi theme. Đó là một tiêu chí đúng vĩnh viễn, không phải một danh sách phải bảo trì.

### 6.3 Bẫy khi viết cổng này

Phải **gỡ dạng được phép ra khỏi dòng trước, rồi mới hỏi lại dòng còn lại**. Nếu chỉ loại bỏ những dòng có chứa dạng hợp lệ, một dòng vừa có `rgb(var(--x) / a)` hợp lệ vừa có một literal trần sẽ được tha nhầm nguyên dòng. Đây là bẫy đã dính thật và được phát hiện bằng canary ở dự án tiền nhiệm.

---

## 7. Token tới component — đọc thẳng trong CSS, không qua thư viện

Component dùng chung tự dựng dưới `shared/components/` đọc token bằng `var(--core-…)` ngay trong CSS của chính nó. Không có tầng ánh xạ nào giữa token và component: không preset, không lớp bí danh tới thư viện. Đổi một token thì mọi component đọc nó đổi theo, vì chỉ có một biến.

| Việc | Cơ chế |
| --- | --- |
| Tầng component được đọc | CSS của component đọc token tầng component của chính nó (`--core-<tên thư mục>-*`) và mọi token tầng ngữ nghĩa; không đọc tầng nguyên thuỷ, không đọc token tầng component của component khác ([`../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md`](../../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)) |
| Chỗ khai token | Nguyên thuỷ và ngữ nghĩa: tệp sinh `sinh-*.css` phẳng dưới `src/FE/src/styles/`, một tệp mỗi tầng, khai ở `:root` — phát từ bảng token của `DESIGN.md`, không sửa tay ([ADR-0144](../../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 1, 2; [`../../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md`](../../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 2). Tầng component không có giá trị khai: mặc định nằm ở chỗ đọc, `var(<token>, <bí danh ngữ nghĩa>)`, lấy từ partial `_token.scss` cạnh component, nạp cùng component — ghi đè ở `:root`, ở tổ tiên hay trên chính phần tử đều tới được bằng kế thừa ([`../../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md`](../../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md)). Tệp `_tp-*.scss` dưới `styles/` không còn (đọc mã 2026-11-12): `ls src/FE/src/styles/_tp-*.scss` không có tệp |
| Chế độ tối | Một cơ chế: token tầng ngữ nghĩa đổi theo `data-core-color` (§4.1); component không khai nhánh tối nào |
| Thứ tự lớp CSS | Câu khai thứ tự lớp nằm ở `sinh-lop.css`, đứng trước mọi `@layer` khác trong `styles.scss`; style của component nằm trong `core.components`, CSS của dự án hạ nguồn không lớp nên thắng Core mà không cần `!important` (ADR-0132 quyết định 10) |
| Lớp nổi | CDK, ở top layer khi trình duyệt hỗ trợ popover; thang `--core-z-*` chỉ quyết lớp trong luồng trang (ADR-0132 quyết định 11) |

Preset PrimeNG ở `core/theme/` — tầng ánh xạ token sang thư viện — gỡ cùng lô gỡ PrimeNG ngày 2026-11-10 ([`../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md`](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 9). Thư viện chuyên dụng về sau, nếu mang theming riêng, nối vào token theo ADR của ca đó.

**Hệ quả:** literal màu chỉ còn ở các tệp sinh `sinh-*.css` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §3.3). Đổi bảng màu là sửa một nơi.

### 7.1 Preset thư viện — hết áp dụng

Không còn preset nào để ghép: gói `@primeuix/themes` và `core/theme/prime-preset.ts` gỡ ngày 2026-11-10, luật F29 hết áp dụng cùng ngày. Số mục giữ để số các mục sau không đổi.

### 7.2 Thời lượng chuyển động — token theo vai, đọc thẳng trong CSS

Component đọc thời lượng và đường cong từ token chuyển động tầng ngữ nghĩa — `--core-motion-duration-*` theo vai, `--core-motion-ease-*` theo hướng — ngay trong `transition`, `animation` của chính nó; không truyền số nào từ TypeScript. Mode giảm chuyển động đổi thời lượng về 0 ngay ở tầng token, riêng `loop` chậm lại; chế độ chuyển động là tệp sinh `sinh-chuyen-dong.css` ([ADR-0139](../../adr/0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) bảng *Quyết định cũ bị đảo*, dòng ADR-0132 quyết định 12). Khối ép `0.01ms` của luật F63 không còn trong mã (đọc 2026-11-12: chuỗi `0.01ms` không xuất hiện dưới `src/FE/src`). Chọn bậc theo vai, nhịp lớp nổi neo một chủ: [`../../Design/DESIGN.md`](../../Design/DESIGN.md) §7.

✅ **CÓ THẬT** (đối chiếu 2026-11-12): token theo vai ở `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-motion-ease-enter: cubic-bezier(0, 0, 0, 1);`; mode giảm ở `src/FE/src/styles/sinh-chuyen-dong.css`, chuỗi `[data-core-motion="reduced"]`, và `loop` chậm lại ở chính tệp đó, chuỗi `--core-motion-duration-loop: var(--core-duration-1600);`.

Nếu chỉ nhớ một câu từ mục này: **hai nơi giữ cùng một giá trị thì chúng sẽ lệch nhau; việc phải làm là chọn một nơi làm nguồn, không phải cẩn thận hơn.**

---

## 8. Token và chữ

Thang chữ phải **rời rạc** — một tập cỡ có tên, không phải cỡ tuỳ ý. Lý do thực dụng: khi mọi cỡ đều hợp lệ, mỗi màn sẽ có một cỡ hơi khác, và giao diện trông "hơi lệch" ở mọi chỗ mà không ai chỉ ra được chỗ nào sai.

Ba thứ phải khai thành token, không chỉ cỡ chữ: **họ chữ**, **độ đậm**, **chiều cao dòng**. Chiều cao dòng hay bị bỏ quên nhất và lại là thứ ảnh hưởng tới cảm giác dày/thưa của cả trang.

**Font phải được tự phục vụ từ ứng dụng**, khai bằng `@font-face` trong stylesheet, trỏ tới đường dẫn tuyệt đối của tài nguyên tĩnh. Không nhúng bằng thẻ liên kết trong tài liệu HTML gốc với đường dẫn tương đối: bản build phân giải đường dẫn đó theo cấu hình build, và kết quả là bản chạy thật im lặng dùng font hệ điều hành trong khi máy dev vẫn đúng.

Kiểm bằng công cụ dev: giá trị `font-family` đã tính toán phải **thật sự** phân giải ra font đã khai, không phải font dự phòng.

---

## 9. Kiểm chứng

Đi **bằng tay** trên ứng dụng chạy thật, cả hai chế độ sáng và tối.

- [ ] Mọi token trong `Design/` có mặt trong stylesheet toàn cục, **đúng tên**
- [ ] Không token nào được thêm mà chưa có tên trong `Design/`
- [ ] Chạy bộ dò của luật F71 với đủ bảng miễn trừ ([`trien-khai/05-gate.md`](trien-khai/05-gate.md) §8.4) → dòng tổng in `màu: 0`; dạng đọc token pha alpha không bị tính
- [ ] Đổi một token màu thương hiệu → mọi component đọc nó đổi theo
- [ ] Mở lần đầu, chưa từng chọn theme, trên máy đang để chế độ tối → giao diện **sáng**
- [ ] Chọn "theo hệ điều hành" trên máy đang để chế độ tối → không mảng nào còn nền sáng
- [ ] Chọn "sáng" tường minh khi hệ điều hành đang tối → giao diện sáng thật
- [ ] Tải lại trang ở chế độ tối → **không có nháy trắng**
- [ ] `font-family` đã tính toán phân giải ra đúng font đã khai (§8)
- [ ] Tab bằng bàn phím qua một màn mẫu → thấy rõ trạng thái focus ở mọi control
- [ ] Mọi cặp màu token đạt ngưỡng tương phản AA ở **cả hai** chế độ
- [ ] Một nút và một bảng dùng chung render đúng màu token

---

## 10. §Áp dụng — Core này có gì, cố ý thiếu gì

> Hàng `✅ CÓ THẬT` đã đối chiếu với `src/` vào ngày ghi ở chính hàng đó, neo ở cột *Ghi chú*. Ý nghĩa ba ký hiệu trạng thái: [`../README.md`](../README.md) §9.

| Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- |
| Tầng ngữ nghĩa là bề mặt công khai, mã thô chỉ làm giá trị trong tệp khai token | ✅ CÓ THẬT (2026-11-16) | §3.2, [`DESIGN.md`](../../Design/DESIGN.md) §1 — mã thô nằm ở tầng nguyên thuỷ, `src/FE/src/styles/sinh-nguyen-thuy.css`, chuỗi `--core-color-neutral-0: #ffffff;`; tầng ngữ nghĩa là bí danh hay giá trị theo theme, như `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-color-bg-canvas: var(--core-color-neutral-150);`. Vế *component không viết mã thô* do cổng F71 canh |
| Bốn họ token: màu, chữ, khoảng cách, bóng và bo góc | ✅ CÓ THẬT (2026-11-12) | Màu, chữ, bo góc, bóng ở `src/FE/src/styles/sinh-ngu-nghia.css` (chuỗi `--core-color-text-link:`, `--core-typography-body-md:`, `--core-radius-container:`, `--core-elevation-raised:`); khoảng cách ở `src/FE/src/styles/sinh-nguyen-thuy.css` (chuỗi `--core-space-1:`) |
| Ba trạng thái sáng / tối / theo hệ điều hành, mặc định sáng | ✅ CÓ THẬT (2026-11-16) | §4.1 — [`../../adr/0018-thang-trung-tinh-sang-va-theme-mac-dinh.md`](../../adr/0018-thang-trung-tinh-sang-va-theme-mac-dinh.md); `src/FE/src/app/core/theme/theme.service.ts`, chuỗi `export type ThemePreference`; script sớm ở `src/FE/src/index.html`, chuỗi `t === 'dark' ? 'dark' : t === 'system' ? 'auto' : 'light'`; khối theo hệ điều hành ở `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `:root[data-core-color='auto']` |
| Component đọc token thẳng trong CSS, không qua preset thư viện | ✅ CÓ THẬT (2026-11-16) | §7 — `ls src/FE/src/app/core/theme` không có tệp preset; token tầng component đọc kèm mặc định từ partial cạnh component theo [ADR-0138](../../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md), như `src/FE/src/app/shared/components/app-shell/_token.scss`, chuỗi `$bg: var(--core-app-shell-bg`; `src/FE/src/styles/` không còn tệp `_tp-*.scss`. Preset PrimeNG gỡ cùng lô gỡ PrimeNG ngày 2026-11-10 |
| Cổng màu literal — luật F71 | ✅ CÓ THẬT (2026-11-10) | `scripts/fe-gate.sh`, chuỗi `section "F71 - `; bộ dò `scripts/fe-do-gia-tri-viet-cung.mjs` chạy trên `src/FE` với đủ bảng [`trien-khai/05-gate.md`](trien-khai/05-gate.md) §8.4 in `màu: 0`. Phần `px` của cùng luật, canary và lỗ đã biết: dòng F71 của [`../../RULES-FE.md`](../../RULES-FE.md) |
| Sinh token tự động từ nguồn Design | 🚧 ĐÃ CHỐT — ĐANG THI CÔNG | [ADR-0144](../../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 1, 2: bộ sinh CSS từ bảng token của `DESIGN.md`, kèm cổng *CSS sinh khớp bảng*; chưa thi công |
| Nhiều bộ thương hiệu trên cùng một bản build | ❌ chưa | Điều kiện: có sản phẩm thứ hai chạy chung một lần triển khai |
| Chế độ tương phản cao riêng | ❌ chưa | Điều kiện: có yêu cầu thật từ người dùng |
| Miễn trừ cổng màu theo **giá trị** | ❌ loại, không hoãn `K16` | §6.2 — miễn trừ chỉ theo cú pháp |
| `@media prefers-color-scheme` trong SCSS của component | ❌ loại, không hoãn `K17` | §4.2 — chế độ tối xử lý trọn vẹn ở tầng token |
| Đặt tên token theo giá trị màu | ❌ loại, không hoãn `K18` | §3.1 |

> Cách đọc ba ký hiệu của bảng trên — và khi nào *"FE thiếu X"* là finding: [`../README.md`](../README.md) §9.

---

## 11. Đọc tiếp

| Câu hỏi | File |
| --- | --- |
| Giá trị token cụ thể | [`../../Design/DESIGN.md`](../../Design/DESIGN.md) |
| Viết style component thế nào | [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) |
| Component dùng chung, thư viện chuyên dụng | [`05-component-library.md`](05-component-library.md) |
| Tương phản màu và ngưỡng | [`15-accessibility.md`](15-accessibility.md) |
| Cổng ép luật F71 | [`trien-khai/05-gate.md`](trien-khai/05-gate.md) §8.4, §8.5 |
