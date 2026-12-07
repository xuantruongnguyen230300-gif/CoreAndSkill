---
kind: luat
scope: core
verified: chua-doi-chieu
---

# `docs/` — nguồn tri thức DUY NHẤT của CoreAndSkill

> **Đây là mục lục cấp cao nhất.** Không tìm thấy chủ đề trong bảng định tuyến của agent → tra ở đây rồi mở **đúng một** file. Đừng đọc cả thư mục.
>
> Ranh giới ba khu: `.claude/` giữ **quy trình**, `docs/` giữ **quy tắc**, `spec/` giữ **nghiệp vụ theo feature**. Luật đầy đủ ở [`.claude/CLAUDE.md`](../.claude/CLAUDE.md) §2–§3. Khi có thay đổi: **nội dung vào `docs/`**, `.claude/` chỉ sửa khi **đường dẫn** đổi.

## ⚠️ Trạng thái repo — đọc trước tiên

**🚧 ĐÃ CHỐT — ĐANG THI CÔNG.** Tám điều kiện chuyển sang giai đoạn 2 ở
[`adr/0030-dieu-kien-chuyen-giai-doan-2.md`](adr/0030-dieu-kien-chuyen-giai-doan-2.md) đã đạt —
điều kiện 3 hoãn hợp lệ theo cơ chế thay thế ở
[`adr/0035-hoan-dieu-kien-3-den-pr-cham-core-dau-tien.md`](adr/0035-hoan-dieu-kien-3-den-pr-cham-core-dau-tien.md)
(chứng minh ở PR đầu tiên chạm một đường dẫn `core-paths`, chưa xảy ra). `architect` đối chiếu
tám điều kiện và lật nhãn này ngày 2026-09-16.

| Có thật hôm nay | Sẽ thành |
| --- | --- |
| **`src/BE` đã có trên đĩa** — project Core, host `CoreAndSkill.Api` và các project Tests khai ở `src/BE/CoreAndSkill.slnx` (danh sách gốc: [`kien-truc-core-module.md`](kien-truc-core-module.md) §2); `dotnet test` trên `src/BE/Tests/CoreAndSkill.ArchTests` xanh (đối chiếu 2026-09-19) | — |
| **`src/FE` đã có trên đĩa** đủ bốn tầng theo [`quy-uoc/fe-architecture.md`](quy-uoc/fe-architecture.md) §1 — `modules/` mang module `trung-tam` của nhánh `projects/trung-tam-day-them/dev` (ADR-0167); neo: `src/FE/eslint.boundaries.cjs`, chuỗi `BUSINESS_MODULES: ['trung-tam']` (đối chiếu 2026-11-22) | — |
| **`src/`, `scripts/`, `database/` đã vào git** từ commit `d8efddc`. Job `backend-gate` và `frontend-gate` trong [`../.github/workflows/docs-gate.yml`](../.github/workflows/docs-gate.yml) đã chạy; lần chạy mới nhất là run `36326562510` trên commit `ac807bd`, 2026-09-27 (đối chiếu qua API công khai của GitHub 2026-10-06): `frontend-gate` xanh; `backend-gate` đỏ ở **cả hai** bước test — bước không Docker và bước *Test DB* của nhóm `RequiresDocker` (bước test chia hai từ commit này: [`adr/nhat-ky-quyet-dinh.md`](adr/nhat-ky-quyet-dinh.md), 2026-09-27) — và đỏ ở bước E10, bước này đã chạy chứ không bị bỏ qua; log chưa đọc được vì cần đăng nhập GitHub, nên chưa biết nguyên nhân | `backend-gate` xanh |
| Mọi mô tả kiến trúc trong `docs/` chưa đối chiếu với code thật | Từng file lật sang nhãn đã đối chiếu — mức cao nhất ở [`.claude/CLAUDE.md`](../.claude/CLAUDE.md) §4 — **riêng lẻ**, khi có người mở source ra so; không lật hàng loạt theo dòng này |
| Lớp 3 chặn Core (hook `Stop`) chưa thử bằng payload thật | Chứng minh sống ở PR đầu tiên chạm Core — xem ADR-0035 |

