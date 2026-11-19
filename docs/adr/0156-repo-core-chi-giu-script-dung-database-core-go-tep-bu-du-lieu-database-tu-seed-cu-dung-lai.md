---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0156 — Repo Core chỉ giữ script dựng database Core: gỡ cả năm tệp bù dữ liệu dưới `database/bu-du-lieu/`; database bootstrap từ seed cũ dựng lại; luật tệp bù ở runbook §11 giữ cho tệp về sau

> **Trạng thái:** Đã chấp nhận (2026-11-17)

## Bối cảnh

### Người dùng chốt ngày 2026-11-17

Kiến trúc sư kiểm kê `scripts/`, `database/` cùng ngày, chỉ đọc, và đưa hai phương án gỡ: A — chỉ gỡ hai tệp đảo; B — gỡ cả thư mục `database/bu-du-lieu/`. Người dùng chọn B: *"tôi cần db core thôi"*.

### Hiện trạng đọc ngày 2026-11-17, trước lượt gỡ

| Đo gì | Kết quả |
| --- | --- |
| Tệp dưới `database/bu-du-lieu/` | `0001` thêm mục `he-thong-don-vi` cho đơn vị hệ thống bootstrap trước ADR-0122, chèn tên `pi-building`; đã commit — `git log -- database/bu-du-lieu/` ra `740a00d`. `0002` đổi tên PrimeIcons sang tên Tabler (ADR-0132 quyết định 14); `0003` là tệp đảo của nó. `0004` đổi hai mục từ tên Tabler sang tên ổn định hiện hành (ADR-0141 quyết định 43); `0005` là tệp đảo của nó. `0002`–`0005` chưa từng commit |
| Ai gọi | Không lệnh cài, cổng hay đường máy dev nào. Lệnh cài không đụng thư mục này (ADR-0136 quyết định 3); `scripts/dev/ap-db-dev.sh` không gọi. Chỉ test của chính các tệp gọi: ba lớp `CoreTenantSeedMenuIconBackfill*` và phần chạy tệp bù của `SystemTenantMenuDatabaseTests`, dưới `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Tenants/` |
| Bản cài mới | Không bao giờ chạy chúng: lệnh bootstrap seed theo nguồn seed hiện hành — [`../database/script-runbook.md`](../database/script-runbook.md) §11, bảng khác biệt, hàng *Bản cài mới* |
| Seed ở commit đã push | `git show 9fb1767:src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs` ra `"pi-home"`: database bootstrap từ bản đã push mang tên PrimeIcons. `0002` rồi `0004` là đường duy nhất trong repo đưa các tên đó về tên ổn định hiện hành |
| Tệp đảo | `0003`, `0005` phục vụ đường hoàn của hai lô giao diện — gỡ PrimeNG, đổi sang SAP-icons — mà ADR-0143, ADR-0144 đã thay. Khối xác nhận của chúng mang một rủi ro đã biết, chưa canh: đoạn ⚠️ về khoá xác nhận bị đặt sẵn ở runbook §11 |

## Quyết định

