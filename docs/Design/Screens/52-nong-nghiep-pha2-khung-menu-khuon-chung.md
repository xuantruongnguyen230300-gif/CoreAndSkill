---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green (`nong-nghiep`) — khung menu và khuôn chung của Pha 2 — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 2 của module `nong-nghiep` (nhánh `projects/manager-green/dev`, [ADR-0176](../../adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md)). Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**: các lựa chọn là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi"; chỗ cần người dùng nhìn lại ở mục *Cần chốt chung*. Bộ màu của dự án chờ người dùng duyệt ở `DESIGN.md`; tệp chỉ dùng token ngữ nghĩa, không nêu giá trị màu.

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Tám tuyến Pha 2 và nhãn hai nhóm menu mới: `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `path: 'seasons'`; `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `path: 'production-processes'`; `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `path: 'disease-regulations'`; `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `path: 'production-plans'`; `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `path: 'cost-plans'`; `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `path: 'tasks'`; `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `path: 'disease-diaries'`; `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `path: 'yield-forecasts'`; `src/FE/public/i18n-app/vi.json` — `"nong-nghiep-process-rules": "Quy trình, quy định"`; `src/FE/public/i18n-app/vi.json` — `"nong-nghiep-plans": "Kế hoạch"` | Icon, thứ tự menu do máy chủ seed: chưa đối chiếu |
| C2: dải tổng đặt ngoài khối danh sách: `src/FE/src/app/modules/nong-nghiep/shared/components/summary-strip/summary-strip.component.ts` — `selector: 'app-summary-strip'`; `src/FE/src/app/modules/nong-nghiep/shared/components/summary-strip/summary-strip.component.ts` — `<core-grid columns="auto" minItem="md" gap="md">` | — |
| C4: lọc khoảng ngày bằng `core-date-range-picker` trong panel lọc: `src/FE/src/app/modules/nong-nghiep/shared/components/list-filter-panel/list-filter-panel.component.ts` — `core-date-range-picker` | — |
| C6: hộp xác nhận và hộp nhập lý do dùng chung: `src/FE/src/app/modules/nong-nghiep/shared/components/confirm-action-dialog/confirm-action-dialog.component.ts` — `selector: 'app-confirm-action-dialog'`; `src/FE/src/app/modules/nong-nghiep/shared/components/reason-dialog/reason-dialog.component.ts` — `selector: 'app-reason-dialog'` | — |
| C7: hộp chọn nhiều vườn có `Segmented` và `ValueHelp`: `src/FE/src/app/modules/nong-nghiep/shared/components/plot-picker-dialog/plot-picker-dialog.component.html` — `<core-segmented`; `src/FE/src/app/modules/nong-nghiep/shared/components/plot-picker-dialog/plot-picker-dialog.component.html` — `<core-value-help` | Đối chiếu `searchMode` của `ValueHelp` ở hộp này: chưa làm (hộp *Thêm từ hệ thống* ở tệp 44 đã lệch) |
| C8: chip chỉ đọc phạm vi nông hộ: `src/FE/src/app/modules/nong-nghiep/shared/state/list-chrome.ts` — `nongNghiep.chung.phamVi.nongHoCuaToi` | — |
| **Lệch** — nhóm menu của Quy định xử lý dịch bệnh: `src/FE/src/app/modules/nong-nghiep/disease-regulations/disease-regulations.screen.ts` — `menuGroupKey: 'menu.nong-nghiep-technical'` | Khung menu Pha 2 đặt mục này ở nhóm `menu.nong-nghiep-process-rules`; code khai nhóm *Kỹ thuật canh tác*. Hiện chỉ lộ ở đường dẫn của trang form (màn này dùng hộp). Chờ người dùng chọn bên |
| Các mục còn lại (C1, C3, C5, C9, C10, câu chữ chung) | Chưa đối chiếu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Tệp này là **chủ của mọi thứ mà các màn Pha 2 dùng chung**: khung menu, khuôn danh sách Pha 2, dải tổng, tông nhãn trạng thái, lọc khoảng ngày, ô chọn phụ thuộc, hộp xác nhận chuyển trạng thái và hộp nhập lý do, hộp chọn nhiều vườn, phạm vi tài khoản Nông hộ, xung đột đồng thời, mã lỗi, câu chữ chung. Khuôn danh mục Pha 1 ([44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md), mục K1–K15, gọi tắt "K<n>") **vẫn là nền**: tệp này chỉ nêu chỗ khác. Các tệp theo màn chỉ nêu khác biệt.

| Tệp | Gồm |
| --- | --- |
| Tệp này | Khung menu Pha 2 và khuôn chung C1–C10 |
| [53-nong-nghiep-quy-trinh-san-xuat.md](./53-nong-nghiep-quy-trinh-san-xuat.md) | Quy trình sản xuất: danh sách, trang form với trình dựng cấu trúc 1/2/3 cấp, hộp công việc mẫu, chi tiết và lịch sử phiên bản, thư viện mẫu |
| [54-nong-nghiep-quy-dinh-dich-benh.md](./54-nong-nghiep-quy-dinh-dich-benh.md) | Quy định xử lý dịch bệnh, dịch hại |
| [55-nong-nghiep-mua-vu.md](./55-nong-nghiep-mua-vu.md) | Mùa vụ: danh sách, trang form, chi tiết, Khởi chạy, Hoàn thành, Huỷ, gắn vườn |
| [56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md](./56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md) | Kế hoạch sản xuất và Kế hoạch chi phí (chỉ xem) |
| [57-nong-nghiep-cong-viec.md](./57-nong-nghiep-cong-viec.md) | Công việc: danh sách, báo hoàn thành, duyệt, làm lại, công việc phát sinh |
| [58-nong-nghiep-nhat-ky-dich-benh.md](./58-nong-nghiep-nhat-ky-dich-benh.md) | Nhật ký dịch bệnh, dịch hại và yêu cầu cấp phát vật tư từ nhật ký |
| [59-nong-nghiep-du-bao-san-luong.md](./59-nong-nghiep-du-bao-san-luong.md) | Dự báo sản lượng: danh sách, kỳ dự báo, nhập số của nông hộ, đóng kỳ |
| [60-nong-nghiep-man-nong-ho-pha2.md](./60-nong-nghiep-man-nong-ho-pha2.md) | Phần việc của tài khoản Nông hộ ở Pha 2: ô nào sửa được ở từng màn |

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn
> **Quyền:** mục *Quyền* của từng tệp menu `spec/nong-nghiep/<menu>/business-rules.md` — cơ chế ẩn nút theo `CH-BR-08` ở [`README.md`](../../../spec/nong-nghiep/README.md) §4. Bảng *Phân quyền theo nút* ở cuối tệp này và ở từng tệp màn

