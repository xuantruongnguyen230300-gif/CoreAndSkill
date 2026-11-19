---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0136 — Database trống cài bằng một lệnh bash do người vận hành gọi: tự tạo role và database, áp script Core rồi module, cấp quyền và nghiệm thu từ tệp `.sql` chạy được, từ chối database không trống

> **Trạng thái:** Đã chấp nhận (2026-11-11) · Bổ sung bởi [ADR-0137](0137-mat-khau-role-cua-lenh-cai-database-khong-toi-may-chu-o-dang-ro.md) (2026-11-11) · Bổ sung bởi [ADR-0157](0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md) (2026-11-17)
>
> ADR-0137: quyết định 5 thêm chỗ thứ tư — mật khẩu hai role không nằm lại ở log máy chủ hay `pg_stat_statements`; phải tạo role thì tài khoản quản trị cụm phải là superuser; quyết định 8 thêm test đọc log máy chủ.
>
> ADR-0157: quyết định 7 thêm lệnh vào máy dev bọc `scripts/dev/ap-db-dev.sh`; nhánh *đã có* bootstrap khi `core.tenant` rỗng.
>
> Người dùng yêu cầu kết quả ngày 2026-11-11, nguyên văn: *"refactor script cho tôi đảm bảo khi người khác triển khai trên db mới chỉ cần chạy script là có thể thực hiện luôn"*. `architect` chốt thiết kế. Quyết định 7 (vai của `scripts/dev/ap-db-dev.sh`) là chỗ người dùng có thể chọn khác. Đảo nó chỉ cần một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md), các quyết định còn lại giữ nguyên.

## Bối cảnh

Đo ngày 2026-11-11, chỉ đọc tệp. Docker không chạy lúc viết, nên ba tiền đề cuối mục này chưa đo.

**Đường cài database trống hôm nay là văn xuôi.** [`../database/script-runbook.md`](../database/script-runbook.md) §3.3 có năm bước tay. Lệnh của chúng rải ở bốn chỗ: bước 1 và vòng áp script ở §3.3, khối cấp quyền ở §3.6, đường máy dev ở §6, câu nghiệm thu ở [`../database/schema-core.md`](../database/schema-core.md) §11. Bản cài Compose phải đổi tay bốn chỗ trong mỗi lệnh. Những lệnh đó chưa ai chạy:

- năm bước của máy dev chưa ai chạy trọn trên một máy sạch — `../database/script-runbook.md:933`;
- đường Compose chưa ai chạy — `../database/script-runbook.md:348`;
- `psql` gặp BOM UTF-8 ở đầu script schema thì làm gì: chưa ai kiểm — `../database/script-runbook.md:405`;
- `coreandskill_owner` có tạo được extension `unaccent` không: chưa kiểm trên cụm nào — `../database/script-runbook.md:21`.

**Không test nào đi qua đường cài thật.** Test tích hợp áp script bằng tài khoản `postgres` — `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Support/PostgresFixture.cs`, chuỗi `SuperUser = "postgres"`. Vậy ba thứ chưa máy nào kiểm:

- chủ bảng là `coreandskill_owner`;
- khối cấp quyền chạy được;
- tài khoản ứng dụng có đúng bảng quyền ở §3.6.

Luật M13 vì thế vẫn mang `📐` — `../RULES-BE.md:192`.

**Khối cấp quyền và câu nghiệm thu chỉ có dạng chữ trong `.md`.** Một script muốn tự chạy chúng và dừng khi lệch thì phải chép chúng ra — tức tạo bản thứ hai. `scripts/dev/ap-db-dev.sh` đã gộp bước 1–2 cho máy dev. Đúng vì lý do trên, nó dừng trước khối cấp quyền: chuỗi `KHÔNG làm bước 3` ở đầu tệp. Nó cũng chưa ai chạy.

