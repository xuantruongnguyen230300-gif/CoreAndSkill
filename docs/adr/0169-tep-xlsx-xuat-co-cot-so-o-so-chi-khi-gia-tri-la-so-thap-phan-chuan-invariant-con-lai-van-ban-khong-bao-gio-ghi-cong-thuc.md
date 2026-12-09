---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0169 — Tệp `.xlsx` xuất có cột số: Core thêm `TabularColumnFormat.Number`; ô ghi kiểu số chỉ khi giá trị là số thập phân chuẩn dạng invariant, mọi giá trị khác vẫn là văn bản, không bao giờ ghi công thức

> **Trạng thái:** Đã chấp nhận (2026-11-22) · Bổ sung bởi [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) (2026-11-28)

## Bối cảnh

Nhánh dự án `projects/trung-tam-day-them/dev`. Phần chạm Core của đợt ở lại nhánh, không chuyển về `main` — [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 10.

Luật vô hiệu hoá công thức ở [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §5.4 — nguồn duy nhất theo [ADR-0158](0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 40 — cho tệp `.xlsx` ghi **mọi ô** kiểu văn bản. Card khuôn [`../contracts/exports.md`](../contracts/exports.md) §1 nêu thẳng cái giá: ô tiền, ô số đếm cũng là văn bản.

Module `trung-tam` có hai tệp xuất mang cột lượng: khoản phải thu có ba cột tiền, báo cáo lớp có cột sĩ số. Ô văn bản không cộng được: hàm tổng của bảng tính bỏ qua ô văn bản, nên người dùng phải tự chuyển cột sang số sau mỗi lần xuất. Người dùng chốt ngày 2026-11-22: tệp `.xlsx` có kiểu cột số.

Ràng buộc có thật lúc quyết định:

- Bộ ghi `.xlsx` là của Core, `internal`, dựng bằng thư viện chuẩn của .NET, không gói bảng tính nào. Module chỉ chọn định dạng cột qua `TabularColumnFormat`, hôm đó có hai giá trị `General` và `Text`.
- Ngưỡng ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2: code vào Core khi từ hai module trở lên cần. Hôm nay chỉ `trung-tam` cần; xuất người dùng của Core không có cột lượng.
- Trong `.xlsx`, một ô chỉ là công thức khi mang phần tử `<f>`. Ô số giữ giá trị ở `<v>`; bảng tính không tính gì từ nó.

## Quyết định

Người dùng chốt ngày 2026-11-22; kiến trúc sư ghi phạm vi:

1. **Core thêm giá trị `Number` vào `TabularColumnFormat`.** Chỉ phía xuất dùng; tệp mẫu, tệp dòng lỗi không khai nó.
2. **Ô `.xlsx` của cột `Number` ghi kiểu số chỉ khi giá trị là một số thập phân chuẩn dạng invariant** — định nghĩa ở wiki 15 §5.4. Mọi giá trị khác, kể cả rỗng, ghi văn bản như cũ. Bộ ghi không bao giờ ghi `<f>`. Tiêu đề cột luôn là văn bản.
3. **CSV bỏ qua `Number`.** Chuỗi giữ nguyên; luật thêm `'` của §5.4 áp như cũ.
4. **Chỗ gọi chịu trách nhiệm đưa chuỗi invariant.** Bộ ghi không chuyển đổi và không báo lỗi: giá trị không đạt chuẩn thì thành ô văn bản. Cột `Number` chỉ khai cho giá trị là **lượng** — tiền, số đếm —, không cho mã toàn chữ số.
5. **Quan hệ với ADR-0158:** vế *`.xlsx` ghi mọi ô kiểu văn bản* của quyết định 40 hết hiệu lực với ô của cột `Number`. Phần còn lại của quyết định 40 — tập ký tự công thức, `.xls`, CSV, nhập lại từ CSV — và quyết định 43 về tệp dòng lỗi giữ nguyên.

## Phương án đã cân nhắc và vì sao loại

### A — Giữ mọi ô văn bản

**Được:** một bất biến soát bằng mắt được: không ô nào khác văn bản, không hàm nào phải đọc. **Mất:** người dùng chuyển cột sang số bằng tay sau mỗi lần xuất. **Vì sao loại:** người dùng chốt cần ô số.

### B — Module tự ghi `.xlsx`

**Được:** Core không đổi, đúng ngưỡng §4.2. **Mất:** bộ ghi thứ hai, gồm cả phần dễ sai nhất của bộ đang có — vô hiệu công thức, và ghi theo luồng qua thân phản hồi không cho ghi đồng bộ. **Vì sao loại:** hai bản của mã bảo mật đắt hơn một giá trị enum trong Core. Bộ ghi là thành phần Core sẵn có; `Number` là một tuỳ chọn định dạng không mang khái niệm nghiệp vụ nào.

### C — Bộ ghi tự nhận số ở mọi cột

**Được:** chỗ gọi không phải khai gì. **Mất:** mã toàn chữ số — số điện thoại, mã tham chiếu, năm — thành ô số; bảng tính đổi cách hiện, người dùng cộng nhầm cột mã. Đó đúng là bẫy *số dài*, *số 0 đầu* ở §2.2 của wiki 15. **Vì sao loại:** cột nào là lượng thì chỉ người khai cột biết.

### D — Nhận cả chuỗi số theo văn hoá (`1.500.000`, `1,5`)

**Được:** chỗ gọi đưa chuỗi đã định dạng để hiện cũng thành số. **Mất:** `1.000` đọc theo tiếng Việt là một nghìn, theo invariant là một. Đoán sai thì giá trị đổi trong im lặng. **Vì sao loại:** §5.4 giữ *giá trị không đổi*.

## Hệ quả

### Tích cực

- Cột tiền, cột số đếm cộng được ngay trong bảng tính.
- Không ô nào thành công thức: ô số chỉ có giá trị ở `<v>`, mọi giá trị khác vẫn là văn bản.
- Xuất người dùng của Core không khai cột `Number`; tệp mẫu, tệp dòng lỗi không có ô số.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Core mang một giá trị chỉ một module dùng** | Ngưỡng §4.2 chưa đạt theo số đếm. Nhận vì phương án B tệ hơn, không vì đoán module sau sẽ cần |
| **Chuỗi sai chuẩn ở chỗ gọi hỏng trong im lặng** | Bộ ghi không báo lỗi, không ghi log. Cột trộn ô số và ô văn bản thì hàm tổng bỏ qua ô văn bản — tổng sai mà không ai báo. Bẫy cụ thể: `decimal` của .NET giữ số chữ số thập phân, nên `1.50m` ra chuỗi `1.50`, có đuôi 0, và thành văn bản; giá trị đọc từ cột `numeric(…, 2)` mang đúng kiểu đó |
| **§5.4 mất bất biến *mọi ô là văn bản*** | Người soát phải đọc hàm nhận số. Hàm nhận nhầm một chuỗi không phải số vào `<v>` thì tệp hỏng: bảng tính đòi sửa tệp khi mở. Không thành công thức, nhưng hỏng tệp |
| **Số dài hơn 15 chữ số, hay có đuôi 0, thành văn bản** | Một cột tiền có giá trị rất lớn, hay có phần lẻ dạng `.50`, sẽ lẫn ô văn bản |
| **Chỉ sống trên nhánh** | Như mọi phần chạm Core của đợt: Core trên `main` không có `Number`. Chuyển về `main` là một lần quyết riêng của người dùng |

### Rút lui nếu sai

1. Đổi các cột module đang khai `Number` về `General`: tệp trở lại mọi ô văn bản ngay, không đổi gì ở Core.
2. Gỡ `Number` khỏi enum; trình biên dịch chỉ ra mọi chỗ còn khai. Gỡ nhánh ô số và hai kiểu hiện số khỏi bộ ghi, cùng các test `Write_NumberColumn_*`.
3. Trả dòng `.xlsx` ở §5.4 về *mọi ô kiểu văn bản*; trả câu cái giá ở card khuôn; dòng trạng thái của ADR-0158 thêm đoạn trỏ ADR rút lui.

Không dữ liệu nào trong database đổi. Tệp đã tải về giữ ô số — vô hại.

### Dấu hiệu quyết định này bắt đầu sai

- Có đề xuất ghi `<f>`, hay nới hàm nhận số sang chuỗi theo văn hoá.
- Người dùng báo tổng một cột `Number` trong tệp lệch với số trên màn — chỗ gọi đang đưa chuỗi không chuẩn.
- Một cột `Number` được khai cho giá trị là mã, không phải lượng.
- Có đề xuất cho bộ ghi báo lỗi khi giá trị không đạt chuẩn — khi đó quyết định 4 đang tốn hơn nó cứu.

## Liên quan

- [`../wiki-core/be/15-import-export.md`](../wiki-core/be/15-import-export.md) §5.4 — luật và hiện trạng mã
- [`../contracts/exports.md`](../contracts/exports.md) §1 — card khuôn xuất
- [ADR-0158](0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 40, 43
- [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 10 — phần chạm Core ở lại nhánh
