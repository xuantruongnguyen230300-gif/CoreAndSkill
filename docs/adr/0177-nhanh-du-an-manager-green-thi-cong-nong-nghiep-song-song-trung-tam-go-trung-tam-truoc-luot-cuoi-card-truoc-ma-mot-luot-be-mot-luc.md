---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0177 — Nhánh dự án Manager Green thi công module `nong-nghiep` song song với module `trung-tam` còn chưa commit; gỡ `trung-tam` thành pha *Gỡ* đứng sau pha 6, trước hàng *Cuối*; trong mỗi pha, mỗi tài nguyên có card hợp đồng do `backend-expert` ghi trước mã, một lượt `backend-expert` trên module tại một thời điểm, `frontend-expert` bắt đầu màn khi đã có card và spec màn

> **Trạng thái:** Đã chấp nhận (2026-11-28)
>
> Các câu ở mục *Câu hỏi chờ người dùng* có hiệu lực theo đề xuất ngay từ hôm nay — người dùng chốt ngày 2026-11-28 qua phiên chính: mọi câu còn mở lấy mặc định đơn giản nhất, không dừng hỏi. Người dùng trả lời khác ở phần chưa thi công thì ghi một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md); ở phần đã thi công thì viết ADR mới.

## Bối cảnh

[ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) chốt ngày 2026-11-28: cổng G0 — người dùng commit cây làm việc lên nhánh trung-tam — đứng **trước mọi lượt thi công** trên nhánh này, rồi gỡ module `trung-tam` ở pha 0. Cùng ngày, người dùng chốt qua phiên chính: duyệt cả chín câu của ADR-0176; nông hộ tự đăng nhập web; chỉ Trồng trọt; kho vật tư và kho nông sản gộp lõi; mọi câu còn mở lấy mặc định đơn giản nhất. Và một điều kiện mới: người dùng đang bận nên **chưa commit, chưa gỡ** `trung-tam`; thi công `nong-nghiep` chạy song song với `trung-tam` trên nhánh này, gỡ làm sau.

### Đọc hiện trạng ngày 2026-11-28

| Đọc gì | Kết quả |
| --- | --- |
| Hai module trong bản dựng | `src/BE/CoreAndSkill.Api/Program.cs`, chuỗi `builder.Services.AddNongNghiepModule();` và chuỗi `builder.Services.AddTrungTamModule();`; `src/FE/eslint.boundaries.cjs`, chuỗi `BUSINESS_MODULES: ['trung-tam', 'nong-nghiep']` |
| Khung module `nong-nghiep` | Đã có trên cây làm việc, chưa vào index: `git status --short src/BE/Modules/NongNghiep` in `??`. `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Persistence/NongNghiepDbContext.cs`, chuỗi `Pha 0: CHƯA có entity` |
| Đổi tên của pha 0 | Đã làm trên cây làm việc: `database/dev/tao-db-local.sql`, chuỗi `CREATE DATABASE manager_green_dev OWNER manager_green_owner`; `src/BE/CoreAndSkill.Api/appsettings.json`, chuỗi `"CookieName": "managergreen.session"`; `src/FE/src/app/app.config.ts`, chuỗi `provideCoreBranding({ name: 'Manager Green', shortName: 'MG' })` |
| Trang chủ | Vẫn là trang doanh thu của `trung-tam`: `src/FE/src/app/app.config.ts`, chuỗi `provideCoreHome(TRANG_CHU_DU_AN)` |
| Spec | Cả sáu pha đã vào thư mục spec: `ls spec/nong-nghiep/`; số tệp luật nghiệp vụ: `find spec/nong-nghiep -name business-rules.md \| wc -l`. Giả định còn mở và quyết định đã chốt: [`../../spec/nong-nghiep/README.md`](../../spec/nong-nghiep/README.md) §7, §8 |
| Thứ tự trong pha | ADR-0176 §5 chỉ có cổng **giữa** pha; chưa nói ai làm trước trong một pha, BE và FE chạy song song thế nào, card hợp đồng đứng ở đâu |

Như vậy quyết định 1.1 của ADR-0176 đã không còn khớp: các việc đổi tên của pha 0 đã chạy mà chưa có G0, và mã của **hai** module cùng nằm ngoài git.

## Quyết định

