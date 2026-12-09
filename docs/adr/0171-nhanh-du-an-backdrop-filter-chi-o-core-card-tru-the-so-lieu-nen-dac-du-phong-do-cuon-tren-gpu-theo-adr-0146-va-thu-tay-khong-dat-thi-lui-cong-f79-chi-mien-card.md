---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0171 — Nhánh dự án `projects/trung-tam-day-them/dev` cho `backdrop-filter` đúng ở bề mặt thẻ thường (`core-card`, trừ thẻ số liệu); khung `core-data-grid` lùi về nền đặc cùng ngày sau phép đo sớm; nền trong suốt và làm mờ chỉ trong `@supports`, nền đặc ngoài khối và khi `prefers-reduced-transparency: reduce`; kính giữ khi phép đo cuộn trên mã thật, chạy trên GPU, đạt ngưỡng của ADR-0146 quyết định 4 và người dùng thử tay đạt trên máy văn phòng yếu — không đạt thì lùi về nền đặc; cổng F79 miễn đúng thư mục `card/`, kiểm `@supports` và khối giảm trong suốt

> **Trạng thái:** Đã chấp nhận (2026-11-23) · Bổ sung bởi [ADR-0173](0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md) (2026-11-26) · Bổ sung bởi [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) (2026-11-28)
>
> **Sửa tại chỗ cùng ngày, trước khi có dòng mã kính nào:** sau phép đo sớm trên bản xem trước, người dùng cho khung lưới lùi về nền đặc theo quyết định 5, chốt phép đo chấp nhận chạy trên GPU, và thêm lượt tự thử trên máy văn phòng yếu. Quyết định 2, 4, 5, 6 và các mục kéo theo sửa theo. Số đo và lý do: hai dòng 2026-11-23 *Khung lưới lùi về nền đặc*, *Phép đo kính chạy trên GPU* ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).
>
> **Sửa tại chỗ lần hai, cùng ngày:** người dùng bỏ trang đo lưới, thêm bước kiểm *Hiệu ứng trong suốt* của Windows vào lượt thử tay, siết vế 3 của cổng F79. Dòng 2026-11-23 *Bỏ trang đo lưới* ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).
>
> **Đổi tên tệp cùng ngày, trước lần commit đầu:** tên cũ nói kính ở cả khung lưới và cổng miễn hai thư mục — cả hai đã đổi. Người dùng chốt; mọi chỗ trỏ tên cũ đã sửa theo, nội dung không đổi vì việc đổi tên.
>
> **Sửa tại chỗ lần ba, cùng ngày:** người dùng định nghĩa khung rơi ở luồng kết hợp, cách kết luận khi chạy nhiều vòng, và kết luận lượt đo trên GPU — quyết định 4, hàng trang đo của bảng chuyển tiếp. Dòng 2026-11-23 *Phép đo kính* ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).

## Bối cảnh