**Bản cài Compose có sẵn mật khẩu hai role trong `.env`.** `.env.example` có chuỗi `POSTGRES_OWNER_PASSWORD=doi-gia-tri-nay` và `POSTGRES_APP_PASSWORD`. Service `api` của `docker-compose.yml` nối bằng chuỗi `Password=${POSTGRES_APP_PASSWORD}`. Runbook lại bắt người cài gõ lại đúng giá trị đó lúc đặt mật khẩu role — `../database/script-runbook.md:337`. Gõ lệch thì `api` không nối được database, và lỗi chỉ lộ ra ở bước bootstrap.

**CI chạy nhóm test cần Docker.** `.github/workflows/docs-gate.yml` có chuỗi `--filter "Category=RequiresDocker"`. Một test dựng PostgreSQL thật sẽ chạy ở mỗi lượt CI.

**Ràng buộc từ quyết định cũ.**

- [ADR-0009](0009-ap-schema-chay-tay.md): không auto-migrate. Con người chọn lúc chạy, đọc được câu lệnh trước khi nó chạm dữ liệu. Đường đưa thay đổi vào database giống nhau ở mọi môi trường.
- [ADR-0110](0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md): giá trị dev công khai chỉ ở `database/dev/tao-db-local.sql` và `appsettings.Development.json`.
- [ADR-0120](0120-https-ket-thuc-o-caddy-trong-compose-header-chia-doi-postgres-quan-tri-cum-rieng-quet-bundle-fe-khi-dung-ban-cai.md) QC4:
  - container `db` không mở cổng;
  - quản trị cụm là `postgres`;
  - ai chạy được `docker compose exec` thì vào được mọi tài khoản database — đã chấp nhận.

**Ba tiền đề chưa đo.** Lượt thi công đầu đo chúng bằng test:

- `unaccent` là extension *trusted* từ PostgreSQL 13, nên chủ database tạo được;
- tài khoản quản trị cụm `SET ROLE coreandskill_owner` thì đối tượng tạo ra thuộc `coreandskill_owner`;
- `psql` không tự bỏ BOM.

## Quyết định

`architect` chốt mười điểm.

1. **Điểm vào cho bản cài là `database/cai-dat-db-moi.sh`, viết bằng bash.** Lệnh chạy trong Git Bash trên Windows hoặc bash trên Linux. Trên database thật, mọi lần chạy bắt đầu từ một người gõ lệnh — gõ thẳng, hoặc qua `scripts/dev/ap-db-dev.sh` (quyết định 7). Tiến trình ứng dụng, hook, hay lúc khởi động container không gọi nó. Test (quyết định 8) gọi nó trong container tạm. Không có bản PowerShell. Lệnh có hai chế độ:
   - **Thường**: dùng `psql` trên máy chạy lệnh, nối theo `PGHOST`/`PGPORT`.
   - **`--compose`**: mọi lệnh `psql` đi qua `docker compose exec -T db`, nối bằng socket trong container.

   Dev không là một chế độ của tệp này — quyết định 7.

2. **Chỉ cài database trống.** Lệnh dừng trước mọi lệnh ghi, thoát mã 2, khi gặp một trong ba ca:
   - database đích có schema `core`;
   - database đích có bảng, view hay sequence ngoài schema hệ thống;
   - tên đích là database hệ thống.

   Không có chế độ áp phần còn thiếu. Database đã có dữ liệu đi [`../database/script-runbook.md`](../database/script-runbook.md) §3.4, từng tệp một. Chạy lại sau một lần cài xong thì lệnh dừng như trên, không đổi gì. Cài hỏng giữa chừng thì xoá database rồi chạy lại, như runbook đã đòi.