**Nguồn nghiệp vụ của cả bộ:** [`spec/nong-nghiep/README.md`](../../../spec/nong-nghiep/README.md) (bản đồ menu §3, luật chung `CH-BR-01…14`, giả định Pha 2 §7.3 mã `P2-Q…`) và `business-rules.md` của tám menu Pha 2: [`quy-trinh-san-xuat`](../../../spec/nong-nghiep/quy-trinh-san-xuat/business-rules.md), [`quy-dinh-dich-benh`](../../../spec/nong-nghiep/quy-dinh-dich-benh/business-rules.md), [`mua-vu`](../../../spec/nong-nghiep/mua-vu/business-rules.md), [`ke-hoach-san-xuat`](../../../spec/nong-nghiep/ke-hoach-san-xuat/business-rules.md), [`ke-hoach-chi-phi`](../../../spec/nong-nghiep/ke-hoach-chi-phi/business-rules.md), [`cong-viec`](../../../spec/nong-nghiep/cong-viec/business-rules.md), [`nhat-ky-dich-benh`](../../../spec/nong-nghiep/nhat-ky-dich-benh/business-rules.md), [`du-bao-san-luong`](../../../spec/nong-nghiep/du-bao-san-luong/business-rules.md). Chưa menu nào có `ui-spec.md`. Phần lớn luật Pha 2 là **giả định `GĐ P2-Q…`** chưa duyệt (README §7.3): spec màn đi theo giả định đó, người dùng đổi giả định thì sửa spec tương ứng. Ảnh màn hệ thống VNPT Green chỉ để tham khảo bố cục, không chép thương hiệu, tên màu hay hình vẽ.

**Tên không gian dịch.** Khoá màn là `nongNghiep.<tài-nguyên>.*`, đoạn tài nguyên là tiếng Anh camelCase trùng khoá tài nguyên của quyền: `productionProcesses`, `diseaseRegulations`, `seasons`, `productionPlans`, `costPlans`, `tasks`, `diseaseDiaries`, `yieldForecasts`. Câu giống hệt ở nhiều màn Pha 2 khai **một lần** ở `nongNghiep.chung.*` (mục C10), cùng nhóm khoá với Pha 1. Khoá `menu.<code>` mang đúng dạng backend gửi.

---

## Khung menu Pha 2

Tám mục menu đặt vào **ba nhóm theo cách nguồn VNPT Green chia** (đọc 27/11/2026): hai nhóm mới và nhóm *Vận hành sản xuất* đã có ở tệp 44. Đường dẫn `/nong-nghiep/<khoá-tài-nguyên>`; khoá nhãn `menu.nong-nghiep-<khoá-tài-nguyên>`. Icon lấy từ bảng icon Core ([Icons.md](../Icons.md) §5), **không thêm icon**; hình còn gượng ghi ở *Cần chốt chung* 1. Thiếu quyền Xem của một tài nguyên thì không thấy mục và địa chỉ màn bị chặn (`CH-BR-08`); nhóm không còn con nhìn thấy thì không vẽ.

| Nhóm (khoá nhãn) | Mục menu | Đường dẫn | Icon | Khoá nhãn menu |
| --- | --- | --- | --- | --- |
| Quy trình, quy định (`menu.nong-nghiep-process-rules`) | Quy trình sản xuất | `/nong-nghiep/production-processes` | `workflow-tasks` | `menu.nong-nghiep-production-processes` |
| | Quy định xử lý dịch bệnh, dịch hại | `/nong-nghiep/disease-regulations` | `document-text` | `menu.nong-nghiep-disease-regulations` |
| Kế hoạch (`menu.nong-nghiep-plans`) | Kế hoạch sản xuất | `/nong-nghiep/production-plans` | `list` | `menu.nong-nghiep-production-plans` |
| | Kế hoạch chi phí | `/nong-nghiep/cost-plans` | `wallet` | `menu.nong-nghiep-cost-plans` |
| Vận hành sản xuất (`menu.nong-nghiep-production`, đã có ở tệp 44; Pha 2 thêm bốn mục sau *Vườn*) | Mùa vụ | `/nong-nghiep/seasons` | `appointment-2` | `menu.nong-nghiep-seasons` |
| | Công việc | `/nong-nghiep/tasks` | `task` | `menu.nong-nghiep-tasks` |
| | Nhật ký dịch bệnh, dịch hại | `/nong-nghiep/disease-diaries` | `notes` | `menu.nong-nghiep-disease-diaries` |
| | Dự báo sản lượng | `/nong-nghiep/yield-forecasts` | `trend-up` | `menu.nong-nghiep-yield-forecasts` |

Nhãn *Công việc* ở menu là gọn của tên nguồn "Đánh giá chất lượng công việc"; tiêu đề màn vẫn dùng tên nguồn ở [57](./57-nong-nghiep-cong-viec.md). Tuyến con và tham số trên URL khai ở từng tệp màn.

---