Vì vậy **mọi mô tả kiến trúc trong `docs/` vẫn mang `📐 ĐÍCH ĐẾN — CHƯA THI CÔNG` hoặc
`verified: chua-doi-chieu`** cho tới khi có người đối chiếu trực tiếp đúng file đó với `src/`.
Nhãn ở mục này chỉ nói *quyết định chuyển giai đoạn đã chốt*, không lật nhãn của từng file nội
dung — việc đó xảy ra từng file, khi có người đối chiếu.

Xem [`.claude/CLAUDE.md`](../.claude/CLAUDE.md) §4 và §9 cho khuôn nhãn.

## Tra theo chủ đề

| Đang làm gì | Đọc file nào |
| --- | --- |
| **Layer rule, dependency, project layout BE** | [`quy-uoc/be-architecture.md`](quy-uoc/be-architecture.md) |
| **Entity, soft delete, Value Object, concurrency** | [`quy-uoc/be-entity-domain.md`](quy-uoc/be-entity-domain.md) |
| **Command/Query, Handler, Validator, `Result<T>`, `ErrorDescriptor`** | [`quy-uoc/be-cqrs-handler.md`](quy-uoc/be-cqrs-handler.md) |
| **Controller, envelope, `Result` → HTTP, rate limit, phân quyền** | [`quy-uoc/be-api-controller.md`](quy-uoc/be-api-controller.md) |
| **Repository, query, index, N+1, cache** | [`quy-uoc/be-performance.md`](quy-uoc/be-performance.md) |
| **Tầng `core`/`shared`/`platform`/`modules`, cấu trúc một feature FE** | [`quy-uoc/fe-architecture.md`](quy-uoc/fe-architecture.md) |
| **Gọi API, ranh giới DTO/model, mapper** | [`quy-uoc/fe-api-client.md`](quy-uoc/fe-api-client.md) |
| **Control flow Angular, form, responsive, style theo token, thư viện chuyên dụng** | [`quy-uoc/fe-ui-conventions.md`](quy-uoc/fe-ui-conventions.md) |
| **Route, lazy-load, guard, state trên URL** | [`quy-uoc/fe-routing-guard.md`](quy-uoc/fe-routing-guard.md) |
| **Cái gì được commit: artifact build, secret, file sinh tự động** | [`quy-uoc/repo-artifact.md`](quy-uoc/repo-artifact.md) |
| **Chấm review: cái gì là finding, cái gì không** | [`quy-uoc/tieu-chi-review.md`](quy-uoc/tieu-chi-review.md) |
| **Ranh giới Core ↔ Module, khi nào tách module** | [`kien-truc-core-module.md`](kien-truc-core-module.md) |
| **Luật nào được ép bằng gì** | [`RULES.md`](RULES.md) |
| **Luật nào CHƯA có cổng nào ép** — dòng `🕳️`, lệnh liệt kê ở đầu tệp | [`RULES.md`](RULES.md) |
| **Nội dung nào thuộc file nào — nguồn đối chiếu duy nhất** | [`OWNERSHIP.md`](OWNERSHIP.md) |
| **Giao diện: layout, câu chữ, token, component, ảnh màn hình** | [`Design/`](Design/) — nguồn UI **duy nhất** |
| **Hợp đồng API một endpoint cụ thể** | [`contracts/`](contracts/) |
| **Schema `core`: bảng, cột, index** | [`database/schema-core.md`](database/schema-core.md) |
| **Ai sở hữu migration, schema theo module** | [`database/migration-policy.md`](database/migration-policy.md) |
| **Chạy script DB: đường dẫn, thứ tự, phát hiện DB lệch model** | [`database/script-runbook.md`](database/script-runbook.md) |
| **Chạy DB + BE + FE trên máy dev: điều kiện cần, thứ tự từ clone tới đăng nhập, tài khoản, lỗi hay gặp, cổng và origin phải khớp** | [`quy-uoc/chay-may-dev.md`](quy-uoc/chay-may-dev.md) |
| **"Core đủ chưa, còn thiếu mảng nào"** | [`wiki-core/be/01-core-components.md`](wiki-core/be/01-core-components.md) §Áp dụng |
| **Lộ trình thi công: pha nào làm gì, khi nào một pha đóng** | [`wiki-core/be/trien-khai/00-lo-trinh-tong-the.md`](wiki-core/be/trien-khai/00-lo-trinh-tong-the.md) · [`wiki-core/fe/trien-khai/00-lo-trinh-tong-the.md`](wiki-core/fe/trien-khai/00-lo-trinh-tong-the.md) |
| **Kiến thức nền về core (chuẩn chung, không riêng dự án)** | [`wiki-core/`](wiki-core/) |
| **Một quyết định kiến trúc được đưa ra vì sao** | [`adr/`](adr/) |
| **Một sự cố đã xảy ra thế nào, cổng nào lẽ ra phải bắt** | [`audit/`](audit/) |