3. **Lệnh tự làm các bước theo đúng thứ tự dưới.**
   1. Role chưa có thì tạo, kèm mật khẩu. Role đã có thì giữ nguyên, kể cả mật khẩu.
   2. Database chưa có thì tạo: chủ là `coreandskill_owner`, mã `UTF8`, mẫu `template0`. Database đã có và trống thì kiểm chủ và mã hoá, lệch thì dừng.
   3. Chạy câu kiểm *đang ở đâu, là ai*.
   4. Áp mọi tệp `database/scripts/core/*.sql`, rồi mọi tệp `database/scripts/modules/*/*.sql`, theo thứ tự tên. Cách áp:
      - mỗi tệp một lần gọi `psql`, mang `ON_ERROR_STOP`;
      - bỏ BOM theo byte trước khi đưa tệp cho `psql`;
      - dừng ở tệp lỗi đầu tiên;
      - thư mục `core/` rỗng là lỗi; chưa có thư mục module nào thì không phải lỗi.
   5. Đối chiếu: mỗi tệp vừa áp có đúng một dòng cùng tên trong `core.schema_script_history`.
   6. Cấp quyền bằng tệp ở quyết định 6.
   7. Nghiệm thu bằng tệp ở quyết định 6. Lệch một phép là dừng, thoát mã 1.
   8. Bootstrap:
      - `--compose`: chạy `docker compose run --rm api core bootstrap`, rồi nghiệm thu sau bootstrap;
      - chế độ thường: in lệnh bootstrap và chỗ đọc, không chạy — lệnh không biết ứng dụng được triển khai ở đâu.

   Lệnh không đụng `database/bu-du-lieu/`.

4. **Lệnh nối bằng tài khoản quản trị cụm, rồi đổi vai sang chủ.** Bước 3 đến 7 chạy trong phiên đã `SET ROLE coreandskill_owner`, nên `current_user` là chủ. Vì vậy:
   - mọi đối tượng thuộc chủ, như đường tay đang đòi;
   - lệnh không cần mật khẩu của chủ.

   Tài khoản quản trị không đổi vai được — một số cụm được quản lý, nơi tài khoản quản trị không phải superuser — thì lệnh dừng.

5. **Mật khẩu không nằm trong tham số lệnh, trong tệp mới, hay trong lịch sử lệnh.**
   - **Chế độ thường**:
     - mật khẩu quản trị cụm lấy từ `PGPASSWORD` hay `.pgpass` nếu có; không có thì lệnh hỏi một lần bằng `read -s`;
     - mật khẩu hai role chỉ cần khi phải tạo role. Lệnh lấy từ `POSTGRES_OWNER_PASSWORD` và `POSTGRES_APP_PASSWORD` nếu có, cho người gọi không tương tác như test; không có thì hỏi bằng `read -s`.
   - **`--compose`**:
     - mật khẩu hai role và tên database đi từ `.env` qua Compose vào môi trường của container `db` — lệnh không đọc, không thấy giá trị;
     - trước mọi lệnh ghi, lệnh dừng nếu `.env` còn giá trị mẫu của `.env.example`;
     - lệnh tự kiểm `.env.example` còn chứa giá trị mẫu đó, để phép dừng không im lặng thành vô hiệu.

6. **Khối cấp quyền và câu nghiệm thu thành tệp `.sql` chạy được, dưới `database/van-hanh/`.** Thư mục này nằm ngoài `database/scripts/`, nên không vòng áp script nào nhặt nó và không bảng lịch sử nào ghi nó.
   - **Mỗi tệp là bản duy nhất của câu lệnh của nó.** Runbook §3.6 vẫn giữ bảng quyền — định nghĩa *cái gì*. Runbook và `schema-core.md` §11 giữ lý do, và trỏ tới tệp.
   - **Tệp cấp quyền phủ mọi schema của ứng dụng bằng một vòng trên catalog.** Không dòng nào nêu tên một module. Ngoại lệ duy nhất có tên là các bảng Core ở bảng §3.6.
   - **Tệp nghiệm thu chỉ đọc.** Phép nào lệch thì nó ném lỗi, nên `psql` thoát khác 0 qua `ON_ERROR_STOP`. Lỗi nêu tên phép kiểm và đối tượng lệch.
   - **Nghiệm thu chia hai tệp:**
     - một tệp đúng với mọi database đã áp script và cấp quyền: phép §11, phép của bước 1–3, M13;
     - một tệp chỉ đúng sau bootstrap: M16, M17, đơn vị hệ thống.