## Khuôn chung của các màn Pha 2

### C1. Khuôn danh sách Pha 2

Theo [ListScreen.md](../Templates/ListScreen.md) và **K1 của tệp 44**: sáu vùng, một khối `DataGrid fill`, chỉ thân lưới cuộn, focus vào ô tìm lúc mở màn, không chế độ xem, không Cài đặt bảng, không dải `Alert` trừ khi tệp màn khai. Khác Pha 1 ở năm điểm:

- **Không cột *Mã*, không *Nguồn dữ liệu*, không *Thêm từ hệ thống*.** Bản ghi Pha 2 không có mã nhập tay và không có thư viện kế thừa (trừ thư viện quy trình mẫu, [53](./53-nong-nghiep-quy-trinh-san-xuat.md)). Cột ghim trái là **cột tên** (định danh).
- **Lối vào chi tiết là liên kết ở ô tên** (đúng ListScreen §2), không nút `show` — trừ màn nào tệp màn nói dùng hộp xem. Ngoại lệ 1 của tệp 44 (nút `show` cho mọi danh mục) **không áp** cho Pha 2.
- **Cột hành động có ngữ cảnh:** tối đa hai nút chỉ-icon `ghost`, phần dư vào nút tràn `overflow` ([DataGrid.md](../Components/DataGrid.md) mục *Biến thể*, vai cột Hành động). Mục nào không áp dụng cho **trạng thái hiện tại** của dòng thì **không vẽ** (cùng tiền lệ menu `…` của nông hộ và vườn, [50](./50-nong-nghiep-nong-ho-vuon.md)); thiếu quyền cũng không vẽ. Màn chỉ đọc không có cột hành động.
- **Sắp xếp mặc định** do tệp màn khai (thường ngày hoặc tên), không mặc định theo Mã.
- **Không cột STT** (như K1, `P1-Q28`); spec nghiệp vụ Pha 2 vẫn liệt kê STT ở `AC-01.x` — đồng bộ ở *Cần chốt chung* 9.

Trạng thái lưới trên URL do `ListStateStore` giữ như Pha 1 (`page`, `pageSize`, `sortBy`, `sortDescending`, `searchText`; tham số lọc mang tên dây của card hợp đồng — **Pha 2 chưa có card**, việc của `backend-expert`). Ô tìm khớp không phân biệt hoa thường và dấu, máy chủ so khớp. Các trạng thái đang tải, rỗng (hai ca), lỗi theo **K12**; responsive theo **K13**; hộp xác nhận xoá và "đang được dùng" theo **K9**.

### C2. Dải tổng (thẻ số ở đầu màn)

Bốn màn nguồn có thẻ tổng ở đầu: Mùa vụ, Kế hoạch sản xuất, Kế hoạch chi phí, Dự báo sản lượng. `DataGrid` chưa có khe dải tổng, nên **dải đặt ngoài, phía trên khối danh sách**, đúng tiền lệ Ngoại lệ 2 của màn Học phí của module `trung-tam` đã gỡ (`ea5f502:docs/Design/Screens/42-trung-tam-diem-danh-hoc-phi-bao-cao.md`) — ghi ở bảng *Ngoại lệ so với khuôn danh sách* cuối tệp.

```text
- dải tổng — core-card (không title, không link) role="group" aria-label = nhãn phạm vi
  - core-grid columns="auto" minItem="md" gap="md"
    - core-stat — label (mang phạm vi "theo bộ lọc"), value (chuỗi đã định dạng), unit, icon + iconTone
```

- **Số do máy chủ tính** trên **toàn bộ bản ghi khớp bộ lọc** (mọi trang), không cộng từ trang đang xem; đổi bộ lọc hay từ khoá thì số đổi theo. Chưa có dữ liệu thì chữ "-" (nguồn; `coreText` hiện "—" cho ô trống, dải tổng giữ "-" theo nguồn — *Cần chốt chung* 5).
- **`iconTone`:** `brand` cho mọi thẻ; không thẻ nào `danger`. Thẻ tiền, sản lượng dùng `coreMoney`, `coreUnit` ([Format.md](../Components/Format.md)).
- **Tải:** `state="loading"` của `Card` lần đầu (thanh giữ chỗ, `aria-busy`); các lần sau giữ số cũ tới khi số mới về. **Lỗi riêng của dải:** `state="error"` kèm nút thử lại trong khe `[coreCardStateAction]`; bấm tải lại cả danh sách lẫn dải.
- **Không `aria-live`** (vùng báo kết quả của lưới đã đọc việc đổi kết quả). Không điểm dừng bàn phím. Dải không đổi cỡ khung lưới khi đổi trạng thái (mỗi thẻ giữ chiều cao).
- **Responsive:** `minItem="md"` nên bốn thẻ xuống hai, rồi một cột; chi tiết ở tệp màn.
- **Tổng sản lượng và đơn vị:** thẻ chỉ cộng được khi mọi dòng khớp bộ lọc cùng đơn vị tính (`DBSL-AC-02.7`: không trộn đơn vị). Khác đơn vị thì thẻ hiện "-" kèm chữ phụ "Nhiều đơn vị tính" (`nongNghiep.chung.tong.nhieuDonVi`) — *Cần chốt chung* 5.

### C3. Tông nhãn trạng thái — một chỗ cho cả Pha 2

Mỗi trạng thái một tông `core-tag` ([Tag.md](../Components/Tag.md)), **cùng tông ở danh sách, bộ lọc, chi tiết, hộp xem**; luôn có chữ (không chỉ màu). Nguyên tắc chọn: *đang chạy, dùng được* → `success`; *chưa tới lượt, đang chờ* → `info`; *cần người xử lý* → `warning`; *trễ, bị từ chối, bị huỷ* → `danger`; *đã kết thúc, không còn tác dụng* → `none`. Mọi dòng là **mặc định chưa duyệt** — *Cần chốt chung* 4.

