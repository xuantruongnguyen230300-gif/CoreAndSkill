# CoreAndSkill

**Bộ khung dùng chung** cho các hệ thống nghiệp vụ tầm trung: một Core kỹ thuật mang đi được sang mọi dự án, cộng một tầng agent và tài liệu để việc phát triển bám đúng chuẩn.

Ba tài sản gắn chặt với nhau:

| Khu | Vai | Vào đâu để đọc |
| --- | --- | --- |
| **`docs/`** | **Nguồn tri thức duy nhất.** Kiến trúc, quy ước code, hợp đồng API, schema, thiết kế giao diện. Code và agent đều phải phục tùng. | [`docs/README.md`](docs/README.md) |
| **`.claude/`** | Bộ agent và skill: phân tích nghiệp vụ như BA, code như senior, review độc lập, sinh test, viết tài liệu. | [`.claude/README.md`](.claude/README.md) |
| **`spec/`** | Nghiệp vụ theo từng feature — không đi theo Core sang dự án khác. | [`spec/README.md`](spec/README.md) |
| **`src/`** | Source Core và các module. | Trạng thái: [`docs/README.md`](docs/README.md) mục *Trạng thái repo* |

---

## ⚠️ Trạng thái

Nhãn giai đoạn của repo, cái gì có trên đĩa, cái gì trong git, job CI nào đã chạy và ra sao: [`docs/README.md`](docs/README.md) mục *Trạng thái repo* — **nguồn duy nhất**, tệp này không chép lại ([`.claude/CLAUDE.md`](.claude/CLAUDE.md) §5).

---

## Stack

| Lớp | Công nghệ |
| --- | --- |
| Backend | .NET 10 · ASP.NET Core · MediatR · FluentValidation |
| Dữ liệu | EF Core · PostgreSQL |
| Danh tính | ASP.NET Core Identity · phiên bằng cookie · antiforgery hai lớp |
| Frontend | Angular standalone + signals · component tự dựng trên Angular CDK · ngx-translate — phiên bản và kế hoạch nâng cấp: [`docs/adr/0028-toolchain-fe-va-ke-hoach-nang-cap.md`](docs/adr/0028-toolchain-fe-va-ke-hoach-nang-cap.md); nguồn hình thức giao diện: [`docs/adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md`](docs/adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) |
| Kiến trúc | Modular Monolith — Core tách project theo tầng + N module, mỗi module một schema riêng. Danh sách project: [`docs/kien-truc-core-module.md`](docs/kien-truc-core-module.md) §2 |

Lý do của từng lựa chọn, kèm phương án đã loại và cái giá phải trả: [`docs/adr/`](docs/adr/).

---

## Bắt đầu từ đâu

| Bạn là | Đọc theo thứ tự |
| --- | --- |
| Người mới vào dự án | [`docs/README.md`](docs/README.md) → [`docs/kien-truc-core-module.md`](docs/kien-truc-core-module.md) → khu `quy-uoc/` của phần bạn làm |
| Người muốn chạy DB, BE, FE trên máy mình | Mục *Chạy trên máy mới* dưới; làm tay từng bước: [`docs/quy-uoc/chay-may-dev.md`](docs/quy-uoc/chay-may-dev.md) §2 |
| Người sắp viết code BE | [`docs/quy-uoc/be-architecture.md`](docs/quy-uoc/be-architecture.md) → [`be-cqrs-handler.md`](docs/quy-uoc/be-cqrs-handler.md) → [`be-api-controller.md`](docs/quy-uoc/be-api-controller.md) |
| Người sắp viết code FE | [`docs/quy-uoc/fe-architecture.md`](docs/quy-uoc/fe-architecture.md) → [`fe-ui-conventions.md`](docs/quy-uoc/fe-ui-conventions.md) → [`docs/Design/DESIGN.md`](docs/Design/DESIGN.md) |
| Người muốn biết luật nào bị ép bằng gì | [`docs/RULES.md`](docs/RULES.md) |
| Người muốn hiểu vì sao quyết định thế này | [`docs/adr/README.md`](docs/adr/README.md) |
| Người vừa gặp sự cố | [`docs/audit/README.md`](docs/audit/README.md) |