1. **Người dùng chốt: repo Core chỉ giữ script dựng database Core** — `database/scripts/`, `database/cai-dat-db-moi.sh`, `database/van-hanh/`, `database/dev/`. `backend-expert` gỡ cả năm tệp dưới `database/bu-du-lieu/`, các test chỉ tồn tại để giữ chúng, và chú thích trong mã, SQL trỏ tới chúng — cùng một lượt.
2. **Database bootstrap từ seed cũ không có đường nâng cấp bằng tệp trong repo; nó dựng lại.**
   - Máy dev: đoạn *Dựng lại từ đầu khi lỡ tay* ở runbook §6 — `dropdb`, rồi `bash scripts/dev/ap-db-dev.sh`.
   - Bản cài khác: dựng lại bằng `database/cai-dat-db-moi.sh` (runbook §3.3), hoặc người vận hành tự viết tệp bù theo runbook §11 từ bảng đổi tên trong `CHANGELOG.md`. Repo không cấp tệp cho đường đó.
   - Dấu hiệu một database cần dựng lại: mục menu Core không có icon — tên lạ thì FE không vẽ ([`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3) —, hoặc tệp nghiệm thu sau bootstrap đỏ ở phép `[M17]` với `dang co 0`.
3. **Cơ chế bù dữ liệu giữ cho tệp về sau.** Thư mục `database/bu-du-lieu/` vẫn là chỗ của tệp bù. Luật ở runbook §1, §11 — khác script schema ở đâu, bảy tính chất, cách chạy —, dòng của nó ở [`../OWNERSHIP.md`](../OWNERSHIP.md) và dòng của thư mục trong khối `core-paths` giữ nguyên. Thư mục rỗng thì git không giữ; không thêm tệp giữ chỗ. Tệp bù mới đánh số từ `0006` — không dùng lại số của tệp đã gỡ.
4. **Tài liệu theo quyết định này, cùng ngày, do kiến trúc sư sửa:** runbook §1, §3.4, §11 và bảng trạng thái đầu tệp; thẻ `meta-menu.md`; `CHANGELOG.md`; [`../wiki-core/be/17-multi-tenant.md`](../wiki-core/be/17-multi-tenant.md).

## Phương án đã cân nhắc và vì sao loại

Phương án đã chọn là B của bản kiểm kê. Bốn phương án còn lại:

### Phương án A — Giữ `0001`, `0002`, `0004`; chỉ gỡ hai tệp đảo `0003`, `0005`

**Được:** database bootstrap từ seed cũ — gồm database dev của người dùng nếu chưa qua `0002`, `0004` — lên tên hiện hành mà giữ dữ liệu. Rủi ro khoá xác nhận cũng hết vì không còn tệp đảo. Bản kiểm kê khuyên phương án này.

**Mất:** ba tệp, phần còn lại của ba lớp test chạy Docker và ba mục con runbook phải giữ đúng, cho một đường chỉ database cũ đi.

**Vì sao loại:** người dùng chọn B. Chọn B là chấp nhận ba điều kiện bản kiểm kê đặt cho nó: không database nào ngoài database dev của người dùng mang seed cũ; database dev đó đã qua `0001`, `0002`, `0004`, hoặc người dùng dựng lại; `CHANGELOG.md` mất đường nâng cấp tự động.

### Phương án C — Không gỡ gì; README ghi rõ chỉ cần các lệnh dựng database

**Được:** không mất đường nào. Đây là phương án đơn giản nhất.

**Mất:** hai tệp đảo không ai gọi, test đảo chạy Docker và rủi ro chưa canh của khối xác nhận ở lại; người clone vẫn thấy năm tệp mà bản cài mới không dùng.

**Vì sao loại:** không đáp ứng *chỉ database Core*.

### Phương án D — Gộp `0002` và `0004` thành một tệp đổi thẳng tên PrimeIcons sang tên ổn định

**Được:** đường xuôi còn một tệp.

**Mất:** một tệp mới cùng test mới để bớt một tệp.

**Vì sao loại:** tốn hơn lợi, và vẫn trái *chỉ database Core*.

### Phương án E — Gỡ luôn cơ chế: runbook §11, dòng `core-paths`, dòng sổ chủ quyền

**Được:** `docs/` ngắn hơn khoảng một mục.

**Mất:** quyết định sau đòi bù dữ liệu phải gom lại bảy tính chất từ ADR-0122 điểm 5, ADR-0132 quyết định 14 và nhật ký 2026-11-10. Gỡ dòng `core-paths` mà giữ §11 thì một tệp bù mới ghi thẳng bảng schema `core` mà không qua `core-reviewer` — nên hai thứ phải đi cùng nhau.

**Vì sao loại:** giữ luật khi chưa có tệp không tốn gì ngoài một mục runbook; gỡ thì mất chỗ gom bài học. Đổi ý thì gỡ cả bốn chỗ cùng một lượt: mục chung ở runbook §11, dòng sổ chủ quyền, dòng `core-paths`, hàng định tuyến ở `.claude/agents/core-reviewer.md`.

## Hệ quả

### Tích cực

- `database/` chỉ còn thứ dựng database Core; người clone không phải phân biệt tệp nào cần.
- Bớt ba lớp test chạy Docker và năm mục con runbook phải giữ đúng.
- Rủi ro khoá xác nhận bị đặt sẵn không còn tệp nào chịu.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Database bootstrap từ seed cũ phải dựng lại** | Mọi database bootstrap từ commit đã push mang tên PrimeIcons, hay tên Tabler nếu chỉ qua `0002`; mục menu Core ở đó không có icon, không lỗi nào báo. Gồm database dev của người dùng nếu chưa qua `0002`, `0004`. Database bootstrap trước ADR-0122 mà chưa qua `0001` thì thiếu mục *Đơn vị*. Dựng lại là mất dữ liệu trong database đó: tài khoản, vai trò, chế độ xem, mật khẩu đã đổi |
| **Dự án hạ nguồn không có đường nâng cấp tự động** | Bản cài có dữ liệu thật dựng từ seed cũ: tự viết tệp bù theo runbook §11 từ bảng đổi tên trong `CHANGELOG.md`, hoặc dựng lại. Hôm nay chưa có dự án hạ nguồn nào |
| **`0002`–`0005` mất hẳn** | Chưa từng commit, nên git không lấy lại được. Chỉ `0001` lấy lại được bằng `git show` |
| **Đường rút lui của hai lô giao diện hết** | ADR-0132 *Rút lui nếu sai* bước 3 và tệp đảo của ADR-0141: hoàn lô về PrimeNG hay về Tabler thì dựng lại database, hoặc viết tệp đảo mới |
| **Thêm một mục ⚠️ Phá vỡ** | Người kéo bản mới về với database cũ phải đọc `CHANGELOG.md` và dựng lại |

### Dấu hiệu quyết định này bắt đầu sai

- Có người báo sidebar mất icon hay thiếu mục *Đơn vị* sau khi kéo bản mới, trên database có dữ liệu không bỏ được.
- Một dự án hạ nguồn xuất hiện với bản cài bootstrap trước 2026-11-17.
- Có lý do thật để hoàn về PrimeNG hay Tabler.

### Rút lui nếu sai

1. **`0001`:** người dùng lấy lại tệp bằng `git show 740a00d:database/bu-du-lieu/0001__core__he-thong-don-vi-menu.sql`, đặt đúng tên cũ dưới `database/bu-du-lieu/` — số `0001` chưa ai dùng lại (quyết định 3). Mục con của nó ở runbook lấy từ `git show 9fb1767:docs/database/script-runbook.md`, mục `11.1`.
2. **Đường xuôi tên cũ → tên ổn định:** `backend-expert` viết một tệp bù mới, số từ `0006`, theo runbook §11: bảng đổi tên ở `CHANGELOG.md`, test chạy chính tệp (tính chất 6), qua `core-reviewer` BE. Không cần tệp đảo nếu không hoàn lô nào.
3. ADR mới thay hay sửa một phần ADR này; dòng trạng thái các ADR ở bảng dưới thêm đoạn tương ứng.

Không bước nào do agent chạm database — người dùng chạy tệp. Chi phí: một lượt `backend-expert`, một lượt kiến trúc sư sửa runbook và `CHANGELOG.md`.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Đo ở *Hiện trạng*: không lệnh cài, cổng hay đường máy dev nào gọi năm tệp; chỉ test của chính chúng. Người dùng muốn repo chỉ còn thứ dựng database Core. **Chưa đo:** database nào ngoài máy dev của người dùng mang seed cũ — người dùng chấp nhận là không có |
| 2 | Phương án đơn giản hơn, vì sao không đủ | C — không gỡ, chỉ ghi README: giữ tệp không ai gọi, test Docker và rủi ro chưa canh; không đáp ứng *chỉ database Core* |
| 3 | Chi phí vận hành thêm | Giảm: bớt test Docker, bớt mục runbook. Thêm: mỗi database mang seed cũ một lần dựng lại |
| 4 | Ai bảo trì | Không còn tệp nào để bảo trì. Luật ở runbook §11: kiến trúc sư. Tệp bù về sau: `backend-expert` của lượt đòi nó |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai*. `0002`–`0005` không lấy lại được — viết tệp mới |
| 6 | Có buộc Core biết nghiệp vụ không | Không — chỉ bớt |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết hiệu lực | Còn áp dụng hôm nay |
| --- | --- | --- | --- |
| [0122](0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md) | Sửa một phần | Điểm 5 vế *một script bù dữ liệu thêm mục cho đơn vị hệ thống đã có* — tệp `0001` và việc người dùng chạy nó | Điểm 1–4, 6. Năm tính chất của điểm 5 sống tiếp ở runbook §11 làm luật cho tệp về sau |
| [0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) | Sửa một phần | Quyết định 14 bước 3, 5 — script bù `0002`, script đảo `0003`, người dùng chạy và giữ chúng; *Rút lui nếu sai* bước 3 vế script đảo | Câu *script đã chạy ở bản cài nào thì không sửa nội dung* — tính chất 5 ở runbook §11. Bước 6 — dự án hạ nguồn bù mục menu của module mình. Phần còn lại của quyết định 14 như các ADR sau đã để lại |
| [0140](0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) | Sửa một phần | Quyết định 26 vế hợp đồng icon menu, bước 3 và 6 — script bù mới, script đảo, người dùng chạy | Phần ADR-0141, ADR-0144 để lại |
| [0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) | Sửa một phần | Quyết định 43 vế script bù `0004`, script đảo `0005`, thứ tự hoàn `0005` trước `0003`, và việc chạy script bù trên mọi database đã seed | Quyết định 36 vế dạng lưu tên, icon mặc định `record` |
| [0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) | Sửa một phần | Quyết định 6 vế *script bù giữ nguyên* | Phần còn lại của quyết định 6. *Rút lui nếu sai* bước 3 — đổi tên icon về sau thì viết tệp bù mới theo runbook §11 |
| [0136](0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md), [0154](0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) | Không đổi | — | Toàn bộ. Câu nhắc `database/bu-du-lieu/` của chúng tả lệnh cài không đụng thư mục, và một đường bù về sau — vẫn đúng khi cơ chế giữ |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái ADR-0122, 0132, 0140, 0141, 0144, và các tệp ở quyết định 4.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Thư mục `database/bu-du-lieu/` không còn trên đĩa (đọc 2026-11-17, sau lượt `backend-expert` song song); `git ls-tree -r --name-only HEAD -- database/bu-du-lieu` vẫn ra tệp `0001` | Lệnh đó không in gì | Người dùng commit việc gỡ | Người dùng |
| Test và chú thích đã gỡ trong lượt `backend-expert` song song — phiên chính báo build và test xanh; chưa ai đối chiếu với ADR này | `grep -rn "bu-du-lieu" src database` không in gì | Lượt `core-reviewer` BE | `core-reviewer` |
| [`../Design/Icons.md`](../Design/Icons.md), bảng rủi ro, hàng 2 bảo người dùng chạy script bù `0004` | Dựng lại database theo quyết định 2 | Lượt `design-expert` kế tiếp | `design-expert` |

## Liên quan

- [ADR-0122](0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md), [ADR-0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md), [ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) — ba quyết định sinh ra các tệp đã gỡ.
- [ADR-0136](0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md) — lệnh cài database trống và lệnh một chạm máy dev, đường dựng lại.
- [`../database/script-runbook.md`](../database/script-runbook.md) §6, §11; [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3; [`../kien-truc-core-module.md`](../kien-truc-core-module.md), khối `core-paths`.