7. **Máy dev giữ `scripts/dev/ap-db-dev.sh` làm lệnh một chạm của mình.**
   - **Database dev chưa có:** script chạy `database/dev/tao-db-local.sql`, gọi `database/cai-dat-db-moi.sh` ở chế độ thường, rồi chạy `core bootstrap` qua `dotnet run` và nghiệm thu sau bootstrap.
   - **Database dev đã có:** script giữ vòng áp phần còn thiếu như hôm nay, rồi chạy hai tệp ở quyết định 6, thay cho lời nhắc dán khối.
   - **Hàm bỏ BOM và cờ gọi `psql` có một bản**, hai script cùng dùng.
   - **Giá trị dev công khai không vào `database/cai-dat-db-moi.sh`.** Tệp đi tới máy chủ thật vì thế không có đường nào chạy `tao-db-local.sql`.

8. **Một test nhóm `RequiresDocker` chạy chính tệp bash.**
   - **Môi trường:** container `postgres` cùng phiên bản với `docker-compose.yml`, trên một cụm trống.
   - **Kiểm độc lập bằng Npgsql, không qua tệp nghiệm thu:**
     - đăng nhập bằng `coreandskill_app` với mật khẩu vừa đặt;
     - quyền thật đúng bảng §3.6;
     - chủ bảng là `coreandskill_owner`;
     - mỗi tệp script có một dòng lịch sử;
     - mật khẩu không xuất hiện trong đầu ra.
   - **Ca dừng:** chạy lại; database không trống.
   - **Canary cho tệp nghiệm thu:** cấp thừa một quyền rồi chạy tệp — tệp phải đỏ.
   - **Chế độ `--compose` không có test tự động.** Phần riêng của nó là đường truyền, mật khẩu từ `.env`, và bootstrap.

9. **`database/cai-dat-db-moi.sh` và `database/van-hanh/` vào khối `core-paths`** ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §10. Hai thứ đó mang mô hình quyền của Core (M13) và đường cài của Core.

10. **ADR-0009 giữ nguyên.** Người bấm vẫn là con người, và họ chọn lúc chạy. Thứ chạm database vẫn là các tệp `.sql` trong repo, đọc được trước khi chạy. Ứng dụng không có đường nào áp schema.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ đường tay, gom các khối lệnh thành một khối chép-dán trong runbook

**Được:** không thêm tệp nào để bảo trì. Đơn giản nhất.
**Mất:** các bẫy vẫn còn — BOM, gõ lệch mật khẩu Compose, quên khối cấp quyền khi có module. Đường cài vẫn không test nào đi qua.
**Vì sao loại:** vấn đề quan sát được không phải *nhiều lệnh*, mà là *đường cài chưa từng chạy, và không máy nào chạy nó*. Gom chữ không đổi điều đó.

### Phương án B — Viết lệnh bash, không viết test

**Được:** rẻ hơn khoảng một nửa.
**Mất:** lệnh mục dần mà không ai biết — mỗi script Core mới, mỗi bảng cần quyền riêng là một cơ hội lệch. Người đầu tiên phát hiện lại là người cài bản thật.
**Vì sao loại:** test là thứ biến lệnh thành đường đã chạy. CI chạy nhóm `RequiresDocker` mỗi lượt, nên mỗi script Core mới cũng đi qua lệnh cài.

### Phương án C — Lệnh .NET `core install-db` trong `CoreCommandRunner`

**Được:** chạy mọi hệ điều hành, không cần `psql` hay bash. Một runtime.
**Mất:**
- binary của ứng dụng có thêm năng lực chạy DDL, và phải nhận tài khoản quản trị cụm;
- Core thêm một service mà mọi dự án mang theo;
- người vận hành không còn đọc câu lệnh đang chạy bằng công cụ của mình.