| Tài nguyên | Trạng thái → tông |
| --- | --- |
| Quy trình sản xuất | Bản nháp `info` · Hoạt động `success` · Dừng hoạt động `none`; kèm tag riêng `warning` "Chưa xuất bản" khi `hasUnpublishedChanges` (card [`production-processes.md`](../../contracts/du-an/production-processes.md) §0) |
| Quy định xử lý | Hoạt động `success` · Ngừng hoạt động `none` |
| Mùa vụ | Khởi tạo `info` · Trong mùa vụ `success` · Hoàn thành `none` · Đã huỷ `danger` |
| Công việc | Chưa thực hiện `none` · Chờ duyệt `info` · Chờ duyệt phát sinh `info` · Yêu cầu làm lại `warning` · Quá hạn `danger` · Hoàn thành `success` |
| Nhật ký — yêu cầu cấp phát | Không yêu cầu `none` · Chờ phê duyệt `info` · Đã phê duyệt `success` · Từ chối `danger` |
| Kỳ dự báo | Chưa diễn ra `info` · Đang diễn ra `success` · Đã đóng `none` |

Công việc **Quá hạn là nhãn tính**, không là một bước của vòng đời (`CV-BR-07`): thẻ nhãn hiện Quá hạn khi việc ở *Chưa thực hiện* hoặc *Yêu cầu làm lại* mà ngày dự kiến đã qua; việc đã báo (*Chờ duyệt*) giữ nhãn *Chờ duyệt* — suy diễn, ghi ở [57](./57-nong-nghiep-cong-viec.md) *Cần chốt*.

### C4. Lọc theo khoảng ngày

Hai màn lọc theo "Từ ngày – Đến ngày" (Mùa vụ, Kế hoạch, Kế hoạch chi phí, Công việc, Nhật ký, Dự báo). Trong panel `core-filter` ([Filter.md](../Components/Filter.md)) là **một `FormField` có nhãn thật chứa `core-date-range-picker`** ([DatePicker.md](../Components/DatePicker.md)), luôn `dd/MM/yyyy`; không hai ô rời. Áp bằng nút *Áp dụng* như mọi tiêu chí khác; chip hiện "Từ dd/MM/yyyy đến dd/MM/yyyy" (hay "Từ …" / "Đến …" khi chỉ một đầu). Lệch thứ tự (đến trước từ) bị chặn ngay ở ô, báo ở dưới ô.

Cách xét khớp: với bản ghi **có hai đầu ngày** (mùa vụ, kế hoạch, kỳ dự báo), bản ghi khớp khi khoảng của nó **giao** khoảng lọc ("Có hai kế hoạch, một bắt đầu 01/03, một 01/07 — lọc 01/06–31/08 chỉ ra kế hoạch 01/07", `KHSX-AC-01.4`); với bản ghi **một ngày** (nhật ký, ngày thực hiện) thì ngày đó nằm trong khoảng. Máy chủ so khớp; cách giao khoảng cho kế hoạch là giả định `GĐ P2-Q22`.

### C5. Ô chọn phụ thuộc của Pha 2

Theo **K7** (Combobox, ô phụ thuộc `disabled` kèm hướng dẫn, đổi ô cha thì xoá ô con và đọc lên, chỉ liệt kê bản ghi *Hoạt động* ở form Thêm). Pha 2 có chuỗi dài, nên tệp này khai **thứ tự chuẩn** mà các form dùng lại:

| Chuỗi | Ô con theo ô cha |
| --- | --- |
| Mùa vụ | **Nhóm sản xuất** (loài, lĩnh vực, sản phẩm chính điền theo nhóm); Quy trình theo loài của nhóm (và giống, khu vực nếu quy trình có chọn) |
| Công việc phát sinh, nhật ký, dự báo | **Mùa vụ** → Vườn (và Nông hộ) **của mùa vụ đó**; ô Mùa vụ chỉ liệt kê mùa vụ đúng trạng thái cho thao tác (*Trong mùa vụ* cho công việc phát sinh và nhật ký; *Khởi tạo* hay *Trong mùa vụ* cho kỳ dự báo) |
| Nhật ký | Mùa vụ → Nông hộ → Vườn (vườn của hộ đó trong mùa vụ đó) |

Tài khoản liên kết nông hộ: ô Nông hộ cố định là hộ mình, Mùa vụ chỉ liệt kê mùa vụ có vườn của hộ, Vườn chỉ vườn của hộ (C8, [60](./60-nong-nghiep-man-nong-ho-pha2.md)). Khoá chung: `nongNghiep.chung.chon.chonTruoc` và `.daXoaCon` (K15). Danh sách *Tiêu chuẩn* (hai mươi hai giá trị cố định) là **một nguồn** ở [49](./49-nong-nghiep-nhom-san-xuat.md) (`nongNghiep.productionGroups.standard.*`); Pha 2 dùng lại, không khai bản thứ hai.

### C6. Hộp xác nhận chuyển trạng thái và hộp nhập lý do

Chuyển trạng thái (Khởi chạy, Hoàn thành, Huỷ mùa vụ, Dừng hoạt động quy trình, Xuất bản, Duyệt, Yêu cầu làm lại, Đóng kỳ) dùng **một** hộp thoại chung dựng trên [Dialog.md](../Components/Dialog.md); màn chỉ khai câu và mức:

