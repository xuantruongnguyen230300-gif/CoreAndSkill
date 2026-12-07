---
kind: luat
scope: du-an
verified: 2026-12-02
---

# Manager Green — Hồ sơ nông hộ của tôi (màn của tài khoản Nông hộ) — màn hình

✅ **ĐÃ ĐỐI CHIẾU** 2026-12-02. Viết 2026-11-28, Pha 1 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; đã mở source ra so trọn tệp ngày 2026-12-02, neo ở bảng dưới. Mục *Responsive* là suy diễn do chính tệp ghi "chưa đo", đọc mã không kiểm được ([`../CLAUDE.md`](../CLAUDE.md) §2). **Nông hộ tự đăng nhập trên web** (người dùng chốt 28/11/2026, P1-Q06): tài khoản của nông hộ là một người dùng Core của đơn vị **liên kết một hồ sơ nông hộ** (`CH-BR-14`, NH-BR-07). Pha 1 chỉ cần **màn hồ sơ của mình** — xem và, khi vai trò cho phép, sửa thông tin hộ — cùng **phạm vi dữ liệu hẹp** trên ba màn đã có (nhóm, nông hộ, vườn); nhật ký, công việc, yêu cầu cấp phát, yêu cầu bán hàng của hộ thuộc spec các pha sau (`CH-BR-13` áp cho mọi pha).

| Có thật hôm nay (đối chiếu 2026-12-02) | Ghi chú |
| --- | --- |
| Tuyến danh sách chuyển hướng `replaceUrl` sang hồ sơ của mình, lúc chờ giữ chỗ bằng `Skeleton`: `src/FE/src/app/modules/nong-nghiep/households/pages/household-list/household-list.page.ts` — `{ replaceUrl: true }`; `src/FE/src/app/modules/nong-nghiep/households/pages/household-list/household-list.page.html` — `<core-skeleton variant="heading" width="medium" />` | — |
| Chế độ hồ sơ của tôi trong trang chi tiết nông hộ: tiêu đề, `Alert` khi hộ ngừng hoạt động, `ObjectPage` neo: `src/FE/src/app/modules/nong-nghiep/households/pages/household-detail/household-detail.page.html` — `'nongNghiep.households.mine.title'`; `src/FE/src/app/modules/nong-nghiep/households/pages/household-detail/household-detail.page.html` — `'nongNghiep.households.mine.inactiveNotice'`; `src/FE/src/app/modules/nong-nghiep/households/pages/household-detail/household-detail.page.html` — `<core-object-page navigation="anchors">` | — |
| Không menu `…`, không đường dẫn quay về danh sách ở chế độ này: `src/FE/src/app/modules/nong-nghiep/households/pages/household-detail/household-detail.page.ts` — `if (!h || this.mine()) return [];` | — |
| Đầu `ObjectPage`: avatar chữ cái đầu cùng năm cặp nhãn–giá trị: `src/FE/src/app/modules/nong-nghiep/households/components/household-summary/household-summary.component.html` — `<core-avatar [name]="h.name" size="lg" />` | — |
| Section *Nhóm sản xuất của tôi* (chữ *Chưa thuộc nhóm nào*, liên kết *Xem nhóm* theo quyền Xem nhóm): `src/FE/src/app/modules/nong-nghiep/households/components/household-my-group/household-my-group.component.html` — `'nongNghiep.households.mine.noGroup'`; `src/FE/src/app/modules/nong-nghiep/households/components/household-my-group/household-my-group.component.html` — `'nongNghiep.households.mine.viewGroup'` | — |
| Section *Vườn của tôi*: lưới không Toolbar; hộp Thêm vườn khoá ô Nông hộ: `src/FE/src/app/modules/nong-nghiep/households/components/household-plots/household-plots.component.html` — `Lưới không Toolbar`; `src/FE/src/app/modules/nong-nghiep/plots/state/plot-dialog.store.ts` — `lockHousehold?: boolean` | — |
| Sửa hồ sơ: không vẽ Mã, Nhóm, Tài khoản, Hoạt động; lưu xong về trang hồ sơ: `src/FE/src/app/modules/nong-nghiep/households/pages/household-form/household-form.page.html` — `@if (!store.mine())`; `src/FE/src/app/modules/nong-nghiep/households/components/household-basic-fields/household-basic-fields.component.html` — `@if (!s.mine())`; `src/FE/src/app/modules/nong-nghiep/households/state/household-form.store.ts` — `'nongNghiep.households.mine.toast.updated'` | — |
| Phạm vi trên màn khác: ô lọc *Nhóm*, *Nông hộ* của vườn không vẽ; chip chỉ đọc ở nhóm sản xuất; bản ghi hộ khác như không tồn tại: `src/FE/src/app/modules/nong-nghiep/plots/components/plot-list/plot-list.component.ts` — `if (this.scoped()) return ALL_FILTERS.filter((d) => d.key === 'isActive');`; `src/FE/src/app/modules/nong-nghiep/production-groups/pages/production-group-list/production-group-list.page.ts` — `nongNghiep.chung.phamVi.nongHoCuaToi`; `src/FE/src/app/modules/nong-nghiep/households/pages/household-detail/household-detail.page.html` — `'nongNghiep.chung.phamVi.veHoSo'` | — |
| Câu chữ của tệp đã có khoá và đúng chữ: `src/FE/public/i18n-app/vi.json` — `Hồ sơ nông hộ của bạn đang ở trạng thái Ngừng hoạt động nên chưa tạo được chứng từ mới.`; `src/FE/public/i18n-app/vi.json` — `Chỉ dữ liệu của nông hộ tôi` | Câu chữ của tệp người dùng duyệt 2026-12-04, tiền tố chờ duyệt đã gỡ |

