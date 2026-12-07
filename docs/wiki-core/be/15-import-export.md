---
kind: luat
scope: core
verified: chua-doi-chieu
---

# 15. Nhập và xuất dữ liệu

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-21, **chỉ các dòng nêu dưới đây**; phần còn lại của file chưa ai đối chiếu nên `verified:` giữ `chua-doi-chieu`).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Bộ đọc/ghi CSV và Excel bằng thư viện chuẩn của .NET, không gói NuGet: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tabular/` (`CsvTabularWriter.cs`, `XlsxTabularWriter.cs`, `XlsxTabularSource.cs`); vô hiệu hoá công thức, số dòng theo tệp gốc, chặn XXE và tệp nén bom đã có test (`XlsxTabularTests.cs`, `CsvTabularTests.cs`); ghi Excel qua thân phản hồi HTTP thật đã có test (`Export_Xlsx_ReturnsARealZipPackage_WithTheSpreadsheetContentType`) | Chọn thư viện bảng tính nếu cần tính năng mà bản viết tay không có — **quyết định kiến trúc, chưa chốt** |
> | Xuất người dùng: `ExportUsersCommandHandler.cs` — đếm trước, cùng chỗ dựng truy vấn với danh sách (`UserQueryService.cs`, `FilterAndOrder`), ghi nhật ký kiểm toán. Việc xuất khớp bộ lọc đang xem chỉ được chứng minh ở `ExportUsersDatabaseTests.cs` (`RequiresDocker`), xanh: `dotnet test` 2026-11-03 ở máy Windows, Docker `postgres:18` | Lớp đó xanh trên CI — CI chưa chạy với bản này |
> | Nhập: `StartImportCommandHandler.cs` (đếm dòng, trần, không tạo việc khi vượt) và `ImportJobExecutor.cs` (lưu từng dòng, huỷ theo dõi sau **mọi** dòng — chuỗi `rowWriter.DiscardTrackedChanges();`, thực hiện ở `EfImportRowWriter.cs` chuỗi `context.ChangeTracker.Clear();`). Dòng lỗi giữa tệp không nằm trong DB: chỉ được chứng minh ở `ImportJobDatabaseTests.cs` (`RequiresDocker`), xanh: `dotnet test` 2026-11-03 ở máy Windows, Docker `postgres:18` | Lớp đó xanh trên CI — CI chưa chạy với bản này |
> | Lưu từng dòng là "lô cỡ 1" (đổi tốc độ lấy việc một dòng hỏng không kéo dòng khác); chưa có đường nhập lô lớn | `architect` xét nếu số dòng thật đòi tốc độ hơn |
> | Tệp mẫu theo §7, định nghĩa nhập ánh xạ dòng sang lệnh tạo của tài nguyên, tệp dòng lỗi — bước kiểm trước lô 1 dựng đã gỡ ở lô 1b theo quyết định 4 — [ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md): **có mã, build 0 lỗi, test đã viết nhưng chưa chạy** (đọc mã 2026-11-17). Neo — từng tệp và chuỗi — ở bảng đầu [`../../contracts/exports.md`](../../contracts/exports.md); riêng phần của tệp này: định dạng cột văn bản của tệp mẫu — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tabular/XlsxTabularWriter.cs`, chuỗi `numFmtId="49"`; tên tệp mẫu — `src/BE/Core/CoreAndSkill.Core.Application/Import/GetImportTemplateQueryHandler.cs`, chuỗi `-mau-nhap.xlsx` | Test xanh ở lần chạy cuối đợt |
>
> Lưu trữ file vật lý: [`14-file-storage.md`](14-file-storage.md). Bảo mật khi nhận file: [`09-security-beyond-auth.md`](09-security-beyond-auth.md) §9.

---

## 1. Hai bài toán khác nhau

| | Nhập | Xuất |
| --- | --- | --- |
| Rủi ro chính | **Dữ liệu bẩn vào hệ thống** | Dữ liệu ra ngoài tầm kiểm soát |
| Khó nhất | Xử lý lỗi từng dòng | Kích thước và bộ lọc |
| Người dùng cần gì | Biết dòng nào sai và sai gì | Đúng tập dữ liệu họ đang nhìn |