- **Hộp xác nhận** (`DialogService.confirm`): tiêu đề nêu hành động **và tên đối tượng**, mô tả nêu **hậu quả cụ thể** (không "Bạn có chắc?"), chân dồn phải [Huỷ] rồi nút hành động. Mức `ask` cho việc không mất dữ liệu (Duyệt, Xuất bản, Đóng kỳ); `warning` cho việc đổi hiệu lực (Dừng hoạt động, Khởi chạy, Hoàn thành); `danger` nền đặc cho việc không hoàn tác (Huỷ mùa vụ, Đổi cấp quy trình, Xoá) — mục *Dialog* "xác nhận hành động nguy hiểm". Focus lúc mở vào [Huỷ]; `Esc` = Huỷ; bấm nền không đóng. Đang gửi: nút hành động `loading`, [Huỷ] `disabled`.
- **Hộp nhập lý do** (Huỷ mùa vụ, Yêu cầu làm lại): `Dialog` `sm` thân là `<form>`: một `textarea[coreInput]` bắt buộc kèm bộ đếm, `maxlength` khởi điểm 500 (độ dài chưa có ở spec nghiệp vụ — *Cần chốt chung* 7); lỗi trống dùng `nongNghiep.chung.validation.required` (K15); focus lúc mở vào ô lý do; [Huỷ] rồi nút hành động (cùng `type="submit"`, Enter trong ô một dòng không áp vì ô nhiều dòng). Nút hành động có nhãn là **chính hành động**, không "Xác nhận" ("Huỷ mùa vụ", "Yêu cầu làm lại"); riêng việc Huỷ mùa vụ nhãn nút đứng ngoài cùng phải nên tên nút đóng hộp là **[Đóng]** để không lẫn "Huỷ" với "Huỷ mùa vụ".
- **Thành công:** hộp đóng, toast `success`, màn tải lại bản ghi; focus về nút đã mở hộp (hay tiêu đề trang khi nút biến mất vì đổi trạng thái).
- **Bị chặn bởi luật** (thiếu điều kiện, trạng thái đã đổi): hộp thông báo `warning` (`DialogService.notify`) nêu **điều còn thiếu** và một nút "Đã hiểu"; không toast. Câu chữ riêng của từng chặn ở tệp màn.

### C7. Hộp chọn nhiều vườn hoặc nông hộ

Dùng ở Mùa vụ (gắn vườn, [55](./55-nong-nghiep-mua-vu.md)) và hộp công việc phát sinh (giao việc cho vườn, [57](./57-nong-nghiep-cong-viec.md)). Theo cách **K10** (`ValueHelp multiple searchMode="local"` trong `Dialog` `lg`, ô tìm theo mọi cột, ô đánh dấu từng hàng, dòng "Đã chọn n", "Bỏ chọn tất cả"):

- **Cột:** Vườn · Nông hộ · Địa chỉ · Diện tích (ha). Hàng lọc phía trên: `Combobox` *Nông hộ* `clearable`.
- **Mục không chọn được** (vườn đã thuộc mùa vụ khác chạy trùng thời gian, `MV-AC-02.3`): `ValueHelp` không có mục xám ("mục không chọn được thì lọc ra ở nguồn"), nên khối có `Segmented` hai mục *Có thể chọn* · *Không chọn được (n)*; mục thứ hai là **bảng chỉ đọc** thêm cột *Đang thuộc mùa vụ* (tên mùa vụ và ngày kết thúc dự kiến, `MV-TB-03`). Suy diễn theo K10 ca *đã thêm* — *Cần chốt chung* 3.
- **Chân:** [Huỷ] · [Chọn] (`primary`, vô hiệu khi chọn 0, `aria-describedby` trỏ dòng "Đã chọn 0"). [Chọn] **đưa lựa chọn vào form của màn gọi**, không gọi máy chủ; màn gọi lưu cùng form.
- **Vườn Ngừng hoạt động** không có trong danh sách (`MV-AC-02.6`). Nhóm không có nông hộ hay vườn nào: `EmptyState` cỡ gọn "Nhóm chưa có vườn nào để chọn." (không nút).
- **Accessibility:** theo `ValueHelp` và `Dialog`; focus lúc mở vào ô tìm; đóng thì focus về nút đã mở. Ngân sách DOM ở `limit` 200 chưa đo ([ValueHelp.md](../Components/ValueHelp.md) *Cần chốt* 7).

### C8. Phạm vi tài khoản liên kết nông hộ

`CH-BR-13` áp cho mọi pha: tài khoản liên kết một nông hộ chỉ thấy bản ghi **của hộ mình** và bản ghi cấp nhóm của nhóm mình nếu vai trò cho `read`. Cách giao diện thể hiện, **dùng lại của tệp 51** ([51-nong-nghiep-ho-so-nong-ho-cua-toi.md](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md) mục *Chip chỉ đọc*), không khai lại:

- Chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi" (`nongNghiep.chung.phamVi.nongHoCuaToi`) trong hàng chip của Toolbar; không gỡ được, không đếm vào số trên nút Bộ lọc.
- Ô lọc và cột **nói về nông hộ** (tìm theo tên nông hộ, cột *Nông hộ*, trường lọc *Nông hộ*) **không vẽ** — đã cố định.
- Số trong dải tổng và thẻ trạng thái chỉ đếm bản ghi của hộ (`MV-AC-06.7`, `CV-AC-01.10`, `DBSL-AC-03.9`).
- Mở bản ghi của hộ khác theo địa chỉ như **không tồn tại** (`CH-TB-11`): `EmptyState` `error` "Bản ghi không còn tồn tại" (`nongNghiep.chung.phamVi.khongTonTai`) kèm nút về danh sách của màn (không nói "không có quyền", để không lộ bản ghi có tồn tại).
- Ô nào tài khoản này **sửa được** ở từng màn: bảng ở [60](./60-nong-nghiep-man-nong-ho-pha2.md).

### C9. Thao tác đồng thời và mất kết nối

