---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Khuôn — spec một màn hình

Khuôn này đã dùng để viết các spec dưới [`../Screens/`](../Screens/) — đếm bằng `ls docs/Design/Screens/*.md`. Khuôn được miễn nhãn ([`../CLAUDE.md`](../CLAUDE.md) §2); mỗi spec sinh ra mang nhãn cấp tệp riêng theo §2 đó.

> **Đây là khuôn, không phải spec.** Chép nội dung mục §2 xuống thành `Screens/NN-<ten-luong>.md` của một dự án, rồi điền.
>
> 🛑 **Ba khoá frontmatter ĐỔI khi khuôn được đem đi dùng.** Khuôn là công cụ của Core nên mang `scope: core`. File sinh ra mô tả **một dự án** nên mang **`scope: du-an`** và **`verified: chua-doi-chieu`** cho tới khi có người mở source ra đối chiếu toàn bộ. `kind: luat` giữ nguyên. **Màn của Core** (đi theo bộ khung sang mọi dự án — tiêu chí ở [`../../kien-truc-core-module.md`](../../kien-truc-core-module.md)) thì giữ `scope: core`, như các spec dưới [`../Screens/`](../Screens/); chỉ màn nghiệp vụ của một dự án mới mang `scope: du-an`. Chép nguyên khối frontmatter của khuôn là gán cho file mới một `scope` có thể sai.

---

## 1. Khi nào dùng khuôn này

Một file `Screens/*.md` mô tả **một luồng**, và trong luồng đó có một hoặc nhiều màn. Chia file theo **luồng người dùng**, không theo tuyến kỹ thuật: "đăng nhập → đổi mật khẩu lần đầu → về trang chủ" là một file, kể cả khi nó gồm ba tuyến.

Đây là chỗ **ngoại lệ Core↔nghiệp vụ** sống — xem [`../CLAUDE.md`](../CLAUDE.md) §1. Một screen spec được phép mô tả màn nghiệp vụ.