**Vì sao loại:** nó đi đúng hướng mà ADR-0009 phương án A đã loại — tiến trình ứng dụng có đường đổi schema. Luật E9 cấm `Migrate()`. Một hàm tự đọc rồi chạy tệp `.sql` là cùng năng lực dưới tên khác.

### Phương án D — Thư mục `/docker-entrypoint-initdb.d` của image Postgres cho bản cài Compose

**Được:** `docker compose up` lần đầu tự cài — không lệnh nào cả.
**Mất:**
- Chạy tự động khi container khởi động, không ai chọn lúc chạy.
- Nó chỉ phủ Compose: máy dev và cụm cài sẵn cần đường khác, tức hai đường khác nhau — đúng điều ADR-0009 phương án B loại.
- Init hỏng giữa chừng thì `restart: unless-stopped` khởi động lại container. Lần sau image thấy thư mục dữ liệu đã có nên **bỏ qua init**, và database nửa vời đứng đó im lặng.

**Vì sao loại:** cả ba cái mất, cái cuối là kiểu hỏng tệ nhất — im lặng.

### Phương án E — Một tệp `psql` chủ, gọi từng script bằng `\ir`

**Được:** không cần bash. Một tệp `.sql`.
**Mất:** `psql` không glob được, nên tệp chủ là một danh sách tên phải thêm tay mỗi lần có script mới — đúng thứ runbook cấm ("glob `*.sql` không có allowlist"). Quên một dòng thì script đó im lặng không được áp. BOM vẫn còn.
**Vì sao loại:** đổi một bẫy lấy một bẫy khác khó thấy hơn.

### Phương án F — Thêm bản PowerShell song song bản bash

**Được:** người dùng Windows không cần Git Bash.
**Mất:** hai bản cài đặt của cùng một logic, và hai bản sẽ lệch. Test chỉ chạy được một bản trong container Linux.
**Vì sao loại:** Git Bash đã là điều kiện của runbook trên Windows (`../database/script-runbook.md:915`). Repo cũng đã có hai script bash chạy trong Git Bash ở `scripts/dev/`.

### Phương án G — Lệnh có thêm chế độ áp phần còn thiếu cho database đã có dữ liệu

**Được:** một lệnh cho cả cài mới lẫn nâng cấp.
**Mất:** đường §3.4 đòi người vận hành đọc và chạy từng tệp trên dữ liệu thật — đó là toàn bộ lý do của ADR-0009. Một vòng tự động trên database có dữ liệu bỏ đúng chỗ dừng đó. Phép từ chối database không trống là thứ giữ ranh giới; thêm chế độ này là nới nó.
**Vì sao loại:** cài mới không có dữ liệu để mất, nên tự động được. Nâng cấp thì có.

### Phương án H — Đổi `PostgresFixture` sang dựng database qua lệnh cài đặt, để mọi test tích hợp đi đường thật

**Được:** một đường áp script duy nhất trong test. Mọi test tích hợp chạy trên database đúng chủ, đúng quyền.
**Mất:** đổi fixture mà nhiều lớp test dùng chung. Chủ bảng đổi từ `postgres` sang `coreandskill_owner` có thể làm đỏ test theo cách chưa lường. Vùng ảnh hưởng lớn hơn hẳn việc đang làm.
**Vì sao hoãn, không loại:** đúng hướng, nhưng là một việc riêng sau khi lệnh cài đã xanh.

### Phương án I — Nối thẳng bằng `coreandskill_owner` với mật khẩu, đúng chữ runbook hôm nay

**Được:** không cần tài khoản quản trị đổi vai được.
**Mất:**
- Lệnh phải có mật khẩu của chủ cả khi role đã có sẵn — ca đó lệnh không biết mật khẩu.
- `pg_hba` phải cho chủ đăng nhập qua mạng.
- Lệnh phải giữ hai bí mật thay vì một.

**Vì sao loại:** kết quả trên database giống hệt — `current_user` là chủ trong cả hai cách. Đổi vai gọn hơn mà không mất gì kiểm được.