Chúng dùng chung một vài thành phần đọc/ghi, nhưng chính sách hoàn toàn khác nhau. Đừng thiết kế chung.

---

## 2. Định dạng — CSV và Excel

| | CSV | Excel |
| --- | --- | --- |
| Đọc/ghi | Rất nhẹ, xử lý theo luồng tự nhiên | Nặng hơn; nhiều thư viện nạp cả tệp vào bộ nhớ |
| Kiểu dữ liệu | Không có — mọi thứ là văn bản | Có kiểu |
| Nhiều bảng trong một tệp | Không | Có |
| Người dùng quen | Người dùng nghiệp vụ quen Excel hơn hẳn | |

### 2.1 Bẫy của CSV

| Bẫy | Biểu hiện | Xử lý |
| --- | --- | --- |
| **Bảng mã** | Tiếng Việt thành ký tự lạ | Đọc: nhận diện dấu hiệu đầu tệp, mặc định UTF-8. Ghi: **kèm dấu hiệu đầu tệp**, nếu không phần mềm bảng tính phổ biến sẽ mở sai bảng mã |
| **Dấu phân tách theo vùng** | Một số vùng dùng dấu chấm phẩy | Cho phép chọn, hoặc tự dò từ dòng tiêu đề |
| **Dấu ngăn cách phần thập phân** | `1,5` là một số hay hai ô? | Quy ước rõ trong tệp mẫu và tài liệu |
| **Ô chứa dấu phân tách hoặc xuống dòng** | Lệch cột từ đó trở đi | Dùng thư viện đúng chuẩn, không tự tách chuỗi |

Dòng cuối đáng nhấn: **không bao giờ tự tách CSV bằng cách cắt chuỗi theo dấu phẩy.** Nó chạy đúng trên tệp mẫu và sai trên tệp thật, ở đúng những dòng có ghi chú dài.

### 2.2 Bẫy của Excel

| Bẫy | Biểu hiện | Xử lý |
| --- | --- | --- |
| **Ô có công thức** | Đọc ra công thức thay vì giá trị | Đọc giá trị đã tính; nếu tệp chưa từng mở thì có thể chưa có giá trị lưu sẵn |
| **Ngày là số** | Ngày lưu dạng số thứ tự | Đọc theo kiểu ô, không đọc theo chuỗi hiển thị |
| **Số dài bị mất chữ số** | Mã số dài bị chuyển thành dạng số và mất chữ số cuối, hoặc hiển thị rút gọn | Trong tệp mẫu, định dạng cột đó là **văn bản** |
| **Số 0 ở đầu biến mất** | Mã bắt đầu bằng 0 | Cùng cách xử lý |
| Ô trống và ô chứa khoảng trắng | Hai thứ khác nhau | Cắt khoảng trắng, coi chuỗi rỗng là trống |

Hai dòng giữa là nguyên nhân phổ biến nhất của các báo lỗi kiểu *"dữ liệu nhập vào bị sai"* mà thật ra tệp đầu vào đã sai từ trước khi hệ thống nhìn thấy.

---

## 3. Kiến trúc nhập liệu

### 3.1 Đọc theo dòng, không nạp cả tệp

Interface đọc trả về một chuỗi dòng, mỗi dòng là một ánh xạ tên cột → giá trị chuỗi. Việc chuyển đổi kiểu nằm ở tầng trên, để lỗi chuyển đổi trở thành **lỗi của dòng**, không phải lỗi của cả tệp.

Nạp cả tệp vào bộ nhớ hỏng ở đúng lúc quan trọng nhất: khi người dùng nhập một tệp thật sự lớn.

### 3.2 Ba giai đoạn

```text
1. Đọc và ánh xạ    → dòng thành lệnh tạo của tài nguyên (đổi kiểu, tra tham chiếu chỉ đọc)
2. Kiểm hợp lệ      → validator của lệnh, cộng các luật liên dòng (trùng khoá trong tệp, trùng với bản ghi đã có)
3. Ghi              → mỗi dòng gửi lệnh tạo qua pipeline, một transaction — lô cỡ 1
```