Màn Module có thêm tệp nghiệp vụ dưới `spec/<feature>/`: dữ liệu, thao tác và điều kiện hiện ở `ui-spec.md`, quyền theo hành động ở `business-rules.md` §6, ý nghĩa thông báo ở `business-rules.md` §8. Spec màn ghép theo đó, không viết lại; mục nào thuộc tệp nào: [`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7.

---

## 2. Dàn bài — chép từ đây xuống

```text
---
kind: luat
scope: du-an
verified: chua-doi-chieu
---
```

### `# <Tên luồng> — màn hình`

Nhãn fidelity ngay dưới tiêu đề, **bắt buộc**, một trong ba nhãn ở [`../CLAUDE.md`](../CLAUDE.md) §2.

Một tới ba câu: luồng này làm gì, ai vào được, các màn nối nhau ra sao.

Rồi hai dòng khai bối cảnh:

> **Khung:** khung ứng dụng (`AppShell`: dải điều hướng + thanh trên) — hoặc khung xác thực (`AuthCard`, không sidebar không topbar)
> **Quyền:** permission cần có để vào được luồng này — màn Module ghi tên hành động ở `spec/<feature>/business-rules.md` §6, không ghi permission

### `## <Tên màn> (đường dẫn tuyến)`

Lặp cả khối này một lần cho mỗi màn. **Bảy mục H3 dưới đây là bắt buộc, đúng thứ tự này.**

#### `### Sơ đồ bố cục`

Cây vùng, từ ngoài vào trong. **Chỉ được ghép component có tên trong** [`../COMPONENTS.md`](../COMPONENTS.md) §3 — đó chính là lý do file mục lục kia là một cái cổng.

Kèm số đo cấu trúc lấy từ token: bề rộng, chiều cao, đệm.

#### `### Câu chữ`

Bảng mọi câu người dùng đọc được. **Mỗi câu phải có khoá i18n** — template không được chứa chữ tiếng Việt, cổng [`../../RULES.md`](../../RULES.md) §7 F8 bắt.

Câu mà nguồn chỉ cho ý, không cho câu: soạn bản đề xuất theo khuôn nhãn *Chờ duyệt:* ở [`../CLAUDE.md`](../CLAUDE.md) §8.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn | Danh sách người dùng | `nguoiDung.tieuDe` |
| Nút chính | Thêm người dùng | `nguoiDung.hanhDong.them` |
| Thông báo lỗi | Không tải được danh sách | `nguoiDung.loi.taiThatBai` |

Cột **Nguồn** (tuỳ chọn, thêm khi câu lấy từ nơi khác): link = câu lấy thẳng từ nguồn đó; *duyệt* = người dùng đã duyệt, link kèm sau (nếu có) chỉ cho ý. Câu không ghi nguồn là câu người dùng đã duyệt — spec ghi **ngày duyệt** một lần ngay dưới bảng, không lặp quy ước này.

Màn Module: câu thông báo luôn có cột **Nguồn**, ghi mã `TB-NN` của `spec/<feature>/business-rules.md` §8. Mã đó chỉ cho ý, nên câu đi theo khuôn *Chờ duyệt:* tới khi người dùng duyệt.

#### `### Trạng thái`

Màn hình vẽ thế nào ở từng trạng thái. **Năm trạng thái bắt buộc**, cái nào không áp dụng thì ghi lý do:

- **mặc định** — có dữ liệu, không lỗi
- **đang tải** — lần đầu vào màn. `Skeleton` hay spinner, ở đâu
- **rỗng** — chưa có bản ghi nào **so với** không có kết quả sau khi lọc. **Hai ca này khác nhau** và phải có hai câu chữ khác nhau: một cái mời tạo mới, một cái mời gỡ bộ lọc. Gộp làm một là lỗi hay gặp nhất ở màn danh sách
- **lỗi** — API hỏng, mất mạng, hết phiên
- **kiểm tra dữ liệu** — lỗi từng trường hiện ở đâu, tóm tắt lỗi hiện ở đâu

#### `### Responsive`

Từng ngưỡng ở [`../DESIGN.md`](../DESIGN.md) §6.3 thì cái gì xếp lại, cái gì thu, cái gì ẩn.

🛑 **"Ẩn" phải nói rõ ẩn đi đâu.** Một cột bảng ẩn ở màn nhỏ thì thông tin đó vào đâu — vào màn chi tiết, hay biến mất hẳn? Ẩn mà không nói đi đâu là mất dữ liệu.

#### `### Icon`

Bảng hành động → icon → chỗ đặt. Màn chỉ dùng icon đã có trong [`../Icons.md`](../Icons.md) §5 thì viết một dòng trỏ tới đó, không chép bảng lại.

#### `### Ảnh màn hình`

🛑 **Chưa có `src/` thì viết đúng một dòng:** *chưa có — repo chưa có `src/`, không có gì để chụp.*

**Đã có `src/FE` dựng màn nhưng chưa có ảnh thì viết đúng một dòng:** *chưa có — <màn> đã dựng ở `src/FE` (bảng "Có thật hôm nay → sẽ thành" ở đầu file) nhưng chưa ai chạy ứng dụng chụp màn hình; lượt đối chiếu <YYYY-MM-DD> chỉ đọc mã.*

Cấm viết trước tên file ảnh. Cấm tạo trước thư mục ảnh. Lý do ở [`../CLAUDE.md`](../CLAUDE.md) §3.

Khi đã có app: một ảnh desktop cho mỗi màn là **mặc định**. Ảnh cho từng trạng thái và từng khổ màn chỉ chụp khi có người thật sự cần ca đó.

#### `### Cần chốt`

Chỗ cố ý để ngỏ, kèm câu hỏi cụ thể và ai trả lời được. Không còn gì thì ghi `Không còn`.

🛑 **Không dùng mục `Normalize on redesign` trước khi màn đã dựng xong.** Mục đó là danh sách "cái đang chạy xấu ở chỗ nào"; chưa có cái đang chạy thì nó chỉ có thể là bịa.

---

## 3. Ví dụ điền — một mục `Sơ đồ bố cục`

```text
- Khung ứng dụng (AppShell) — cao đúng 100dvh
  - thanh trên (cao --core-layout-header-height, phủ toàn bề rộng, đứng yên ở đỉnh; không tiêu đề trang)
  - dải điều hướng bên (rộng --core-layout-sidebar-width, tự thu còn --core-layout-sidebar-width-collapsed dưới $bp-nav); Footer `sidebar` ở đáy dải
  - main — vùng nội dung (đệm ngang --core-layout-page-padding-inline; đệm dọc --core-space-section-md cả trên lẫn dưới,
          AppShell.md mục Kích thước; không trần bề rộng; màn danh sách lấp đúng chiều cao nên main không cuộn)
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề + mô tả, không nút (màn danh sách)
      - khối danh sách = core-data-grid fill — khung chỉ bóng của DataGrid là bề mặt cả khối (ListScreen.md §2)
        - Toolbar ở đầu khung (DataGrid ghép, placement attached): ô tìm, nút Bộ lọc có số điều kiện, chip điều kiện
            — rồi nhóm phải: Cài đặt cột, vạch ngăn, nút "Thêm người dùng…" (Button primary, ngoài cùng)
        - cột: Tên (liên kết sang chi tiết), Email, Vai trò, Trạng thái (core-tag tone theo trạng thái); cột hành động ghim phải (DataGrid.md)
        - Pagination ở đáy khung — DataGrid ghép (ListScreen.md vùng 6), màn không tự đặt Pagination
```

🛑 **Mọi số đo trong sơ đồ là TÊN TOKEN, không phải con số.** Giá trị đọc ở bảng token [`../DESIGN.md`](../DESIGN.md) §12 — token ngữ nghĩa ở §12.3, số đo cục bộ của component ở §12.4 — chép con số vào spec màn là tạo bản sao thứ hai của một giá trị đã có chủ, và bản sao đó sẽ không được sửa cùng lúc ([`../../../.claude/CLAUDE.md`](../../../.claude/CLAUDE.md) §5).

Một mục `Trạng thái` điền đúng:

```text
- mặc định: DataGrid có dữ liệu, Pagination ở đáy khung hiện "1–20 / 137"
- đang tải: lần đầu — thân lưới trống cùng chiều cao, hàng giữ chỗ chỉ hiện khi tải quá khoảng trễ của LW14 (Skeleton.md mục Thời gian);
    các lần sau giữ hàng cũ, làm mờ và khoá thao tác; ô tìm và nút Bộ lọc vẫn dùng được
- rỗng (chưa có bản ghi): EmptyState first-use trong thân lưới — câu mời tạo mới, nút primary "Thêm người dùng…"
- rỗng (lọc không ra kết quả): EmptyState no-results — câu khác hẳn, nút secondary "Xoá bộ lọc". KHÔNG mời tạo mới ở đây
- lỗi: trạng thái lỗi trong thân lưới, tiêu đề cột giữ nguyên, nút "Thử lại" tải lại đúng truy vấn cũ. Lỗi áp cho cả màn (không phải lỗi tải lưới) thì Alert tone danger đứng ngoài khối danh sách, trên nó
- kiểm tra dữ liệu: không áp dụng — màn này không có form
```

---

## 4. Bắt buộc và tuỳ chọn

| Phần | Bắt buộc? | Ghi chú |
| --- | --- | --- |
| Ba khoá frontmatter | ✅ **Bắt buộc** | Cổng [`../../RULES.md`](../../RULES.md) §1 D1 chặn nếu thiếu |
| Nhãn fidelity dưới tiêu đề | ✅ **Bắt buộc** | |
| Hai dòng Khung / Quyền | ✅ **Bắt buộc** | Không có chúng thì không dựng được màn |
| Bảy mục H3 mỗi màn | ✅ **Bắt buộc**, đúng thứ tự | Mục không áp dụng vẫn giữ tiêu đề, ghi lý do bên dưới |
| Bảng câu chữ có cột khoá i18n | ✅ **Bắt buộc** | |
| Hai ca `rỗng` tách riêng | ✅ **Bắt buộc** ở màn danh sách | |
| Số đo lấy từ token | ✅ **Bắt buộc** | Số thô là lỗi |
| Bảng *Mã lỗi → chỗ hiện* | ✅ **Bắt buộc** khi màn gọi API | Request nào bảng bảo hiện lỗi ở `Alert` hay ở ô thì đặt cờ `MAN_TU_HIEN_LOI` ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §1): màn tự hiện, interceptor không mở hộp lỗi chồng; `CORE.AUTH.FORBIDDEN` đi đường chung ([`../../quy-uoc/fe-routing-guard.md`](../../quy-uoc/fe-routing-guard.md) §8) |
| Sơ đồ luồng giữa các màn | ⬜ Tuỳ chọn | Nên có khi luồng hơn hai màn |
| Bảng phân quyền theo từng nút | ⬜ Tuỳ chọn | Cần khi cùng một màn hiện khác nhau theo quyền. Màn Module ghi tên hành động ở `spec/<feature>/business-rules.md` §6, không ghi permission |
| Ghi chú hiệu năng | ⬜ Tuỳ chọn | Cần khi màn tải danh sách lớn |
| `Normalize on redesign` | 🛑 **Cấm** trước khi màn đã dựng xong | Mở khi màn đã dựng xong — [`../CLAUDE.md`](../CLAUDE.md) §2 |

---

## 5. Danh sách kiểm trước khi coi là xong

- [ ] Mọi component nhắc tới đều có dòng trong [`../COMPONENTS.md`](../COMPONENTS.md) §3.
- [ ] Mọi số đo là token, không phải số thô.
- [ ] Mọi câu chữ có khoá i18n.
- [ ] Đủ bảy mục H3 cho mỗi màn.
- [ ] Hai ca `rỗng` được tách (nếu là màn danh sách).
- [ ] Mục ảnh màn hình **không** trỏ tới file không tồn tại.
- [ ] Mọi trích dẫn vào `src/` dùng dạng đường dẫn + chuỗi tìm được trong tệp, không số dòng ([`../CLAUDE.md`](../CLAUDE.md) §3).
- [ ] Màn Module: không chép tên permission hay ý nghĩa thông báo từ `spec/<feature>/` — chỉ trỏ ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).
- [ ] `bash .claude/check-docs.sh` xanh.