Kiến trúc sư chốt ngày 2026-11-28 theo điều kiện người dùng đặt cùng ngày.

### 1. G0 dời thành điều kiện của bước gỡ — sửa một phần ADR-0176 quyết định 1.1

1. **G0 không còn đứng trước thi công.** Lượt thi công `nong-nghiep` chạy trên cây làm việc đang có mã `trung-tam` chưa commit.
2. **G0′ — điều kiện duy nhất của bước gỡ:** có ít nhất một commit, ở bất kỳ nhánh nào, chứa mã `trung-tam` như trên cây làm việc. Đề xuất mặc định — câu 1: người dùng commit cây làm việc lên chính nhánh này khi muốn chốt điểm an toàn, không cần tách hai module. Chuyển mã `trung-tam` sang nhánh `projects/trung-tam-day-them/dev` là việc người dùng làm lúc nào cũng được, không chặn nhánh này.
3. **Khuôn mẫu `trung-tam` đọc thẳng trên cây làm việc** bằng `Read`, `Grep` tới bước gỡ. Sau bước gỡ, đọc bằng lệnh git đã cho phép trên commit của G0′ — thay tên nhánh ở ADR-0176 quyết định 1.3 bằng mã commit đó.

### 2. Thời gian chuyển tiếp — hai module trên một nhánh