Ngày 2026-11-23 người dùng thay bộ màu Navy + Đồng của nhánh dự án bằng bộ Pastel của khách và duyệt bản xem trước dựng theo ảnh mẫu của khách — [ADR-0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md). Bản xem trước mang kính mờ trên thẻ — `backdrop-filter` trên mọi phần tử có lớp thẻ, kể cả khung lưới — và tự ghi đó là xung đột có chủ ý với ba luật: [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 7, [ADR-0153](0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 7 cùng hàng LW11, nền phẳng của `DESIGN.md` §5.1.

### Người dùng chốt ngày 2026-11-23

Chốt đầu, cùng bộ màu: kính mờ chỉ ở bề mặt thẻ; nền đặc dự phòng khi trình duyệt không hỗ trợ (`@supports`) và khi người dùng chọn giảm trong suốt (`prefers-reduced-transparency`); đo độ mượt khi cuộn theo ngân sách ADR-0146 trước khi coi là xong; đo không đạt thì lùi về nền đặc.

Cùng ngày, người dùng trả lời các câu kiến trúc sư hỏi — cả thảy theo đề xuất — và thêm ba chốt sau khi xem phép đo sớm:

| Câu | Người dùng chốt |
| --- | --- |
| Khung `core-data-grid` có là bề mặt thẻ | Có, mang kính; trang có lưới đo riêng; không đạt thì chỉ khung lưới lùi về nền đặc. **Sau phép đo sớm:** khung lưới lùi về nền đặc ngay, không chờ phép đo chấp nhận |
| Cách áp ngưỡng khi đo | Bản xem trước chỉ là phép thử sớm; phép đo chấp nhận chạy trên mã thật, có khung ứng dụng thật. Trang thẻ đo ở CPU 1× và 4×. Đếm khung rơi ở luồng kết hợp từ vết Chrome, ngưỡng 2 %. Thêm lượt giả lập `prefers-reduced-transparency: reduce` để kiểm nền dự phòng |
| Kết xuất khi đo chấp nhận — **sau phép đo sớm** | Trên GPU. Kết xuất phần mềm chỉ ghi lại để tham khảo. Được chạy có giao diện, hoặc bật GPU ở chế độ không giao diện (`--use-angle`, `--use-gl`). Máy vẽ bằng phần mềm — Remote Desktop, máy ảo — sẽ giật; lối thoát cho họ là bật giảm trong suốt |
| Máy yếu thật — **sau phép đo sớm** | Người dùng tự thử trên một máy văn phòng yếu thật trước khi giao khách |
| Lùi | Theo từng bề mặt, một dòng nhật ký kèm số đo |
| Cổng F79 | Miễn đúng thư mục bề mặt, kèm kiểm `@supports` và khối `prefers-reduced-transparency`. Khung lưới lùi thì chỉ còn `card/` |
| Tên token | Không dùng `glass`, `liquid`, `material`, `vibrancy` |
| Một ADR hay hai | Hai: ADR-0170 giữ bộ màu, ADR này giữ kính |
| Quan hệ với ADR-0146, ADR-0153 | *Tạm hoãn một phần* |
| Thẻ số liệu | Bỏ làm mờ, chỉ giữ nền chuyển sắc |
| Trang đo chấp nhận | Trang chỉ có ở bản dev, nằm trong khung ứng dụng, gỡ khỏi bản production như `/trung-bay` (F68); thêm tuyến vào `app.routes.ts`, tức chạm Core. **Sau khi khung lưới lùi:** bỏ trang đo lưới, chỉ còn trang đo thẻ `/trung-bay/do-the` |
| Lối thoát của máy vẽ bằng phần mềm | Lượt thử tay kiểm luôn: tắt *Hiệu ứng trong suốt* của Windows, xem thẻ có về nền đặc không |
| Cổng F79, vế khối giảm trong suốt | Khối `@media` chứa `not` không được tính là khối tắt kính |
| Cách gắn tuyến đo | Trang đặt dưới `platform/trung-bay/`; tệp tuyến trưng bày xuất thêm một mảng thứ hai, `app.routes.ts` trải mảng đó vào nhánh khung; bản production xuất cả hai mảng rỗng |

### Cái gì đổi so với lập luận cũ

- ADR-0146 quyết định 7 cấm `backdrop-filter` ở mọi nơi vì ba lẽ: nền làm mờ đắt nhất khi nó chồng lên một vùng đang cuộn; một luật theo phạm vi phải xác định *phần tử nào chồng lên vùng cuộn*, khó kiểm và dễ lách; Core hôm đó không chỗ nào cần.
  - Lẽ thứ ba hết đúng trên nhánh này: người dùng cần kính ở thẻ.
  - Lẽ thứ hai nhẹ đi: bề mặt thẻ nằm **dưới** nội dung của nó, không chồng lên vùng cuộn nào, nên phạm vi khoanh được theo thư mục component mà không phải đọc cây phần tử.
  - Lẽ thứ nhất vẫn đúng một nửa: khi trang cuộn, thẻ trượt trên nền trang trí và mỗi khung phải làm mờ lại. Vì vậy có điều kiện đo. Phép đo sớm xác nhận lẽ này ở khung lưới — kính nằm ngay dưới vùng cuộn của chính nó.
- ADR-0146 mục *Rút lui nếu sai*, bước 3, đòi ADR đổi quyết định 7 *kèm số đo khung với nền mờ trên lưới*. ADR này có số đo sớm trên bản xem trước, chưa có số đo trên mã thật; điều kiện của quyết định 4 thay chỗ số đo đó. Lệch thủ tục này ghi ở *Tiêu cực*.
- ADR-0153 quyết định 7 bỏ vật liệu kính với lý do thuộc nhóm `hieu-nang`, trỏ ADR-0146. Cùng lý do, cùng điều kiện.

### Đọc hiện trạng ngày 2026-11-23

| Đo gì | Kết quả |
| --- | --- |
| Phép đo sớm trên bản xem trước — `test-engineer`, số người dùng đã xem | Lưới 100 dòng có kính, CPU 4×, GPU: rơi khoảng 40 khung; cùng ô, nền đặc: 6–7 khung. Kết xuất phần mềm: kính trượt mọi ô. GPU, CPU 1×: đạt mọi ô |
| `backdrop-filter` trong FE | `node scripts/fe-do-gia-tri-viet-cung.mjs --goc src/FE --chi backdrop-filter` in `backdrop-filter: 0`, thoát 0 |
| Cổng F79 không có miễn trừ | `scripts/fe-gate.sh`, chuỗi `F79_OUT=$(node "$F79_BO_DO" --goc "$FE" --chi backdrop-filter 2>&1)`; bộ dò `scripts/fe-do-gia-tri-viet-cung.mjs`, chuỗi `if (v !== 'backdrop-filter') die(` |
| Nền thẻ và khung lưới | `src/FE/src/app/shared/components/card/_token.scss`, chuỗi `$bg: var(--core-card-bg, var(--core-color-bg-surface));`; `src/FE/src/app/shared/components/data-grid/_token.scss`, chuỗi `$bg: var(--core-data-grid-bg, var(--core-color-bg-surface));` |
| Thẻ số liệu trong mã | Thư mục `card/` chứa hai component: `src/FE/src/app/shared/components/card/src/card.ts`, chuỗi `selector: 'core-card',` và chuỗi `selector: 'core-stat',`. `core-stat` là khối nội dung đặt trong `core-card`, không có nền riêng: `src/FE/src/app/modules/trung-tam/reports/components/report-summary/report-summary.component.html`, chuỗi `<core-card [state]="state()">` liền trên `<core-stat` |
| Bộ đo cuộn | `src/FE/e2e/hieu-nang/luoi.hieu-nang.ts`, chuỗi `Emulation.setCPUThrottlingRate`; khung đo bằng khoảng `requestAnimationFrame`. Chạy không giao diện: `grep -n 'headless' src/FE/playwright.hieu-nang.config.ts` không in gì — Playwright mặc định không giao diện |
| Trang trưng bày nằm ngoài khung ứng dụng | `src/FE/src/app/app.routes.ts`, chuỗi `...TRUNG_BAY_ROUTES,` đứng trước nhánh nạp `ShellComponent` |
| Truy vấn giảm trong suốt | `grep -rn 'prefers-reduced-transparency' src/FE/src` không in gì |

## Quyết định

1. **Người dùng chốt: mọi thứ ở ADR này chỉ sống trên nhánh `projects/trung-tam-day-them/dev`, không gộp về `main`** — cùng chế độ ADR-0170 quyết định 1. `main` giữ cổng F79 không miễn trừ. Trên nhánh, luật 1 của [ADR-0016](0016-phan-phoi-core-bang-clone.md) tạm hoãn cho đúng các tệp Core kể ở hàng đầu bảng *Tiêu cực*.

2. **Người dùng chốt bề mặt mang kính: phần tử chủ của `core-card`, trừ thẻ số liệu.**
   - **Khung `core-data-grid` lùi về nền đặc ngày 2026-11-23**, theo quyết định 5, trước phép đo chấp nhận: phép đo sớm cho kính trên lưới trượt xa ngưỡng — bảng *Bối cảnh*. Khung lưới, đầu bảng dính, cột ghim giữ nền đặc như hôm nay.
   - **Thẻ số liệu không làm mờ**, chỉ giữ nền chuyển sắc của ADR-0170. Trong mã, thẻ số liệu là một `core-card` chứa `core-stat`. Spec Card nhận ra nó thế nào mà không thêm input (ADR-0170 quyết định 5): `design-expert` đề xuất, người dùng duyệt.
   - **Không mang `backdrop-filter`:** thanh bên, thanh trên, lớp nổi — hộp thoại, lớp che, menu, popover, toast, tooltip —, ô nhập, khung lưới. Trong thẻ, không phần tử con nào mang `backdrop-filter` riêng.

3. **Người dùng chốt nền đặc dự phòng ở hai ca; khuôn khai báo theo đó.**
   1. Nền của bề mặt nằm ngoài mọi `@supports` là nền đặc.
   2. Nền trong suốt và `backdrop-filter` chỉ đứng trong khối `@supports` hỏi `backdrop-filter`, dạng thường hay dạng `-webkit-`.
   3. Cùng tệp có khối `@media (prefers-reduced-transparency: reduce)` đặt `backdrop-filter: none` và nền đặc.
   - Không `mix-blend-mode` (ADR-0153 quyết định 7).
   - Bán kính làm mờ, độ bão hoà, nền trong suốt là token ở `DESIGN.md` §12 ([ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 1–4). **Người dùng chốt:** tên token, lớp, component không mang `glass`, `liquid`, `material`, `vibrancy` — cách đọc chữ *tên vật liệu của Apple* ở ADR-0153 quyết định 8.
   - Bóng của bề mặt kính, kể cả viền sáng vẽ bằng bóng trong, tối đa hai lớp (ADR-0146 quyết định 8).
   - Trình duyệt không hiểu `prefers-reduced-transparency` bỏ qua khối ở bước 3: người dùng trên trình duyệt đó vẫn thấy kính. Trình duyệt nào, hệ điều hành nào truyền cài đặt giảm trong suốt sang truy vấn này: chưa kiểm.

4. **Người dùng chốt điều kiện chấp nhận: đúng ngưỡng cuộn của ADR-0146 quyết định 4, không ngưỡng mới.**
   - **Ngưỡng:** khung trung vị tối đa 17 ms; p95 tối đa 33,4 ms; số khung rơi tối đa 2 % số khung của một màn 60 Hz trong ba giây. Ba lần, lấy trung vị (quyết định 5). Cuộn tạo bằng bánh xe chuột theo [ADR-0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md) quyết định 2.
   - **Bản xem trước là phép thử sớm.** Bề mặt nào không đạt ở đó thì lùi trước khi thi công — khung lưới đã lùi theo đường này. **Phép đo chấp nhận chạy trên mã thật, trong khung ứng dụng thật** — thanh bên, thanh trên, nền trang trí —, vì chi phí làm mờ phụ thuộc thứ nằm sau bề mặt.
   - **Chạy trên GPU — người dùng chốt.** Phép đo chấp nhận chạy có giao diện, hoặc không giao diện với GPU bật (`--use-angle`, `--use-gl`). Kết xuất phần mềm chỉ ghi lại để tham khảo, không quyết đạt hay không. Mỗi lượt ghi chế độ kết xuất.
     - Đây là nới **cách chạy** của bộ đo ở ADR-0146 quyết định 11, cho riêng phép đo kính. Quyết định 11 không ghi chế độ hiển thị; số đo nền của ADR-0146 chạy không giao diện, và cấu hình bộ đo hôm nay chạy không giao diện theo mặc định của Playwright — bảng *Bối cảnh*. F82 giữ cách chạy của nó.
   - **Trang đo — người dùng chốt:** chỉ có ở bản dev, nằm trong nhánh khung ứng dụng của `src/FE/src/app/app.routes.ts`, gỡ khỏi bản production theo cùng khuôn của `/trung-bay` (F68).
     - **Một trang — trang thẻ `/trung-bay/do-the`:** đủ thẻ thường và thẻ số liệu để cuộn liên tục suốt phép đo — cách tạo cuộn của ADR-0151 đi 40 bước 50 px, tức 2.000 px, rồi mới quay chiều. Đạt ở CPU 1× và CPU 4×.
     - **Không trang đo lưới — người dùng chốt:** khung lưới đã lùi về nền đặc, nên không còn kính trên lưới để đo.
     - F82 giữ trang trưng bày hiện có, không đổi.
     - Trang nằm dưới `authGuard` của khung ứng dụng như mọi màn trong khung; phép đo vào trang theo đường đăng nhập của lưới giao diện.
     - **Cách gắn — người dùng chốt:** trang đặt dưới `platform/trung-bay/`. Tệp tuyến của trang trưng bày xuất thêm một mảng thứ hai — tuyến của trang đo; đường dẫn mang chuỗi `trung-bay`, nên lệnh kiểm 1 của ADR-0131 phủ luôn nó —, và `app.routes.ts` trải mảng đó vào `children` của nhánh khung. Bản production của tệp tuyến — tệp thay qua `fileReplacements` của F68 — xuất cả hai mảng rỗng. Tệp tuyến trưng bày vẫn là tệp duy nhất trỏ vào `platform/trung-bay/`; miễn trừ chữ thẳng của F8 cho thư mục đó phủ luôn trang đo. Dòng F68 ở [`../RULES-FE.md`](../RULES-FE.md) mang vế mảng thứ hai.
   - **Khung rơi đếm cả ở luồng kết hợp**, từ vết Chrome của chính lượt đo, cùng ngưỡng 2 % — tối đa 3 trong 180 khung: khoảng `requestAnimationFrame` không thấy giật ở luồng đó, mà làm mờ tốn ở đó.
     - **Khung rơi ở luồng kết hợp — người dùng chốt:** sự kiện `PipelineReporter` mang trạng thái `STATE_DROPPED`, đúng thứ DevTools gọi *dropped*. `STATE_PRESENTED_PARTIAL` — luồng kết hợp đã trình, thiếu phần cập nhật của luồng chính — không tính. Trạng thái ngoài các trạng thái bộ đo biết — `STATE_NO_UPDATE_DESIRED`, `STATE_PRESENTED_ALL`, `STATE_PRESENTED_PARTIAL`, `STATE_DROPPED` — cũng tính là rơi: Chrome đổi tên trạng thái thì phép đo đỏ, không xanh rỗng.
     - **Nhiều vòng — người dùng chốt:** một vòng là một lần chạy đủ các ô của bộ đo — kính và giảm trong suốt, mỗi thứ ở CPU 1× và 4× —, mỗi ô ba lượt lấy trung vị như trên; chạy nhiều vòng thì kết luận theo trung vị các vòng.
     - **Bộ đo**, đối chiếu 2026-11-23: `src/FE/playwright.do-kinh.config.ts` và `src/FE/e2e/hieu-nang/the.do-kinh.ts`. Số quyết của luồng kết hợp là trường `khungRoi` mà hàm `export function demKhungKetHop(` trả; số tính thêm `STATE_PRESENTED_PARTIAL` là `khungRoiNghiemNgat`, chỉ ghi cạnh. Vòng cuối còn lưu không gặp trạng thái lạ nào. Chạy lại: trong `src/FE`, `npx playwright test -c playwright.do-kinh.config.ts`.
     - **Lượt đo 2026-11-23 — người dùng kết luận kính đạt phép đo chấp nhận, giữ kính.** GPU thật — ANGLE D3D11, Intel UHD 630 —, trang đo thẻ, 1440×860, theme sáng; máy đang chạy ứng dụng khác nên số có nhiễu. Theo báo cáo của `test-engineer`: kính ở CPU 1× đạt mọi vòng; giảm trong suốt đạt ở CPU 1× và 4×; kính ở CPU 4× sát ngưỡng — 4 trong 6 vòng đạt, vòng trượt rơi 5 trong 180 khung, nên trung vị các vòng đạt; số rAF đạt ở 5 trong 6 vòng; tính thêm `STATE_PRESENTED_PARTIAL` thì mọi vòng trượt. Số từng vòng không nằm trong repo: thư mục `test-results/` bị `src/FE/.gitignore` bỏ qua, tệp kết quả chỉ giữ vòng chạy cuối. Lượt thử tay trên máy văn phòng yếu ở dưới là cửa quyết cuối.
   - **Lượt giả lập `prefers-reduced-transparency: reduce` qua CDP** chạy ở mỗi ô: kiểm nền dự phòng — `backdrop-filter` đã tính là `none`, nền đã tính của bề mặt có alpha 1. Ô mà lượt này cũng không đạt thì ghi cả hai số và không tính cho kính.
   - Chỉ máy dev, như F82 (ADR-0146 quyết định 11).
   - **Người dùng tự thử trên một máy văn phòng yếu thật trước khi giao khách — người dùng chốt.** Phép đo chấp nhận đạt mà lượt thử này thấy giật thì kính không đạt.
     - **Một bước của lượt thử — người dùng chốt:** tắt *Hiệu ứng trong suốt* của Windows rồi xem thẻ có về nền đặc không. Đây là phép kiểm duy nhất cho lối thoát của máy vẽ bằng phần mềm — *Tiêu cực*.
     - **Thẻ không về nền đặc** thì lối thoát đó không có thật trên trình duyệt ấy: cần một quyết định riêng, người dùng chốt. ADR này không chọn trước cách thay.
   - Tới lúc phép đo chấp nhận đạt và lượt thử tay đạt, kính mang nhãn `🚧` ở mọi tệp nhắc nó.

5. **Người dùng chốt: bề mặt nào không đạt thì riêng bề mặt đó lùi về nền đặc.** Lùi một bề mặt:
   1. Gỡ khối `@supports` kính và khối giảm trong suốt khỏi tệp style của bề mặt đó; nền đặc ngoài khối đã là nền của nó. Bề mặt chưa có mã kính thì bước này không có gì để gỡ.
   2. Gỡ thư mục của nó khỏi danh sách miễn của cổng F79.
   3. Một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md), kèm số đo.
   4. Token làm mờ không còn nơi đọc thì `design-expert` gỡ khỏi §12.

   Khung lưới đã lùi theo đường này ngày 2026-11-23. Bề mặt còn lại — thẻ — lùi thì phần hoãn của ADR-0146, ADR-0153 hết chỗ dùng: một ADR mới ghi `Hết hoãn` cho hai ADR đó ([`README.md`](README.md) §5.1).

6. **Người dùng chốt: cổng F79 trên nhánh miễn đúng thư mục `card/` của `shared/components/`, kèm kiểm `@supports` và khối giảm trong suốt.**
   - Chỉ tệp `*.scss`, `*.css` dưới thư mục đó được miễn; `*.ts`, `*.html` trong đó vẫn đỏ. Ngoài thư mục, hành vi hôm nay giữ — kể cả `data-grid/`, nơi khung lưới đã lùi.
   - Đặc tả — đầu vào, ba vế, canary: [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.17. Câu luật: dòng F79 ở [`../RULES-FE.md`](../RULES-FE.md).
   - Cổng sửa **trước** khai báo kính đầu tiên vào mã: hôm nay nó đỏ với mọi khai báo, kể cả trong `card/`.
   - Cổng không thấy: phần tử nào trong thư mục mang kính — phần tử chủ, phần tử con hay thẻ số liệu —, nền ngoài `@supports` có đục không. Review canh phần đầu; lượt giả lập giảm trong suốt của quyết định 4 canh phần sau.
   - Lệnh P4 của ADR-0153 trên nhánh: PASS khi chỉ in dòng `backdrop-filter` dưới `card/`, không dòng `mix-blend-mode` nào.

7. **Gộp `main` vào nhánh:** section F79, bộ dò, canary F79, bộ đo hiệu năng vào danh sách chỗ xung đột của [ADR-0165](0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) quyết định 6. Giải bằng cách giữ miễn trừ của nhánh, rồi áp phần sửa của `main` lên trên.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Thẻ nền đặc, không kính

Đây là phương án đơn giản nhất.

**Được:** ADR-0146, ADR-0153, cổng F79 không đổi; tương phản chữ trên thẻ là một cặp màu cố định; không phép đo nào.

**Mất:** hình khác ảnh mẫu ở chỗ khách nhìn thấy nhiều nhất.

**Vì sao loại:** người dùng chốt kính. Đây là đích lùi của quyết định 5.

### Phương án B — Nền trong suốt nhưng không làm mờ

**Được:** không chi phí làm mờ, không đổi F79. Nền trang trí là gradient mềm, nên khác biệt với kính chủ yếu ở mép khối tròn nằm sau thẻ.

**Mất:** mép khối tròn và mọi thứ sau thẻ hiện rõ qua thẻ; tương phản vẫn phụ thuộc nền sau thẻ như kính.

**Vì sao loại:** người dùng chốt làm mờ thật. Chọn nó thay nền đặc khi phép đo không đạt là một quyết định mới của người dùng.

### Phương án C — Khung lưới mang kính, như bản xem trước

**Được:** màn danh sách giống bản xem trước.

**Mất:** kính nằm ngay dưới vùng cuộn của lưới; cột ghim, đầu bảng dính phải gần đặc trên nền trong suốt; bản xem trước còn lỗi nội dung lộ dưới cột ghim khi cuộn ngang. Phép đo sớm: ở CPU 4× trên GPU, lưới 100 dòng có kính rơi khoảng 40 khung, nền đặc 6–7.

**Vì sao loại:** người dùng chốt lúc đầu, rồi cho khung lưới lùi về nền đặc cùng ngày sau phép đo sớm.

### Phương án D — Thẻ số liệu cũng mang kính

**Được:** đúng bản xem trước.

**Mất:** bản xem trước phủ dải màu độ mờ 0,9 lên nền kính của thẻ số liệu, nên làm mờ gần như không thấy mà chi phí vẫn đủ.

**Vì sao loại:** người dùng chốt bỏ.

### Phương án E — Kính cả ở lớp điều hướng và lớp nổi, như Liquid Glass của HIG

**Mất:** thanh trên, thanh công cụ, lớp phủ hộp thoại chồng lên vùng cuộn — chỗ đắt nhất của ADR-0146 quyết định 7.

**Vì sao loại:** người dùng khoanh kính ở bề mặt thẻ.

### Phương án F — Kính giả bằng một bản nền trang trí đã làm mờ sẵn, gắn theo khung nhìn

**Được:** không `backdrop-filter`.

**Mất:** nền trang trí phải vẽ hai bản, giữ khớp nhau. Nền gắn theo khung nhìn có thể đẩy việc cuộn về luồng chính trên Chromium — chưa đo.

**Vì sao loại:** một nội dung hai bản; chi phí không rõ hơn chi phí của kính thật.

### Phương án G — Cổng F79 miễn theo cú pháp ở mọi nơi: có `@supports` và khối giảm trong suốt thì cho

**Được:** không danh sách thư mục.

**Mất:** cổng thôi trả lời câu *ở đâu* — đúng câu người dùng khoanh.

**Vì sao loại:** người dùng chốt miễn theo thư mục.

### Phương án H — Bỏ cổng F79 trên nhánh, review canh

**Mất:** chỗ kính dễ lan tới nhất — đầu bảng dính, thanh công cụ — là chỗ đắt nhất, và review không chạy ở mọi lượt.

**Vì sao loại:** người dùng chốt miễn theo thư mục.

### Phương án I — Đo kính trên trang trưng bày hiện có, ngoài khung ứng dụng

**Được:** không tuyến mới, không chạm `app.routes.ts`.

**Mất:** không thanh bên, thanh trên, nền trang trí — thứ nằm sau bề mặt kính, quyết chi phí làm mờ.

**Vì sao loại:** người dùng chốt đo trong khung ứng dụng thật.

### Phương án J — Đo trên màn thật: trang chủ, một màn danh sách

**Được:** không trang đo riêng.

**Mất:** trang chủ có thể không đủ cao cho 2.000 px cuộn một chiều; màn danh sách kéo theo dữ liệu, quyền, bộ lọc của nghiệp vụ, và đổi theo nghiệp vụ.

**Vì sao loại:** người dùng chốt trang đo chỉ-dev.

### Phương án K — Trang đo ở thư mục và tệp tuyến riêng, thêm một dòng `fileReplacements`

**Được:** trang đo tách khỏi trang trưng bày.

**Mất:** F68 mở thêm một tệp tuyến, một thư mục; F8 thêm một miễn trừ chữ thẳng, hoặc chữ trên trang đo phải qua khoá dịch.

**Vì sao loại:** người dùng chọn gắn vào tệp tuyến trưng bày.

### Phương án L — Tính cả kết xuất phần mềm khi kết luận

Đề xuất đầu của kiến trúc sư: đạt trên kết xuất phần mềm thì tính đạt, không đạt thì đo lại có GPU.

**Được:** một lượt đạt trên phần mềm chứng minh được cả máy không có GPU dùng được.

**Mất:** phép đo sớm cho kính trượt mọi ô trên kết xuất phần mềm — theo cách này, kính không bao giờ đạt nếu không đo lại.

**Vì sao loại:** người dùng chốt GPU làm chuẩn, nhận rủi ro của máy vẽ bằng phần mềm.

### Phương án M — Giữ trang đo lưới trong khung ứng dụng

**Được:** đo cái giá của nền trang trí và thanh bên chuyển sắc lên lưới trong khung thật.

**Mất:** một trang đo phải giữ theo component; cái giá đó thuộc bộ màu của ADR-0170, không thuộc kính.

**Vì sao loại:** khung lưới không còn kính; người dùng bỏ trang này. F82 vẫn đo lưới trên trang trưng bày.

## Hệ quả

### Tích cực

- Thẻ thường gần hình ảnh mẫu; thẻ số liệu và khung lưới không trả chi phí làm mờ.
- Hai đường dự phòng; người chọn giảm trong suốt thấy nền đặc.
- Cổng biết đúng chỗ được có kính; chỗ khác đỏ như hôm nay.
- Kính chỉ giữ khi đạt đúng ngân sách cuộn đang có; khung lưới đã lùi riêng mà không kéo thẻ theo.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Nhánh lệch `main` thêm trong vùng Core** | Tệp style của `card/`; `src/FE/src/app/app.routes.ts`, tệp tuyến và trang đo thẻ; section F79, bộ dò, canary F79, bộ đo hiệu năng; dòng F79, F68 ở `RULES-FE.md`; hàng F79 ở §3.1 và mục §8.17 của `05-gate.md`. Mỗi lần gộp `main` vào nhánh là xung đột ở đó |
| **Máy vẽ bằng phần mềm sẽ giật** | Máy dùng qua Remote Desktop, máy ảo, máy không có GPU dùng được: phép đo sớm cho kính trượt mọi ô trên kết xuất phần mềm. Lối thoát người dùng chốt là bật giảm trong suốt — chỉ có thật khi trình duyệt của máy đó truyền cài đặt hệ điều hành sang `prefers-reduced-transparency`, điều chưa kiểm — lượt thử tay của quyết định 4 kiểm. Không có thì người dùng máy đó không có cách tắt kính, tới khi có quyết định riêng |
| **Phép đo chấp nhận phụ thuộc GPU của máy dev** | Số trên GPU máy dev không nói gì về GPU tích hợp cũ; CPU chậm 4 lần không làm chậm GPU. Lượt thử tay của người dùng là phép kiểm duy nhất trên máy yếu |
| **Màn danh sách khác bản xem trước** | Khung lưới nền đặc nằm giữa trang có thẻ kính |
| **Tương phản chữ trên thẻ kính phụ thuộc thứ nằm sau** | §12.6 không còn một cặp cố định cho chữ trên thẻ kính: phải tính ở điểm bất lợi nhất của nền trang trí có thể nằm sau, cả hai chế độ, cả bản dự phòng đặc. Nền trang trí đổi là tính lại. axe tính trên màu nền đã tính của phần tử, không tính được nền làm mờ phía sau — luật F56 trên thẻ kính chỉ còn kiểm một phần |
| **Hai hình cho một ứng dụng** | Kính và nền đặc dự phòng phải cùng đạt tương phản, cùng được duyệt. Ảnh chụp so sánh của test component đổi; làm mờ có thể vẽ khác nhau giữa GPU và kết xuất phần mềm, nên ảnh mốc có thể chập chờn |
| **Tuyến chỉ-dev trong khung ứng dụng** | Thêm một chỗ F68 phải canh: cơ chế gỡ khỏi production hỏng thì trang đo — có dữ liệu giả, sau `authGuard` — lên bản production. F68 hôm nay chỉ có review canh. Tệp tuyến trưng bày phục vụ hai chỗ gắn, ngoài khung và trong khung; quên mảng thứ hai ở bản production thì build gãy vì thiếu tên xuất — lỗi lộ ra, không lọt im lặng (suy ra từ cách biên dịch, chưa thử) |
| **Cổng chỉ khoanh thư mục** | Kính trên phần tử con hay trên thẻ số liệu — cùng thư mục `card/` — cổng không thấy; review phải đọc |
| **Bộ dò phức tạp hơn** | Phép bóc khối lồng nhau thêm một chỗ có thể hỏng mà trông như sạch; canary phải phủ |
| **Lệch thủ tục của ADR-0146** | Bước 3 mục *Rút lui nếu sai* của ADR-0146 đòi số đo khung đi cùng ADR đổi quyết định 7. ADR này có số đo sớm trên bản xem trước, chưa có số trên mã thật; tới lúc đo, kính trong mã là kính chưa được chứng minh |
| **Số ADR chỉ có trên nhánh** | Như ADR-0165: `main` sẽ dùng lại số 0171 |

### Dấu hiệu quyết định này bắt đầu sai

- Lượt thử tay trên máy văn phòng yếu thấy giật dù phép đo trên GPU đạt.
- Người dùng hay khách báo giật trên máy dùng qua Remote Desktop, và tắt *Hiệu ứng trong suốt* không làm thẻ về nền đặc.
- §12.6 không tìm được nền trong suốt nào cho chữ phụ đạt 4,5:1 trên điểm bất lợi nhất của nền trang trí, trừ khi nền gần như đục — kính hết lý do tồn tại.
- Có đề nghị thêm thư mục vào miễn trừ F79 — kính đang lan.

Phép đo không đạt không phải dấu hiệu quyết định sai: lùi về nền đặc là một phần của quyết định.

### Rút lui nếu sai

1. **Thẻ không đạt phép đo chấp nhận hay lượt thử tay, hoặc người dùng bỏ kính:** quyết định 5 cho thẻ; section F79 về không miễn trừ — gỡ tham số khỏi section; phần đọc tham số của bộ dò giữ hay gỡ đều vô hại —; ADR mới ghi `Hết hoãn` cho ADR-0146, ADR-0153.

Không bước nào chạm database, hợp đồng API hay dữ liệu. Chi phí: một lượt `frontend-expert`, một lượt `design-expert`, một dòng nhật ký và một ADR ngắn.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Có thật:** người dùng chốt hình theo ảnh mẫu của khách. **Đã đo sớm** trên bản xem trước — bảng *Bối cảnh*: khung lưới trượt, đã lùi. **Chưa đo:** kính ở thẻ trên mã thật, trên GPU — điều kiện ở quyết định 4; máy văn phòng yếu — người dùng tự thử; tương phản chữ trên thẻ kính ở điểm bất lợi nhất; trình duyệt nào truyền cài đặt giảm trong suốt |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — nền đặc — đủ về kỹ thuật, không đủ về hình người dùng chốt; giữ làm đích lùi. B — trong suốt không làm mờ — rẻ hơn, người dùng chọn làm mờ thật |
| 3 | Chi phí vận hành thêm | Phép đo kính chạy lại trên GPU mỗi lượt chạm thẻ, khung ứng dụng hay nền trang trí; trang đo chỉ-dev phải giữ theo các component; miễn trừ F79 thêm một chỗ xung đột mỗi lần gộp `main`; §12.6 tính hai bản cho chữ trên thẻ kính. Không phụ thuộc, không hạ tầng mới |
| 4 | Ai bảo trì | `design-expert`: token, §12.6, spec Card. `frontend-expert`: khối kính, section F79, bộ dò. `test-engineer`: canary F79, trang đo, phép đo kính. Người dùng: thử tay trên máy văn phòng yếu, lệnh gộp |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai*; một bề mặt lùi bằng một dòng nhật ký, bề mặt cuối lùi thì thêm một ADR ngắn |
| 6 | Có buộc Core biết nghiệp vụ không | Không: kính là trình bày. Nhưng Core trên nhánh mang thêm giá trị chỉ đúng cho một dự án — người dùng nhận như ở ADR-0165. Số module cần kính: không — kính vào Core của nhánh vì người dùng chốt, không vì ngưỡng của [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2 |

## ADR cũ — phần nào còn hiệu lực

Mọi quan hệ dưới đây chỉ đúng trên nhánh này; trên `main` các ADR đó giữ nguyên.

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) | Tạm hoãn một phần | **Hoãn:** quyết định 7 vế *ở bất kỳ đâu*, cho bề mặt thẻ của quyết định 2 ở đây, dưới điều kiện của quyết định 4, 5; dòng `backdrop-filter` của bảng *Luật sinh ra* theo đó. **Nới cho riêng phép đo kính:** cách chạy của bộ đo ở quyết định 11 — chạy trên GPU, có giao diện hay không giao diện có bật GPU; kết xuất phần mềm chỉ để tham khảo. **Còn:** quyết định 1–6, 8–13 — ngưỡng cuộn của quyết định 4 là điều kiện chấp nhận kính; quyết định 11 nguyên vẹn cho F82; quyết định 7 ở mọi chỗ khác, kể cả khung lưới, thẻ số liệu, phần tử con trong thẻ |
| [0153](0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) | Tạm hoãn một phần | **Hoãn:** quyết định 7 vế *làm mờ*, cho bề mặt thẻ; hàng LW11 vế *không `backdrop-filter`*, theo đó; điều kiện PASS *không in dòng nào* của lệnh P4 — đổi như quyết định 6 ở đây. **Còn:** quyết định 7 vế *vibrancy* — không `mix-blend-mode` — và vế lớp điều khiển, điều hướng không làm mờ, nền đục; quyết định 8, với cách đọc tên token ở quyết định 3; mọi quyết định khác |
| [0016](0016-phan-phoi-core-bang-clone.md) | Tạm hoãn một phần | **Hoãn:** luật 1 cho các tệp Core kể ở hàng đầu bảng *Tiêu cực*. **Còn:** mọi phần khác; phần hoãn của ADR-0165, ADR-0167, ADR-0168, ADR-0170 giữ nguyên |
| [0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md) | Không đổi | Cách tạo cuộn và ma trận cổng cuộn của lưới |
| [0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) | Cùng đợt | Bộ màu, nền trang trí, thẻ số liệu chuyển sắc — nền mà kính nằm trên |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo đọc 2026-11-23, trong lúc `design-expert` sửa `DESIGN.md` song song. **Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0146, 0153, 0016, ba dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md), dòng F79, F68 ở [`../RULES-FE.md`](../RULES-FE.md), hàng F79 ở §3.1 và mục §8.17 của [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| `DESIGN.md` còn nền phẳng, không `backdrop-filter`: `docs/Design/DESIGN.md:245`, `docs/Design/DESIGN.md:360`; LW11: `docs/Design/DESIGN.md:45`; hàng `materials` của bảng dịch: `docs/Design/DESIGN.md:84`. Token làm mờ đã thêm, trỏ ADR-0170, ghi cả khung lưới, chưa trừ thẻ số liệu: `docs/Design/DESIGN.md:805` | §5.1, §9.2, LW11, hàng `materials` theo quyết định 2–4; token làm mờ trỏ ADR này, chỉ `Card`; spec Card khai bề mặt kính, thẻ số liệu không kính; spec DataGrid bỏ kính | Lượt đang chạy | `design-expert` |
| Section F79 không miễn trừ — neo ở *Bối cảnh* | Section F79 và bộ dò theo `05-gate.md` §8.17 — chỉ `card/` | Trước khai báo kính đầu tiên | `frontend-expert`; canary: `test-engineer` |
| Thẻ nền đặc — neo ở *Bối cảnh* | Nền đặc giữ làm dự phòng; khối kính và khối giảm trong suốt theo quyết định 3 | Sau khi cổng nhận miễn trừ | `frontend-expert` |
| Tuyến trang đo thẻ đã có, đối chiếu 2026-11-23: `src/FE/src/app/trung-bay.routes.ts`, chuỗi `export const TRUNG_BAY_DO_ROUTES: Routes = [` và chuỗi `path: 'trung-bay/do-the',`; `src/FE/src/app/app.routes.ts`, chuỗi `...TRUNG_BAY_DO_ROUTES,` trong `children` của nhánh khung; `src/FE/src/app/trung-bay.routes.production.ts`, chuỗi `export const TRUNG_BAY_DO_ROUTES: Routes = [];`. Lệnh kiểm 2 của ADR-0131 in đúng một dòng; lệnh kiểm 1 chưa chạy sau build production. Phép đo chấp nhận trên GPU, trên trang đo thẻ đã chạy 2026-11-23, người dùng kết luận đạt — bộ đo và kết quả ở quyết định 4 | Lượt thử tay ở hàng dưới quyết cuối | Xong phần đo 2026-11-23 | `test-engineer` |
| Chưa ai thử trên máy văn phòng yếu | Lượt thử tay của quyết định 4 | Sau phép đo chấp nhận, trước khi giao khách | Người dùng |

## Liên quan

- [ADR-0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) — bộ màu Pastel và phong cách, cùng đợt.
- [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md), [ADR-0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md) — ngân sách cuộn, cách đo.
- [ADR-0153](0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) — LW11, vật liệu kính, tài sản Apple.
- [`../RULES-FE.md`](../RULES-FE.md) F79, F68, F82; [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8.17.
