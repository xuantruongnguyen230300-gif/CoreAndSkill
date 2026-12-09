---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Cổng Frontend — bảng đầy đủ

> ⚠️ **Cập nhật 2026-09-17 — `src/`, `src/FE` và `scripts/fe-gate.sh` đã tồn tại.** Nhóm cổng script
> (§3.1) đã có phần thực thi cho một số mã — phạm vi chính xác đọc bằng lệnh, không chép ở đây:
>
> ```bash
> grep -n '^section "' scripts/fe-gate.sh
> ```
>
> Trạng thái từng mã **không** ghi ở file này: nó ở cột "Trạng thái" của [`../../../RULES-FE.md`](../../../RULES-FE.md) §7,
> lật riêng từng dòng khi có người chạy cổng và đọc output — đúng nguyên tắc
> [`../../../../.claude/CLAUDE.md`](../../../../.claude/CLAUDE.md) §4. Hai cột trạng thái cho cùng một mã là hai nguồn.
>
> **Mã luật trong file này là mã F của [`../../../RULES-FE.md`](../../../RULES-FE.md) §7 — cả luật có cổng lẫn luật mang 🕳️**, không phải một hệ đánh số riêng. Hai hệ mã song song cho cùng một tập luật là nguồn lệch, và lệch ở tài liệu cổng thì không ai phát hiện được — vì bảng nào cũng "trông đúng" khi đọc một mình.

---

## 1. Vì sao FE cần cổng nhiều hơn BE

Ở BE, phần lớn luật kiến trúc được compiler ép: `Core.Domain` không tham chiếu `Core.Infrastructure` thì code trong Domain **không thể** gọi `DbContext`. Hàng rào đó chi phí bằng 0, không bao giờ hỏng, và không phụ thuộc ai nhớ luật.

FE không có cơ chế tương đương. Một thư mục là một thư mục; một import đi ngược tầng vẫn biên dịch bình thường. **Ranh giới FE chỉ tồn tại khi có người viết lint rule cho nó** — và chỉ **còn** tồn tại khi có cổng cấm gỡ lint rule đó bằng một dòng comment.

Đó là lý do bảng ở §3 dài hơn hẳn phần tương ứng của BE, và là lý do luật F3 tồn tại.

---

## 2. Hai loại cổng — phân biệt rõ ngay từ đầu

| Loại | Chạy bằng | Đặc điểm |
| --- | --- | --- |
| **Cổng script** | `bash scripts/fe-gate.sh` | Quét văn bản: tìm mẫu trong mã nguồn, đối chiếu tên file, so danh sách. Rẻ, nhanh, không cần cài gì ngoài shell |
| **Cổng công cụ** | `ng lint` · `ng test` · `ng build` · `npm run e2e` | Dùng chính công cụ của framework, hoặc Playwright cho lưới giao diện. Hiểu được cấu trúc code, nhưng chậm hơn và cần môi trường build đầy đủ |

**Không gộp hai loại vào một lệnh.** Chạy riêng cho phép fail nhanh: cổng script mất vài giây và bắt phần lớn vi phạm thường gặp.

Thứ tự chạy đúng — **script → lint → test → build → lưới giao diện** — đi từ rẻ tới đắt.

---

## 3. Bảng cổng đầy đủ

> 📖 **Luật nào, ép bằng gì, trạng thái cổng: [`../../../RULES-FE.md`](../../../RULES-FE.md) §7 — nguồn duy nhất.** Hai bảng dưới không chép câu luật, cơ chế ép hay trạng thái; chúng chỉ giữ ba thứ không tệp nào khác giữ: mã thuộc nhóm script hay nhóm công cụ (vì sao phải tách: §4), lệnh của mã nằm ở tài liệu nào, và pha bật.
>
> Cột "Lệnh ở" trỏ tới **nơi giữ lệnh**. Lệnh nằm ở file quy ước chủ của luật thì script chạy đúng lệnh đó; lệnh nằm ở §8 của file này khi chưa file quy ước nào giữ nó. Ô `—`: lệnh chỉ nằm trong section cùng mã của `scripts/fe-gate.sh`, phép dò tả ở cột *Ép bằng gì* của `RULES-FE.md`. Trong tài liệu, mỗi lệnh chỉ có một bản.
>
> Cột "Bật ở pha" của hai bảng dưới là **nơi duy nhất** ghi pha bật của từng mã; lộ trình chỉ giữ lý do ([`00-lo-trinh-tong-the.md`](00-lo-trinh-tong-the.md) §3.3).

### 3.1 Cổng chạy bằng script

Mỗi section của `scripts/fe-gate.sh` có đúng một dòng ở đây; dòng không có section là luật đã khai mà chưa gì ép (§7), hoặc là cổng chạy ở chỗ khác mà cột *Lệnh ở* nói rõ (F80, F81, F82).