## Các khu — mỗi khu một vai

| Khu | Vai | Ai đọc |
| --- | --- | --- |
| [`quy-uoc/`](quy-uoc/) | **Quy ước THI CÔNG** — dự án dựng trên Core phải làm thế nào. Có code mẫu. | `backend-expert`, `frontend-expert` khi viết code |
| [`wiki-core/`](wiki-core/) | **Kiến thức nền** — một core tốt gồm gì và vì sao. Có thể vượt nhu cầu một dự án cụ thể. | `core-reviewer` khi audit; `architect` khi cân nhắc |
| [`Design/`](Design/) | **Giao diện** — token, component spec, screen spec, prompt pack. Phủ cả màn Core lẫn màn nghiệp vụ | `design-expert`, `frontend-expert` |
| [`contracts/`](contracts/) + [`database/`](database/) | **Hợp đồng & dữ liệu** — endpoint, schema, runbook | cả hai phía |
| [`luong/`](luong/) | **Luồng hoạt động** — khi người dùng làm X thì hệ thống đi qua những đâu, theo thứ tự nào, hỏng ở đâu. Sở hữu **thứ tự** và **mối nối**, không sở hữu định nghĩa nào | mọi agent trước khi thi công một chức năng Core |
| [`OWNERSHIP.md`](OWNERSHIP.md) | **Sổ chủ quyền** — nội dung nào thuộc file nào. Là đầu vào của cổng §15, không phải tài liệu để đọc hiểu | ai sắp viết một định nghĩa mới |
| [`adr/`](adr/) | **Quyết định** — vì sao chọn thế này chứ không thế kia | `architect`; ai muốn lật một quyết định |
| [`audit/`](audit/) | **Bài học** — postmortem sự cố, kết quả audit | mọi agent trước khi lặp lại một sai lầm |
| `spec/` *(ngoài `docs/`)* | **Nghiệp vụ theo feature** — `business-rules.md`, `ui-spec.md`. Đặt ngoài `docs/` là **có chủ đích** | `ba-analyst`, `backend-expert`, `frontend-expert` |

> **`docs/` giữ QUY TẮC, `spec/` giữ NGHIỆP VỤ.** Quy tắc kiến trúc/code luôn ở `docs/`, và agent phải tuân thủ chúng kể cả khi đang làm việc thuộc `spec/`.

**Khoảng cách giữa `quy-uoc/` và `wiki-core/` là cố ý.** Nó cho phép `core-reviewer` phân biệt *"lệch vì đã cố ý đơn giản hoá, đã thống nhất"* (không phải finding) với *"lệch vì thiếu sót thật"* (là finding). Đừng gộp hai khu này.

## Bảng định tuyến — cách viết để cổng đối chiếu được

Một bảng markdown không tự khai nó là bảng gì. Cổng §8 chỉ đối chiếu *"định danh ở ô chủ đề phải có trong file được trỏ tới"* cho những bảng **tự khai mình là bảng định tuyến**, và cách khai là **tiêu đề của cột cuối**.

Tập tiêu đề hợp lệ là **đầu vào của cổng**, không phải văn xuôi — đọc bằng lệnh, đừng chép tay:

```bash
grep -n 'last=="File"' .claude/check-docs.sh
```

Ba hệ quả cho người viết:

- Bảng nào muốn được canh thì đặt tiêu đề cột cuối theo tập đó. Đường dẫn khi ấy nằm ở **ô nào cũng được**.
- Bảng **văn xuôi** có kèm liên kết (bảng lý do, bảng nhật ký quyết định) cố ý **không** dùng tiêu đề trong tập — nếu không, định danh ở cột đầu sẽ bị đối chiếu với một file chỉ được nhắc làm dẫn chứng.
- 🛑 **Giới hạn đã biết:** đổi tiêu đề một bảng sang chữ ngoài tập sẽ **âm thầm** đưa bảng đó ra khỏi tầm canh. Cổng chỉ đỏ khi **mọi** bảng đều rơi ra ngoài. Chỗ hở này ghi ở dòng D23 của [`RULES-DOCS.md`](RULES-DOCS.md).
- Bảng định tuyến của một **agent** còn tách hai phần theo **tiêu đề mục**: mục *Bộ luật* (cộng dồn, có ngưỡng cỡ) và mục *Tra cứu* (mở đúng một file, không cộng). Luật D36 ở [`RULES.md`](RULES.md) §1; cổng §23 đọc thẳng tiêu đề mục. Muốn thêm một file vào bảng của agent thì hỏi trước: *agent phải tuân nó ở mọi việc, hay chỉ mở khi chủ đề chạm tới?* — câu trả lời quyết định phần.

---

## Bảng trạng thái — ở CẤP KHU, không ở cấp file

| Khu | Trạng thái |
| --- | --- |
| [`quy-uoc/`](quy-uoc/) | 🚧 **ĐANG THI CÔNG** — `src/BE` và `src/FE` đã có trên đĩa, nên quy ước ở khu này **đã có code để đối chiếu** và thuộc tầm chấm của một lượt review. Nhãn của từng file vẫn đọc ở đầu chính file đó |
| [`wiki-core/`](wiki-core/) | ✅ sống — kiến thức nền, không phụ thuộc có `src/` hay chưa |
| [`Design/`](Design/) | ✅ sống — nguồn UI duy nhất |
| [`contracts/`](contracts/) | 🚧 **ĐANG THI CÔNG** — controller đã có trong `src/BE`; trạng thái thật của một endpoint đọc ở dòng `Status:` của **từng** card, không đọc ở dòng này |
| [`database/`](database/) | 🚧 **ĐANG THI CÔNG** — migration EF và script DDL đã có trên đĩa; **script mới chỉ được áp lên container test** ([`database/schema-core.md`](database/schema-core.md) đầu file) |
| [`luong/`](luong/) | 🚧 **ĐANG THI CÔNG** — mục lục khai đủ luồng; phần lớn luồng đã có code ở `src/`. Trạng thái thật của một luồng đọc ở đầu **từng** tệp, lật riêng lẻ khi có người đối chiếu trọn tệp đó |
| [`adr/`](adr/) | ✅ sống |
| [`audit/`](audit/) | ✅ sống |
| [`00-overview/`](00-overview/) | 🗄️ **lịch sử** — kế hoạch lập ở giai đoạn 1, không còn hiệu lực; lộ trình thi công tra ở bảng *Tra theo chủ đề* |

> 🛑 **Bảng này cố ý KHÔNG gắn nhãn cho từng file.** Trạng thái của một file đọc ở **đầu chính file đó**, cùng khoá `verified:` ở frontmatter.
>
> Lý do: ở dự án tiền nhiệm, mục lục từng gắn nhãn vào bảy dòng file. Một lần đối chiếu tìm ra **năm trong bảy** đã sai — trạng thái được chép ra chỗ thứ hai, và chỗ thứ hai không bao giờ được sửa cùng lúc. Đúng khuôn [`.claude/CLAUDE.md`](../.claude/CLAUDE.md) §5 cấm.

## Đếm bằng lệnh, đừng chép số

Theo [`.claude/CLAUDE.md`](../.claude/CLAUDE.md) §6, không chép số lượng file vào bất kỳ tài liệu nào:

```bash
find docs -name '*.md' | wc -l                    # tổng số file
grep -rL '^kind:' docs --include='*.md'           # file thiếu frontmatter
grep -rl 'verified: chua-doi-chieu' docs          # file chưa đối chiếu source
```

## Trước khi coi một thay đổi tài liệu là xong

```bash
bash .claude/check-docs.sh
```

Gate chặn hồi quy. Danh sách mục nó kiểm nằm ở chính script — đọc bằng lệnh, đừng chép tay:

```bash
grep -n '^section ' .claude/check-docs.sh
```

**PASS không có nghĩa là nội dung đúng** — xem [`.claude/CLAUDE.md`](../.claude/CLAUDE.md) §8 để biết ba loại lỗi gate không bao giờ bắt được.