- **Hai người cùng thao tác** (cùng bấm Khởi chạy, cùng duyệt một việc, lưu đè nhau): máy chủ trả `CORE.CONCURRENCY.CONFLICT` hay mã trạng thái đã đổi (`P2-TB-04`); màn hiện **toast cảnh báo** của interceptor, **tải lại bản ghi** và đóng hộp đang mở; không ghi đè lặng lẽ. Trang form còn thêm `Alert` `warning` đầu trang (K4). Việc sinh công việc, kế hoạch **không chạy hai lần**.
- **Mất kết nối giữa lúc lưu hay khởi chạy:** máy chủ làm trọn hoặc không gì (`MV-AC-03.7`, `NKDB-AC-02.9`); khi không nhận được đáp ứng, màn **không báo thành công**: hộp ở lại, `Alert` `danger` trong hộp "Không xác nhận được kết quả." kèm nút "Tải lại"; Tải lại đọc bản ghi để biết việc đã xong chưa. Không tự gửi lại.
- **Mở bản ghi đã bị xoá hay ngoài phạm vi:** như K12 (hộp xem không mở, trang `EmptyState` `error`, danh sách tải lại).

### C10. Mã lỗi → chỗ hiện (Pha 2)

Màn gọi API nên có bảng này ([Screen.md](../Templates/Screen.md) §4). **Hai tài nguyên đã có card hợp đồng** (`Status: DRAFT`, bậc nguồn cao hơn spec màn): [`production-processes.md`](../../contracts/du-an/production-processes.md) và [`disease-regulations.md`](../../contracts/du-an/disease-regulations.md) — mã của hai tài nguyên này **đọc từ card**, spec không đặt mã khác. **Sáu tài nguyên còn lại chưa có card** (mùa vụ, kế hoạch sản xuất, kế hoạch chi phí, công việc, nhật ký, dự báo): mã dưới đây là **đề xuất dạng** cho `backend-expert`, đặt theo **cùng quy ước của card**: `NONGNGHIEP.<TÀI_NGUYÊN>.<ĐIỀU_KIỆN>` với `<TÀI_NGUYÊN>` viết hoa **số ít** (`PRODUCTION_PROCESS`, `DISEASE_REGULATION`, `SEASON`, `TASK`, `DISEASE_DIARY`, `YIELD_FORECAST`); khoá dịch `loi.<mã>`. Cột *Cờ* = request mang `MAN_TU_HIEN_LOI` ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §1) hay không. Những mã dùng chung của Pha 1 (K14: `CORE.VALIDATION.FAILED`, `…NOT_FOUND`, 403, 409, 429, lỗi tải danh sách) giữ nguyên.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, sai kiểu, sai ngày (`P2-TB-02`) | `CORE.VALIDATION.FAILED` kèm `fieldErrors` (`REQUIRED`, `MAX_LENGTH`, `FORMAT`, `MAX_ITEMS`, `DUPLICATE_ITEMS`) | Dưới ô tương ứng (hộp, trang form, dòng lặp; khoá có chỉ số cho nút trong cây quy trình) | Có — lệnh Thêm, Sửa, Lưu nháp |
| Trùng tên (`GĐ P2-Q31`: quy trình, quy định, mùa vụ trong nhóm) | `NONGNGHIEP.<TÀI_NGUYÊN>.NAME_TAKEN` (card: quy trình, quy định) | Dưới ô Tên | Có — lệnh Thêm, Sửa |
| Xoá khi đang được dùng (`P2-TB-03`) | `NONGNGHIEP.<TÀI_NGUYÊN>.IN_USE` (card: quy trình, quy định; kèm `SeasonCount`, `SeasonNames` tối đa 5) | Hộp thông báo `warning` (K9) | Có — lệnh Xoá |
| Thao tác không hợp lệ ở trạng thái hiện tại (`P2-TB-05`: sửa mùa vụ đã đóng, duyệt việc đã hoàn thành…; card quy trình: `NOT_ACTIVE`, `NOTHING_TO_PUBLISH`) | `NONGNGHIEP.<TÀI_NGUYÊN>.INVALID_STATE` (đề xuất; quy trình theo card) | Hộp thông báo `warning` (C6), màn tải lại | Có — lệnh chuyển trạng thái, báo, duyệt |
| Khởi chạy thiếu điều kiện (chưa có vườn, quá hạn khởi chạy) | `NONGNGHIEP.SEASON.LAUNCH_NOT_READY` (đề xuất; kèm danh sách điều kiện) | Hộp thông báo `warning` nêu từng điều kiện còn thiếu | Có — lệnh Khởi chạy |
| Vườn đang thuộc mùa vụ khác chạy trùng thời gian | `NONGNGHIEP.SEASON.PLOT_HELD` (đề xuất; kèm mùa vụ giữ vườn) | Dòng lỗi dưới khối vườn của form; bảng *Không chọn được* (C7) | Có — lệnh Lưu mùa vụ |
| Hoàn thành mùa vụ khi còn việc bắt buộc | `NONGNGHIEP.SEASON.REQUIRED_TASKS_OPEN` (đề xuất; kèm số việc) | Hộp thông báo `warning` | Có — lệnh Hoàn thành |
| Xuất bản quy trình thiếu nội dung | `CORE.VALIDATION.FAILED` với `fieldErrors` mang `NONGNGHIEP.PRODUCTION_PROCESS.NO_TASKS` · `.EMPTY_BRANCH` · `.NODE_NAME_REQUIRED` · `.TASK_DAYS_REQUIRED` (card §6, trả **mọi chỗ thiếu một lượt**) | `Alert` `danger` đầu khối cấu trúc, mỗi mục liên kết tới nút thiếu; lỗi dưới chính nút | Có — lệnh Xuất bản |
| Sao chép mẫu thư viện không được | `NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_SPECIES_MISSING` · `.SAMPLE_SPECIES_INACTIVE` · `.SAMPLE_NOT_FOUND` (card §14) | `Alert` `danger` trong hộp thư viện | Có — lệnh Sao chép |
| Kỳ dự báo chồng kỳ khác, hay vượt khoảng mùa vụ | `NONGNGHIEP.YIELD_FORECAST.PERIOD_OVERLAP` · `.PERIOD_OUT_OF_SEASON` (đề xuất) | Dưới ô Ngày bắt đầu / Ngày kết thúc | Có — lệnh Thêm, Sửa kỳ |
| Duyệt việc của chính mình | `NONGNGHIEP.TASK.SELF_APPROVAL` (đề xuất) | Hộp thông báo `warning` | Có — lệnh Duyệt, Yêu cầu làm lại |
| Đã có phiếu yêu cầu cấp phát chờ duyệt | `NONGNGHIEP.DISEASE_DIARY.REQUISITION_PENDING` (đề xuất) | Hộp thông báo `warning` (C6) | Có — lệnh Yêu cầu cấp phát |
| Tài khoản liên kết nông hộ gọi lệnh ghi của tài nguyên chỉ đọc với hộ (card quy định) | `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403) | Đường chung 403 — giao diện không vẽ nút nên chỉ xảy ra khi gọi thẳng | Không |
| Mở bản ghi của hộ khác, đã xoá | `NONGNGHIEP.<TÀI_NGUYÊN>.NOT_FOUND` | Như K12 | Không — lệnh đọc một bản ghi |
| 409 `CORE.CONCURRENCY.CONFLICT` (`version` vắng hay lệch) | như Core | Toast cảnh báo của interceptor + tải lại (C9) | Không |

---

## Câu chữ chung Pha 2

Khoá `chung.*` (không tiền tố) là câu của Core, màn không khai lại. Câu của **tệp này** ở `nongNghiep.chung.*`.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Nhãn nhóm menu mới | Quy trình, quy định · Kế hoạch | `menu.nong-nghiep-process-rules` · `menu.nong-nghiep-plans` |
| Nhãn lọc khoảng ngày (mặc định; màn đổi nhãn khi cần) | Thời gian | `nongNghiep.chung.khoangNgay.nhan` |
| Lỗi khoảng ngày lệch | Ngày kết thúc phải sau hoặc bằng ngày bắt đầu. | `nongNghiep.chung.khoangNgay.sai` |
| Chữ phụ dải tổng nhiều đơn vị | Nhiều đơn vị tính | `nongNghiep.chung.tong.nhieuDonVi` |
| Nút đóng hộp lý do · nhãn ô lý do | Đóng · Lý do | `chung.dong` · `nongNghiep.chung.lyDo.nhan` |
| Hộp không xác nhận được kết quả · nút | Không xác nhận được kết quả. Hãy tải lại để xem thao tác đã xong chưa. · Tải lại | `nongNghiep.chung.ketQua.khongXacNhan` · `nongNghiep.chung.ketQua.taiLai` |
| Xung đột đồng thời | Bản ghi vừa được người khác thay đổi. Đã tải lại dữ liệu mới nhất. | `nongNghiep.chung.xungDot.thongBao` |
| Hộp chọn nhiều vườn — nhãn nhóm `Segmented` · hai mục · cột thêm | Trạng thái vườn · Có thể chọn · Không chọn được ({{count}}) · Đang thuộc mùa vụ | `nongNghiep.chung.chonVuon.nhom` · `.coThe` · `.khongThe` · `nongNghiep.chung.chonVuon.cotMuaVu` |
| Hộp chọn nhiều vườn — nhóm trống | Nhóm chưa có vườn nào để chọn. | `nongNghiep.chung.chonVuon.trong` |
| Hộp chọn nhiều vườn — dòng đếm · nút | Đã chọn {{count}} vườn · Chọn | `nongNghiep.chung.chonVuon.daChon` · `.chon` |
| Điều kiện lọc nông hộ ở ô tìm của tài khoản liên kết | dùng khoá của từng màn ([60](./60-nong-nghiep-man-nong-ho-pha2.md)) | — |

---

## Phân quyền theo nút — nguyên tắc cho Pha 2

Thiếu quyền thì **không vẽ** phần tử, không vẽ nút mờ ([ListScreen.md](../Templates/ListScreen.md) §2, `CH-BR-08`). Hành động gọi đúng tên ở mục *Quyền* của từng tệp menu; khoá không chép sang đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7). Pha 2 khác Pha 1 ở chỗ **quyền chưa đủ để quyết một nút**: còn **trạng thái của bản ghi** (mục C1) và **tài khoản có liên kết nông hộ hay không** (C8). Một nút được vẽ khi **cả ba** đúng: có quyền, đúng trạng thái, đúng phạm vi. Bảng cụ thể ở cuối từng tệp màn.

## Ngoại lệ so với khuôn danh sách của Core

Không thêm component và không đổi khuôn sáu vùng. **Hai ngoại lệ có tên** (mã lý do theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 11; người dùng duyệt theo mã):

| # | Chỗ | Khuôn danh sách của Core | Pha 2 | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Dải tổng | Vùng 5 của [ListScreen.md](../Templates/ListScreen.md) §2: dải tổng trong khối danh sách, trước Pagination | Dải `core-stat` nằm **ngoài, phía trên** khối danh sách ở Mùa vụ, Kế hoạch sản xuất, Kế hoạch chi phí, Dự báo sản lượng | `nghiep-vu` | Nguồn có thẻ tổng ở đầu màn (`MV-AC-06.1`, `KHSX-AC-01.1`, `KHCP-AC-01.1`, `DBSL-AC-03.1`). `DataGrid` chưa có khe dải tổng; đặt ngoài giữ luật "không chèn vùng nào giữa Toolbar và lưới". Cùng ngoại lệ 2 của màn Học phí của module `trung-tam` đã gỡ (`ea5f502`). Tổng vẫn do máy chủ tính và mang nhãn phạm vi |
| 2 | Dải bộ lọc nhanh trên danh sách Công việc | Không có vùng nào giữa `PageHeader` và khối danh sách ngoài `Alert` | `Segmented` (nguồn công việc) và `Tabs` tab lọc có số đếm (trạng thái) đặt **trên** khối danh sách của màn Công việc ([57](./57-nong-nghiep-cong-viec.md)) | `nghiep-vu` | Nguồn có hai tab nguồn công việc và năm thẻ trạng thái kèm số đếm (`CV-AC-01.1`, `CV-AC-01.4`); số đếm theo bộ lọc nên không gộp vào panel lọc |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: các màn là màn Module do dự án sở hữu, không là màn Core, nên không có seam `CORE_SCREEN_EXT`.

## Cần chốt chung

Người dùng **chưa duyệt** điểm nào; mặc định của `design-expert` dùng được để dựng, đổi thì sửa tệp này. Người dùng nhìn lại trước, theo thứ tự quan trọng: 3, 5, 6, 2, 1; 4, 7–10 chỉ ảnh hưởng chỗ dựng.

1. **Nhóm và icon menu Pha 2:** hai nhóm mới theo nguồn VNPT và bốn mục gộp vào *Vận hành sản xuất*; icon mượn có sẵn (`list` cho Kế hoạch sản xuất, `wallet` cho Kế hoạch chi phí, `notes` cho Nhật ký chưa hợp lắm). Lucide có `sprout`, `leaf`, `bug`, `calendar-days`, `clipboard-list`; thêm icon theo [Icons.md](../Icons.md) §6 và đổi bảng menu — cùng điểm 2 của tệp 44. *Ai trả lời:* người dùng.
2. **`P2-TB-01…05` được viện dẫn ở mọi tệp menu nhưng không có định nghĩa:** README §4 chỉ có `CH-TB-01…17`; mục "luật chung `P2-`" mà các tệp menu nói tới chưa có. Spec đọc theo ngữ cảnh: 01 thành công · 02 ô bắt buộc/sai · 03 không xoá được vì đang được dùng · 04 xung đột đồng thời · 05 thao tác không hợp lệ ở trạng thái hiện tại (suy diễn). *Ai trả lời:* `ba-analyst` thêm định nghĩa vào README.
3. **Hai khối ghép chưa là component Core:** (a) hộp chọn nhiều vườn kèm `Segmented` *Có thể chọn* / *Không chọn được* (C7), suy diễn từ ca *đã thêm* của K10 vì `ValueHelp` không có mục xám; (b) trình dựng cấu trúc quy trình ([53](./53-nong-nghiep-quy-trinh-san-xuat.md) mục *Trình dựng cấu trúc*). `design-expert` **chưa** viết spec component và **chưa** thêm hàng nào vào [COMPONENTS.md](../COMPONENTS.md); đề xuất duyệt (b) thành `StructureBuilder` nếu nghiệp vụ khác dùng cấu trúc cây có thứ tự (quy trình kiểm soát, bộ câu hỏi Pha 6 cũng là cây nhóm → câu), và `ValueHelp` nhận mục `disabled` kèm lý do cho (a). *Ai trả lời:* người dùng; `frontend-expert` báo khi bắt đầu dựng.
4. **Tông nhãn trạng thái (C3):** mặc định theo nguyên tắc nêu ở C3, chưa duyệt bằng mắt; đáng xem là *Đã huỷ* (`danger`) và *Hoàn thành* của mùa vụ (`none`, vì đã kết thúc). *Ai trả lời:* người dùng.
5. **Dải tổng:** (a) đặt ngoài khối danh sách (ngoại lệ 1); (b) ô trống hiện "-" theo nguồn, còn lưới hiện "—"; (c) thẻ sản lượng "-" kèm "Nhiều đơn vị tính" khi dòng khớp bộ lọc khác đơn vị. *Ai trả lời:* người dùng chọn (b); `backend-expert` xác nhận (c).
6. **Mã lỗi, card hợp đồng, quyền:** card Pha 2 mới có cho **Quy trình sản xuất** và **Quy định xử lý** (`Status: DRAFT`); sáu tài nguyên còn lại mã ở C10 chỉ là dạng đề xuất, khoá quyền là gợi ý của spec nghiệp vụ. Hai card lệch spec nghiệp vụ ở vài chỗ spec màn đã theo card: quy định **chưa có tệp đính kèm**, Nhân bản quy trình **có**, quy trình `INACTIVE` sửa và xuất bản lại được. *Ai trả lời:* `backend-expert`, `ba-analyst` đồng bộ.
7. **Độ dài ô chữ chưa có ở spec nghiệp vụ:** lý do huỷ, lý do làm lại, ghi chú báo hoàn thành, mô tả nhật ký, ghi chú mùa vụ — khởi điểm 500 hay 1.000 ký tự (cột *Ràng buộc* của `business-rules.md` không nêu). *Ai trả lời:* `ba-analyst`.
8. **Nút xem chi tiết:** Pha 2 dùng liên kết ở ô tên (C1), không `show` như Pha 1 — hai kiểu cạnh nhau trong cùng module. Muốn thống nhất thì áp `show` cho Pha 2 hay liên kết cho Pha 1. *Ai trả lời:* người dùng.
9. **Cột STT:** `AC-0x.x` của các tệp Pha 2 liệt kê *STT*; spec không vẽ (C1). `ba-analyst` đồng bộ cùng điểm 3 của tệp 44. *Ai trả lời:* người dùng; `ba-analyst`.
10. **Câu chữ:** đã duyệt (người dùng 2026-12-04).
11. **Bộ màu:** chờ người dùng duyệt `DESIGN.md` §2, §12 (ADR-0176); mọi màn dùng token ngữ nghĩa, nên đổi bảng màu không sửa tệp nào ở đây.

### Ảnh màn hình

Chưa có ảnh nào — repo chưa có mã Pha 2 của module `nong-nghiep` để chụp và khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).