Tách ba giai đoạn cho phép **kiểm trước, ghi sau** — một bước người dùng xem lỗi trước khi có thay đổi nào. CoreAndSkill **không** dùng bước đó: người dùng chốt chọn tệp là nhập ngay ([ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 4). Phần kiểm *cả tệp* — định dạng, tiêu đề, trần số dòng — chạy đồng bộ trong request, trước khi tạo việc; ba giai đoạn của *từng dòng* chạy trong việc nền. Dòng đúng được ghi; dòng lỗi về người dùng bằng **tệp dòng lỗi** — đủ cột của tệp mẫu cộng cột lỗi, mọi lỗi của mỗi dòng — để sửa rồi nhập lại chính tệp đó ([`../../contracts/exports.md`](../../contracts/exports.md) §2.2).

Ghi qua lệnh tạo đang có của tài nguyên, không thêm entity trực tiếp: validator, luật, dòng nhật ký, sự kiện của bản ghi tạo qua nhập là của chính lệnh đó — không viết lại cho đường nhập ([ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 1).

**Lệnh tạo nhập được phải có đúng một hàm dựng công khai.** Cột suy từ tham số của hàm dựng đó — tên, kiểu, nhận `null` hay không; lệnh có không hay hai hàm dựng công khai thì host không khởi động. Có mã, test chưa chạy: `src/BE/Core/CoreAndSkill.Core.Application/Import/ImportCommandShape.cs`, chuỗi `phải có đúng một hàm dựng công khai`.

---

## 4. Lỗi từng dòng

### 4.1 Chọn chính sách, và nói rõ cho người dùng

| Chính sách | Nghĩa | Hợp với |
| --- | --- | --- |
| **Tất-cả-hoặc-không** | Một dòng lỗi thì không ghi gì | Dữ liệu phải nhất quán theo lô |
| **Ghi phần đúng** | Dòng đúng được ghi, dòng lỗi báo lại | Danh mục, dữ liệu độc lập theo dòng |

Cả hai đều hợp lệ. Cái không hợp lệ là **không chọn** — hoặc chọn mà không nói cho người dùng biết, để họ không biết nhập lại tệp đã sửa thì có tạo bản trùng không.

### 4.2 ⚠️ Rò entity chưa lưu từ dòng lỗi sang dòng sau

Đây là bẫy đặc trưng nhất của nhập liệu, và nó **âm thầm**.

**Cơ chế:**

1. Xử lý dòng 5: tạo entity, thêm vào ngữ cảnh dữ liệu. Bộ theo dõi thay đổi của ORM giữ nó ở trạng thái *chờ thêm mới*.
2. Sau đó phát hiện dòng 5 sai (một luật nghiệp vụ, một tham chiếu không tồn tại). Ghi nhận lỗi, `continue` sang dòng 6.
3. **Entity của dòng 5 vẫn nằm trong bộ theo dõi.**
4. Xử lý dòng 6 xong, gọi lưu thay đổi → ORM ghi **cả entity của dòng 5**.

Kết quả: dòng đã bị báo lỗi vẫn được ghi vào DB. Báo cáo nói *"dòng 5 lỗi, không nhập"*, còn dữ liệu thì có dòng 5.

Bẫy này khó phát hiện vì:

- Không có ngoại lệ nào.
- Chỉ xảy ra khi có dòng lỗi **và** có dòng đúng phía sau.
- Test với tệp toàn dòng đúng, hoặc tệp toàn dòng lỗi, đều không bắt được.

**Cách chặn:** khi một dòng bị coi là lỗi, **huỷ mọi thay đổi đang được theo dõi của dòng đó** trước khi sang dòng kế.

```csharp
foreach (var row in rows)
{
    var result = await ProcessRowAsync(row, ct);
    if (result.IsFailure)
    {
        report.AddError(row.Number, result.Error);
        DiscardTrackedChanges();   // BẮT BUỘC — nếu không, entity dòng lỗi sẽ được ghi cùng dòng sau
        continue;
    }
}
```

`DiscardTrackedChanges` gỡ khỏi bộ theo dõi mọi entity đang ở trạng thái chờ và trả các entity đã sửa về trạng thái ban đầu.

**Test bắt buộc kèm theo:** một tệp có dòng lỗi **nằm giữa** các dòng đúng, và khẳng định dòng lỗi **không** xuất hiện trong DB. Không có test này thì cơ chế trên có thể bị gỡ ra trong một lần tái cấu trúc mà không ai biết.

### 4.3 Báo cáo kết quả

| Trường | Vì sao |
| --- | --- |
| Tổng số dòng đọc được | |
| Số dòng thành công / thất bại | |
| **Từng dòng lỗi: số dòng, cột, mã lỗi, giá trị đã nhận** | Người dùng phải tìm được đúng ô trong tệp của họ |
| Tệp kết quả tải về được | Với tệp lớn, danh sách lỗi trên màn hình là không đủ |

Số dòng phải là **số dòng trong tệp gốc** như người dùng nhìn thấy, không phải chỉ số nội bộ. Lệch một dòng do dòng tiêu đề là chi tiết nhỏ nhưng làm hỏng toàn bộ giá trị của báo cáo.

CoreAndSkill trả báo cáo dòng lỗi bằng **tệp dòng lỗi** — chính các dòng lỗi với giá trị gốc, cột lỗi nêu tên cột kèm lý do — nên người dùng sửa ngay trên tệp đó, không cần dò số dòng ([`../../contracts/exports.md`](../../contracts/exports.md) §2.2).

Và như mọi thông điệp khác: BE trả **mã lỗi + tham số đặt tên**, FE ghép câu. Xem [`16-i18n-va-ma-loi.md`](16-i18n-va-ma-loi.md).

### 4.4 Nhập lại cùng một tệp

Người dùng **sẽ** nhập lại cùng một tệp — vì mạng rớt, vì họ không chắc lần trước đã xong chưa, hoặc vì họ đã sửa vài dòng lỗi và nhập lại cả tệp.

Đã chốt: dòng trùng khoá tự nhiên **bị bỏ qua**, không ghi đè — [`../../contracts/exports.md`](../../contracts/exports.md) §2.

---

## 5. Xuất dữ liệu

### 5.1 Xuất theo bộ lọc đang xem, không theo trang đang xem

Người dùng lọc một lưới còn vài trăm dòng, đang xem trang 2, và bấm xuất. Họ mong nhận **toàn bộ kết quả đã lọc**, không phải hai mươi dòng của trang 2.

Hệ quả kỹ thuật: endpoint xuất nhận **cùng bộ tham số lọc và sắp xếp** với endpoint danh sách, chỉ khác ở chỗ không phân trang. Dùng chung một chỗ dựng truy vấn cho cả hai — nếu không, hai bên sẽ lệch nhau, và người dùng nhận một tệp không khớp thứ họ đang nhìn.

### 5.2 Ghi theo luồng

Ghi trực tiếp ra luồng phản hồi, không dựng cả tệp trong bộ nhớ. Với định dạng bảng tính, dùng chế độ ghi theo luồng của thư viện nếu có.

Kèm theo: đọc dữ liệu theo lô, không nạp toàn bộ kết quả rồi mới ghi. Với tập lớn, **phân trang keyset** là cách duyệt phù hợp — xem [`../../quy-uoc/be-performance.md`](../../quy-uoc/be-performance.md) §6.3.

### 5.3 Giới hạn

Giới hạn số dòng cho một lần xuất đồng bộ: khoá **`Core:Export:MaxRows`**, mặc định **50.000**, chung cho mọi đơn vị. Đếm trước khi dựng tệp; vượt thì trả `CORE.EXPORT.TOO_MANY_ROWS` ([`../../contracts/exports.md`](../../contracts/exports.md) §1), chứ **không** để request chạy hàng phút — nó sẽ hết thời gian chờ ở một tầng nào đó giữa đường, và người dùng nhận một lỗi không giải thích được. Xuất chạy nền: §8, chưa ở v1.

### 5.4 ⚠️ Công thức trong tệp bảng tính

Một ô bắt đầu bằng ký tự công thức có thể được phần mềm bảng tính diễn giải như **công thức** khi người khác mở tệp — và công thức đó có thể được dùng để tấn công máy người mở.

Nguy hiểm ở chỗ: dữ liệu độc hại được **người dùng khác nhập vào hệ thống**, và hệ thống chỉ là nơi chuyển tiếp. Người bị hại là người mở tệp xuất.

**Mục này là nguồn duy nhất** của tập ký tự và cách xử lý — card khuôn, ADR, spec nghiệp vụ trỏ về đây ([ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 40):

| Khoản | Luật |
| --- | --- |
| Ký tự công thức | Ô có ký tự **đầu tiên** là `=`, `+`, `-`, `@`, tab, hay xuống dòng CR. Ký tự ở giữa giá trị không tính |
| `.xlsx` | **Không bao giờ ghi công thức** — không ô nào mang phần tử `<f>`. Ô ghi kiểu **văn bản**; giá trị không đổi, không thêm ký tự. Ngoại lệ duy nhất, chỉ phía xuất ([ADR-0169](../../adr/0169-tep-xlsx-xuat-co-cot-so-o-so-chi-khi-gia-tri-la-so-thap-phan-chuan-invariant-con-lai-van-ban-khong-bao-gio-ghi-cong-thuc.md)): ô của cột khai `TabularColumnFormat.Number` ghi kiểu **số** khi giá trị là một số thập phân chuẩn dạng invariant; giá trị khác ở cột đó, kể cả rỗng, vẫn là văn bản. Ô số chỉ giữ giá trị ở `<v>`, bảng tính không tính gì từ nó — kể cả số âm bắt đầu bằng `-`. Tiêu đề cột luôn là văn bản |
| `.xls` | Mọi ô ghi kiểu **văn bản**; giá trị không đổi, không thêm ký tự |
| Số thập phân chuẩn dạng invariant | Chỉ chữ số ASCII, tuỳ chọn một `-` đứng đầu, tuỳ chọn một `.` rồi phần thập phân. Không `+`, khoảng trắng, dấu nghìn, ký hiệu khoa học; phần nguyên không có số 0 đầu và không phải `-0`; phần thập phân không rỗng, không kết thúc bằng 0; tổng không quá 15 chữ số — số chữ số có nghĩa mà bảng tính giữ được. Sai một điều thì ô là văn bản: giá trị trong tệp không bao giờ khác chuỗi chỗ gọi đưa |
| Chỗ gọi khai cột `Number` | Chỉ cho giá trị là **lượng** — tiền, số đếm —, không cho mã toàn chữ số. Chỗ gọi tự đưa chuỗi đúng chuẩn trên: bộ ghi không chuyển đổi, không báo lỗi, chuỗi sai chuẩn thành ô văn bản, và hàm tổng của bảng tính bỏ qua ô đó trong im lặng. Bẫy: `decimal` giữ số chữ số thập phân — `1.50m` ra chuỗi `1.50`, có đuôi 0, nên thành văn bản |
| CSV | Không có kiểu ô: thêm **một** `'` phía trước giá trị bắt đầu bằng ký tự công thức. Cột `Number` không đổi gì: chuỗi ghi nguyên |
| Nhập lại từ CSV | Bộ đọc CSV gỡ đúng một `'` đứng đầu ô khi ký tự sau nó là ký tự công thức — tệp CSV xuất ra nhập lại không đổi dữ liệu. Cái giá: giá trị thật bắt đầu bằng `'` rồi ký tự công thức mất dấu `'` |
| Nhập | Không chặn, không đổi giá trị bắt đầu bằng ký tự công thức — số âm, số điện thoại `+84…` là dữ liệu hợp lệ |
| Dữ liệu trong hệ thống | Không đổi — chỉ tệp xuất bị xử lý |

Đọc mã 2026-11-17 — có mã, **test chưa chạy** cho phần đổi của ADR-0158: tập ký tự ở `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tabular/CsvTabularWriter.cs`, chuỗi `internal static bool IsFormulaStart(char c)`; gỡ `'` khi đọc CSV ở `CsvTabularSource.cs` cùng thư mục, chuỗi `internal static string UnescapeFormula(string value)`; `.xlsx` ghi ô văn bản là `inlineStr` — chuỗi `"inlineStr"` ở `XlsxTabularWriter.cs` cùng thư mục. `.xls`: ADR-0158 quyết định 27, 34 giao cho module ví dụ, bằng thư viện phía trình duyệt; nhánh `projects/trung-tam-day-them/dev` không còn mã nào ghi (đọc 2026-11-22: `grep -rlE "from 'xlsx|import\('xlsx" src/FE/src/app`, chạy ở gốc repo, không in gì).

> ✅ **CÓ THẬT** — cột `Number`, [ADR-0169](../../adr/0169-tep-xlsx-xuat-co-cot-so-o-so-chi-khi-gia-tri-la-so-thap-phan-chuan-invariant-con-lai-van-ban-khong-bao-gio-ghi-cong-thuc.md) (đọc mã 2026-11-22; `dotnet test` cả bộ IntegrationTests xanh 2026-11-22, CI chưa chạy). Giá trị enum: `src/BE/Core/CoreAndSkill.Core.Application/Tabular/Tabular.cs`, chuỗi `public enum TabularColumnFormat` và chuỗi `Number,`. Phép nhận số chuẩn: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tabular/XlsxTabularWriter.cs`, chuỗi `internal static bool IsPlainDecimal(`. Kiểu hiện của ô số — không đổi giá trị lưu: cùng tệp, chuỗi `private const string IntegerStyleIndex = "2";` (`#,##0`) và `private const string DecimalStyleIndex = "3";` (`#,##0.00`). Test ở `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Tabular/XlsxTabularTests.cs`: chuỗi `Write_NumberColumn_PlainDecimalValuesAreNumericCells_WithAThousandsStyle`, `Write_NumberColumn_AnythingThatIsNotAPlainDecimal_StaysAnInlineString`, `Write_Csv_IgnoresTheNumberFormat_AndKeepsTheStringsAsTheyAre`, cùng các ca khác mở đầu `Write_NumberColumn_`. Cột đã khai `Number` thuộc module dự án — card ở thư mục [`../../contracts/du-an/`](../../contracts/du-an/).

Đây là trách nhiệm của phía **xuất**, không phải phía nhập.

### 5.5 Dữ liệu nhạy cảm

Xuất là đường dữ liệu rời khỏi hệ thống. Ba điều cần có:

- Quyền xuất là **quyền riêng**, không mặc định đi kèm quyền xem.
- Ghi vào nhật ký kiểm toán: ai xuất, bộ lọc nào, bao nhiêu dòng.
- Cân nhắc che bớt cột nhạy cảm trong tệp xuất.

---

## 6. Nhập chạy nền

Nhập **luôn** chạy nền sau khi qua trần số dòng: request trả `{ jobId }`, kết quả và tiến độ hỏi qua bản ghi việc. Hợp đồng và hình dạng kết quả: [`../../contracts/exports.md`](../../contracts/exports.md) §2; theo dõi: [`../../contracts/jobs.md`](../../contracts/jobs.md); bảng `core.job`: [`../../database/schema-core.md`](../../database/schema-core.md) §9.8; khuôn handler: [`../../quy-uoc/be-cqrs-handler.md`](../../quy-uoc/be-cqrs-handler.md) §10.3.

Khoá cấu hình, chung cho mọi đơn vị:

| Khoá | Mặc định | Nghĩa |
| --- | --- | --- |
| `Core:Import:MaxRows` | 50.000 | Trần số dòng của một tệp nhập. Đếm **trước** khi tạo việc; vượt ⇒ `CORE.IMPORT.TOO_MANY_ROWS`, không tạo việc |
| `Core:Jobs:MaxConcurrent` | 2 | Số việc nền chạy đồng thời; việc thứ ba trở đi đứng ở `queued` |

Khoá `Core:Import:MaxFailedRowsInResult` **bị gỡ** theo [ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 12: kết quả việc không còn nhúng danh sách dòng lỗi, tệp dòng lỗi chứa mọi dòng. Đã gỡ khỏi mã (đọc mã 2026-11-17, test chưa chạy): `grep -rn "MaxFailedRowsInResult" src/BE --include=*.cs` không in gì.

Tệp gốc ghi vào kho tạm (§6 của [`14-file-storage.md`](14-file-storage.md)) **trước** khi tạo việc và giữ tới khi việc kết thúc — không giữ trong bộ nhớ giữa request và job. Tệp dòng lỗi ([`../../contracts/exports.md`](../../contracts/exports.md) §2.2) là tệp gắn việc, trỏ từ `result_file_id`. Việc kết thúc ⇒ thông báo tới người khởi tạo qua outbox ([`12-notifications.md`](12-notifications.md) §1.2).

---

### 6.1 Bộ nhớ và tài nguyên

| Rủi ro | Chặn bằng |
| --- | --- |
| Nhiều người cùng nhập tệp lớn | `Core:Jobs:MaxConcurrent` (§6) |
| Một tệp làm cạn bộ nhớ | Đọc và ghi theo luồng; giới hạn kích thước ở tầng máy chủ web |
| Ghi theo lô quá lớn | Lô vừa phải, và **huỷ theo dõi thay đổi sau mỗi lô** — bộ theo dõi giữ mọi entity đã đi qua nó, nên nó sẽ phình theo số dòng đã xử lý, không theo kích thước lô |
| Tệp dòng lỗi lớn | **Chưa chặn.** Tệp dòng lỗi `.xlsx` dựng dần trong lúc chạy nhưng nằm trọn trong bộ nhớ tới lúc lưu vào kho — cỡ theo số dòng lỗi, tối đa `Core:Import:MaxRows` dòng. Đọc mã 2026-11-17: `src/BE/Core/CoreAndSkill.Core.Application/Import/ImportJobExecutor.cs`, chuỗi `var buffer = failureFile.Content;`. Ghi thẳng ra tệp tạm khi có số đo cho thấy bộ nhớ việc nền đáng lo |

Dòng cuối là biến thể của §4.2: cùng một bộ theo dõi thay đổi, cùng một cách hỏng — nó giữ nhiều hơn người viết tưởng.

---

## 7. Tệp mẫu

Mỗi luồng nhập liệu cần một tệp mẫu tải về được, và nó phải **sinh từ chính định nghĩa cột mà bộ đọc dùng**, không phải một tệp tĩnh chép tay.

Tệp mẫu tĩnh sẽ lệch khỏi định nghĩa thật ngay lần đầu ai đó thêm một cột — và triệu chứng là người dùng nhập tệp mẫu do chính hệ thống cấp mà vẫn bị báo lỗi.

Tệp mẫu — endpoint ở [`../../contracts/exports.md`](../../contracts/exports.md) §2.1:

| Có | Vì sao |
| --- | --- |
| `.xlsx`, một sheet, đúng **một dòng tiêu đề**: nhãn FE gửi cho từng cột, vắng nhãn thì khoá cột | Người dùng nghiệp vụ đọc được tệp mẫu; khoá vẫn được nhận khi nhập nên tệp máy sinh, tệp xuất mang khoá nhập được. Ngôn ngữ của nhãn là ngôn ngữ người tải — câu hỏi ngôn ngữ của tệp ở [`../../luong/N3-xuat-du-lieu.md`](../../luong/N3-xuat-du-lieu.md) §6 trả lời cho nhập, chưa cho xuất |
| Đúng các trường của lệnh tạo — tức form *Thêm* — theo thứ tự của lệnh | Cột suy từ lệnh nên thêm trường vào form là tệp mẫu có cột; trường hệ thống không bao giờ là cột |
| Cột kiểu văn bản định dạng **văn bản** | Chặn hai bẫy giữa của §2.2 — số 0 đầu, số dài mất chữ số — ngay khi người dùng gõ |
| Tên `<tiền tố tệp của tài nguyên>-mau-nhap.xlsx`, không ngày giờ | Mẫu không phụ thuộc thời điểm; khác tên tệp xuất nên không nhầm |

| Không có | Vì sao |
| --- | --- |
| Dòng ví dụ | Dòng ví dụ quên xoá được nhập thành bản ghi thật — và nhờ chống trùng, nó nằm lại vĩnh viễn |
| Ghi chú cột bắt buộc trong tệp | Hộp nhập nói cột bắt buộc, giá trị nhận ở bước chọn tệp, từ khai báo trường của FE; ghi chú trong tệp đòi sheet thứ hai — chưa có |

---

## 8. §Áp dụng

> **Thuộc phạm vi v1** (chốt 2026-09-10) — [`01-core-components.md`](01-core-components.md) §5.1, mục CA17.
> Thi công ở pha **B4** ([`trien-khai/05-b4-tep-nhap-xuat-thong-bao.md`](trien-khai/05-b4-tep-nhap-xuat-thong-bao.md)); hợp đồng endpoint ở [`../../contracts/exports.md`](../../contracts/exports.md).

| Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- |
| Interface đọc theo dòng | ✅ sẽ có | Trả chuỗi dòng, không nạp cả tệp |
| Interface ghi dạng bảng | ✅ sẽ có | Dùng chung cho CSV và bảng tính |
| **Huỷ thay đổi đang theo dõi sau mỗi dòng lỗi** — bắt buộc | ✅ CÓ THẬT (đối chiếu 2026-10-05) — code: `src/BE/Core/CoreAndSkill.Core.Application/Import/ImportJobExecutor.cs`, chuỗi `rowWriter.DiscardTrackedChanges();` (sau mọi dòng); `src/BE/Core/CoreAndSkill.Core.Infrastructure/Import/EfImportRowWriter.cs`, chuỗi `context.ChangeTracker.Clear();` | §4.2. Test có dòng lỗi nằm giữa: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Import/ImportJobDatabaseTests.cs`, chuỗi `MiddleErrorRow_IsNotInTheDatabase_AndTheRowsAroundItAre` — nhóm `RequiresDocker`; kết quả chạy chưa đối chiếu |
| Báo cáo kết quả theo dòng, kèm mã lỗi | ✅ sẽ có | Số dòng theo tệp gốc |
| Chính sách nhập lại theo khoá nghiệp vụ | ✅ sẽ có | Quyết định tường minh cho từng luồng |
| Xuất theo bộ lọc đang xem, dùng chung chỗ dựng truy vấn | ✅ sẽ có | |
| Ghi theo luồng, đọc theo lô | ✅ sẽ có | |
| Vô hiệu hoá công thức trong tệp xuất — bắt buộc | ✅ CÓ THẬT (đối chiếu 2026-10-05) — CSV: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tabular/CsvTabularWriter.cs`, chuỗi `NeutralizeFormula`; Excel: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tabular/XlsxTabularWriter.cs`, chuỗi `"inlineStr"` | §5.4. Test: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Tabular/CsvTabularTests.cs`, chuỗi `Write_NeutralisesCellsThatWouldBeReadAsFormulas`; `XlsxTabularTests.cs` cùng thư mục, chuỗi `Write_EveryCellIsAnInlineString_SoAFormulaLookingValueCanNeverBeEvaluated`; lượt này không chạy test. Ô số của cột `Number`: 🚧 ở §5.4 |
| Tệp mẫu sinh từ định nghĩa cột | 🚧 có mã, test chưa chạy (đọc mã 2026-11-17) — `src/BE/Core/CoreAndSkill.Core.Application/Import/GetImportTemplateQueryHandler.cs`, chuỗi `-mau-nhap.xlsx` | Cột suy từ lệnh tạo; không dùng tệp tĩnh chép tay — §7 |
| Quyền xuất là quyền riêng + ghi nhật ký kiểm toán | ✅ sẽ có | |
| **Nhập luôn chạy nền** sau khi qua trần `Core:Import:MaxRows` | ✅ sẽ có | §6; theo dõi qua [`../../contracts/jobs.md`](../../contracts/jobs.md); chống trùng theo khoá tự nhiên ([`../../contracts/exports.md`](../../contracts/exports.md) §2) |
| **Xuất chạy nền** | ❌ chưa ở v1 | Giới hạn số dòng ở §5.3; vượt thì báo lỗi rõ ràng thay vì treo |
| **Nhập từ nguồn khác tệp** (API, hệ ngoài) | ❌ chưa | Bài toán khác, không dùng chung thiết kế này |