| Mã | Lệnh ở | Bật ở pha |
| --- | --- | --- |
| **F3** | §8.1 | F0 |
| **F4** | [`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §4.4; bẫy §8.2 | F0 |
| **F71** | §8.4 (bảng miễn trừ theo tệp); bẫy §8.5 | Lô gỡ PrimeNG — thay F6, F7 |
| **F8** | Vế 1: [`../../../quy-uoc/fe-ui-conventions.md`](../../../quy-uoc/fe-ui-conventions.md) §5.2, bẫy §8.6; vế 2: §8.6 | F2 |
| **F9** | [`../../../quy-uoc/fe-ui-conventions.md`](../../../quy-uoc/fe-ui-conventions.md) §1.4 | F0 |
| **F10** | [`../../../quy-uoc/fe-api-client.md`](../../../quy-uoc/fe-api-client.md) §4.3; bẫy §8.7 | F0 |
| **F11** | §8.8 | F1 |
| **F12** | §8.9 | F0 |
| **F18** | [`../../../quy-uoc/fe-api-client.md`](../../../quy-uoc/fe-api-client.md) §1.2 | F0 |
| **F19** | §8.13 | F0 |
| **F20** | [`../../../quy-uoc/fe-routing-guard.md`](../../../quy-uoc/fe-routing-guard.md) §2.1 | F0 |
| **F21** | §8.14 | F0 |
| **F22** | [`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §5 | F0 |
| **F23** | **Chưa có section.** Lệnh dự kiến §8.15; hành vi khi thư mục vắng: [`../../../quy-uoc/fe-ui-conventions.md`](../../../quy-uoc/fe-ui-conventions.md) §5.3 | F2 — cùng lúc với F8 |
| **F25** | — | Không theo pha |
| **F27** | — | Không theo pha |
| **F36** | — | Đóng cùng lượt thi công [ADR-0063](../../../adr/0063-locale-id-den-tu-seam-core-i18n.md), không theo pha |
| **F38** | — | Không theo pha |
| **F45** | — | Không theo pha |
| **F42** | **Chưa có section.** Phép dò dự kiến: ô *Ép bằng gì* của dòng F42 ở [`../../../RULES-FE.md`](../../../RULES-FE.md) | Không theo pha — dựng cùng lượt sửa code cho khớp F42; code hôm nay lệch, nên dựng trước bản sửa thì đỏ ngay |
| **F52** | **Chưa có section.** Phép dò dự kiến: ô *Ép bằng gì* của dòng F52 | Không theo pha — dựng cùng lượt dựng `core/http/retry.ts`, khi service đầu tiên cần retry ([`../../../quy-uoc/fe-api-client.md`](../../../quy-uoc/fe-api-client.md), bảng đầu tệp) |
| **F53** | **Chưa có section.** Phép dò dự kiến: ô *Ép bằng gì* của dòng F53 | Không theo pha — chốt chống xanh rỗng của F53 đòi đọc được `TIMEOUT_XUAT_FILE`, hằng đã có ở `src/FE/src/app/core/http/timeout.ts` (đối chiếu 2026-11-10); dựng khi vi phạm thật lặp lại ([ADR-0114](../../../adr/0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md) quyết định 3) |
| **F58** | — (đặc tả §8.16) | Không theo pha — dựng 2026-10-08, cùng lượt gom hằng điểm ngắt về `core/theme/diem-ngat.ts` và đổi `@media` độ rộng sang mixin |
| **F78** | — (section nhỏ gọi hai bộ sinh ở chế độ `--kiem`: `scripts/sinh-token.mjs`, `scripts/sinh-icon.mjs`; icon chỉ so tên) | Không theo pha — dựng 2026-11-16, thay chỗ chặn sửa tay mà `--kiem` của công cụ chép từng giữ |
| **F79** | §8.17 — miễn trừ kính, chỉ trên nhánh dự án ([ADR-0171](../../../adr/0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md)); khuôn F71: bộ dò `scripts/fe-do-gia-tri-viet-cung.mjs --chi backdrop-filter` | Không theo pha — dựng 2026-11-16, ADR-0146 quyết định 7; miễn trừ kính: trước khai báo kính đầu tiên |
| **F80** | **Không phải section của `fe-gate.sh`:** mục `§28` của `.claude/check-docs.sh` (thư mục `shared/components/` ↔ spec sống ↔ hàng §3.2) | Không theo pha — dựng 2026-11-16 |
| **F81** | **Không phải section của `fe-gate.sh`:** mục `§29` của `.claude/check-docs.sh` (dòng *Mốc nguồn* của spec sống) | Không theo pha — dựng 2026-11-16 |
| **F82** | **Không phải section của `fe-gate.sh`, không chạy ở CI:** `npm run e2e:hieu-nang`, ngưỡng và cách chạy ở ô *Ép bằng gì* của dòng F82 ở [`../../../RULES-FE.md`](../../../RULES-FE.md) | Chỉ máy dev — lên CI khi có mười lượt đo nền trên runner (ADR-0146 quyết định 11, bài học §6.5) |

**Canary có tệp giữ lại** — `scripts/tests/fe-gate-f<mã>.test.sh`, mã nào có thì đếm bằng `ls scripts/tests/`, đừng chép
danh sách. Mỗi tệp chép `src/FE/src` ra ngoài cây (`_fixture-that.sh`) hoặc dựng fixture tối giản, cắm đúng một vi phạm
mỗi ca, gọi **thẳng** `scripts/fe-gate.sh` qua biến `FE`, chấm riêng khối output của section mình; CI chạy mọi tệp ở
bước 1b của §5. Mã chưa có tệp canary thì §4.3 vẫn áp — cắm tay, thấy đỏ, hoàn nguyên — nhưng canary tay không chặn hồi
quy: một mẫu dò bị nới sau đó vẫn qua được PR.

### 3.2 Cổng chạy bằng công cụ

| Mã | Lệnh ở | Bật ở pha |
| --- | --- | --- |
| **F1** | §5 bước 2; vùng cấu hình: [`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §4.2 | F0 |
| **F2** | §5 bước 2; vùng cấu hình: [`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §4.3 | Cấu hình từ F0; **ép thật** khi có module nghiệp vụ đầu tiên — sau F3, ở dự án hạ nguồn ([`00-lo-trinh-tong-the.md`](00-lo-trinh-tong-the.md) §4.1) |
| **F13** | §5 bước 4b; bẫy §8.10 | F0 |
| **F14** | §5 bước 4b; bẫy §8.11 | F3 |
| **F54** | §5 bước 4a | Chốt và thi công 2026-10-06 — việc F3 của [ADR-0116](../../../adr/0116-ma-don-vi-nghiep-vu-lay-tu-cau-hinh-ban-cai-form-hai-o-van-hanh-qua-lien-ket-rieng.md). CI đã chạy bước này chưa: cột trạng thái hàng F54 ở [`../../../RULES-FE.md`](../../../RULES-FE.md) |
| **F35** | §5 bước 2; vùng cấu hình: [`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §4.7 | Chốt 2026-09-22, sau F3 |
| **F61** | §5 bước 0b | Không theo pha — chốt 2026-10-06 ([`../../../quy-uoc/repo-artifact.md`](../../../quy-uoc/repo-artifact.md) §3.2). CI đã chạy bước này chưa: cột trạng thái hàng F61 ở [`../../../RULES-FE.md`](../../../RULES-FE.md) |

**F2 bật lúc nào — đọc theo file chủ** ([`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §4.3–§4.4). Vùng module sinh ra từ mảng tên module; mảng rỗng thì khối cấu hình bị bỏ hẳn (cùng file chủ, §4.3). Vì vậy từ F0 tới hết F3, repo Core **không có** module nào và F2 **chưa ép gì** — thứ canh khoảng đó là F4. F2 bắt đầu ép khi tên module đầu tiên vào mảng, và được chứng minh bằng canary theo bước 4 của quy trình thêm module ở file chủ.

### 3.3 Luật có mã mà §3.1–§3.2 cố ý không liệt kê — F15, F16, F17, F41, F44, F56, F57

> 📖 **Câu luật, ai canh, phần nào đã có cổng: dòng cùng mã ở [`../../../RULES-FE.md`](../../../RULES-FE.md) §7.** Mục này không chép lại.

Chúng **không** nằm trong §3.1–§3.2: một dòng trong bảng cổng đọc như một cổng đang canh trọn luật, trong khi các luật này chưa có cổng hoặc chỉ có cổng một phần. Nơi đặt lệnh của phần đã có:

| Mã | Lệnh ở |
| --- | --- |
| **F15** | §5 bước 3b |
| **F16** | Chưa có lệnh |
| **F17** | §5 bước 2; phần axe: bước 5c |
| **F56**, **F57** | §5 bước 5a, 5c — lưới giao diện ([ADR-0117](../../../adr/0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md)): phép đo lớp A ở `src/FE/e2e/ha-tang/lop-a/`, axe và tệp ngoại lệ ở `src/FE/e2e/ha-tang/`, spec màn ở `src/FE/e2e/man/`. Canary của chính lưới — `canary-api-gia.spec.ts`, `canary-phep-do.spec.ts` dưới `src/FE/e2e/ha-tang/` — chạy trong cùng bước 5c; gỡ chúng thì 5c vẫn xanh, `core-reviewer` canh. Bật ở pha: không theo pha, cùng các việc thi công của ADR đó |
| **F41**, **F44** | §5 bước 3. Khối `describe` nêu ở ô *Ép bằng gì* của dòng luật là cổng của phần đã có — gỡ khối đó là gỡ cổng |

> 📌 **Tên section trong `scripts/fe-gate.sh` mang mã luật F, không mang một hệ mã thứ hai.** Lý do: hai hệ số song song cho cùng một tập luật thì mỗi bảng đều "trông đúng" khi đọc một mình, và lệch chỉ lộ ra khi có người mở cả hai — tức gần như không bao giờ.

### 3.4 Prettier KHÔNG phải cổng của repo này

Nó không có trong §3.1, không có trong §3.2, và đó là **chủ ý** chứ không phải sót — [ADR-0076](../../../adr/0076-prettier-khong-phai-cong-cua-repo-nay.md). Mục này tồn tại vì thiếu nó thì người sau lại suy ra ngược: câu hỏi *"prettier có phải cổng không"* đã tốn một lượt điều phối và hai lượt agent báo trái ngược nhau.

Ba điều cần biết để không đi lại vòng đó:

- **Không lệnh cổng nào gọi prettier.** Kiểm bằng `grep -n prettier scripts/fe-gate.sh .github/workflows/docs-gate.yml` — các dòng in ra là **chú thích** của vài phép dò, khai rằng mẫu tìm phải chịu được một dòng bị bẻ. Chúng chống đỡ prettier, không phụ thuộc nó.
- **Không có bản cài nào.** Prettier không nằm trong `devDependencies` của `src/FE/package.json`, nên mỗi lần `npx prettier` là một lần tải một phiên bản **không ghim** từ mạng về — trái với luật ghim chính xác ([ADR-0028](../../../adr/0028-toolchain-fe-va-ke-hoach-nang-cap.md) quyết định 4).
- **Kết quả nó in ra không phải căn cứ cho phán quyết nào.** Hai lượt cho hai kết quả trái ngược vì chúng kiểm **hai tập tệp khác nhau**; chỗ đứng lúc gõ lệnh thì **không** đổi gì — prettier phân giải cấu hình theo từng tệp, đi ngược lên từ thư mục chứa tệp.

> 🛑 **Đừng chạy `prettier --write` trên `src/FE/`.** Một lượt như thế viết lại hàng chục tệp cùng lúc, trong đó phần lớn không ai đang sửa.

Muốn nhận prettier vào thì đường đi khai ở ADR-0076 quyết định 4 — và bước đầu tiên là một ADR mới, không phải một tệp cấu hình.

---

## 4. 🛑 CẢNH BÁO — script cổng KHÔNG phải toàn bộ cổng FE

> ### Chạy mỗi `fe-gate.sh` rồi tuyên bố "cổng xanh" là **sai**, và đó là cách hỏng **đã xảy ra thật**.

Bảng §3 chia làm hai vì một lý do vận hành, không phải vì trình bày: **script chỉ phủ nhóm 3.1.** Mọi luật ở nhóm 3.2 — trong đó có cả F1, luật ranh giới quan trọng nhất — **không** nằm trong script và sẽ không bao giờ đỏ dù có vi phạm, nếu người chạy chỉ gọi script.

### 4.1 Chuyện đã xảy ra ở dự án tiền nhiệm

Tài liệu hướng dẫn chạy một script cổng trong khi **file đó không tồn tại trên đĩa**.

Cách nó hỏng mới là điều đáng nhớ: khối lệnh gồm bốn dòng. Dòng đầu gọi script và báo `No such file or directory`. **Ba dòng sau chạy bình thường.** Người chạy thấy ba đầu ra xanh và kết luận cổng đã xanh.

Kết quả: ba mục cổng **không có gì canh** suốt một thời gian dài, trong khi tài liệu vẫn ghi bình thường. Một luật màu trong số đó được dọn tay hai lần và tự tái sinh cả hai lần.

📖 [`../../../audit/2026-08-23-cong-khong-ton-tai.md`](../../../audit/2026-08-23-cong-khong-ton-tai.md)

### 4.2 Ba bài học rút thành luật

| Bài học | Thành luật gì ở repo này |
| --- | --- |
| "Có tài liệu về cổng" ≠ "có cổng" | Mọi cổng phải khai **lệnh chạy được**, không chỉ mô tả |
| "Có script" ≠ "cổng đã chạy" | Phải kiểm **sự tồn tại** của script trước khi chạy nó (§5) |
| Một lệnh hỏng giữa chuỗi không dừng chuỗi | Không nối các lệnh cổng bằng dấu chấm phẩy; dùng nối có điều kiện, hoặc chạy từng lệnh và đọc từng kết quả |

### 4.3 Kiểm chính cổng, không chỉ chạy cổng

Luật T1 của [`../../../RULES.md`](../../../RULES.md) — *"mọi detector phải có test kiểm chính detector đó"* — áp cho phía FE dưới dạng **canary**:

> Trước khi tin một mục cổng, hãy làm nó **đỏ** một lần: thêm tạm một vi phạm, chạy cổng, thấy đỏ đúng chỗ, rồi hoàn nguyên.

Không làm bước này thì không phân biệt được "cổng xanh vì sạch" với "cổng xanh vì mù". Hai trạng thái đó cho ra cùng một đầu ra.

Ví dụ thật của một cổng mù: mẫu tìm DTO ở cổng F10 phải là dạng **không** có ranh giới từ ở đầu. Tên DTO thật luôn có ký tự chữ ngay trước phần `Dto`, nên một mẫu đòi ranh giới từ ở đầu **không bao giờ khớp** — cổng xanh vĩnh viễn, không phải vì mã nguồn sạch.

---

## 5. Lệnh chạy

```bash
# 0. Kiểm script có tồn tại — bước này KHÔNG được bỏ, xem §4.1
ls scripts/fe-gate.sh

# 0b. Lỗ hổng của gói chạy cùng ứng dụng — mức high trở lên là ĐỎ, moderate chỉ in ra
#     (../../../quy-uoc/repo-artifact.md §3.2)
(cd src/FE && npm audit --audit-level=high --omit=dev)

# 1. Cổng script (nhóm 3.1) — rẻ nhất, chạy trước
bash scripts/fe-gate.sh

# 1b. Canary của chính cổng script — mỗi tệp một lệnh; thư mục rỗng là ĐỎ, không phải xanh (§4.3)
ls scripts/tests/*.test.sh
bash scripts/tests/fe-gate-f3.test.sh    # và từng tệp còn lại trong danh sách ở dòng trên

# 2. Cổng lint (F1, F2, F35; F17 một phần — §3.3)
cd src/FE && npx ng lint

# 2b. Chromium do Playwright cài, đúng bản ghim trong package.json — unit test (bước 3, 3b) và lưới
#     giao diện (bước 5c) dùng chung. Máy CI Linux thêm --with-deps. Máy dev đã cài thì bỏ qua được.
npx playwright install chromium

# 3. Bộ test — Vitest qua builder @angular/build:unit-test, mọi spec trong Chromium headless của
#    Playwright. Biến CHROME_BIN có giá trị thì builder khởi chạy tệp đó thay Chromium của Playwright;
#    CI đặt rỗng ở bước 3 và 3b
npx ng test --watch=false

# 3b. Sàn coverage nhánh theo tầng (F15) — sàn chỉ khai ở src/FE/vitest.config.ts, hằng SAN_NHANH
npx ng test --watch=false --coverage

# 4a. Canary F54 — chưa có tệp bản cài thì build production phải HỎNG, và đầu ra phải nêu tên
#     tệp đó. Build XANH ở bước này là cổng ĐỎ: cơ chế F54 đã bị gỡ khỏi angular.json.
#     Máy đang giữ tệp bản cài thật thì dời nó đi trước — bước này không xoá hộ.
test ! -e src/environments/environment.ban-cai.ts
if npx ng build > /tmp/f54.log 2>&1; then echo "F54: build xanh khi thiếu tệp bản cài"; exit 1; fi
grep -q 'environment.ban-cai.ts' /tmp/f54.log

# 4b. Build thật — F13 (lỗi biên dịch template) và ngân sách bundle F14 — bằng tệp bản cài giả của CI
cp ../../scripts/ci/environment.ban-cai.ts src/environments/
npx ng build
rm src/environments/environment.ban-cai.ts

# 5a. Kiểu của lưới giao diện (F56) — Playwright không kiểm kiểu: dữ liệu giả lệch DTO chỉ đỏ ở đây
npm run e2e:kieu

# 5b. Chromium của Playwright — đã cài ở bước 2b, không chạy lại

# 5c. Lưới giao diện (F56, F57; F17 phần axe) — webServer của playwright.config.ts tự dựng
#     ng serve --configuration e2e. Bốn project khung nhìn × theme: rong-sang chạy mọi spec, kể cả
#     canary của lưới; vua-sang, hep-sang, rong-toi lọc theo thẻ trạng thái (@mac-dinh-a, @mac-dinh-axe,
#     @khac-a, @khac-axe, @tuong-tac) — bảng thẻ → project ở đầu playwright.config.ts
npm run e2e
```

Bước 5d chỉ có ở CI: tải báo cáo và ảnh tham khảo của Playwright lên artifact ở mọi lượt chạy, kể cả khi bước trước đỏ — ảnh không so, không commit ([ADR-0117](../../../adr/0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) QC4). Bước 5 có thật tới đâu: bảng *Có thật hôm nay → sẽ thành* ở [`../06-testing-strategy.md`](../06-testing-strategy.md) §6.1; trạng thái cổng: dòng F56, F57 ở [`../../../RULES-FE.md`](../../../RULES-FE.md).

Bước 4a viết bằng `if`, không bằng `!` đứng trước lệnh: bash bỏ qua chế độ dừng-khi-lỗi với lệnh bị đảo mã thoát, nên `! npx ng build` xanh hay đỏ thì bước vẫn đi tiếp — một canary xanh vĩnh viễn. Tệp bản cài giả nằm ngoài `src/`, mang giá trị giả và `apiBaseUrl` trên miền `.invalid`; vai từng tệp môi trường: [`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §1.1.

**Agent build FE trên máy dev** chạy đúng bước 4b: chép tạm tệp giả của CI vào `src/environments/`, build, xoá ngay — kể cả khi build hỏng. Máy đang giữ tệp bản cài thật thì không chép đè (người dùng chốt 2026-10-06, Q36 — [`nhat-ky-quyet-dinh.md`](../../../adr/nhat-ky-quyet-dinh.md)).

**Cụm cấu hình dev BE ↔ FE** — luật T14 ở [`../../../RULES-CHUNG.md`](../../../RULES-CHUNG.md) — có job CI riêng `dev-config`, ngoài `frontend-gate`: `bash scripts/dev-config-check.sh`, rồi canary `bash scripts/tests/dev-config-check.test.sh`. Chạy từ gốc repo, không cần `npm ci`.

**Đọc từng kết quả.** Các lệnh trên cố ý viết thành từng dòng riêng chứ không nối bằng dấu chấm phẩy — nối như vậy là tái tạo đúng chế độ hỏng ở §4.1.

Nếu Chromium của Playwright chưa cài — bỏ bước 2b — bước 3 hỏng với thông báo không tìm thấy trình duyệt. Đó là **lỗi môi trường**, không phải cổng đỏ — nhưng cũng **không** phải cổng xanh.

> 📖 Bộ chạy test và toolchain đã chốt: [`../../../adr/0028-toolchain-fe-va-ke-hoach-nang-cap.md`](../../../adr/0028-toolchain-fe-va-ke-hoach-nang-cap.md); cấu hình bộ chạy, bước 2b, 3, 3b: [`../../../adr/0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md`](../../../adr/0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md). File này không chép số phiên bản.

---

## 6. Chạy ở đâu — máy dev VÀ CI, không chỉ một trong hai

Repo này **có CI** ([`../../../adr/0011-ci-github-actions.md`](../../../adr/0011-ci-github-actions.md)), và đó là điểm khác quan trọng so với dự án tiền nhiệm — nơi cổng phụ thuộc hoàn toàn vào trí nhớ người chạy.

| Nơi chạy | Vai | Không thay được nhau vì |
| --- | --- | --- |
| **Máy dev, trước khi commit** | Phản hồi nhanh; sửa ngay lúc còn nhớ code | Chờ CI cho một lỗi màu literal là lãng phí |
| **CI, trên mỗi PR** | Không phụ thuộc trí nhớ ai | Máy dev có thể quên, có thể cấu hình khác, có thể bỏ qua |

**Cả hai đều cần.** Chỉ có CI thì vòng phản hồi dài và người ta commit thử nhiều lần; chỉ có máy dev thì quay lại đúng điều kiện đã sinh ra vấn đề ban đầu — cổng tồn tại nhưng không ai gọi nó.

Ràng buộc cho phần CI:

1. **CI chạy đúng các lệnh ở §5, đúng thứ tự đó**, và fail ở bất kỳ lệnh nào là fail cả job.
2. **Bước kiểm sự tồn tại của script không được bỏ trên CI.** Một script thiếu phải làm CI đỏ, không được để nó trượt qua thành một dòng cảnh báo.
3. **Bước 1b chạy mọi tệp `scripts/tests/*.test.sh`, và đỏ khi thư mục không có tệp nào.** Canary không chạy ở CI thì một mẫu dò bị nới vẫn qua được PR.
4. **Bước 4a chạy trước 4b, trên cây chưa có tệp bản cài.** 4b chép tệp giả vào cây; build ở 4b hỏng thì lệnh dọn không chạy, và một 4a đặt sau sẽ dừng ở `test ! -e` — che mất kết quả thật của canary.
5. **Bước 5 là các bước cuối của chính job `frontend-gate`**, sau 4b, dùng lại `npm ci` của job; 5a chạy trước 5c; 5d chạy cả khi bước trước đỏ. Không chạy lại khi đỏ — một ca lúc xanh lúc đỏ là nguồn bất định phải tìm và sửa ([ADR-0117](../../../adr/0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) QC6).

---

## 7. Đếm mục cổng bằng lệnh, đừng chép số

Theo [`../../../../.claude/CLAUDE.md`](../../../../.claude/CLAUDE.md) §6, tài liệu không được chép số đếm được. Số mục trong script đọc bằng:

```bash
grep -c '^section ' scripts/fe-gate.sh
```

Số đó phải khớp số dòng ở bảng §3.1. **Lệch là một dấu hiệu**, và lệch theo hai chiều mang hai nghĩa khác nhau:

| Lệch | Nghĩa |
| --- | --- |
| Script có ít mục hơn bảng | Một luật đã khai nhưng chưa có gì ép — đúng thứ mà bảng này sinh ra để lộ ra |
| Script có nhiều mục hơn bảng | Có cổng đang chạy mà không luật nào khai — phải bổ sung vào [`../../../RULES-FE.md`](../../../RULES-FE.md) §7 hoặc gỡ |

Chiều thứ hai nguy hiểm hơn vẻ ngoài: một cổng không có luật tương ứng là một cổng không ai biết vì sao nó tồn tại, và nó sẽ bị gỡ ở lần đầu tiên nó cản đường ai đó.

---

## 8. Ghi chú thi công cho từng cổng dễ sai

Hai nguyên tắc cho **mọi** section của script:

1. **Đọc định nghĩa từ file chủ lúc chạy, không chép vào script.** Khi một cổng cần một danh sách — quy tắc cấm tắt, allowlist đường dẫn, mảng module — script đọc nó từ đúng nơi giữ định nghĩa. Một mảng chép vào script là bản sao thứ hai, và bản không ai nhớ sẽ nói dối ([`../../../../.claude/CLAUDE.md`](../../../../.claude/CLAUDE.md) §5).
2. **Đọc được 0 phần tử là đỏ, không phải xanh.** Tiêu đề bảng đổi chữ, file chủ đổi chỗ, thư mục đích không tồn tại — cả ba đều khiến phép đọc trả rỗng, và một cổng coi rỗng là sạch thì xanh vì mù (§4.3). Mỗi section kiểm đầu vào không rỗng và thư mục đích tồn tại trước khi quét.

Mọi lệnh dưới đây chạy từ gốc repo, trên Git Bash, không dùng `grep -P`.

### 8.1 F3 — cấm `eslint-disable` cho rule trong danh sách cấm tắt

Quét **đúng danh sách rule cấm tắt** — mọi rule có tên trong bảng chủ, không riêng rule ranh giới — không quét mọi `eslint-disable`: có quy tắc mà tắt cục bộ là hợp lý.

> 📖 **Danh sách quy tắc cấm tắt: bảng ở [`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §4.5**, dưới tiêu đề mở đầu bằng `Danh sách rule cấm tắt`. Thêm một rule vào bộ ranh giới là sửa bảng đó; script tự thấy ở lần chạy sau.

```bash
# Luật F3 — PASS khi lệnh cuối không in dòng nào.
BANG=docs/quy-uoc/fe-architecture.md
RULES=$(awk '/Danh sách rule cấm tắt/ { f = 1; next }
             /^#/ { f = 0 }
             f && /^\| `/' "$BANG" | cut -d'`' -f2 | paste -sd'|' -)
[ -n "$RULES" ] || { echo "F3: không đọc được danh sách rule từ $BANG"; exit 1; }
[ -d src/FE/src ] || { echo "F3: không có src/FE/src để quét"; exit 1; }
grep -rnE "eslint-disable(-next-line|-line)?.*($RULES)" src/FE/src --include='*.ts' --include='*.html'
```

Quy ước của bảng chủ mà lệnh dựa vào: mỗi dòng rule có cột đầu là **một** tên rule trong dấu backtick; dòng không mở đầu bằng backtick bị bỏ qua.

Mẫu phủ cả ba dạng tắt theo tên — cho cả file, cho dòng kế tiếp, cho chính dòng đó — và dùng `.*` giữa `eslint-disable` với tên rule, vì một comment tắt nhiều rule liệt kê tên theo thứ tự bất kỳ. Dạng tắt **không kèm tên rule** (cả ba từ khoá, cả ba kiểu comment) cần mẫu riêng: lệnh ở file chủ, cùng §4.5. Mẫu trên so **theo dòng**, nên nó cũng mù trước cấu hình nội tuyến `/* eslint <rule>: "off" */` và trước comment tắt trải nhiều dòng: mẫu đọc cả comment cho hai dạng đó cũng ở file chủ §4.5, và dùng lại `$RULES` của lệnh trên.

**Không có F3 thì F1 và F2 chỉ là gợi ý** — vì cả hai đều gỡ được bằng một dòng comment.

### 8.2 F4 — mảng module khớp thư mục thật

Vì sao cần: quy tắc chặn đường dẫn của ESLint đòi danh sách vùng có ít nhất một phần tử, nên khi chưa có module nào thì **cả khối cấu hình phải bị bỏ hẳn** ([`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §4.3).

Mảng tên module khai ở `src/FE/eslint.boundaries.cjs`; `eslint.config.js` `require` tệp đó để sinh vùng. F4 đọc **cùng tệp** đó — không đọc `eslint.config.js`, không chép mảng. Lệnh: [`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §4.4.

Điều đó tạo ra hai trạng thái hỏng, và F4 bắt cả hai:

| Trạng thái hỏng | Hậu quả |
| --- | --- |
| Cấu hình liệt kê một module **không tồn tại** | Quy tắc không phân giải nổi đường dẫn đích ⇒ không chặn được gì, nhưng **trông như đang chạy** |
| Thư mục module tồn tại nhưng **không** có trong cấu hình | Module đó không bị ràng buộc ranh giới nào |

> 🛑 **Trạng thái KHÔNG hỏng, dễ nhầm là hỏng: thư mục `modules/` vắng mặt VÀ `BUSINESS_MODULES`
> rỗng.** Đây là PASS, không phải lỗi — [`../../../adr/0036-f4-rong-khop-rong-la-hop-le.md`](../../../adr/0036-f4-rong-khop-rong-la-hop-le.md).
> Repo Core không bao giờ có `modules/` ([ADR-0032](../../../adr/0032-module-mau-o-du-an-ha-nguon.md)), nên với
> chính repo Core, F4 **PASS vĩnh viễn theo thiết kế** — không phải vì cổng mù. Một dự án hạ nguồn
> ở trạng thái trước module đầu tiên cũng PASS vì cùng lý do, tạm thời. Đây là **ngoại lệ có tên
> của riêng F4**: các allowlist đọc từ bảng chủ ở F3/F11 vẫn phải đỏ khi đọc ra 0 phần tử — với
> chúng, rỗng luôn là dấu hiệu nguồn đọc hỏng, không phải trạng thái nghiệp vụ hợp lệ. Đừng suy
> rộng ngoại lệ này sang cổng khác.
>
> Hệ quả cần nhớ: F4 sẽ không bao giờ có cơ hội đỏ trong suốt vòng đời của repo Core. Trách nhiệm
> chứng minh phép so khớp còn sống (không mù) dồn vào dự án hạ nguồn đầu tiên, đúng lúc thêm module
> đầu tiên — canary bắt buộc: gỡ tạm tên khỏi `BUSINESS_MODULES` hoặc xoá tạm thư mục, xác nhận đỏ,
> rồi hoàn nguyên ([`00-lo-trinh-tong-the.md`](00-lo-trinh-tong-the.md) §4.1).

Cả hai đều là "cổng xanh vì không kiểm gì cả" — dạng hỏng mà toàn bộ file này tồn tại để chống.

### 8.3 F5 — hết áp dụng

Luật F5 hết áp dụng ngày 2026-11-10, cùng lô gỡ PrimeNG ([ADR-0131](../../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 14): không còn thư viện UI nào để bọc. Lệnh và bảng allowlist của mục này đã gỡ. Số mục giữ để số các mục sau không đổi.

### 8.4 F71 — giá trị viết cứng: bảng miễn trừ theo tệp, và cách dò

Luật F71 thay F6, F7 ([ADR-0132](../../../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 8). Section `F71` của `scripts/fe-gate.sh` đọc bảng dưới đây lúc chạy, rồi gọi bộ dò `scripts/fe-do-gia-tri-viet-cung.mjs` với từng dòng bảng làm một tham số miễn trừ. Phạm vi và điều bị cấm ở dòng F71 của [`../../../RULES-FE.md`](../../../RULES-FE.md) §7; ở đây chỉ giữ bảng và cách dò.

Miễn trừ **chỉ theo tệp nêu tên ở bảng này** — không có lối miễn từng dòng, không có chú thích miễn. Tệp khác cần một literal thì đó là câu hỏi cho `docs/Design/DESIGN.md` (một token mới), không phải một dòng mới ở bảng.

#### Miễn trừ F71 theo tệp

Cột đầu: **một** đường dẫn trong dấu backtick, tính từ `src/FE/`; dấu `*` khớp trong một tên tệp, không vượt qua `/`. Hai cột sau: `✔` là tệp được miễn loại đó. Dòng không có `✔` nào là đỏ — một dòng miễn không miễn gì là dòng viết sai. Đường dẫn chưa có tệp thật không làm cổng đỏ: bảng nêu tên trước khi tệp được dựng.

| Tệp | Miễn màu | Miễn `px` |
| --- | --- | --- |
| `src/styles/_font.scss` | | ✔ |
| `src/styles/_spacing.scss` | | ✔ |
| `src/styles/sinh-nguyen-thuy.css` | ✔ | ✔ |

`sinh-nguyen-thuy.css` là tầng nguyên thuỷ do bộ sinh token phát từ bảng máy đọc của `DESIGN.md`: tệp duy nhất trong `src/` được mang literal giá trị token ([ADR-0144](../../../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 1, 2), nên đứng ở bảng này vĩnh viễn như miễn trừ có tên; cổng *CSS sinh khớp bảng token* canh nội dung của nó.

Hai dòng đầu là mã riêng còn giữ literal hình học: `_spacing.scss` khai thang điểm ngắt bằng `px` ([`../../../quy-uoc/fe-ui-conventions.md`](../../../quy-uoc/fe-ui-conventions.md) §7); `_font.scss` khai `@font-face`. Dòng của tệp nào gỡ cùng lượt tệp đó bị xoá.

Token tầng component không có dòng miễn: partial `_token.scss` cạnh component chỉ mang bí danh `var()` ([ADR-0138](../../../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md)). Bộ dò không có tham số miễn cho tệp tầng component nào.

Bảng đọc ra 0 dòng là **đỏ**, không phải "không miễn gì" ([RULES-CHUNG.md](../../../RULES-CHUNG.md) luật T6): tiêu đề đổi chữ hay bảng bị dời thì phép đọc trả rỗng, và một cổng coi rỗng là sạch thì mù.

Cách dò, lệnh chạy tay chạy được ngay từ gốc repo (chỉ liệt kê, không sửa gì):

```bash
node scripts/fe-do-gia-tri-viet-cung.mjs --goc src/FE --mien-px src/styles/_spacing.scss --mien-px src/styles/_font.scss
```

Dòng cuối của output ghi số tệp đã quét và số vi phạm theo từng loại; số tệp bằng 0 là mã thoát 2, không phải xanh.

### 8.5 F71 — miễn trừ theo CÚ PHÁP, không theo giá trị

Chỉ tha đúng một dạng: đọc token ra rồi pha alpha — `rgb(var(--x) / a)`. **Không** tha theo giá trị, kể cả những giá trị trông vô hại — lý do đầy đủ ở [`../04-design-token-system.md`](../04-design-token-system.md) §6.2.

**Bẫy khi hiện thực:** phải **gỡ dạng được phép ra khỏi dòng trước, rồi mới hỏi lại phần còn lại**. Nếu chỉ loại bỏ những dòng *có chứa* dạng hợp lệ, một dòng vừa có dạng hợp lệ vừa có một literal trần sẽ được tha nhầm nguyên dòng. Bản của bộ dò gỡ dạng ấy khỏi dòng **trước mọi phép hỏi** — màu và `px` — chứ không chỉ trước phép hỏi màu.

Bộ dò chỉ gỡ khi tên token đứng ngay trong `var(--…)` và có dấu `/` trước phần alpha; `rgb(var(--x))` không có alpha vẫn bị tính là hàm màu literal.

### 8.6 F8 — dò dấu thanh, và bẫy số dòng

Cách dò và ba giới hạn: [`../08-i18n.md`](../08-i18n.md) §10.

Bẫy phải tránh: khi xoá chú thích HTML trước lúc dò, **phải thay chúng bằng đúng số ký tự xuống dòng mà chúng chiếm**. Xoá trắng làm luồng ngắn lại và số dòng báo ra lệch so với file thật — người sửa mở nhầm chỗ, không thấy gì, rồi kết luận cổng báo bậy và bỏ qua nó.

Một cổng chỉ sai số dòng thôi cũng đủ để mất hết uy tín.

**Miễn trừ có tên của vế 1 — thư mục trang trưng bày.** Phạm vi và điều kiện: hàng F8 ở [`../../../RULES-FE.md`](../../../RULES-FE.md). Section hiện thực đúng một nghĩa:

- Tập tệp vế 1 quét là mọi `*.html` dưới `$FE/src/app`, **trừ** tệp có đường dẫn — đúng chuỗi `find "$FE/src/app"` in ra — bắt đầu bằng `$FE/src/app/platform/trung-bay/`, kể cả dấu `/` cuối. Dạng `find`: `-not -path "$FE/src/app/platform/trung-bay/*"` — `*` của `-path` khớp cả `/`, nên mọi độ sâu được miễn. Không so tên thư mục: `platform/trung-bay-khac/`, `shared/components/trung-bay/` vẫn bị quét.
- Đường dẫn miễn khai **một** biến trong section, chú thích trỏ về hàng F8; không đọc từ bảng, vì danh sách chỉ có một mục.
- Chốt chống xanh rỗng đếm **sau** khi trừ: không còn tệp nào để quét là đỏ. Dòng `OK` in thêm số tệp được miễn, để người đọc log thấy miễn trừ đang phủ bao nhiêu tệp.
- Vế 2 không đổi: lệnh trích khoá vẫn đọc mọi `*.ts`, `*.html` dưới `src/app`, kể cả thư mục được miễn.

Ca canary thêm vào `scripts/tests/fe-gate-f8.test.sh`, theo T12: (1) `.html` mang chữ tiếng Việt dưới `platform/trung-bay/`, một tệp ngay dưới thư mục và một tệp ở thư mục con sâu hai tầng → vế 1 xanh; (2) cùng tệp dưới `platform/trung-bay-khac/` → đỏ, nêu đúng tệp và dòng; (3) cùng tệp dưới `shared/components/trung-bay/` → đỏ; (4) `.html` dưới `platform/trung-bay/` dùng một khoá literal không có trong `vi.json` qua `| translate` → đỏ ở vế 2; (5) cây chỉ có `.html` dưới `platform/trung-bay/` → đỏ ở chốt chống xanh rỗng.

**Vế thứ hai của F8 — khoá dịch literal phải có trong tệp dịch.** Câu luật F8 là "mọi câu đến từ i18n". Một khoá không có trong `vi.json` thì hiện ra thành chính chuỗi khoá, nghĩa là câu đó không đến từ i18n, dù template sạch dấu thanh. Đây là phép kiểm hàng đầu ở [`../08-i18n.md`](../08-i18n.md) §9. Section F8 của script chạy thêm lệnh này:

```bash
# Luật F8, vế khoá dịch — PASS khi lệnh cuối không in dòng nào. Tập khoá có = hợp mọi tầng
# public/i18n*/vi.json, kể cả nút trung gian. Khoá dùng = literal trước `| translate`, đối số đầu của
# translate.instant/stream/get, và `title:` trong *.routes.ts — so trên cả tệp vì prettier bẻ dòng.
[ -f src/FE/public/i18n/vi.json ] || { echo "F8: không có src/FE/public/i18n/vi.json"; exit 1; }
KHOA_CO=$(for j in src/FE/public/i18n*/vi.json; do
  node -e 'const f=(o,p)=>Object.entries(o).flatMap(([k,v])=>v!==null&&typeof v==="object"?[p+k,...f(v,p+k+".")]:[p+k]);
process.stdout.write(f(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")),"").join("\n")+"\n")' "$j" \
    || { echo "F8: $j không đọc được thành JSON" >&2; exit 1; }
done | sort -u) || exit 1
KHOA_DUNG=$(find src/FE/src/app \( -name '*.ts' -o -name '*.html' \) -not -name '*.spec.ts' -print0 \
  | xargs -0 -r perl -0777 -ne '
      my $k = qr{[A-Za-z][\w-]*(?:\.[\w-]+)+};
      while (/([\x27"])($k)\1\s*\|\s*translate\b/g) { print "$2\n" }
      while (/\btranslate\s*\.\s*(?:instant|stream|get)\s*\(\s*([\x27"])($k)\1/g) { print "$2\n" }
      if ($ARGV =~ /\.routes\.ts$/) { while (/\btitle\s*:\s*([\x27"])($k)\1/g) { print "$2\n" } }' \
  | sort -u)
[ -n "$KHOA_DUNG" ] || { echo "F8: không trích được khoá literal nào — mẫu trích đã mục?"; exit 1; }
comm -23 <(printf '%s\n' "$KHOA_DUNG") <(printf '%s\n' "$KHOA_CO")
```

Hai chốt chống xanh rỗng: tệp dịch hỏng cú pháp là **đỏ**, không phải tập khoá rỗng; không trích được khoá nào là **đỏ**, vì code FE luôn có khoá literal. Giới hạn: khoá dựng từ biến hay từ chuỗi mẫu thì lệnh không thấy — đúng cái giá ghi ở [`../08-i18n.md`](../08-i18n.md) §9; khoá viết literal làm giá trị của một map rồi dịch qua biến (khuôn `*-texts.ts` của component dưới `shared/`) lệnh cũng không thấy, vì không trích giá trị của map — khoá thiếu ở đó chỉ lộ khi màn hiện chuỗi khoá thô. Canary: `scripts/tests/fe-gate-f8.test.sh`.

Vế này là **vế thứ hai của F8**, không có mã riêng — chốt 2026-09-22 ở [`../../../RULES.md`](../../../RULES.md) §7: cùng một câu luật *mọi câu đến từ i18n*, cùng một section, cùng một canary. Tách mã chỉ thêm một hàng sổ mà không thêm cổng nào.

### 8.7 F10 — mẫu tìm DTO

Xem §4.3. Và **loại trừ `*.spec.ts`** — đây là **phạm vi đúng** của luật, không phải một ngoại lệ: F10 bảo vệ đường code chạy thật, còn spec giả lập tầng HTTP thì bắt buộc phải dựng payload đúng hình dạng wire, tức phải nói bằng DTO.

### 8.8 F11 — component dumb: không tha đường dẫn, chỉ tha token

Layout shell không phải ngoại lệ: phần smart ở `platform/shell`, còn `core-app-shell`, `core-sidenav`, `core-topbar` là component dumb nhận dữ liệu qua `input()` ([`../05-component-library.md`](../05-component-library.md) §5.2). Cổng này **không tha đường dẫn nào**.

Thứ được tha là **token**: component dumb vẫn phải chạm DOM, vòng đời, lớp nổi và component cha của chính nó, và các token dưới đây không lấy dữ liệu. Cổng đọc bảng này lúc chạy; thêm một token là thêm một dòng kèm nhóm và lý do, không sửa lệnh. Token không vào được nhóm nào thì không phải token của component dumb — dừng lại hỏi `architect`.

#### Token được inject trong component dumb — định nghĩa gốc

| Token | Nhóm | Vì sao không lấy dữ liệu |
| --- | --- | --- |
| `ElementRef` | DOM, vòng đời | Phần tử gốc của chính component — đo kích thước, đặt focus |
| `DestroyRef` | DOM, vòng đời | Dọn đăng ký khi component huỷ |
| `ChangeDetectorRef` | DOM, vòng đời | Báo vòng phát hiện thay đổi của chính component |
| `Renderer2` | DOM, vòng đời | Thao tác DOM qua lớp trừu tượng của Angular |
| `DOCUMENT` | DOM, vòng đời | Tài liệu gốc — gắn và gỡ bộ nghe sự kiện nằm ngoài phần tử gốc |
| `ViewContainerRef` | DOM, vòng đời | Chỗ gắn portal của lớp nổi vào cây view của chính component |
| `HostAttributeToken` | DOM, vòng đời | Thuộc tính tĩnh của phần tử chủ, đọc một lần lúc dựng — `inject(new HostAttributeToken('id'), { optional: true })`; dạng `new … ('<tên>')` được tha theo lệnh dưới |
| `PendingTasks` | DOM, vòng đời | Báo Angular một việc chờ của chính component — bộ hẹn giờ hiện, ẩn — để test và SSR chờ nó xong |
| `NgControl` | Control và cha | Control cài `ControlValueAccessor` đọc `invalid && touched` của control chủ trên chính phần tử: `inject(NgControl, { self: true, optional: true })` — `self` để không với lên control của form cha, `optional` cho ca không gắn control. Cách đăng ký CVA đi cùng: [`../../../quy-uoc/fe-ui-conventions.md`](../../../quy-uoc/fe-ui-conventions.md) §6.1 |
| `CoreFormField` | Control và cha | Control ghép — ô chọn, chọn ngày — và ô nhập trong khung đọc id, mô tả, trạng thái lỗi của khung trường bao nó; `optional` cho ca đứng ngoài khung |
| `CoreCheckboxGroup` | Control và cha | Ô đánh dấu đọc tên và giá trị nhóm của nhóm bao nó; `optional` cho ô đứng riêng |
| `CoreRadioGroup` | Control và cha | Nút chọn một đọc giá trị đang chọn của nhóm bao nó — nút không có nhóm là lỗi lập trình nên không `optional` |
| `CoreSort` | Control và cha | Ô tiêu đề cột đọc trạng thái sắp xếp của directive `[coreSort]` trên bảng bao nó |
| `CoreShellState` | Control và cha | Thanh trên, dải điều hướng đọc trạng thái của khung ứng dụng bao chúng — màn hẹp, drawer đang mở, phần đầu trang; `optional` cho thanh, dải đứng ngoài khung ([`../../../Design/Components/AppShell.md`](../../../Design/Components/AppShell.md)) |
| `CdkMenuTrigger` | Lớp nổi | Directive CDK gắn qua `hostDirectives` trên cùng phần tử, `inject(CdkMenuTrigger, { self: true })` — nút mở menu điều khiển lớp nổi của nó |
| `Overlay` | Lớp nổi | Dựng lớp nổi của CDK — vị trí, chiến lược cuộn |
| `Dialog` | Lớp nổi | Dịch vụ hộp thoại của `@angular/cdk/dialog` — mở, đóng lớp nổi |
| `CoreDialog` | Lớp nổi | Service mở hộp thoại của `shared/components/dialog/`; bảng, trình quản lý chế độ xem mở hộp chọn cột qua nó. Không gọi HTTP, không giữ phiên |
| `CoreToast` | Lớp nổi | Hàng đợi thông báo của `shared/components/toast/`; chủ thông báo đọc hàng đợi, nơi gọi đẩy chuỗi đã có. Không gọi HTTP |
| `FocusTrapFactory` | Lớp nổi | Bẫy focus của `@angular/cdk/a11y` — giữ focus trong popover đang mở |
| `DialogRef` | Lớp nổi | Tay cầm của chính lớp nổi đang chứa component — đóng, trả kết quả |
| `DIALOG_DATA` | Lớp nổi | Giá trị nơi mở truyền vào lớp nổi lúc mở — đã có sẵn, không tải gì |
| `DialogService` | Lớp nổi | Service mở hộp thoại của `shared/components/dialog-host/` — mã riêng; không gọi HTTP, không giữ phiên |
| `OverlayStackService` | Lớp nổi | Chồng lớp nổi dùng chung của hộp thoại (`shared/components/dialog-host/`) — lớp nào trên cùng, `inert`, trả focus |
| `Injector` | Lớp nổi | Chuyển ngữ cảnh DI cho portal, `afterNextRender`, bộ điều khiển phím của CDK. Lỗ: `injector.get(X)` lấy được mọi token và cổng không thấy — review canh |
| `Router` | Lớp nổi | Chỉ để **nghe** sự kiện điều hướng: chồng lớp nổi gỡ lớp đã mở trước lượt điều hướng. Điều hướng là việc của tầng smart ([`../05-component-library.md`](../05-component-library.md) §5) — `navigate`, `navigateByUrl` trong `shared/components/` cổng không bắt, review canh |
| `BreakpointObserver` | Môi trường | Nghe độ rộng khung nhìn qua `@angular/cdk/layout` — khung ứng dụng đổi dải điều hướng thành ngăn kéo dưới điểm ngắt |
| `CORE_CALENDAR_LABELS` | Môi trường | Nhãn của lịch do nơi ghép cấp — hằng chuỗi, mặc định rỗng; không tải gì |
| `FORMAT_DEFAULTS` | Môi trường | Mặc định của pipe định dạng — ngôn ngữ, chữ khi rỗng, múi giờ — do nơi ghép cấp; hằng, không tải gì |
| `LiveAnnouncer` | Môi trường | Đọc thông báo cho trình đọc màn hình — số kết quả, mục đã thêm, bỏ |
| `LOCALE_ID` | Môi trường | Mã ngôn ngữ do seam `CORE_I18N` cấp (luật F36) — định dạng số theo ngôn ngữ |
| `TranslateService` | Môi trường | Chuỗi dịch, không dữ liệu nghiệp vụ — cùng nguồn `TranslatePipe` trong template đã đọc; dùng khi chuỗi phải tính trong TypeScript, như câu cho `LiveAnnouncer` |

```bash
# Luật F11 — PASS khi lệnh cuối không in dòng nào.
BANG=docs/wiki-core/fe/trien-khai/05-gate.md
TOKEN=$(awk '/Token được inject trong component dumb/ { f = 1; next }
             /^#/ { f = 0 }
             f && /^\| `/' "$BANG" | cut -d'`' -f2 | paste -sd'|' -)
[ -n "$TOKEN" ] || { echo "F11: không đọc được allowlist token từ $BANG"; exit 1; }
[ -d src/FE/src/app ] || { echo "F11: không có src/FE/src/app để quét"; exit 1; }
grep -rnE 'inject(<[^()]*>)?\(' src/FE/src/app --include='*.ts' | grep '/shared/components/' | grep -v '\.spec\.ts:' \
  | sed -E "s/inject(<[^()]*>)?\( *($TOKEN)(<[^()]*>)?( *, *\{[^()]*\})? *\)//g" \
  | sed -E "s/inject\( *new +($TOKEN)\('[^']*'\)( *, *\{[^()]*\})? *\)//g" \
  | grep -E 'inject(<[^()]*>)?\('
```

Lệnh **gỡ dạng được tha ra khỏi dòng trước, rồi mới hỏi phần còn lại** — cùng bẫy ở §8.5: loại cả dòng có chứa một token được tha thì một dòng vừa `inject(DestroyRef)` vừa inject một service dữ liệu sẽ được tha nhầm nguyên dòng. Dạng được tha: `inject(Token)`, `inject(Token<…>)`, `inject<…>(Token)`, `inject(new Token('<chuỗi>'))` — dạng của `HostAttributeToken` —, và mỗi dạng kèm object tuỳ chọn `inject(Token, { … })` — tuỳ chọn không đổi token nào được lấy.

> ✅ CÓ THẬT (đối chiếu 2026-11-10): section `F11` của `scripts/fe-gate.sh` có cả hai dòng `sed` của lệnh trên — chuỗi `s/inject(<[^()]*>)?\( *($TOKEN)` và chuỗi `s/inject\( *new +($TOKEN)`; canary `scripts/tests/fe-gate-f11.test.sh` có ca cho dạng `new <Token>('…')`, cả xanh lẫn đỏ; mọi ca xanh 2026-11-12.

Quét đúng `shared/components/` — **phạm vi câu luật F11 ở [`../../../RULES.md`](../../../RULES.md) §7**, không rộng hơn. Thư mục anh em dưới `shared/` — `directives/`, `forms/` — không nằm trong phạm vi: directive theo quyền inject `AuthService` là đúng vai của nó. Ca canary chứng minh phạm vi đặt vi phạm vào một thư mục anh em có thật như thế, không vào thư mục đã gỡ.

🛑 **Lỗ mù đã biết, ghi ra để không ai tưởng F11 phủ hết.** [`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §3.1 áp cùng cấm đoán cho `components/` của **từng feature** (`platform/<feature>/components/`, `modules/<feature>/components/`), nhưng câu luật F11 chỉ nói `shared/components/` nên cổng không quét chúng. Một cổng quét rộng hơn câu luật là cổng chặn thứ không luật nào cấm — [`../../../RULES.md`](../../../RULES.md) §7 phải nới câu luật trước, rồi lệnh trên nới theo cùng lượt. Cho tới lúc đó, component dumb của feature do review người canh.

Hai giới hạn phải biết khi thi công:

| Giới hạn | Hệ quả |
| --- | --- |
| Mẫu bắt `inject(`, **không** bắt inject qua tham số constructor | Một component inject bằng constructor đi qua cổng. Hoặc thêm mẫu cho dạng đó, hoặc ghi lỗ mù ngay trong script |
| Mẫu so theo **dòng**: lời gọi xuống dòng giữa `inject(` và tên token, hay giữa token và object tuỳ chọn | Cổng đỏ nhầm, theo chiều an toàn. Viết lời gọi trên một dòng |

### 8.9 F12 — spec cạnh service

```bash
# Luật F12 — PASS khi không in ra dòng nào. In đích danh từng service thiếu spec.
[ -d src/FE/src/app ] || { echo "F12: không có src/FE/src/app để quét"; exit 1; }
find src/FE/src/app -name '*.service.ts' | while IFS= read -r f; do
  [ -f "${f%.ts}.spec.ts" ] || echo "$f"
done
```

Quét mọi `*.service.ts`, không chỉ trong thư mục `services/`: service hạ tầng ở `core/` — phiên, toast — mang sàn coverage cao nhất ([`../06-testing-strategy.md`](../06-testing-strategy.md) §4) mà không nằm trong thư mục tên `services/`.

Giới hạn: cổng kiểm **sự tồn tại** của spec, không kiểm nội dung (§10).

### 8.10 F13 — `track` do compiler ép

`@for` thiếu `track` không biên dịch được, nên `ng build` là cổng — không cần quy tắc lint riêng, và không có gì để tắt bằng một dòng comment.

Thứ compiler **không** bắt: khoá `track` có ổn định không. `track $index` vẫn biên dịch, dù nó gần như vô hiệu hoá `track` khi danh sách sắp xếp lại ([`../05-component-library.md`](../05-component-library.md) §6). Phần đó thuộc review.

### 8.11 F14 — ngân sách, số đo lúc bật (F3) và lỗ mù còn lại

Ngân sách thường chỉ khai cho phần khởi động; **lazy chunk không bị ràng buộc gì** nếu không khai thêm. Một chunk lazy lớn hơn cả bundle khởi động vẫn đi qua cổng im lặng — điều này đã xảy ra thật ở dự án tiền nhiệm.

F3 là lazy chunk đầu tiên của repo (ba màn `platform/quan-tri/`), nên đây là lúc bật ngân sách theo đúng lộ trình. `angular.json` không cho phép chú thích hay trường tuỳ ý trong khối `budgets` (schema kiểm nghiêm ngặt) — số đo và lý do vì vậy ghi **ở đây**, cạnh đúng cổng F14, thay vì trong chính tệp cấu hình.

**Đo lại ngân sách thì đo bằng đúng bước 4b ở §5** — build `production` cần tệp bản cài (luật F54); không có tệp thì lệnh đo hỏng trước khi in kích thước. Hai bảng dưới là số đo có ngày, giữ nguyên — cả hai đo khi PrimeNG còn cài, trước lô gỡ ngày 2026-11-10; chưa đo lại sau lô.

Đo bằng `npx ng build --configuration production` ngay sau khi F3 xong (2026-09-18):

| Khoản | Đo được | Ngân sách đặt | Vì sao |
| --- | --- | --- | --- |
| `initial` (khởi động) | 502.12 kB thô / 136.02 kB truyền | Cảnh báo 600 kB · Lỗi 900 kB | 600 kB chừa ~100 kB dư địa thật cho các pha sau; 900 kB là mốc coi là hỏng ngân sách, không phải giữ nguyên mặc định của schematic (500 kB / 1 MB) |
| `anyComponentStyle` | Lớn nhất ~2.5 KB mã nguồn (`card.component.scss`), xa ngưỡng | Giữ mặc định: cảnh báo 4 kB · lỗi 8 kB | Chưa file nào tới gần, không có lý do đổi |
| Lazy chunk lớn nhất — khối dùng chung PrimeNG cho `Dialog`/`Autocomplete`/`Menu`/`Table` | 385.60 kB thô / 67.37 kB truyền | Cảnh báo 450 kB · Lỗi 700 kB, qua `type: "any"` (mọi tệp kết xuất, từng tệp một) | Angular CLI không có `type` riêng cho "lazy" — `any` là loại **duy nhất** phủ được từng chunk lazy theo từng tệp. Đây là cách bịt lỗ mù, không phải lựa chọn tiện |
| Lazy chunk theo trang lớn nhất — `danh-sach-vai-tro-page` | 41.06 kB thô / 10.53 kB truyền | Cùng ngân sách `any` ở trên | Cách xa ngưỡng, còn nhiều dư địa cho các màn phức tạp hơn sau này |

Đo lại cùng lệnh ngay sau khi cài gói PrimeIcons ([`../../../adr/0061-primeicons-la-phu-thuoc-tuong-minh-ghim-chinh-xac-nap-mot-lan.md`](../../../adr/0061-primeicons-la-phu-thuoc-tuong-minh-ghim-chinh-xac-nap-mot-lan.md) nghiệm thu b, 2026-09-22) — stylesheet của icon vào `styles.css`, tức vào `initial`; năm tệp font của gói ra `media/` và chịu ngân sách `any` từng tệp:

| Khoản | Trước khi cài | Sau khi cài | So với ngân sách |
| --- | --- | --- | --- |
| `initial` (khởi động) | 520.23 kB thô / 137.83 kB truyền | 535.13 kB thô / 140.39 kB truyền | Dưới ngưỡng cảnh báo 600 kB; điều kiện lật 2 của ADR-0061 chưa chạm |
| `styles.css` (nằm trong `initial`) | 14.91 kB thô / 2.62 kB truyền | 29.81 kB thô / 5.19 kB truyền | — |
| Tệp `media/` lớn nhất — `primeicons-*.svg` (font dạng SVG, trình duyệt hiện đại tải bản `woff2` ≈ 32 kB) | không có | 347.20 kB | Dưới ngưỡng cảnh báo 450 kB của `any`; là tệp lớn nhất mà ngân sách này đang canh |

**Lỗ mù còn lại, cố ý chưa đóng:** `type: "any"` áp cho **từng tệp kết xuất riêng lẻ** (bundle chunk, và về lý thuyết cả ảnh/css nếu build sinh ra dạng đó) — nó **không** cộng dồn nhiều lazy chunk của cùng một route lại để so với một trần theo-route. Một route tương lai bị chẻ thành nhiều chunk nhỏ, mỗi chunk dưới 450 kB nhưng cộng lại vượt xa, vẫn lọt qua cổng này. Angular CLI không có loại ngân sách "theo route" hay "theo lazy chunk nói riêng" ở bản đang dùng — đây là giới hạn của chính công cụ, không phải thiếu sót khi cấu hình. Ghi ra để không ai tưởng F14 đã phủ hết mọi hình dạng phình to.

**Ngưỡng theo [ADR-0138](../../../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) quyết định 8** — người dùng chốt 2026-11-11 siết ngân sách cùng lượt đưa token tầng component ra khỏi CSS toàn cục. Quyết định đó để người dùng chọn *tách stylesheet hay nâng trần* khi một stylesheet component vượt 8 kB; nhánh *nâng trần lỗi lên 10 kB* do phiên chính chốt theo uỷ quyền 2026-11-12 — dòng *Trần lỗi `anyComponentStyle`* ở [`../../../adr/nhat-ky-quyet-dinh.md`](../../../adr/nhat-ky-quyet-dinh.md). ✅ **CÓ THẬT** (đối chiếu 2026-11-12), khối `budgets` của cấu hình `production` trong `src/FE/angular.json`:

| Khoản | Ngưỡng | Neo |
| --- | --- | --- |
| `initial` | Cảnh báo 600 kB · lỗi 700 kB | Chuỗi `"maximumWarning": "600kB"`, dòng lỗi ngay dưới |
| `anyComponentStyle` | Cảnh báo 4 kB · lỗi 8 kB | Chuỗi `"maximumError": "8kB"` |
| `any` | Cảnh báo 450 kB · lỗi 700 kB | Chuỗi `"maximumWarning": "450kB"`, dòng lỗi ngay dưới |

Số đo đã có của lô 1 đợt Fiori, do `frontend-expert` báo ngày 2026-11-12, kiến trúc sư **chưa đo lại** — lượt ghi không chạy bước 4b vì bước đó chép tệp vào `src/`:

| Stylesheet component — tệp sinh | Kích thước build | Kích thước nguồn (`wc -c`, 2026-11-12) |
| --- | --- | --- |
| `src/FE/src/app/shared/components/table/src/table.css` | 8.29 kB — vượt trần cũ 8 kB | 12 895 byte |
| `src/FE/src/app/shared/components/combobox/src/combobox.css` | 8.14 kB — vượt trần cũ 8 kB | 10 395 byte |

Nhánh nâng trần dựa trên việc stylesheet sinh không tách được ([ADR-0139](../../../adr/0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) quyết định 6, 8); lý do đó hết cùng công cụ chép ([ADR-0143](../../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 8). Sau khi gỡ công cụ chép, stylesheet component lớn nhất đo được ở build production nhỏ hơn 8 kB nên trần lỗi đã hạ về 8 kB (đối chiếu 2026-11-16).

Số đo trước và sau lượt chuyển của ADR-0138 — `initial` thô và truyền, `styles.css`, mọi stylesheet component vượt cảnh báo — ghi vào đây thành bảng có ngày khi lượt đo cuối chạy bước 4b.

**Chunk thư viện biểu đồ** ([ADR-0174](../../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 4) — số do `frontend-expert` báo ngày 2026-11-27 ở lượt dựng `core-chart`, kiến trúc sư **chưa đo lại**:

| Chunk | Thô | gzip | Truyền — ước lượng của Angular | So với ngân sách `any` |
| --- | --- | --- | --- | --- |
| `echarts-nap` — tệp nạp động của `shared/components/chart/` | 543.185 byte | 185.622 byte | 157,80 kB | Vượt cảnh báo 450 kB, dưới lỗi 700 kB |

Người dùng chấp nhận cỡ này ngày 2026-11-27: không tách `import()`, không đổi ngưỡng `any`. Cảnh báo `any` của **chunk này** ở mỗi build production là đã biết; cảnh báo ở chunk khác là tín hiệu mới. Chunk này vượt 700 kB — thêm thành phần ECharts, nâng phiên bản — thì theo ADR-0174 quyết định 4: tách hai `import()`, còn vượt thì hỏi người dùng.

### 8.12 F29 — hết áp dụng

Luật F29 hết áp dụng ngày 2026-11-10, cùng lô gỡ PrimeNG ([ADR-0131](../../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 14): gói `primeng`, `@primeuix/themes` và preset đã gỡ. Lệnh và hai bảng tên module của mục này đã gỡ. Số mục giữ để số các mục sau không đổi.

### 8.13 F19 — so trên nội dung cả tệp, hai mẫu

Lệnh gốc của F19 nằm **ở đây** (chuyển từ [`../../../quy-uoc/fe-api-client.md`](../../../quy-uoc/fe-api-client.md) §2.1 ngày 2026-09-22 — bản cũ so theo dòng và chỉ nhìn `this.http.<verb><`, hẹp hơn thứ script đang chạy). Prettier bẻ `this.http` / `.get<…>(` / đường dẫn ra ba dòng, và đường dẫn còn đi qua một trường hay hằng trước khi tới lời gọi — nên hai mẫu, cả hai so trên **nội dung cả tệp**:

```bash
# Luật F19 — PASS khi không in dòng nào. Dùng cho cả F21 (§8.14): quet <mẫu perl> đọc danh sách tệp
# ngăn bằng NUL từ stdin, so trên cả tệp, in tệp:dòng. \x27 \x22 \x60 là ba loại nháy.
[ -d src/FE/src ] || { echo "F19: không có src/FE/src để quét"; exit 1; }
quet() { MAU="$1" xargs -0 -r perl -0777 -ne 'while (/$ENV{MAU}/g) { my $vt = $-[0]; print "$ARGV:", 1 + (substr($_, 0, $vt) =~ tr/\n//), "\n" }'; }
# (1) chuỗi mở đầu bằng /api ở BẤT KỲ đâu
find src/FE/src -name '*.ts' -not -name '*.spec.ts' -print0 | quet '[\x27\x22\x60]/api(?=[/\x27\x22\x60])'
# (2) đối số đầu của một lời gọi HTTP mang tiền tố api/, có hay không có / đầu
find src/FE/src -name '*.ts' -not -name '*.spec.ts' -print0 \
  | quet '\.\s*(?:get|post|put|patch|delete|head|options|request|jsonp)\s*(?:<[^()]*?>)?\s*\(\s*[\x27\x22\x60]/?api/'
```

Canary: `scripts/tests/fe-gate-f19.test.sh`. Giới hạn: đường dẫn ghép lúc chạy từ nhiều mảnh thì mẫu không thấy.

### 8.14 F21 — bốn API của Router, so trên nội dung cả tệp

Lệnh gốc của F21 nằm **ở đây** (chuyển từ [`../../../quy-uoc/fe-routing-guard.md`](../../../quy-uoc/fe-routing-guard.md) §6 cùng ngày — bản cũ chỉ khớp `navigate(['/` trên một dòng). Bốn API nhận đường dẫn: `navigate([…])`, `createUrlTree([…])` (guard trả `UrlTree`), `navigateByUrl(…)`, `parseUrl(…)` (`RedirectCommand`). Đỏ khi phần tử hay đối số đầu là chuỗi mở đầu bằng `/`:

```bash
# Luật F21 — PASS khi không in dòng nào. `quet` khai ở §8.13.
[ -d src/FE/src/app/core ] || { echo "F21: không có src/FE/src/app/core để quét"; exit 1; }
find src/FE/src/app/core -name '*.ts' -not -name '*.spec.ts' -print0 \
  | quet '\b(?:(?:navigate|createUrlTree)\s*\(\s*\[\s*|(?:navigateByUrl|parseUrl)\s*\(\s*)[\x27\x22\x60]/'
```

Canary: `scripts/tests/fe-gate-f21.test.sh`. Giới hạn: đường dẫn đi qua một biến trước khi tới lời gọi thì mẫu không thấy — F21 là cổng cho dạng viết cứng tại chỗ, phần còn lại do review.

---

### 8.15 F23 — so tập khoá theo TỪNG tầng tệp dịch

Lệnh gốc của F23 nằm **ở đây** (chuyển từ [`../../../quy-uoc/fe-ui-conventions.md`](../../../quy-uoc/fe-ui-conventions.md) §5.3 ngày 2026-09-23; luật và hành vi khi thư mục vắng vẫn ở đó). Hai tầng `public/i18n/` và `public/i18n-app/` đối chiếu **riêng**, không gộp — gộp thì một khoá chỉ có ở tầng dự án trông như thiếu ở tầng Core:

```bash
# Luật F23 — trong MỖI tầng tệp dịch, mọi tệp ngôn ngữ có cùng tập khoá với vi.json.
# Hai tầng đối chiếu riêng, không gộp. PASS khi thoát 0 và không in dòng khác biệt nào.
# Chỉ cần Node, không cần jq; chạy được trên Git Bash.
khoa_dich() {
  node -e 'const f=(o,p)=>Object.entries(o).flatMap(([k,v])=>v!==null&&typeof v==="object"?f(v,p+k+"."):[p+k]);
process.stdout.write(f(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")),"").join("\n")+"\n")' "$1" | sort
}
[ -d src/FE/public ] || { echo "F23: không có src/FE/public để quét"; exit 1; }
lech=0
for TM in src/FE/public/i18n src/FE/public/i18n-app; do
  [ -d "$TM" ] || { echo "F23: không có $TM, bỏ qua"; continue; }
  if [ "$(find "$TM" -maxdepth 1 -name '*.json' | wc -l)" -lt 2 ]; then
    echo "F23: $TM có một ngôn ngữ, không có gì để đối chiếu"; continue
  fi
  [ -f "$TM/vi.json" ] || { echo "F23: $TM thiếu vi.json"; lech=1; continue; }
  for f in "$TM"/*.json; do
    [ "$f" = "$TM/vi.json" ] && continue
    diff <(khoa_dich "$TM/vi.json") <(khoa_dich "$f") || lech=1
  done
done
exit $lech
```

### 8.16 F58 — điểm ngắt: hai mixin SCSS, một tệp TypeScript

Đặc tả của section `F58` (trạng thái: dòng F58 ở [`../../../RULES-FE.md`](../../../RULES-FE.md)). Luật, khuôn tệp phản chiếu, phép trừ `0.02px`: [`../../../quy-uoc/fe-ui-conventions.md`](../../../quy-uoc/fe-ui-conventions.md) §7, §7.1. Lệnh chỉ nằm trong section; lý do ghi ở chú thích đầu section, như F38.

**Đầu vào**, đường dẫn tính từ `$FE`:

| Tên | Đường dẫn |
| --- | --- |
| Bảng điểm ngắt | `src/styles/_spacing.scss` |
| Tệp phản chiếu | `src/app/core/theme/diem-ngat.ts` |
| TypeScript quét | mọi `*.ts` dưới `src/app/`, trừ `*.spec.ts` và tệp phản chiếu |
| SCSS quét | mọi `*.scss` dưới `src/`, trừ `_spacing.scss` |

Phép trừ `0.02px` khai **một lần** ở đầu section, vế 2 và vế 3 cùng đọc. Vế 3–6 dò trên **dòng mã** — cùng bộ bóc chú thích với F22.

| Vế | FAIL khi |
| --- | --- |
| 1. Bảng điểm ngắt | Không đọc được dòng `$bp-<x>: <N>px;` nào ở đầu dòng của `_spacing.scss`; hoặc một dòng mở đầu bằng `$bp-` mà giá trị không phải số nguyên px — cổng không đoán |
| 2. Hai mixin | Thiếu `@mixin tu-man-hinh(` hoặc `@mixin duoi-man-hinh(`; dòng `@media` đầu tiên trong thân mixin, bỏ khoảng trắng đầu dòng, không đúng nguyên văn `@media (min-width: $nguong) {` — với `tu-man-hinh` — hoặc `@media (max-width: $nguong - 0.02px) {` — với `duoi-man-hinh` |
| 3. Hằng phản chiếu | Tệp vắng; 0 hằng; một dòng mã của tệp không khớp `^export const TRUY_VAN_(DUOI\|TU)_BP_([A-Z]+) = '\((max\|min)-width: ([0-9.]+)px\)';$`; khối `/** … */` liền trên hằng không có, hoặc nêu 0 hay hơn một biến `$bp-*` khác nhau, hoặc nêu biến khác hậu tố tên; biến không có ở vế 1; `DUOI` không đi với `max-width` hay `TU` không đi với `min-width`; với giá trị `<N>` của biến, `DUOI` mang số khác chuỗi `<N−1>.98`, `TU` mang số khác `<N>` — so theo chuỗi, không so số thực |
| 4. TypeScript: truy vấn độ rộng | Dòng mã khớp `\((min\|max)-width[[:space:]]*:` |
| 5. TypeScript: hằng điểm ngắt dạng số | Dòng mã khai `const`, `let`, `var` hay `readonly` `<tên>`, tuỳ chọn `: <kiểu>`, gán thẳng một số; `<tên>` tách theo `_` và theo ranh giới chữ thường → chữ HOA có một đoạn — không phân biệt hoa thường — là `bp`, `bps`, `breakpoint`, `breakpoints`, hoặc hai đoạn liền nhau `diem`, `ngat` |
| 6. SCSS: `@media` độ rộng | Dòng mã có `@media` mà phần điều kiện — tới `{` hoặc hết dòng — chứa `width` |

Mỗi dòng FAIL nêu `tệp:dòng`; vế 3 nêu thêm tên hằng, biến, số đọc được, số đúng, kèm câu *sửa hằng ở tệp phản chiếu, đừng sửa `_spacing.scss` cho khớp*. **PASS:** không vế nào có dòng lỗi; dòng `OK` nêu số hằng đã so và số biến `$bp-*` đã đọc.

**Canary nội tại** — điều kiện PASS của vế 3–6 thuần phủ định, nên bộ dò chết trông y hệt sạch (§8 nguyên tắc 2). Mỗi bộ chạy trên đoạn dựng tại chỗ, bằng đúng lời gọi section dùng; lệch kỳ vọng là FAIL:

| Bộ | Phải khớp | Không được khớp |
| --- | --- | --- |
| Đọc hằng, vế 3 | ``/** Phản chiếu `$bp-zz`. */`` liền trên `export const TRUY_VAN_DUOI_BP_ZZ = '(max-width: 99.98px)';` — ra đủ tên, hướng, biến, giá trị | — |
| Vế 4 | `matchMedia('(max-width: 1px)')` | `el.style.setProperty('max-width', v)` |
| Vế 5 | `const BP_XS = 1;` · `readonly bpSm = 2;` · `const DIEM_NGAT_MD = 3;` | `const subpathLen = 3;` |
| Vế 6 | `@media (max-width: 1px) {` | `@media (prefers-reduced-motion: reduce) {` |

**Canary tệp** `scripts/tests/fe-gate-f58.test.sh` — chép `src/FE/src` qua `_fixture-that.sh`, mỗi ca một thay đổi trên bản sao, chấm khối output của section F58:

| Ca | Thay đổi | Kỳ vọng |
| --- | --- | --- |
| X1 | Không đổi | `OK` |
| X2 | Đổi giá trị một `$bp-*` đang có hằng phản chiếu, đổi hằng đó theo | `OK` — cổng đọc giá trị từ `_spacing.scss`, không ghim số |
| X3 | Thêm vào một `.ts` dưới `shared/` dòng `el.style.setProperty('max-width', '1px');` và `const subpathLen = 3;` | `OK` |
| D1 | Đổi giá trị một `$bp-*` đang có hằng phản chiếu, giữ nguyên hằng — ca F-01 | FAIL nêu tên hằng |
| D2 | Hằng `DUOI` mang số nguyên `<N−1>` thay cho `<N−1>.98` | FAIL |
| D3 | Chú thích liền trên của hằng `…_BP_XS` nêu `$bp-sm` | FAIL |
| D4 | Xoá khối chú thích liền trên một hằng | FAIL |
| D5 | Thêm vào tệp phản chiếu `export const BP_XS_PX = 1;` | FAIL |
| D6 | Thêm vào một `.ts` dưới `shared/` dòng `matchMedia('(max-width: 1px)')` | FAIL |
| D7 | Thêm vào một `.ts` dưới `shared/` dòng `const BP_MD = 1;` | FAIL |
| D8 | Thêm vào một `.scss` dưới `src/app/` khối `@media (max-width: #{s.$bp-xs - 1px}) {}` | FAIL |
| D9 | Đổi phép trừ của `duoi-man-hinh` sang `1px` | FAIL |
| D10 | Xoá tệp phản chiếu | FAIL |
| D11 | Xoá mọi dòng `$bp-*` của `_spacing.scss` | FAIL |

### 8.17 F79 — miễn trừ kính ở bề mặt thẻ, chỉ trên nhánh dự án

**Chỉ trên hai nhánh dự án `projects/trung-tam-day-them/dev`, `projects/manager-green/dev`** ([ADR-0171](../../../adr/0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) quyết định 6); trên `main` section F79 không miễn trừ. Câu luật, phạm vi: dòng F79 ở [`../../../RULES-FE.md`](../../../RULES-FE.md) §7. Ở đây giữ đầu vào, phép bóc, ba vế, canary.

> ✅ **CÓ THẬT** (đọc mã 2026-11-23; canary `bash scripts/tests/fe-gate-f79.test.sh` PASS cùng ngày, CI chưa chạy):
> section khai thư mục kính một lần ở đầu — `scripts/fe-gate.sh`, chuỗi `F79_KINH=(src/app/shared/components/card/)` —
> và truyền cho bộ dò bằng `--kinh`; bộ dò chấm ba vế dưới — `scripts/fe-do-gia-tri-viet-cung.mjs`, chuỗi
> `const RE_GIAM_TRONG_SUOT =`; canary có đủ các ca ở bảng cuối mục — `scripts/tests/fe-gate-f79.test.sh`, chuỗi
> `D1: H bỏ vỏ @supports (cặp của X1)`.

**Đầu vào**, đường dẫn tính từ `$FE`, khai một lần ở đầu section F79:

| Tên | Giá trị |
| --- | --- |
| Thư mục kính | `src/app/shared/components/card/` — một thư mục. `data-grid/` không ở đầu vào: khung lưới đã lùi về nền đặc ngày 2026-11-23 (ADR-0171 quyết định 2), khai kính dưới đó đỏ ở vế 1 |
| Tệp được miễn | `*.scss`, `*.css` dưới thư mục kính, ở mọi độ sâu. So theo tiền tố đường dẫn đầy đủ kèm `/` cuối: `card-khac/` không khớp |
| Không được miễn | `*.ts`, `*.html` dưới thư mục kính — kính chỉ khai trong stylesheet |

`--kinh` mang đường dẫn tuyệt đối hay chứa `..` thì bộ dò thoát 2, như mọi tham số sai. Bề mặt lùi về nền đặc (ADR-0171 quyết định 5) thì thư mục của nó rời đầu vào; còn 0 thư mục thì section gọi bộ dò không kèm `--kinh`, như hôm nay.

**Phép bóc** — chỉ cho tệp được miễn. Trên dòng mã đã bỏ chú thích, bằng cùng hàm bỏ chú thích của chế độ hôm nay, bộ dò giữ một ngăn xếp khối: mỗi `{` đẩy *phần mở đầu* của khối — chữ từ dấu `;`, `{` hay `}` gần nhất tới `{`, có thể trải nhiều dòng —, mỗi `}` lấy ra. Một khai báo *nằm trong* một khối khi phần mở đầu của khối đó đứng ở bất kỳ tầng nào trên ngăn xếp.

**Bẫy:** điều kiện `@supports (backdrop-filter: …)` khớp đúng mẫu khai báo `backdrop-filter:` của bộ dò. Trong tệp được miễn, lần khớp nằm trong phần mở đầu của một khối không phải khai báo.

| Vế | Tệp | FAIL khi |
| --- | --- | --- |
| 1. Ngoài phạm vi | Mọi tệp quét không được miễn | Hành vi hôm nay giữ nguyên: mọi lần khớp ba mẫu `BACKDROP_*` của bộ dò đều đỏ, kể cả `none` và kể cả trong phần mở đầu `@supports` |
| 2. Trong `@supports` | Tệp được miễn | Khai báo `backdrop-filter` hay `-webkit-backdrop-filter` mang giá trị khác `none` mà không nằm trong khối có phần mở đầu bắt đầu bằng `@supports`, chứa `backdrop-filter`, không chứa từ `not` đứng riêng |
| 3. Khối giảm trong suốt | Tệp được miễn có ít nhất một khai báo của vế 2 | Tệp không có khai báo `backdrop-filter: none` nào nằm trong khối có phần mở đầu bắt đầu bằng `@media`, chứa điều kiện `prefers-reduced-transparency: reduce` — khoảng trắng quanh dấu hai chấm tuỳ ý —, không chứa từ `not` đứng riêng |

`backdrop-filter: none` trong tệp được miễn đứng ở đâu cũng được.

**Bẫy của vế 3:** chữ `reduce` nằm sẵn trong tên `prefers-reduced-transparency`. Tìm hai chuỗi rời nhau thì `(prefers-reduced-transparency: no-preference)` cũng lọt; phép so phải bắt cả tên lẫn giá trị `reduce` sau dấu hai chấm. Khối có `not` — `@media not (prefers-reduced-transparency: reduce)` — bật đúng khi người dùng **không** chọn giảm trong suốt, nên không là khối tắt kính.

Mỗi dòng FAIL nêu `tệp:dòng` và số vế. **PASS:** không vế nào có dòng lỗi; dòng `OK` nêu số tệp đã quét, số khai báo kính và số tệp mang chúng — 0 khai báo kính là hợp lệ: trước khi kính vào mã, hay sau khi mọi bề mặt lùi. Mã thoát giữ: 0 sạch, 1 vi phạm, 2 không chạy được.

**Cổng không thấy:** phần tử nào trong thư mục mang kính — phần tử chủ, phần tử con, hay thẻ số liệu cùng thư mục `card/`; nền ngoài `@supports` có đục không; giá trị có đọc token không. Ba thứ đó: review (`core-reviewer`); lượt giả lập giảm trong suốt của ADR-0171 quyết định 4; F71 cho `px` trong `blur(…)`.

**Canary tệp** — thêm vào `scripts/tests/fe-gate-f79.test.sh`, các ca hôm nay giữ. Mỗi ca một thay đổi trên bản sao, cặp xanh–đỏ theo T12, chấm khối output của section F79. Khối hợp lệ `H` của các ca:

```scss
core-card.zz { background: var(--zz-dac); }
@supports (backdrop-filter: blur(1rem)) {
  core-card.zz { background: var(--zz-trong); backdrop-filter: blur(var(--zz-mo)); }
}
@media (prefers-reduced-transparency: reduce) {
  core-card.zz { background: var(--zz-dac); backdrop-filter: none; }
}
```

| Ca | Thay đổi | Kỳ vọng |
| --- | --- | --- |
| X1 | `H` vào `src/app/shared/components/card/src/zz-kinh.scss` | `OK`, không nêu `zz-kinh.scss` |
| X2 | `H` viết lồng: `@supports` trong khối selector, `@media` trong `@layer` | `OK` — ngăn xếp đọc mọi tầng |
| X3 | Chỉ `.zz { backdrop-filter: none; }` vào tệp của X1 | `OK` |
| D1 | `H` bỏ vỏ `@supports`, cùng tệp X1 — cặp của X1 | FAIL vế 2, nêu `zz-kinh.scss` |
| D2 | `H` đổi `@supports (` thành `@supports not (` | FAIL vế 2 |
| D3 | `H` bỏ khối `@media` | FAIL vế 3 |
| D4 | `H`, khối `@media` mất dòng `backdrop-filter: none` | FAIL vế 3 |
| D5 | `H` vào `src/app/shared/components/zz/zz.component.scss` — cặp của X1, khác đúng thư mục | FAIL vế 1 |
| D6 | `H` vào `src/app/shared/components/card-khac/zz.scss` | FAIL vế 1 |
| D7 | `export function bat(e: HTMLElement): void { e.style.backdropFilter = 'blur(2px)'; }` vào một `.ts` dưới `card/` | FAIL vế 1 |
| D8 | `H` vào `src/styles/zz-kinh.css` | FAIL vế 1 |
| D9 | `H` vào `src/app/shared/components/data-grid/zz-kinh.scss` — khung lưới đã lùi; cặp của X1, khác đúng thư mục | FAIL vế 1 |
| D10 | `H` đổi `@media (` thành `@media not (` | FAIL vế 3 |
| D11 | `H` đổi điều kiện của khối `@media` thành `(prefers-reduced-transparency: no-preference)` | FAIL vế 3 |

---

## 9. Nguyên tắc khi sửa hoặc thêm cổng

| Nguyên tắc | Vì sao |
| --- | --- |
| **Tính năng trước, cổng ngay sau** | Không viết cổng cho thứ chưa tồn tại — nó sẽ là một mục luôn xanh và không ai biết nó có chạy không |
| **Không nới rule chung để tha một chỗ** | Loại trừ một **đường dẫn cụ thể** kèm lý do. Rule lỏng thì lần sau không ai biết vì sao nó lỏng |
| **Mỗi cổng mới phải có canary** | §4.3 |
| **Mỗi cổng mới phải có mã luật** | Cổng không có luật sẽ bị gỡ ở lần đầu nó cản đường ai đó |
| **Ghi lý do ngay trong script** | Người gặp cổng đỏ sẽ đọc script trước khi đọc tài liệu |

---

## 10. Điều cổng KHÔNG bao giờ bắt được

Cổng chỉ bắt thứ máy kiểm được. Bốn loại lỗi nó không bao giờ bắt, ghi ra để không ai nhầm "cổng xanh" với "code đúng":

1. **Logic sai nhưng cú pháp đúng.** Một guard chặn nhầm nhóm người dùng đi qua mọi cổng.
2. **Câu chữ sai.** Một thông báo hứa hiệu lực tức thì trong khi thao tác có độ trễ ([`../07-auth-identity.md`](../07-auth-identity.md) §7.4).
3. **Trải nghiệm hỏng.** Focus đi sai chỗ, bảng nhảy khi tải, lỗi hiện không đúng ô. Lưới giao diện (F56) chỉ bắt phần có phép đo neo một dòng spec `docs/Design/` và phần axe quyết được; lỗi thị giác chưa ai viết phép đo vẫn lọt tới khi có người mở màn.
4. **Test viết cho có.** Cổng F12 kiểm **sự tồn tại** của file spec, không kiểm nội dung bên trong.

Ba loại đầu thuộc về mục *Kiểm chứng* của từng tệp `fe/*.md` — và đó là lý do các danh sách đó phải đi **bằng tay**, không bằng cách đọc lại code.

---

## 11. Đọc tiếp

| Câu hỏi | File |
| --- | --- |
| Bảng luật đầy đủ, cả BE lẫn FE | [`../../../RULES.md`](../../../RULES.md) §7 |
| Sự cố cổng không tồn tại | [`../../../audit/2026-08-23-cong-khong-ton-tai.md`](../../../audit/2026-08-23-cong-khong-ton-tai.md) |
| Vì sao cổng bật ở từng pha | [`00-lo-trinh-tong-the.md`](00-lo-trinh-tong-the.md) §3.3 |
| Cấu hình ESLint ranh giới | [`../../../quy-uoc/fe-architecture.md`](../../../quy-uoc/fe-architecture.md) §4 |
| Bộ chạy test và toolchain | [`../../../adr/0028-toolchain-fe-va-ke-hoach-nang-cap.md`](../../../adr/0028-toolchain-fe-va-ke-hoach-nang-cap.md); cấu hình Vitest, bước 2b, 3, 3b: [`../../../adr/0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md`](../../../adr/0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md) |
| Ngưỡng coverage | [`../06-testing-strategy.md`](../06-testing-strategy.md) §4 |
| Lưới giao diện — đo gì, có thật tới đâu | [`../06-testing-strategy.md`](../06-testing-strategy.md) §6.1 |
| Ngân sách bundle | [`../13-performance.md`](../13-performance.md) §4 |
| Cổng tài liệu của giai đoạn 1 | [`../../../../.claude/CLAUDE.md`](../../../../.claude/CLAUDE.md) §8 |