1. **Không agent nào sửa mã, script, spec, card của `trung-tam`**, trừ đúng một ca: một lượt nông nghiệp chạm Core của nhánh làm `trung-tam` hết biên dịch hay hết qua lint — khi đó sửa tối thiểu cho xanh, ghi tên tệp trong báo cáo lượt.
2. **Ngưỡng [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2 vẫn đếm một module trên nhánh này** (ADR-0176 quyết định 2.4). Module đang chờ gỡ không phải module thứ hai: một nhu cầu chỉ `trung-tam` và `nong-nghiep` cùng có không đủ lý do đưa mã vào Core.
3. **Database dev `manager_green_dev` mang cả schema `trung_tam`** cho tới bước gỡ — host đòi script của mọi module đã đăng ký. Sửa một phần ADR-0176 quyết định 1.4 (*không schema `trung_tam`*). Sau bước gỡ: người dùng dựng lại database dev từ trống — câu 2; chưa có bản cài thật nào nên không cần migration gỡ.
4. **Bộ màu không chờ gỡ.** Dòng 10 của *Thi công pha 0* ở ADR-0176 dựng bản xem trước từ màn Core và màn nông nghiệp đã có trên nhánh, thay cho *màn thật sau gỡ*.

### 3. Pha *Gỡ* — sau pha 6, trước hàng *Cuối*

Các dòng 1, 2, 3 của *Thi công pha 0* ở ADR-0176, phần `trung-tam` của dòng 4, phần gỡ spec `trung-tam` của dòng 5 và dòng 6 dời thành **pha *Gỡ***, chạy sau pha 6. Điều kiện vào: G0′. Lượt `core-reviewer` và đợt test toàn bộ ở hàng *Cuối* chạy trên cây đã gỡ — review đọc đúng sản phẩm sẽ commit. Ca e2e đo trên màn `trung-tam` (ADR-0176 quyết định 1.5) giữ nguyên tới pha *Gỡ*.

### 4. Thứ tự trong một pha

Đơn vị việc là **một tài nguyên** — một menu của spec, một khoá tài nguyên trong mã quyền. Thứ tự tài nguyên trong pha theo [`../../spec/nong-nghiep/README.md`](../../spec/nong-nghiep/README.md) §9 và bảng *Thi công* bên dưới.

1. **Lượt nền của pha — `backend-expert`, một lượt, trước mọi tài nguyên:** khoá quyền của mọi màn trong spec pha đó trong một migration, mục menu vào nguồn seed (ADR-0176 quyết định 2.3), cộng phần nền của các ADR mà pha đó cần (bảng *Thi công*).
2. **Card trước mã.** Lượt `backend-expert` của một tài nguyên mở đầu bằng card `<tài-nguyên>.md` ở [`../contracts/du-an/`](../contracts/du-an/) theo khuôn [`../contracts/README.md`](../contracts/README.md), trạng thái *đang thi công*, kèm một dòng ở bảng của [`../contracts/du-an/README.md`](../contracts/du-an/README.md) — rồi mới tới entity, migration và script, handler, controller. Card đã ghi là mốc `frontend-expert` được bắt đầu.
3. **Spec màn trước khối FE của màn** (ADR-0176 §5 cổng 1). `design-expert` viết được trước hay song song với lượt BE; màn danh mục cùng khuôn dùng chung một spec màn, màn có cấu trúc riêng mỗi màn một spec — danh sách màn cấu trúc riêng ở README spec §9.
4. **`frontend-expert` bắt đầu một màn khi card và spec màn của nó đã có**, gọi HTTP thật theo card như khuôn FE của ADR-0167 quyết định 7, không dựng tầng dữ liệu giả để chờ BE. Lượt BE của tài nguyên chưa xong thì lượt FE dừng ở build và `bash scripts/fe-gate.sh` xanh; nối thử với máy chủ thật ở lượt sau.
5. **Card đổi trong lúc thi công:** chỉ `backend-expert` sửa card, sửa trước mã; đổi hình dạng đã giao cho FE thì báo cáo lượt có dòng `BÀN GIAO: frontend-expert — <card>`.
6. **Cuối pha `backend-expert` đối chiếu mọi card của pha với mã** và lật trạng thái card — cổng 3 của ADR-0176 §5 thêm điều kiện này.

### 5. Chạy song song

| Agent | Tối đa cùng lúc trên module | Vì sao |
| --- | --- | --- |
| `backend-expert` | **Một** | Bản chụp model EF, số thứ tự script dưới `database/scripts/modules/nong-nghiep/`, hằng khoá quyền, nguồn seed menu là tuần tự; hai lượt song song sinh hai migration cùng cha |
| `frontend-expert` | **Hai**, mỗi lượt một thư mục feature khác nhau | Tệp dùng chung — tuyến của module, `src/FE/public/i18n-app/vi.json` — chỉ sửa bằng `Edit` đúng khối của tài nguyên mình |
| `design-expert`, `ba-analyst`, `architect` | Không giới hạn riêng | Không ghi `src/` |

Tổng số lượt nặng chạy cùng lúc của phiên không quá bốn.

### 6. ADR mỗi pha cần — đã đủ

| Pha | ADR phải có trước — cổng 2 của ADR-0176 §5 |
| --- | --- |
| 1 | [ADR-0178](0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md) — đơn vị hành chính, thư viện danh mục mẫu; [ADR-0179](0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) — phạm vi dữ liệu theo nông hộ |
| 2 | Không ADR mới. Thư viện quy trình (P2-Q21) đi đường của ADR-0178; bảng có chủ thể nông hộ hay nhóm theo ADR-0179; quy trình nhiều cấp, dự báo ở module (ADR-0176 §5) |
| 3 | [ADR-0180](0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md) — lõi chứng từ kho |
| 4 | Không ADR mới. Mã phiếu thu mua, yêu cầu bán hàng dùng bộ đếm của ADR-0180; phiếu của nông hộ theo ADR-0179 |
| 5 | Không ADR mới — dùng lại lõi của ADR-0180 |
| 6 | [ADR-0181](0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md) — thông báo hệ thống, khu thông báo FE |

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ G0 trước thi công, như ADR-0176

**Được:** khuôn mẫu đọc từ git ngay từ đầu; nhánh này chỉ có một module suốt sáu pha; database dev không có schema `trung_tam`; không có cây làm việc mang hai việc dở.

**Mất:** mọi lượt chờ người dùng commit và tách hai tập tệp — việc người dùng nói chưa làm được lúc này. Các đổi tên của pha 0 đã chạy trước G0, nên G0 nay phải tách tay tệp `trung-tam` khỏi tệp Manager Green ngay trong cùng một tệp chung (`Program.cs`, `eslint.boundaries.cjs`, `.slnx`).

**Vì sao loại:** người dùng chọn chạy song song; phương án này dừng toàn bộ dự án tới một ngày chưa biết.

### Phương án B — Gỡ `trung-tam` khỏi cây làm việc ngay, chưa commit

**Được:** bản dựng chỉ có Manager Green từ hôm nay; không pha *Gỡ* ở cuối.

**Mất:** là phương án C của ADR-0176 — mã `trung-tam` chỉ ở index và cây làm việc, xoá là mất, không lệnh nào lấy lại.

**Vì sao loại:** không đảo được.

### Phương án C — Tắt `trung-tam` khỏi bản dựng trong lúc chuyển tiếp

**Được:** menu, màn Vai trò, database dev chỉ có nông nghiệp; ca e2e Core không còn đo trên màn của module sắp gỡ.

**Mất:** ba dòng host, eslint, tuyến bị sửa hai lần — tắt rồi gỡ; mã `trung-tam` hết biên dịch, hết lint trong nhiều tuần, nên khi Core của nhánh đổi thì nó lệch mà không ai thấy — tới lúc người dùng đưa nó sang nhánh của nó mới vỡ. Là phương án B của ADR-0176.

**Vì sao loại:** cái giá của giữ cộng cái giá của gỡ; còn làm hỏng chính bản `trung-tam` mà G0′ phải giữ nguyên.

### Phương án D — Không card trước; FE đọc mã BE

**Được:** ít tài liệu, không có bước ghi card.

**Mất:** FE chỉ bắt đầu khi BE xong — hết song song; card là hợp đồng mà [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 6 đòi cho module dự án; không còn chỗ cho `core-reviewer` đối chiếu hình dạng API ở lượt cuối.

**Vì sao loại:** làm mất đúng thứ người dùng muốn — BE và FE chạy song song.

### Phương án E — Nhiều lượt `backend-expert` song song, mỗi lượt một tài nguyên

**Được:** đường găng ngắn hơn; pha 1 có hàng chục tài nguyên.

**Mất:** hai migration cùng sửa bản chụp model EF và cùng lấy một số script; hai lượt cùng sửa hằng khoá quyền, nguồn seed, `NongNghiepDbContext`. Xung đột không lộ khi biên dịch từng lượt mà lộ khi người dùng áp script.

**Vì sao loại:** hỏng ở đúng chỗ khó thấy nhất — tệp script đã áp lên database.

## Hệ quả

### Tích cực

- Thi công không chờ người dùng rảnh; BE và FE của cùng một pha chạy chồng nhau, nối nhau ở card.
- Bước không lùi được — xoá mã `trung-tam` — vẫn có cổng chặn (G0′), nay đặt đúng trước bước đó.
- `core-reviewer` và đợt test cuối đọc cây đã gỡ — đúng sản phẩm người dùng sẽ commit.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Hai module ngoài git trên một cây làm việc** | Mất cây làm việc là mất cả bốn ngày việc `trung-tam` lẫn mọi việc nông nghiệp tới lúc đó; rủi ro tăng theo từng ngày chưa có G0′ |
| **Sản phẩm lẫn trong lúc thử tay** | Menu, màn Vai trò, trang chủ của Manager Green mang `trung-tam` tới pha *Gỡ*; người dùng thử tay phải bỏ qua phần đó |
| **Dựng lại database dev sau gỡ** | Dữ liệu thử tay và dữ liệu mẫu của sáu pha mất; script dữ liệu mẫu ngoài repo đã xoá sau khi chạy (ADR-0176 quyết định 6.5) nên phải viết lại |
| **Lượt nông nghiệp có thể làm vỡ `trung-tam`** | Mỗi lần chạm Core của nhánh, lượt đó phải giữ cả `trung-tam` biên dịch — việc thêm không làm ra gì cho Manager Green |
| **Pha *Gỡ* to hơn pha 0** | Tệp chung — host, eslint, `.slnx`, tuyến, `public/i18n-app/vi.json`, bảng card — mang hai module lâu hơn; gỡ ở cuối là tách khỏi một module đã đầy |
| **BE là đường găng** | Một lượt `backend-expert` tại một thời điểm; pha 1 có hàng chục tài nguyên đi tuần tự |
| **Lịch sử nhánh mang mã `trung-tam`** | Nếu G0′ commit lên nhánh này, mã `trung-tam` nằm trong lịch sử của Manager Green; nhánh `trung-tam` vẫn không có mã của nó tới khi người dùng chuyển |

### Rút lui nếu sai

| Phần | Cách lùi | Điểm hết rẻ |
| --- | --- | --- |
| Song song với `trung-tam` (1, 2) | Người dùng commit (G0′), rồi chạy pha *Gỡ* sớm — đúng các dòng của *Thi công pha 0* ở ADR-0176, một lượt BE, một lượt FE, một lượt `test-engineer` | Không có, miễn G0′ đã xong |
| Pha *Gỡ* ở cuối (3) | Đổi chỗ pha *Gỡ* bằng một dòng nhật ký | Không có |
| Card trước mã (4) | Bỏ bằng một dòng nhật ký; card đã ghi giữ làm tài liệu | Không có |
| Một lượt BE (5) | Nới bằng một dòng nhật ký khi việc của lượt không chạm model, script, khoá quyền | Không có |

### Dấu hiệu quyết định này bắt đầu sai

- Lượt nông nghiệp phải sửa `trung-tam` cho biên dịch lần thứ hai — giá của giữ nó trong bản dựng đã vượt giá của G0′ cộng gỡ sớm.
- Một lượt FE phải làm lại vì card đổi sau khi giao, quá một lần mỗi pha — card đang ghi trước khi BE hiểu đủ tài nguyên.
- Lượt FE thường xuyên chờ không việc vì BE chưa ghi card — một lượt BE là quá ít.
- Người dùng cần chạy Manager Green cho khách xem trước pha 6 — sản phẩm lẫn `trung-tam` không xem được; gỡ phải lên sớm.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đọc:** hai module cùng trong host và `BUSINESS_MODULES`, khung `nong-nghiep` chưa vào git, đổi tên pha 0 đã chạy — neo ở *Bối cảnh*. Điều kiện người dùng đặt: chưa commit, chưa gỡ. **Chưa đo:** lượt nông nghiệp nào sẽ làm vỡ `trung-tam` |
| 2 | Phương án đơn giản hơn, vì sao không đủ | Giữ G0 (A) — dừng dự án. Gỡ ngay (B) — mất việc. Không card (D) — hết song song |
| 3 | Chi phí vận hành thêm | Một lần dựng lại database dev sau gỡ; một lần viết lại script dữ liệu mẫu. Không hạ tầng, không gói mới |
| 4 | Ai bảo trì | Thứ tự, cổng: `architect`. Card: `backend-expert`. Spec màn: `design-expert`. G0′, áp script, dựng lại database, lệnh git: người dùng |
| 5 | Rút lui thế nào | Bảng *Rút lui nếu sai*. Điểm không lùi được duy nhất vẫn là xoá mã `trung-tam` chưa có commit — chặn bằng G0′ |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Quyết định 2.2 chặn đúng rủi ro phương án A của ADR-0176 nêu: module chờ gỡ không được tính để đưa mã vào Core |

## Câu hỏi chờ người dùng

> Mỗi câu đã có hiệu lực theo cột *Đề xuất*; người dùng đổi thì xem dòng trạng thái ở đầu tệp.

| # | Câu hỏi | Đề xuất — đang áp |
| --- | --- | --- |
| 1 | G0′: commit điểm an toàn lên chính nhánh này, không tách hai module; chuyển `trung-tam` sang nhánh của nó khi người dùng muốn | **Có** — và nên làm sớm: mỗi ngày chưa commit là thêm một ngày việc có thể mất |
| 2 | Sau pha *Gỡ*: dựng lại `manager_green_dev` từ trống, hay viết migration gỡ schema `trung_tam` cùng dòng khoá, menu của nó | **Dựng lại** — chưa có bản cài thật; migration gỡ chỉ đáng viết khi có |
| 3 | Một lượt `backend-expert`, hai lượt `frontend-expert` cùng lúc trên module | **Có** |

## Thi công — thứ tự trong từng pha

Mỗi dòng là một hay vài lượt 30–40 phút, phiên chính chia khi giao. Việc của người dùng in đậm. *Lượt nền* theo quyết định 4.1.

| Pha | Thứ tự | Ghi chú |
| --- | --- | --- |
| 1 | (1) Lượt nền: khoá, menu của pha; `NongNghiepControllerBase` và seam phạm vi theo ADR-0179 quyết định 3 (bản nạp trả *không giới hạn* tới khi có bảng nông hộ); đơn vị hành chính trọn ADR-0178 quyết định 1–4 kèm card · (2) Nhóm nuôi trồng cùng phần chung của thư viện mẫu — ADR-0178 quyết định 5–7 · (3) các danh mục còn lại theo README spec §9 · (4) Ngân hàng giá · (5) Nhóm sản xuất · (6) Nông hộ — bảng nông hộ, liên kết tài khoản, bản nạp phạm vi thật, `me/household` · (7) Vườn · (8) Ban quản lý | FE: thành phần địa chỉ sau card đơn vị hành chính; hộp *Thêm từ hệ thống* sau card Nhóm nuôi trồng và spec màn của hộp; kho phạm vi phía FE sau card `me/household` |
| 2 | Lượt nền → Quy trình sản xuất kèm thư viện quy trình → Quy định dịch bệnh → Mùa vụ → Kế hoạch sản xuất → Kế hoạch chi phí → Công việc → Nhật ký dịch bệnh → Dự báo | Bảng có `household_id`, `production_group_id` theo ADR-0179 quyết định 4 |
| 3 | Lượt nền: bộ đếm, cấu hình kho, bảng tồn, sổ biến động, dịch vụ ghi sổ theo ADR-0180 → Cấu hình kho → Kho → Tồn đầu kỳ → Phiếu nhập → Phiếu xuất → Điều chuyển → Kiểm kê → Yêu cầu cấp phát | Ca test đồng thời của ADR-0180 quyết định 11 viết trong pha, chạy ở hàng *Cuối* |
| 4 | Lượt nền → Kế hoạch thu mua → Thu hoạch → Phiếu thu mua → Yêu cầu bán hàng | — |
| 5 | Lượt nền: cấu hình loại hàng nông sản trên lõi pha 3 → Cấu hình → Kho → Tồn đầu kỳ → Nhập → Xuất → Điều chuyển có chờ duyệt kho nhận → Kiểm kê | — |
| 6 | Khu thông báo FE (A16) theo ADR-0181 quyết định 6 — spec của `design-expert` trước → lượt nền → Nhóm câu hỏi → Câu hỏi → Bộ câu hỏi → Kế hoạch kiểm soát → Thực hiện đánh giá → Thông báo hệ thống → Lịch sử thông báo → Trang chủ | Trang chủ theo P6-Q14: trang chào của Core, gỡ trang doanh thu ở pha *Gỡ* |
| *Gỡ* | **G0′** → dòng 1, 2, 3 của *Thi công pha 0* ở ADR-0176 → phần `trung-tam` của dòng 4, 5, 6 → **dựng lại database dev, áp script, thử tay** | Câu 2 |
| *Cuối* | Như ADR-0176 §5 | — |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

🚧 ĐÃ CHỐT — ĐANG THI CÔNG. Neo đọc 2026-11-28.

| Có thật hôm nay | Sẽ thành | Khi nào |
| --- | --- | --- |
| `src/BE/CoreAndSkill.Api/Program.cs`, chuỗi `builder.Services.AddTrungTamModule();` | Không còn dòng đó | Pha *Gỡ* |
| `src/FE/eslint.boundaries.cjs`, chuỗi `BUSINESS_MODULES: ['trung-tam', 'nong-nghiep']` | Chỉ `nong-nghiep` | Pha *Gỡ* |
| `src/FE/src/app/app.config.ts`, chuỗi `provideCoreHome(TRANG_CHU_DU_AN)` | Không khai — trang chào của Core | Pha *Gỡ* |
| `git status --short src/BE/Modules/NongNghiep` in `??` | Mã nông nghiệp trong một commit của nhánh này | G0′ |
| Bảng của [`../contracts/du-an/README.md`](../contracts/du-an/README.md) chỉ có card `trung-tam` | Thêm một dòng mỗi tài nguyên nông nghiệp; dòng `trung-tam` gỡ ở pha *Gỡ* | Mỗi lượt BE; pha *Gỡ* |

## Liên quan

- [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) — quyết định 1.1, 1.3, 1.4, §5 và *Thi công pha 0* được sửa một phần ở đây; phần còn lại giữ nguyên
- [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 6 — card của module dự án
- [`../../spec/nong-nghiep/README.md`](../../spec/nong-nghiep/README.md) §3, §9 — bản đồ menu và thứ tự trong pha 1