### Phương án J — Bản cài Compose: lệnh tự đọc `.env` bằng bash, hoặc hỏi lại hai mật khẩu

**Được:** không đổi `docker-compose.yml`.
**Mất:**
- *Đọc bằng bash:* phải viết lại bộ đọc `.env` của Compose — nháy, thoát ký tự, nội suy. Đọc sai thì đặt mật khẩu khác thứ `api` dùng.
- *Hỏi lại:* giữ nguyên bẫy gõ lệch.

**Vì sao loại:** để Compose tự đọc `.env` và đưa giá trị vào container `db` thì giá trị giống hệt thứ `api` nhận, theo cấu tạo.

## Hệ quả

### Tích cực

- **Người cài mới chạy một lệnh.** Bản cài Compose chạy `bash database/cai-dat-db-moi.sh --compose`; máy dev chạy `bash scripts/dev/ap-db-dev.sh`.
- **Mỗi lượt CI đi qua đường cài thật**, kể cả mỗi script Core mới. Ba câu hỏi của runbook có đáp án đo được: BOM, quyền tạo extension của chủ, khối cấp quyền.
- **M13 có cổng thật**: test đăng nhập bằng `coreandskill_app` và thử quyền.
- **Khối cấp quyền và câu nghiệm thu còn một bản, và bản đó chạy được** — §3.4 và §7.3 cũng dùng nó.
- **Khối cấp quyền tự phủ module mới.** Không còn dòng *"lặp lại cho mỗi schema module"* để quên.
- **Gõ lệch mật khẩu Compose không còn xảy ra được.**

### Tiêu cực

- **Bash là điều kiện cần.** Trên Windows, gõ `bash` trong PowerShell có thể vào bash của WSL thay vì Git Bash, và chạy trên một hệ thống tệp khác. Runbook phải nói rõ gọi từ Git Bash.
- **Thêm tệp và một lớp test phải bảo trì mãi**: một lệnh bash, ba tệp `.sql`, một lớp test, biến môi trường mới của container `db` — hai mật khẩu role, tên database. Bảng Core mới cần quyền khác mặc định, hay phép nghiệm thu mới, thì sửa tệp `.sql` cùng lượt với script tạo bảng — không còn sửa được trong `.md`.
- **Đọc tài liệu không còn thấy câu lệnh.** Người đọc §3.6 hay §11 phải mở tệp `.sql` mới thấy câu nghiệm thu. Câu lệnh và lý do nằm ở hai chỗ.
- **Không có đường tiếp tục sau khi hỏng.** Cài hỏng ở bất kỳ bước nào sau khi tạo database thì phải xoá database rồi chạy lại. Trên cụm dùng chung, xoá database là việc của tài khoản quản trị.
- **Container `db` mang mật khẩu hai role trong môi trường của nó** — `docker inspect` đọc được. Người đọc được là người đã vào được mọi tài khoản database theo QC4, nên không mở thêm cửa. Nhưng mật khẩu nay ở thêm một chỗ.
- **Chế độ `--compose` không có test tự động.** Ba phần chỉ nó có — đường truyền qua `docker compose exec`, mật khẩu từ `.env`, bootstrap trong container `api` — chỉ được kiểm khi có người chạy.
- **Cụm mà tài khoản quản trị không đổi vai được thì lệnh không chạy.** Ca đó gồm nhiều dịch vụ Postgres được quản lý. Hỗ trợ ca đó là một quyết định sau.
- **`applied_by` ghi chủ schema, không ghi người bấm** — như khối tự chặn hôm nay đã làm với script từ `0008`. Với database cài bằng lệnh này, điều đó đúng cho mọi script.
- **Tên role `coreandskill_owner`, `coreandskill_app` cứng thêm một chỗ.** Dự án dựng trên Core mà muốn tên khác thì sửa thêm tệp này.
- **Hai script cùng áp tệp `.sql`** — lệnh cài và vòng áp phần còn thiếu của máy dev. Hàm dùng chung giảm, chứ không xoá, khả năng hai đường lệch nhau.