---

## Chạy trên máy mới

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Chưa ai chạy trọn lệnh dưới trên một máy sạch: `scripts/dev/dung-may-dev.sh` mới qua `bash -n` và `--kiem-tra`. Trạng thái từng phần ở đầu [`docs/quy-uoc/chay-may-dev.md`](docs/quy-uoc/chay-may-dev.md); gặp lỗi thì đọc §4 *Triệu chứng → nguyên nhân* của tệp đó.

**Cần cài trước:** .NET SDK, Node và npm, PostgreSQL hay Docker, Git Bash trên Windows — phiên bản và lệnh kiểm: [`docs/quy-uoc/chay-may-dev.md`](docs/quy-uoc/chay-may-dev.md) §1.

**Một lệnh** — từ gốc repo, trong Git Bash (Windows) hay bash (Linux, macOS):

```bash
bash scripts/dev/dung-may-dev.sh
```

Lệnh làm gì, `--kiem-tra`, máy đã có database dev cũ, mã thoát: [`docs/quy-uoc/chay-may-dev.md`](docs/quy-uoc/chay-may-dev.md) đoạn *Lệnh vào*. Không dùng script, hay dùng DBeaver: bảng bước tay ở §2 của tệp đó. Cài bản thật bằng Docker Compose: [`docs/database/script-runbook.md`](docs/database/script-runbook.md) §3.3.

---

## Cổng

Cổng chạy được trên máy bất kỳ lúc nào, từ gốc repo:

```bash
bash .claude/check-docs.sh
```

Nó kiểm những gì máy kiểm được. Danh sách mục nằm ở chính script — đọc bằng lệnh, đừng chép tay:

```bash
grep -n '^section ' .claude/check-docs.sh
```

CI chạy cổng này trên mỗi pull request — xem [`.github/workflows/docs-gate.yml`](.github/workflows/docs-gate.yml).

> ⚠️ **PASS không có nghĩa là tài liệu ĐÚNG.** Cổng không đọc hiểu nội dung. Ba loại lỗi nó không bao giờ bắt được — văn xuôi tả thứ không tồn tại, sơ đồ chép sai, ngày đúng nhưng nội dung sai — liệt kê ở [`.claude/CLAUDE.md`](.claude/CLAUDE.md) §8.

Cổng backend và frontend nằm cùng tệp workflow đó. Job nào đã chạy, kết quả ra sao: [`docs/README.md`](docs/README.md) mục *Trạng thái repo* — đừng trích kết quả của chúng từ chỗ khác.

---

## Nguyên tắc chi phối repo

Bốn điều quyết định cách mọi thứ ở đây được viết. Luật đầy đủ ở [`.claude/CLAUDE.md`](.claude/CLAUDE.md).

1. **`.claude/` giữ quy trình, `docs/` giữ tri thức.** Phép thử: *`.claude/` không được chứa câu nào có thể trở thành SAI khi code thay đổi.* Nội dung đi vào `docs/`; `.claude/` chỉ nhận đường dẫn.
2. **Một chủ đề, một file chủ.** Hai file cùng mô tả một thứ thì chúng sẽ lệch nhau, và không ai sửa cả hai cùng lúc.
3. **Không chép vào tài liệu thứ đếm được bằng lệnh.** Bảng liệt kê tay luôn mục ruỗng — thay bằng lệnh kèm tiêu chí đạt.
4. **Mọi luật phải trả lời được "ép bằng cái gì".** Trả lời "bằng niềm tin" thì nó là gợi ý, không phải luật — và chỗ của nó là danh sách nợ, nhìn thấy được.

---

## Git

Agent **không** chạy lệnh git làm thay đổi trạng thái repo — điều này được cưỡng chế bằng cấu hình harness, không bằng câu văn. Commit, push, tạo nhánh là việc của người dùng.