**Không dựng màn mới.** Hồ sơ của tôi là **chế độ** của trang chi tiết nông hộ ([50](./50-nong-nghiep-nong-ho-vuon.md), mục *Chi tiết nông hộ*), cộng một bước chuyển hướng ở địa chỉ danh sách và vài thay đổi chỉ vẽ cho người liên kết. Khuôn chung, khối địa chỉ, khối tệp ở [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>") và [49](./49-nong-nghiep-nhom-san-xuat.md). Màn **Hồ sơ cá nhân của Core** ([03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md): họ tên, đổi mật khẩu của tài khoản) là chuyện khác và không đổi.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Nông hộ* ở nhóm *Vận hành sản xuất* (tệp 44) — với tài khoản liên kết, mục này dẫn thẳng tới hồ sơ của mình
> **Quyền:** theo vai trò của Core như mọi người dùng (gợi ý vai trò *Nông hộ* ở [`README.md`](../../../spec/nong-nghiep/README.md) §5: Xem nông hộ, vườn, nhóm); **cộng** phạm vi dữ liệu theo liên kết (`CH-BR-13`, NH-BR-12): chỉ bản ghi **của nông hộ mình**, kể cả khi vai trò có quyền rộng hơn (LTK-AC-03.2). Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** [`nong-ho/business-rules.md`](../../../spec/nong-nghiep/nong-ho/business-rules.md) (NH-US-05, NH-AC-05.1…05.11, NH-BR-07, NH-BR-12), [`loai-tai-khoan-doi-tuong/business-rules.md`](../../../spec/nong-nghiep/loai-tai-khoan-doi-tuong/business-rules.md) (LTK-US-03, LTK-BR-04, LTK-BR-06), [`nhom-san-xuat/business-rules.md`](../../../spec/nong-nghiep/nhom-san-xuat/business-rules.md) (NSX-US-05), [`vuon-ao-chuong/business-rules.md`](../../../spec/nong-nghiep/vuon-ao-chuong/business-rules.md) (VAC-BR-12), luật chung `CH-BR-13`, `CH-BR-14`, `CH-TB-11` ở README §4. Giả định áp: P1-Q06 (chốt), Q07, Q21 (README §7). Phạm vi dữ liệu là **giả định đơn giản nhất** (⏳ P1-Q07) — người dùng đã đánh dấu đáng xem lại khi thử tay.

---

## Hồ sơ nông hộ của tôi (`/nong-nghiep/households/:id`, chế độ tài khoản liên kết)

### Sơ đồ bố cục

**Vào màn.** Người dùng liên kết nông hộ bấm mục menu *Nông hộ* (`/nong-nghiep/households`, tuyến danh sách) thì tuyến **chuyển hướng** (thay thế lịch sử, `replaceUrl`) sang `/nong-nghiep/households/:id` của hộ mình; danh sách một dòng không có ích gì cho người dùng này. Người dùng không liên kết thấy danh sách như [50](./50-nong-nghiep-nong-ho-vuon.md). Cách FE biết người dùng có liên kết hay không (một lời đọc "hồ sơ của tôi" trả mã nông hộ hay không liên kết) là việc của `backend-expert` — *Cần chốt* 1.

```text
- Khung ứng dụng
  - main — cuộn theo nội dung
    - Alert tone="warning" (chỉ khi nông hộ Ngừng hoạt động) — "Hồ sơ nông hộ của bạn đang ở trạng thái Ngừng hoạt động nên chưa tạo được chứng từ mới." (NH-AC-05.10); đứng ngoài ObjectPage, trên nó
    - PageHeader — tiêu đề "Hồ sơ nông hộ của tôi"; mô tả một dòng = tên nông hộ; KHÔNG đường dẫn (không có danh sách để quay về)
      - [corePageMeta] — core-tag Trạng thái
      - [corePageActions] — Button secondary icon `edit` "Sửa hồ sơ…" — CHỈ khi vai trò có quyền Sửa nông hộ; KHÔNG Menu `…` (không loại bỏ khỏi nhóm, không ngừng hoạt động, không xoá, không gán ban quản lý — hộ không tự làm các việc này)
    - core-object-page navigation="anchors"
      - [coreObjectPageHeader] — core-avatar chữ cái đầu + năm cặp nhãn–giá trị: Mã nông hộ · Nhóm sản xuất (chữ; liên kết sang chi tiết nhóm chỉ khi có quyền Xem nhóm) · Số điện thoại · Tổng diện tích · Năng lực sản xuất
      - section "Thông tin chung" — Descriptions như [50]: Tên nông hộ · Số điện thoại · E-mail · Giới tính · Ngày sinh · Số CCCD · Nơi cấp · Ngày cấp · Địa chỉ liên hệ
      - section "Nhóm sản xuất của tôi" — Descriptions chỉ đọc: Tên nhóm · Loài nuôi trồng · Tiêu chuẩn · Địa chỉ · Chế độ công khai + liên kết "Xem nhóm" (chỉ khi có quyền Xem nhóm; mở chi tiết nhóm chế độ chỉ đọc — NSX-AC-05.2); hộ bị loại khỏi nhóm: chữ "Chưa thuộc nhóm nào" (NH-AC-05.11)
      - section "Vườn của tôi" — DataGrid không Toolbar, hai mươi dòng một trang; cột Tên vườn · Địa chỉ · Diện tích (ha) · Năng lực sản xuất · Trạng thái; bấm tên mở hộp xem vườn ([50](./50-nong-nghiep-nong-ho-vuon.md)); nút "Thêm vườn" ở `[coreSectionActions]` CHỈ khi vai trò có quyền Thêm vườn — hộp Thêm điền sẵn và khoá ô Nông hộ
      (KHÔNG section "Tài khoản đăng nhập": người dùng đang đăng nhập bằng chính tài khoản đó)
```

**Sửa hồ sơ** (`/nong-nghiep/households/:id/edit`, khi có quyền Sửa): cùng trang form của [50](./50-nong-nghiep-nong-ho-vuon.md) (K4), tiêu đề "Sửa hồ sơ của tôi", **bỏ bốn ô** *Mã nông hộ*, *Nhóm sản xuất*, *Tài khoản đăng nhập*, *Hoạt động* (không vẽ — hộ không tự đổi mã, nhóm, liên kết, trạng thái; máy chủ cũng từ chối). Còn sửa được: Tên, Số điện thoại, E-mail, Giới tính, Ngày sinh, CCCD, Nơi cấp, Ngày cấp, Địa chỉ liên hệ. Lưu xong về trang hồ sơ (không về danh sách) và hiện toast.

**Phạm vi trên các màn khác của nhóm (Pha 1):**

| Màn | Người liên kết thấy | Khác biệt giao diện |
| --- | --- | --- |
| Nhóm sản xuất ([49](./49-nong-nghiep-nhom-san-xuat.md)) | Chỉ **nhóm của mình**, chỉ đọc (NSX-AC-05.1…05.3) | Danh sách một dòng; không "Thêm mới", không `edit`, `delete`; chi tiết không `[corePageActions]`; tab *Nông hộ* chỉ có hộ của mình; tab *Ban quản lý* và *Vườn* hiện theo quyền Xem, cũng chỉ phần của mình |
| Vườn ([50](./50-nong-nghiep-nong-ho-vuon.md)) | Chỉ **vườn của hộ mình** (VAC-BR-12) | Ô lọc *Nhóm sản xuất* và *Nông hộ* **không vẽ** (đã cố định); nút theo quyền vai trò |
| Danh mục (loài, vật tư, dịch bệnh…) | Theo quyền vai trò — danh mục không có chủ thể nông hộ (`CH-BR-13`) | Không đổi |

**Chip chỉ đọc.** Mọi **danh sách có chủ thể nông hộ** mà người liên kết mở (nhóm, vườn; các pha sau thêm) hiện một chip **chỉ đọc** "Chỉ dữ liệu của nông hộ tôi" trong hàng chip của Toolbar — điều kiện hệ thống áp phải hiện, trừ đơn vị ([ListScreen.md](../Templates/ListScreen.md) §3 điều 2). Chip không gỡ được, không đếm vào số trên nút Bộ lọc, không có nút "Xoá bộ lọc" cho riêng nó ([Filter.md](../Components/Filter.md) mục chip chỉ đọc). Mở bản ghi của hộ khác theo địa chỉ thì như bản ghi **không tồn tại** (`CH-TB-11`, NH-AC-05.6): `EmptyState` `error` "Không còn tồn tại" kèm nút về trang hồ sơ của mình — không nói "không có quyền", để không lộ bản ghi có tồn tại.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang · nút sửa | Hồ sơ nông hộ của tôi · Sửa hồ sơ… | `nongNghiep.households.mine.title` · `.action.edit` |
| Dải cảnh báo hộ ngừng hoạt động | Hồ sơ nông hộ của bạn đang ở trạng thái Ngừng hoạt động nên chưa tạo được chứng từ mới. | `nongNghiep.households.mine.inactiveNotice` |
| Tiêu đề hai section riêng | Nhóm sản xuất của tôi · Vườn của tôi | `nongNghiep.households.mine.section.group` · `.section.plots` |
| Liên kết xem nhóm · chưa thuộc nhóm | Xem nhóm · Chưa thuộc nhóm nào | `nongNghiep.households.mine.viewGroup` · `.noGroup` |
| Tiêu đề trang sửa | Sửa hồ sơ của tôi | `nongNghiep.households.mine.form.title` |
| Chip chỉ đọc | Chỉ dữ liệu của nông hộ tôi | `nongNghiep.chung.phamVi.nongHoCuaToi` |
| Không còn tồn tại · nút về hồ sơ | Bản ghi không còn tồn tại. · Về hồ sơ của tôi | `nongNghiep.chung.phamVi.khongTonTai` · `.veHoSo` |
| Toast lưu hồ sơ | Đã lưu hồ sơ của bạn. | `nongNghiep.households.mine.toast.updated` |

Các chữ còn lại (nhãn mục, tên section chung) dùng khoá của chi tiết nông hộ ở tệp 50, không khai lại.

### Trạng thái

Như chi tiết nông hộ ở [50](./50-nong-nghiep-nong-ho-vuon.md) và K12. Riêng màn này:

- **chuyển hướng ở tuyến danh sách:** lúc chờ lời đọc "hồ sơ của tôi", vùng nội dung giữ chỗ (Skeleton khung ObjectPage), không nháy danh sách rồi mới nhảy; chuyển hướng bằng `replaceUrl` nên nút Back không quay lại tuyến danh sách.
- **người dùng không liên kết mở tuyến hồ sơ của tôi** (địa chỉ gõ tay): tuyến `:id` bình thường theo [50](./50-nong-nghiep-nong-ho-vuon.md); không có tuyến riêng "của tôi" nên không ca này.
- **tài khoản liên kết bị khoá ở màn Người dùng của Core:** không đăng nhập được (Core, LTK-AC-03.3); hồ sơ nông hộ không đổi.
- **gỡ liên kết** (xoá ô Tài khoản đăng nhập ở hồ sơ hộ): người đó đăng nhập lại thành người dùng không liên kết, thấy theo vai trò như nhân viên (LTK-AC-03.4).
- **nông hộ Ngừng hoạt động:** dải `Alert` `warning` ở đầu; hồ sơ vẫn đọc, sửa được nếu có quyền; các màn nghiệp vụ pha sau không cho tạo chứng từ mới cho hộ ngừng (NH-AC-05.10).
- **kiểm tra dữ liệu, đang tải, lỗi:** như K4 (form) và K12.

### Responsive

Như chi tiết nông hộ ở [50](./50-nong-nghiep-nong-ho-vuon.md) và K13: header ObjectPage xếp ngang rồi xuống dòng, không cắt chữ; Descriptions tự chia cột; lưới vườn cuộn ngang trong vùng lưới. Người dùng nông hộ có thể dùng điện thoại nhiều hơn nhân viên (suy diễn): dưới 749px nút "Sửa hồ sơ…" ở `[corePageActions]` về đầu vùng nội dung ([AppShell.md](../Components/AppShell.md) mục *Thẻ thanh đầu*); chưa đo trên thiết bị thật.

### Icon

Bảng [Icons.md](../Icons.md) §5: `edit`, `add` (Thêm vườn), `show` (xem vườn), `refresh`. Chip chỉ đọc không icon xoá. Menu: `business-card` (như tệp 44). Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Lời đọc "hồ sơ của tôi":** FE cần biết người dùng có liên kết nông hộ nào để chuyển hướng và để ẩn ô lọc, nút. Đề xuất một lời đọc riêng (trả mã nông hộ hoặc không liên kết) hơn là suy từ danh sách một dòng. *Ai trả lời:* `backend-expert`, `architect` (phạm vi dữ liệu theo dòng là việc module — ADR-0176 quyết định 2.6).
2. **Ô nào nông hộ tự sửa được:** spec nghiệp vụ chỉ nói vai trò *Nông hộ* gợi ý chỉ `read` (NH-AC-05.8); không nói ô nào sửa được khi vai trò có `update`. Spec chọn: bỏ *Mã*, *Nhóm*, *Tài khoản*, *Hoạt động*; sửa phần thông tin cá nhân và địa chỉ. *Ai trả lời:* người dùng; `ba-analyst` thêm AC.
3. **Nhãn mục menu *Nông hộ* với tài khoản liên kết:** nhãn menu là dữ liệu chung của máy chủ, không đổi theo người dùng nên vẫn là "Nông hộ" dù đích là hồ sơ riêng. Muốn nhãn "Hồ sơ của tôi" cần một mục menu thứ hai chỉ hiện cho người liên kết — chưa có cơ chế (menu theo quyền, không theo liên kết). *Ai trả lời:* `architect`.
4. **Trang chủ của nông hộ:** sau đăng nhập về trang chủ của Core ([04-trang-chu.md](./04-trang-chu.md)); trang chủ riêng thuộc Pha 6 (`trang-chu`). *Ai trả lời:* người dùng, ở Pha 6.
5. **Hộ liên kết có quyền xoá hay ngừng chính hồ sơ mình:** spec không vẽ mục nào ở menu `…` dù vai trò có quyền; nếu muốn cho phép thì dùng lại menu của [50](./50-nong-nghiep-nong-ho-vuon.md). *Ai trả lời:* người dùng.

---

## Phân quyền theo nút — chế độ hồ sơ của tôi

Ngoài quyền theo vai trò ở [50](./50-nong-nghiep-nong-ho-vuon.md), người liên kết **không bao giờ** thấy: menu `…` của nông hộ (gán vai trò ban quản lý, loại bỏ khỏi nhóm, ngừng hoạt động, xoá), section *Tài khoản đăng nhập*, bốn ô bị bỏ ở form sửa, nút *Thêm mới*, `edit`, `delete` của nhóm sản xuất. Phạm vi này do vai trò **và** liên kết cùng quyết (`CH-BR-13`): vai trò toàn quyền nhưng đã liên kết vẫn chỉ thấy hộ mình (LTK-AC-03.2). Tên khoá ở mục *Quyền* của từng tệp menu, không chép sang đây.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn là màn Module, không có seam `CORE_SCREEN_EXT`.