### Dấu hiệu quyết định này bắt đầu sai

- Có người xoá bảng cho lệnh qua phép kiểm trống, hay đòi thêm cờ bỏ qua phép kiểm đó. Khi đó, người dùng cần đường nâng cấp tự động — phương án G — và nên bàn thẳng, không lách.
- Test xanh mà bản cài Compose đầu tiên hỏng, ở phần test không phủ.
- Một phép trong tệp nghiệm thu bị chú thích bỏ để cài cho xong.
- Bản cài thật đòi tên role khác.
- Cụm được quản lý không đổi vai được, mà dự án phải dùng nó.

### Rút lui nếu sai

1. Gỡ `database/cai-dat-db-moi.sh` và lớp test của nó.
2. Viết lại runbook §3.3 thành các bước tay, trỏ vào hai tệp nghiệm thu và tệp cấp quyền — ba tệp này giữ lại, vì §3.4 và §7.3 vẫn dùng.
3. Gỡ các biến môi trường mới của `db` trong `docker-compose.yml`.
4. Đưa `scripts/dev/ap-db-dev.sh` về dạng hôm nay: tự làm bước 1–2, in phần còn lại.

Database đã cài bằng lệnh này giống hệt database cài tay — cùng tệp, cùng chủ, cùng dòng lịch sử — nên không dòng dữ liệu nào phải sửa. Ước lượng: dưới một giờ, không chạm `src/` ngoài lớp test.

## Sáu câu hỏi

| Câu | Trả lời |
| --- | --- |
| Vấn đề thật, đã đo chưa | Đo bằng đọc tệp: đường cài chưa ai chạy, không test nào đi qua — bốn neo ở *Bối cảnh*; M13 chưa có cổng. *"Người khác sẽ cài sai"* là dự đoán. Bẫy cụ thể thì đã ghi trong runbook từ những lần đo trước |
| Phương án đơn giản hơn | A và B — loại vì không đổi được việc đường cài chưa từng chạy |
| Chi phí vận hành | Một lệnh bash, ba tệp `.sql`, một lớp test, một container mỗi lượt CI, biến môi trường mới của `db` trong Compose. Sửa cùng lượt mỗi khi bảng Core mới cần quyền khác hay phép nghiệm thu mới |
| Ai bảo trì | Người thêm script Core — test bắt họ ngay ở CI. Thay đổi đi qua `core-reviewer` (quyết định 9). Người chịu trách nhiệm cuối là chủ repo |
| Rút lui | Bốn bước ở trên. Không có dữ liệu phải sửa |
| Core có biết nghiệp vụ | Không. Vòng áp script và khối cấp quyền chạy theo glob và catalog, không nêu tên module. Chỉ bảng Core có tên. Tên role mang tên sản phẩm là điều có từ trước, không do quyết định này |

## Liên quan

- [ADR-0009](0009-ap-schema-chay-tay.md) — ADR này **bổ sung**, không đổi phần nào.
- [ADR-0120](0120-https-ket-thuc-o-caddy-trong-compose-header-chia-doi-postgres-quan-tri-cum-rieng-quet-bundle-fe-khi-dung-ban-cai.md) QC4 — ADR này **bổ sung** biến môi trường cho container `db` — hai mật khẩu role và tên database, lấy từ `.env`. Phần còn lại giữ nguyên.
- [ADR-0110](0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md) — giữ nguyên: `tao-db-local.sql` vẫn là nguồn duy nhất của giá trị dev công khai.
- [`../database/script-runbook.md`](../database/script-runbook.md) §3.3, §3.6, §6 — cách gọi lệnh; tới khi lệnh về, đường tay ở đó vẫn dùng.
- [`../database/schema-core.md`](../database/schema-core.md) §11 — các câu nghiệm thu sẽ chuyển vào tệp.
- [`../RULES-BE.md`](../RULES-BE.md) — dòng M13.
