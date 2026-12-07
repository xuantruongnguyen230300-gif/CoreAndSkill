---
kind: luat
scope: core
verified: 2026-11-05
---

# 12. Biểu đồ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG** (đối chiếu 2026-11-10, chỉ bằng đọc mã: `src/FE/src/app/` chưa có component biểu đồ, `src/FE/package.json` chưa có thư viện biểu đồ, `src/FE/src/styles/` không khai token `--chart-*`). Với riêng chủ đề này còn thêm một tầng nữa: **component biểu đồ thuộc Core, nhưng KHÔNG gắn sẵn thư viện biểu đồ nào vào bundle khởi động**. Xem §2.
>
> 📖 Quyết định và ba ràng buộc: [`../../adr/0019-ba-component-nang-thuoc-core.md`](../../adr/0019-ba-component-nang-thuoc-core.md) · Spec `Chart` cũ đã rút theo TK-D8: [`../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md`](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 5 · Giá trị màu: [`../../Design/DESIGN.md`](../../Design/DESIGN.md).
>
> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG:** biểu đồ vẽ bằng Apache ECharts, bọc trong `core-chart` — [`../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md`](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md). Chưa có mã, chưa có spec `Chart` sống. File này giữ lý lẽ quanh lựa chọn đó: vì sao thư viện không vào bundle khởi động (§2), hỏi gì khi chọn hay thay thư viện (§3), và phần tiếp cận (§4).

---

## 1. Khi nào thật sự cần biểu đồ

Biểu đồ đáng có khi câu hỏi của người dùng là về **hình dạng** của dữ liệu, không về **giá trị** của nó.

| Câu hỏi của người dùng | Trả lời tốt nhất bằng |
| --- | --- |
| "Tháng này bao nhiêu đơn?" | Một con số lớn |
| "Ai chưa hoàn thành?" | Một bảng lọc được |
| "Xu hướng ba tháng qua đi lên hay xuống?" | Biểu đồ |
| "Ba nhóm này chênh nhau nhiều không?" | Biểu đồ |
| "Bản ghi số 4712 có gì?" | Một màn chi tiết |

**Ba dòng đầu và dòng cuối chiếm phần lớn nhu cầu của một hệ quản trị.** Đó là lý do màn của một Core cho hệ quản trị không cần biểu đồ, trong khi một sản phẩm phân tích thì cần ngay từ đầu.

Cạm bẫy thường gặp: đưa biểu đồ vào một màn tổng quan vì màn tổng quan "trông phải có biểu đồ". Một biểu đồ không trả lời câu hỏi nào là chỗ chiếm màn hình và tốn bảo trì.

---

## 2. Vì sao Core này CHƯA gắn thư viện biểu đồ

### 2.1 Không màn Core nào cần

Các màn Core là các route khai ở `src/FE/src/app/app.routes.ts` và các tệp `*.routes.ts` dưới `src/FE/src/app/platform/` (đối chiếu 2026-11-05). Không màn nào trong số đó có câu hỏi về hình dạng dữ liệu.

### 2.2 THƯ VIỆN biểu đồ không vào bundle khởi động

> 🔄 **Mục này đã đổi phạm vi.** Nó từng kết luận cả *nhu cầu* biểu đồ thuộc module. [`../../adr/0019-ba-component-nang-thuoc-core.md`](../../adr/0019-ba-component-nang-thuoc-core.md) lật vế đó: **component** biểu đồ thuộc Core. Hai lập luận dưới đây vẫn đứng vững, nhưng nay chúng chỉ áp cho **thư viện**, không áp cho component.

Đây là lập luận quyết định, không phải "để sau cho gọn".

Một biểu đồ luôn gắn với một câu hỏi nghiệp vụ cụ thể: xu hướng của *cái gì*, phân bố theo *tiêu chí nào*. Đó là kiến thức của module. Nếu Core **cài sẵn thư viện biểu đồ vào bundle khởi động**, hai chuyện xảy ra:

1. **Core gánh một phụ thuộc cho một tính năng nó không dùng** — mỗi lần nâng Angular lại phải kiểm tính tương thích của một thư viện không màn Core nào chạm tới ([`16-nen-tang-va-nang-cap.md`](16-nen-tang-va-nang-cap.md) §3).
2. **Mọi dự án trả giá bundle cho một tính năng phần lớn trong số đó không bật.** Nhiều dạng biểu đồ vẽ được bằng HTML/CSS và không cần thư viện nào.

**Lập luận thứ hai có thêm một vế rủi ro** — component biểu đồ dùng chung sẽ tiến hoá theo nhu cầu của module đầu tiên, mang tên gọi và đơn vị của module đó. Rủi ro đó có thật, và nó được chặn bằng một ràng buộc thay vì bằng việc không có component: [`../../adr/0019-ba-component-nang-thuoc-core.md`](../../adr/0019-ba-component-nang-thuoc-core.md) ràng buộc 3 cấm từ vựng nghiệp vụ trong ba component đó, và *Điều kiện lật* của ADR coi lần rò thứ ba là dấu hiệu phải xem lại toàn bộ quyết định.

Ở dự án tiền nhiệm, một thư viện biểu đồ được cài cho đúng một component của đúng một module. Module đó bị gỡ, và thư viện vẫn nằm trong danh sách phụ thuộc thêm một thời gian nữa — không ai dùng, vẫn phải nâng cấp.

### 2.3 Vì sao KHÔNG "cài sẵn cho tiện"

Lập luận thường gặp là: cài sẵn thì module đầu tiên khỏi phải quyết định gì. Nó sai ở ba chỗ:

| Lập luận | Vì sao không đúng |
| --- | --- |
| "Cài sẵn thì module khỏi chọn" | Chọn thư viện biểu đồ là quyết định **nên** thuộc về người biết dữ liệu sẽ vẽ. Chọn hộ từ trước là chọn mù |
| "Chỉ vài chục kilobyte" | Chi phí thật không phải bundle mà là **nâng cấp**: một phụ thuộc nữa phải kiểm tương thích ở mỗi lần nâng framework, mãi mãi |
| "Sau này chắc chắn cần" | "Chắc chắn cần" không phải là "đang cần". Ở dự án tiền nhiệm, thứ chắc chắn cần đó đã bị gỡ đi sau khi module dùng nó biến mất |

### 2.4 Điều kiện để cài THƯ VIỆN

> 🔄 **Mục này đã đổi phạm vi cùng §2.2.** Nó từng nói cả chỗ đặt *component*; [`../../adr/0019-ba-component-nang-thuoc-core.md`](../../adr/0019-ba-component-nang-thuoc-core.md) lật vế đó — component ở Core. Điều kiện dưới đây chỉ còn áp cho **thư viện**.

Thư viện đã chọn: Apache ECharts — [`../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md`](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md). Thay thư viện là thêm phụ thuộc ngoài, mỗi ca một ADR ([`../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md`](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 6); tiêu chí ở §3.

Cài khi màn **đầu tiên** cần một dạng biểu đồ mà HTML/CSS không vẽ được, và khi đó:

- Phụ thuộc được cài kèm lý do ghi ngay cạnh chỗ khai.
- **Nạp theo yêu cầu, không vào bundle khởi động** — ADR-0019 ràng buộc 1. Dự án không dùng dạng đó không tải một byte nào của nó.
- Mọi loại biểu đồ của `core-chart` vẽ bằng cùng một thư viện — ADR-0174 quyết định 1. Ô số liệu (§8) vẫn là HTML, không đi qua biểu đồ.

---

## 3. Chọn thư viện thế nào — tiêu chí, không phải tên

Lựa chọn hiện tại ở §2.4. Bảng dưới là các câu phải hỏi khi chọn hay thay thư viện, theo thứ tự này — ba câu đầu thường đã loại được phần lớn ứng viên.

| # | Câu hỏi | Vì sao hỏi trước |
| --- | --- | --- |
| 1 | `docs/Design/` đã có spec cho dạng biểu đồ đó chưa? | Có thì tự dựng theo spec như mọi component — có khi không cần thư viện nào, và không thêm một hệ theme nữa |
| 2 | Nó có bọc được sau component biểu đồ của Core không — kiểu, sự kiện, tên slot của thư viện không lọt ra ngoài? | Không bọc được thì màn phụ thuộc thẳng vào thư viện, và đổi thư viện là sửa mọi màn (ADR-0131 quyết định 6) |
| 3 | Nó nặng bao nhiêu, và có tải theo nhu cầu được không? | Biểu đồ hiếm khi ở màn đầu tiên; nó phải nằm trong lazy chunk |
| 4 | Nó nhận màu từ biến CSS được không? | Nếu phải truyền mã màu cứng thì hệ token bị chọc thủng ở đúng chỗ nhiều màu nhất |
| 5 | Vẽ bằng canvas hay SVG? | Quyết định thẳng khả năng tiếp cận — §4 |
| 6 | Nó có API kiểu TypeScript thật không? | Cấu hình biểu đồ là những object lồng nhau sâu; không có kiểu thì mọi sai sót chỉ lộ lúc chạy |

**Đừng chọn theo số ngôi sao hay theo danh sách tính năng.** Một thư viện có mọi loại biểu đồ nhưng không đọc được biến CSS sẽ khiến mọi biểu đồ trong app nằm ngoài hệ token — và đó là một khoản nợ lan ra mọi màn có biểu đồ.

---

## 4. Khả năng đọc và tiếp cận

> Đây là phần đáng đọc nhất của file này, và là phần bị bỏ qua nhiều nhất khi thêm biểu đồ.

### 4.1 Canvas không đọc được bằng trình đọc màn hình

Biểu đồ vẽ trên canvas **không có cấu trúc DOM nào** để trình đọc màn hình bám vào. Với người dùng trình đọc màn hình, một canvas là một vùng trống tuyệt đối: không đọc được trục, không đọc được điểm dữ liệu, không đọc được xu hướng.

Đây **không** phải lỗi cấu hình — đó là bản chất của canvas, và không sửa được bằng cách thêm thuộc tính lên chính phần tử canvas.

Hai lớp bù, áp cho biểu đồ mang thông tin nghiệp vụ (không cần cho biểu đồ trang trí):

**(1) Một câu tóm tắt kết luận**, không phải mô tả hình dạng. "Đường màu xanh đi lên" là vô dụng; "Doanh số tăng đều từ 62 lên 88 trong sáu tuần" là thứ người ta cần. Câu này phải được **tính từ chính dữ liệu** đang vẽ, không phải chuỗi tĩnh viết tay — hai bên lệch nhau còn tệ hơn không có gì.

**(2) Một bảng dữ liệu thay thế**, ẩn khỏi thị giác nhưng **giữ lại cho công nghệ hỗ trợ**. Phải dùng kỹ thuật ẩn đúng: ẩn bằng cách gỡ khỏi bố cục hoặc gỡ khỏi DOM thì trình đọc màn hình cũng bỏ qua, tức không bù được gì.

SVG khá hơn canvas ở điểm này (có DOM để gắn nhãn), nhưng vẫn không tự nhiên là biểu đồ đọc được — vẫn cần hai lớp bù trên.

### 4.2 Màu không được là kênh thông tin duy nhất

Khoảng một phần hai mươi nam giới có khó khăn phân biệt màu. Một biểu đồ phân biệt các đường **chỉ bằng màu** là một biểu đồ nhóm người đó không đọc được.

Bù bằng: kiểu nét khác nhau, ký hiệu điểm khác nhau, hoặc nhãn đặt trực tiếp cạnh đường thay vì chú giải ở xa. Nhãn trực tiếp thường là giải pháp tốt nhất — nó cũng làm biểu đồ dễ đọc hơn cho tất cả mọi người.

### 4.3 Bảng màu biểu đồ thuộc hệ token

Màu của biểu đồ là quyết định thiết kế như mọi màu khác, và thuộc [`../../Design/DESIGN.md`](../../Design/DESIGN.md). Chuỗi màu mặc định của thư viện gần như chắc chắn không khớp bảng màu sản phẩm, và tệ hơn: nó không đổi theo chế độ tối.

---

## 5. Bốn thứ phải làm đúng khi thật sự vẽ biểu đồ

| Việc | Sai thì sao |
| --- | --- |
| Component biểu đồ là **dumb** — nhận dữ liệu đã ánh xạ qua `input()` | Component biết `HttpClient` là component không test được và không dùng lại được ([`05-component-library.md`](05-component-library.md) §5) |
| Cập nhật bằng **đối tượng dữ liệu mới**, không sửa tại chỗ | Sửa mảng tại chỗ thì signal không phát hiện đổi và biểu đồ đứng im — không có lỗi nào được ném ra |
| **Không** bọc biểu đồ trong điều kiện chỉ để ép vẽ lại | Nó huỷ và dựng lại toàn bộ, tốn và giật. Chi phí tăng theo tần suất làm mới |
| Biểu đồ co nhỏ thì **đổi cách trình bày**, không thu nhỏ mù | Mười hai nhãn trục nhét vào màn hình điện thoại thành một dải chữ chồng lên nhau |

Về dòng cuối, ba cách xử lý theo thứ tự ưu tiên: giảm số điểm hiển thị trên màn hẹp; đổi loại biểu đồ hoặc gộp kỳ lớn hơn; và chỉ khi hai cách trên không đủ mới thêm khả năng kéo/thu phóng — vì nó thêm một phụ thuộc và thêm một thao tác người dùng phải học.

---

## 6. Chọn loại biểu đồ theo câu hỏi, không theo thẩm mỹ

Sai lầm phổ biến là chọn loại biểu đồ trước rồi nhét dữ liệu vào. Ngược lại mới đúng: câu hỏi quyết định loại.

| Câu hỏi | Loại | Bẫy |
| --- | --- | --- |
| Thay đổi theo thời gian | Đường | Nối các điểm không đều nhau về thời gian bằng đường thẳng là ngụ ý một xu hướng không có thật |
| So sánh các nhóm rời rạc | Cột | **Trục giá trị phải bắt đầu từ 0.** Cắt trục làm chênh lệch 3% trông như chênh lệch gấp đôi |
| Tỷ trọng của một tổng thể | Cột chồng hoặc thanh 100% | Biểu đồ tròn chỉ đọc được với rất ít phần; quá số đó thì không ai so được các lát bằng mắt |
| Phân bố của một tập giá trị | Cột tần suất | Chọn độ rộng nhóm khác nhau cho ra hình dạng khác hẳn — phải nói rõ đang nhóm theo gì |
| Quan hệ giữa hai đại lượng | Điểm phân tán | Không suy ra nhân quả từ hình dạng |

**Ba điều luôn phải có, bất kể loại nào:** đơn vị (phần trăm hay số tuyệt đối), phạm vi thời gian, và **thời điểm dữ liệu được cập nhật lần cuối**. Thiếu điều thứ ba, người dùng không biết mình đang nhìn số của hôm nay hay của tuần trước — và họ sẽ mặc định là hôm nay.

**Trục giá trị cắt gốc là cách bóp méo dữ liệu phổ biến nhất và ít bị nhận ra nhất.** Nếu buộc phải cắt (dữ liệu dao động trong một dải hẹp ở giá trị cao), phải đánh dấu rõ ràng rằng trục bị cắt.

---

## 7. Định dạng số trên biểu đồ

Số trên biểu đồ chịu cùng luật với số ở mọi nơi khác: **định dạng theo văn hoá đang chọn** ([`08-i18n.md`](08-i18n.md) §6). Điều này hay bị quên vì cấu hình biểu đồ nằm trong một object riêng, xa các pipe của Angular.

| Việc | Cụ thể |
| --- | --- |
| Nhãn trục và chú thích công cụ | Dùng cùng cơ chế định dạng với phần còn lại của app |
| Rút gọn số lớn | Rút gọn ở nhãn trục cho gọn, nhưng **chú thích công cụ phải hiện số đầy đủ** |
| Nhãn trục thời gian | Theo locale; và phải đổi khi người dùng đổi ngôn ngữ lúc chạy |
| Giá trị thiếu | Phân biệt "bằng 0" với "không có dữ liệu". Vẽ 0 cho một kỳ chưa có dữ liệu là báo cáo sai |

Dòng cuối là lỗi dữ liệu, không phải lỗi hiển thị — nhưng biểu đồ là nơi nó lộ ra rõ nhất, và cũng là nơi nó gây hiểu nhầm nặng nhất.

---

## 8. Ô số liệu — thứ thường được cần thay vì biểu đồ

Trước khi thêm một thư viện biểu đồ, hỏi xem thứ đang cần có phải chỉ là **một con số lớn** không. Rất thường là vậy.

Một ô số liệu gồm: nhãn, giá trị, và (tuỳ chọn) mức thay đổi so với kỳ trước. Nó dựng bằng HTML và token màu, **không cần thư viện nào**, không cần canvas, và trình đọc màn hình đọc được tự nhiên.

| Ưu điểm so với biểu đồ | Cụ thể |
| --- | --- |
| Không phụ thuộc | Không thêm gì vào bundle |
| Đọc được ngay | Người dùng không phải giải mã hình |
| Tiếp cận sẵn | Chỉ là chữ — không cần lớp bù nào ở §4.1 |
| In ra vẫn đúng | Không phụ thuộc màu |

Ba ràng buộc nếu có mức thay đổi: nói rõ **so với kỳ nào**; **không dùng riêng màu** để chỉ tăng/giảm (thêm dấu hoặc mũi tên); và cẩn thận với phần trăm thay đổi khi giá trị gốc rất nhỏ — tăng từ 1 lên 3 là "tăng 200%", một con số đúng về toán và gây hiểu nhầm về nghĩa.

Đường phát triển đúng thường là: **con số → bảng → biểu đồ**, thêm bậc sau khi bậc trước không đủ. Nhảy thẳng tới bậc cuối là cách thêm chi phí trước khi biết có cần không.

Ô số liệu là component của **module**, không của Core: nó trượt phép thử ở [`../../Design/CLAUDE.md`](../../Design/CLAUDE.md) §1, và trang chủ Core cũng không có ô nào ([`../../Design/Screens/04-trang-chu.md`](../../Design/Screens/04-trang-chu.md)).

---

## 9. Kiểm chứng — dùng khi biểu đồ đầu tiên ra đời

- [ ] Thư viện biểu đồ chỉ được import trong `shared/components/chart/`, giá trị chỉ qua `import()` động — luật F88 (ADR-0174 quyết định 12); `core/` và mọi màn không nhắc tới nó
- [ ] Biểu đồ nằm trong lazy chunk, không trong bundle khởi động
- [ ] Màu biểu đồ đến từ token, đổi theo chế độ sáng/tối
- [ ] Có câu tóm tắt kết luận, tính từ chính dữ liệu đang vẽ
- [ ] Có bảng dữ liệu thay thế, ẩn thị giác nhưng trình đọc màn hình đọc được
- [ ] Các chuỗi dữ liệu phân biệt được khi in đen trắng
- [ ] Component biểu đồ không inject service lấy dữ liệu
- [ ] Làm mới dữ liệu liên tục không làm biểu đồ dựng lại từ đầu

---

## 10. §Áp dụng — Core này có gì, cố ý thiếu gì

> Đối chiếu với `src/` ngày 2026-11-10, chỉ bằng đọc mã: không hàng nào ✅ CÓ THẬT; hàng ghi 📐 là đích đến chưa thi công — không phải nợ. Ý nghĩa ký hiệu: [`../README.md`](../README.md) §9.

| Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- |
| Cài thư viện biểu đồ, sau component biểu đồ của Core | ✅ sẽ có | Apache ECharts 6.1.0, ADR-0174 quyết định 1, 11. `grep -c echarts src/FE/package.json` ra `0` (đối chiếu 2026-11-27) |
| Component biểu đồ **thuộc Core** | ✅ sẽ có | `core-chart` ở `shared/components/chart/`, ADR-0174 quyết định 2; spec `Chart` sống do `design-expert` viết theo HIG (quyết định 14). Thuộc Core theo [`../../adr/0019-ba-component-nang-thuoc-core.md`](../../adr/0019-ba-component-nang-thuoc-core.md), **đi trước** ngưỡng hai module — cái giá ghi ở mục *Hệ quả tiêu cực* của ADR |
| Hai lớp bù tiếp cận cho biểu đồ | 📐 đích đến — chưa thi công | §4.1 — câu tóm tắt tính từ dữ liệu và bảng số liệu thay thế; spec biểu đồ khi dựng lại phải mang cả hai. Code chưa có |
| Bảng màu biểu đồ trong hệ token | ❌ chưa | Điều kiện: spec `Chart` sống — bảng màu đi cùng nó vào [`../../Design/DESIGN.md`](../../Design/DESIGN.md) (§4.3), người dùng duyệt (ADR-0174 quyết định 14). Token `--chart-*` cũ gỡ theo [`../../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md`](../../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 7; `grep -rn -e '--chart' src/FE/src` không in gì (đối chiếu 2026-11-27) |
| Kéo và thu phóng biểu đồ | ❌ chưa | Điều kiện: giảm số điểm và đổi loại biểu đồ đều không đủ (§5). Khi có, đi qua `core-chart` — ADR-0174 quyết định 9 |
| Thư viện biểu đồ trong **bundle khởi động** | ❌ loại, không hoãn `K33` | §2.2, §2.3 — nhiều dạng biểu đồ vẽ được bằng HTML/CSS, nên cài sẵn là bắt mọi dự án trả giá cho thứ phần lớn không bật. ADR-0019 ràng buộc 1 |
| Biểu đồ không trả lời câu hỏi nào | ❌ loại, không hoãn `K34` | §1 — chiếm màn hình và tốn bảo trì |
| Trục giá trị cắt gốc mà không đánh dấu | ❌ loại, không hoãn `K35` | §6 — bóp méo dữ liệu |
| Màu là kênh thông tin duy nhất | ❌ loại, không hoãn `K36` | §4.2 |

> Cách đọc ba ký hiệu của bảng trên — và khi nào *"FE thiếu X"* là finding: [`../README.md`](../README.md) §9.

---

## 11. Đọc tiếp

| Câu hỏi | File |
| --- | --- |
| Ngưỡng Nhóm A / Nhóm B | [`01-core-components.md`](01-core-components.md) §3 |
| Ranh giới Core ↔ Module | [`../../kien-truc-core-module.md`](../../kien-truc-core-module.md) §4 |
| Bọc thư viện chuyên dụng | [`05-component-library.md`](05-component-library.md) §2 |
| Bảng màu và token | [`04-design-token-system.md`](04-design-token-system.md) |
| Tiếp cận nói chung | [`15-accessibility.md`](15-accessibility.md) |
| Chi phí phụ thuộc khi nâng cấp | [`16-nen-tang-va-nang-cap.md`](16-nen-tang-va-nang-cap.md) §3 |
