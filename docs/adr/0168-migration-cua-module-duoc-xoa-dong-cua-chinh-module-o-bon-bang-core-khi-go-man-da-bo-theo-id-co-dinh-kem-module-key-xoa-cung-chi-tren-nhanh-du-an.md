---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0168 — Migration của module được xoá dòng của **chính module** ở bốn bảng `core` khi gỡ một màn đã bỏ: chọn theo id cố định đã seed kèm ràng buộc `module_key`, xoá cứng, không bao giờ dòng của Core hay module khác; chỉ trên nhánh dự án

> **Trạng thái:** Đã chấp nhận (2026-11-21) · Bổ sung bởi [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) (2026-11-28)

## Bối cảnh

Ngày 2026-11-21 người dùng bỏ menu Phòng học của module `trung-tam` ([`../../spec/trung-tam-day-them/README.md`](../../spec/trung-tam-day-them/README.md) §8, Q-16) sau khi khối Phòng học đã có mã và đã áp ở database dev: bảng `trung_tam.room` (script `0004`), tài nguyên `trung-tam.rooms` và bốn khoá `trung-tam.rooms.*` (migration đầu của module, script `0001`), mục menu `trung-tam-rooms` của mỗi đơn vị (lệnh seed). Bảng đi bằng migration xuôi của module — [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 4.

Khoá, tài nguyên, mục menu và gán quyền vai trò thì không có đường. Ngoại lệ có tên của luật E6 ([`../database/migration-policy.md`](../database/migration-policy.md) §1) chỉ cho migration của module `INSERT … ON CONFLICT … DO NOTHING` vào `core.permission_resource`, `core.permission`; cấm `UPDATE`, `DELETE`, cấm chạm bảng `core` khác. §4.1 cùng tệp cấm xoá tự động (điều kiện 3) và đòi quyết định riêng cho migration ghi dữ liệu đơn vị. Bản trước của ADR-0167 quyết định 4 vì thế giữ khoá ở nguồn khoá và migration đầu, chờ người dùng chốt.

Kiến trúc sư trình ba phương án — sửa migration seed rồi dựng lại database dev; giữ khoá mãi; nới ngoại lệ E6 thật hẹp. Người dùng chọn phương án thứ ba cùng ngày.

Kiến trúc sư đọc ngày 2026-11-21:

| Đọc gì | Kết quả |
| --- | --- |
| Dòng rooms ở migration đầu | `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Persistence/Migrations/20261121143301_SeedKhoaQuyenTrungTam.cs`, chuỗi `('7c1a0000-0000-7000-8000-000000000004', 'trung-tam.rooms', 'resource.trung-tam.rooms', 'trung-tam'` — id cố định, `module_key` của module; bốn khoá cùng tệp, chuỗi `'trung-tam.rooms.read', 'trung-tam.rooms'` |
| Khoá ngoại của bốn bảng | [`../database/schema-core.md`](../database/schema-core.md) §5.2, §5.3, §6.1: `menu_item.required_permission_id` và `permission.resource_key` là `RESTRICT`; `role_permission.permission_id` là `CASCADE`; `uq_permission_resource_key` unique **đầy đủ** — tài nguyên xoá mềm giữ khoá mãi |
| Cột `module_key` | Có ở `core.permission_resource` và `core.menu_item` — `NULL` là của Core; không có ở `core.permission`, `core.role_permission` |
| Mục menu | `id` sinh theo từng đơn vị, không cố định; `code` duy nhất trong một đơn vị, không duy nhất giữa Core và các module |
| Migration gỡ đã có | `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Persistence/Migrations/20261121153803_GoPhongHocVaChoPhepTrungTenMon.cs`, chuỗi `DELETE FROM core.permission_resource WHERE id = '7c1a0000-0000-7000-8000-000000000004';` — viết theo lệnh người dùng trước quyết định này; đã áp ở database dev; script `database/scripts/modules/trung-tam/0008__trung-tam__go-phong-hoc-va-cho-phep-trung-ten-mon.sql` đã vào lịch sử script kèm checksum |
| Nguồn khoá, nguồn seed | Đã gỡ rooms. Kiểm: `grep -rln "rooms" src/BE/Modules/TrungTam --include=*.cs` — PASS khi mọi tệp in ra nằm dưới `Persistence/Migrations/` |

Giữ khoá mãi thì: nguồn khoá giữ khoá chết để cặp đối chiếu của luật B9 không lệch; màn Vai trò hiện hàng *Phòng học* cho mọi vai trò; mục `trung-tam-rooms` còn trong database của mỗi đơn vị, ai có khoá đọc thấy một mục dẫn tới tuyến FE đã gỡ. Mỗi màn bỏ về sau cộng thêm đúng chừng ấy rác.

## Quyết định

Người dùng chốt ngày 2026-11-21: nới ngoại lệ E6 thật hẹp. Kiến trúc sư ghi điều kiện cùng ngày. Danh sách điều kiện đủ để viết một migration gỡ sống ở [`../database/migration-policy.md`](../database/migration-policy.md) §1, đoạn *Gỡ dòng của chính module*; dưới đây là quyết định và lý do.

1. **Migration của một module được `DELETE` dòng của chính module ở đúng bốn bảng `core`** — `core.menu_item`, `core.role_permission`, `core.permission`, `core.permission_resource` —, khi một màn của module bị bỏ theo quyết định đã ghi ở spec hay ADR. Không bao giờ dòng của Core hay của module khác. Không `UPDATE`, không `TRUNCATE`, không bảng `core` nào khác.
2. **Chọn dòng bằng hai vị từ.** Vị từ thứ nhất: id cố định mà migration của **chính module** đã seed — mục menu không có id cố định nên dùng mã mục. Vị từ thứ hai buộc dòng vào khoá module: `module_key` ở bảng có cột ấy, `resource_key` ở `core.permission`, tập id khoá đang gỡ ở `core.role_permission`. Không `LIKE`, không câu con. Vị từ thứ hai là chốt chặn khi chép nhầm id: id của Core chép sang thì câu xoá không trúng dòng nào, thay vì xoá khoá Core và — qua `CASCADE` của `role_permission` — mọi lần cấp khoá đó ở mọi đơn vị.
3. **Xoá cứng.** Tài nguyên xoá mềm giữ khoá mãi vì unique đầy đủ, và dòng gán quyền trỏ khoá xoá mềm vẫn sống. Migration dịch khoá của [ADR-0159](0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 9 xoá mềm được vì nó dời gán quyền sang khoá mới; ở đây không có khoá mới để dời sang.
4. **Migration seed cũ và script của nó giữ nguyên.** Database cài mới nhận khoá ở script seed rồi mất nó ở script gỡ; database cũ chỉ áp script gỡ. Hai đường hội tụ cùng trạng thái. Cặp đối chiếu của luật B9 vì thế là **tập ròng**: khoá các migration của module ghi, trừ khoá các migration gỡ xoá.
5. **Câu xoá `core.menu_item`, `core.role_permission` chạy trên mọi đơn vị** — ca *toàn hệ có chủ đích* của luật M6 ([`../wiki-core/be/17-multi-tenant.md`](../wiki-core/be/17-multi-tenant.md) §8). Đây là quyết định riêng mà §4.1 của migration-policy đòi cho migration ghi dữ liệu đơn vị, và chỉ cho đúng ca gỡ.
6. **Migration gỡ đầu tiên giữ nguyên.** `GoPhongHocVaChoPhepTrungTenMon` viết trước quyết định 2: câu xoá `core.menu_item` đủ hai vị từ; câu xoá `core.permission_resource`, `core.permission` chỉ theo id. Kiến trúc sư đối chiếu năm id của nó với migration đầu ngày 2026-11-21: cả năm là dòng của `trung-tam.rooms`, `module_key` `trung-tam`. Không sửa: đã áp, script đã vào lịch sử có checksum, và ADR-0167 quyết định 4 cấm sửa migration đã sinh. Migration gỡ sau theo đủ quyết định 2.
7. **Chỉ trên nhánh `projects/trung-tam-day-them/dev`**, cùng chế độ ADR-0167 quyết định 10: [`../database/migration-policy.md`](../database/migration-policy.md) §1, §4.1 sửa trên nhánh, `main` không đổi dòng nào. Trên nhánh, luật 1 của [ADR-0016](0016-phan-phoi-core-bang-clone.md) tạm hoãn cho đúng tệp đó.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Sửa migration seed, dựng lại database dev

**Được:** lịch sử migration như chưa từng có rooms; luật E6 giữ chỉ-ghi-thêm.

**Mất:** sửa migration đã sinh và script đã vào lịch sử có checksum — ADR-0167 quyết định 4 cấm; dựng lại database dev mất dữ liệu thử tay. Chỉ dùng được trước bản cài thật đầu tiên: màn bỏ sau mốc đó gặp lại đúng câu hỏi này mà không còn đường.

**Vì sao loại:** hoãn câu hỏi tới lúc đắt hơn. Người dùng không chọn.

### Phương án B — Giữ khoá mãi

**Được:** không nới luật nào.

**Mất:** những gì đoạn cuối *Bối cảnh* kể — khoá chết trong nguồn khoá, hàng *Phòng học* trên màn Vai trò, mục menu dẫn tới tuyến đã gỡ —, lớn dần theo mỗi màn bỏ.

**Vì sao loại:** rác tích theo vòng đời module. Người dùng không chọn.

### Phương án C — Chỉ lọc theo id cố định, như migration gỡ đầu tiên

**Được:** một vị từ; khi id chép đúng thì review đối chiếu id với migration seed là đủ.

**Mất:** id chép nhầm từ Core thì xoá khoá Core cùng mọi lần cấp nó, ở mọi đơn vị, không báo gì.

**Vì sao loại:** vị từ thứ hai tốn một mệnh đề và đổi hỏng phá huỷ im lặng thành không làm gì.

### Phương án D — Xoá mềm, như migration dịch khoá của ADR-0159

**Được:** còn dấu vết trong database; cùng cách Core đã làm.

**Mất:** phải mở thêm `UPDATE` cho migration của module; khoá tài nguyên bị giữ mãi; gán quyền trỏ khoá xoá mềm vẫn sống — quyết định 3.

**Vì sao loại:** giữ lại đúng thứ cần gỡ, và mở thêm một thao tác.

### Phương án E — Script vận hành chạy tay, ngoài lịch sử migration

**Được:** không đụng luật migration.

**Mất:** database cài mới vẫn nhận khoá từ script seed mà không ai nhớ chạy script gỡ; script tay không vào lịch sử script, không qua đường review của migration.

**Vì sao loại:** hai database cùng phiên bản mã lệch nhau.

### Phương án F — Core tự gỡ khoá không còn trong nguồn khoá lúc khởi động

**Được:** không ai phải viết migration gỡ.

**Mất:** tiến trình ứng dụng chỉ đọc danh mục (luật M13, migration-policy §4.1); xoá tự động là đúng thứ điều kiện 3 của §4.1 cấm — một nguồn khoá quên đăng ký là mất quyền của cả module.

**Vì sao loại:** trái hai luật đang có, và hỏng phá huỷ.

## Hệ quả

### Tích cực

- Bỏ một màn của module có một đường trọn: bảng, khoá, tài nguyên, mục menu, gán quyền đi bằng migration xuôi; database cài mới và database cũ hội tụ.
- Nguồn khoá chỉ giữ khoá đang dùng; màn Vai trò không hiện hàng của màn đã bỏ.
- Phạm vi xoá đọc được ngay trong câu lệnh, không phải tra id sang tệp khác.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Gán quyền mất không báo** | Trên bản cài thật, vai trò nào đã được cấp khoá của màn bị gỡ thì mất lần cấp đó lúc áp script — không thông báo, không dòng nhật ký thao tác |
| **`Down()` không khôi phục được** | Đưa màn trở lại: khoá vào lại bằng migration ghi thêm, mục vào lại nguồn seed rồi `core seed-tenant-defaults`; gán quyền cấp lại tay |
| **Ngoại lệ thứ hai cho migration module chạm schema `core`** | Viết sai điều kiện thì chỉ review bắt: E6 chưa có cổng; ArchTest của M6 chỉ nạp assembly Core ([ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) *Bối cảnh*, dòng ArchTests) |
| **Migration gỡ đầu tiên lệch quyết định 2** | Ở lại trong lịch sử với một vị từ cho hai bảng; người đọc nó phải gặp quyết định 6 mới hiểu |
| **Chú thích của script `0008` cũ mãi** | Script ghi khối xoá *đang chờ architect ghi quyết định*; sửa chữ trong script đã áp là đổi checksum ([`../database/script-runbook.md`](../database/script-runbook.md) §3.2) |
| **B9 phải tính tập ròng** | Cổng B9 khi dựng không so thẳng nguồn khoá với migration đầu được |
| **Id sai chỉ lộ khi đếm** | Vị từ hai lớp làm câu xoá trượt thành không làm gì, im lặng; câu đếm nghiệm thu sau khi áp là thứ duy nhất bắt được |
| **Luật Core của nhánh lệch `main`** | migration-policy trên nhánh có ngoại lệ mà `main` không có; gộp `main` vào nhánh có thể xung đột ở tệp đó |

### Rút lui nếu sai

1. **Luật sai:** viết ADR mới đóng ngoại lệ; [`../database/migration-policy.md`](../database/migration-policy.md) §1, §4.1 về bản chỉ-ghi-thêm. Không đổi mã, không đổi database — migration gỡ đã áp ở lại trong lịch sử.
2. **Một lần gỡ sai:** migration mới của module ghi lại tài nguyên và khoá với đúng id cũ bằng `INSERT … ON CONFLICT … DO NOTHING` — ngoại lệ ghi thêm đang có; khoá vào lại nguồn khoá, mục vào lại nguồn seed; `core seed-tenant-defaults` thêm lại mục cho mọi đơn vị ([`../database/script-runbook.md`](../database/script-runbook.md) §9); gán quyền: quản trị cấp lại tay, hay khôi phục từ backup (migration-policy §6). Một lượt `backend-expert`, người dùng áp script.
3. **Điểm hết rẻ:** bản cài thật đầu tiên có vai trò được cấp khoá của màn bị gỡ — từ đó gán quyền mất là mất thật.

### Dấu hiệu quyết định này bắt đầu sai

- Một migration của module xoá dòng mang `module_key` khác khoá của nó, hay `module_key` `NULL`.
- Một migration gỡ thứ hai dùng `LIKE`, câu con, hay thiếu vị từ thứ hai.
- Người vận hành hỏi vì sao vai trò mất quyền sau một lần cập nhật.
- Module cần đổi tên khoá đã phát hành — `UPDATE`. Ngoại lệ này không phủ; cần ADR riêng, không nới tiếp từ đây.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã quan sát:** khoá rooms đã áp ở database dev, luật không có đường gỡ — các neo ở *Bối cảnh*. Không phải vấn đề hiệu năng, không có gì để đo |
| 2 | Phương án đơn giản hơn, vì sao không đủ | B (giữ mãi) và C (chỉ lọc theo id) đơn giản hơn — mục trên |
| 3 | Chi phí vận hành thêm | Không hạ tầng, không gói. Mỗi lần gỡ: người vận hành áp script như mọi script module, rồi chạy câu đếm nghiệm thu. **Chưa biết:** người quản trị bản cài thật có cần được báo trước việc mất gán quyền không — chưa có bản cài thật |
| 4 | Ai bảo trì | Luật: `architect`. Migration gỡ: `backend-expert` của module. Soát: review — E6, M6 chưa có cổng cho module. Áp script: người dùng |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai*. Điểm hết rẻ: bản cài thật đầu tiên có gán quyền cho khoá bị gỡ |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Mã Core không đổi dòng nào; luật viết theo `<khoá module>`, không nêu tên module nào ngoài dòng *chỉ trên nhánh* |

## Thi công và kiểm

| # | Ai | Việc |
| --- | --- | --- |
| 1 | `architect` | [`../database/migration-policy.md`](../database/migration-policy.md) §1, §4.1; ADR-0167 quyết định 4 sửa tại chỗ — cùng lượt với ADR này |
| 2 | `backend-expert` | Chú thích C# của migration gỡ đầu tiên trỏ ADR này và ghi ca toàn hệ của M6, thay đoạn *vượt ngoại lệ … đang chờ architect*. Không sửa thân `Up`, `Down`, không sửa script `0008` |
| 3 | Review | Mỗi migration gỡ sau: soát đủ điều kiện ở migration-policy §1 |
| 4 | `test-engineer` | Khi dựng cổng B9 cho module: đối chiếu với tập ròng — quyết định 4 |

## ADR cũ — phần nào còn hiệu lực

Chỉ đúng trên nhánh `projects/trung-tam-day-them/dev`; trên `main` các ADR đó giữ nguyên.

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0016](0016-phan-phoi-core-bang-clone.md) | Tạm hoãn một phần | **Hoãn:** luật 1 cho [`../database/migration-policy.md`](../database/migration-policy.md). **Còn:** mọi phần khác; phần hoãn của ADR-0165, ADR-0167 giữ nguyên |

ADR-0167 quyết định 4 sửa tại chỗ cùng ngày, trỏ về đây; bản trước ở dòng 2026-11-21 *Gỡ khoá Phòng học* của [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).

## Liên quan

- [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) — module, migration xuôi bỏ bảng
- [ADR-0159](0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) — migration dịch khoá, ngoại lệ ghi dữ liệu đơn vị thứ nhất
- [ADR-0008](0008-core-so-huu-migration.md) — mỗi bên sở hữu migration của schema mình
- [`../database/schema-core.md`](../database/schema-core.md) §5, §6 — bốn bảng và khoá ngoại
