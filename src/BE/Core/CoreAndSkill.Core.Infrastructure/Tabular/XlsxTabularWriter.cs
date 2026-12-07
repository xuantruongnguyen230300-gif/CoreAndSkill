using System.IO.Compression;
using System.Text;
using System.Xml;
using CoreAndSkill.Core.Application.Tabular;

namespace CoreAndSkill.Core.Infrastructure.Tabular;

// Ghi .xlsx (Office Open XML) bằng BCL thuần — System.IO.Compression + System.Xml, KHÔNG thư viện bảng
// tính (docs/wiki-core/be/15-import-export.md §2, §5.2 "dùng chế độ ghi theo luồng nếu có"). Tài liệu
// không chỉ định thư viện, và chọn một gói NuGet là quyết định kiến trúc — nên ở đây chỉ dựng đúng tập
// con cần cho một bảng phẳng: một sheet, ô là văn bản hoặc (cột Number, xem dưới) số.
//
// GHI THEO LUỒNG: các phần tĩnh (khai báo kiểu, quan hệ, workbook) ghi trước, sheet1.xml ghi SAU CÙNG và
// từng dòng ra ngay. Hai điều kiện để ZipArchive chạy trên luồng KHÔNG seekable (thân phản hồi HTTP):
// một mục mở tại một thời điểm, và Dispose lưu thư mục trung tâm — nên CompleteAsync đóng sheet còn
// DisposeAsync đóng tệp nén.
//
// ZipArchive KHÔNG ghi thẳng vào luồng đích mà vào DrainableBufferStream, rồi ta xả sang đích bằng đường
// bất đồng bộ sau mỗi dòng / mỗi lần đóng mục. Lý do: thân phản hồi HTTP (Kestrel mặc định) KHÔNG cho ghi
// đồng bộ, mà việc đóng một mục nén ghi phần nén còn lại bằng Write() đồng bộ — kể cả khi đóng bằng
// DisposeAsync và dù dùng ZipArchive.CreateAsync/OpenAsync — nên ghi thẳng ném InvalidOperationException ở
// ngay lần xuất xlsx đầu tiên. Test trên MemoryStream không bắt được lỗi này; hai test bắt nó là
// XlsxTabularTests.Writer_ToAStreamThatForbidsSynchronousWrites_* (luồng cấm ghi đồng bộ) và
// B4ExportEndpointTests.Export_Xlsx_* (đường HTTP thật).
//
// VÔ HIỆU HOÁ CÔNG THỨC (§5.4): ô là `inlineStr` — kiểu văn bản tường minh, không bao giờ là công
// thức, dù nội dung bắt đầu bằng `=`. Đó là cách "ép kiểu ô là văn bản" mà tài liệu nêu, nên KHÔNG thêm
// dấu nháy phía trước (khác CSV, nơi không có khái niệm kiểu ô): thêm vào sẽ làm bẩn dữ liệu hợp lệ.
//
// NGOẠI LỆ DUY NHẤT: ô của cột Number mà giá trị là SỐ THẬP PHÂN CHUẨN (IsPlainDecimal) được ghi kiểu số — `<c>` không
// có `t`, giá trị ở `<v>` — để Excel cộng được. Giá trị khác (rỗng, `=1+1`, `1e5`, `1.000`, `007`…) vẫn là `inlineStr`.
// Không bao giờ ghi `<f>`: ô số chỉ chứa chữ số, dấu `-` và dấu chấm, nên không thể là công thức.
//
// Giới hạn của định dạng: 16.384 cột, 1.048.576 dòng — vượt thì ném thay vì sinh tệp Excel hỏng.
internal sealed class XlsxTabularWriter : ITabularWriter
{
    private const int MaxColumns = 16_384;
    private const int MaxRows = 1_048_576;
    private const int MaxNumberDigits = 15;

    private const string SheetNamespace = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";

    private readonly Stream _output;
    private readonly DrainableBufferStream _buffer;
    private readonly ZipArchive _archive;
    private readonly Stream _sheetStream;
    private readonly XmlWriter _sheet;
    private readonly HashSet<int> _numberColumns;
    private int _rowNumber;
    private bool _completed;

    private XlsxTabularWriter(
        Stream output, DrainableBufferStream buffer, ZipArchive archive, Stream sheetStream, XmlWriter sheet, HashSet<int> numberColumns)
    {
        _numberColumns = numberColumns;
        _output = output;
        _buffer = buffer;
        _archive = archive;
        _sheetStream = sheetStream;
        _sheet = sheet;
    }

    public static Task<XlsxTabularWriter> CreateAsync(Stream output, IReadOnlyList<string> headers, CancellationToken ct)
        => CreateAsync(output, headers, columnFormats: null, ct);

    // Định dạng cột (ADR-0158 quyết định 6): cột Text nhận kiểu số `@` (văn bản) làm kiểu MẶC ĐỊNH CỦA CỘT — ô người dùng gõ
    // vào sau này mang kiểu đó nên mã số 0 đầu hay số dài không bị đổi. Cột Number không có kiểu mặc định của cột; kiểu nằm ở
    // từng ô số (xf `#,##0` hay `#,##0.00`). Chỉ khi có cột Text hoặc Number mới ghi `xl/styles.xml` — tệp không khai định dạng
    // nào giữ nguyên bộ phần như trước.
    public static async Task<XlsxTabularWriter> CreateAsync(
        Stream output, IReadOnlyList<string> headers, IReadOnlyList<TabularColumnFormat>? columnFormats, CancellationToken ct)
    {
        var textColumns = ColumnsOf(TabularColumnFormat.Text, headers.Count, columnFormats);
        var numberColumns = ColumnsOf(TabularColumnFormat.Number, headers.Count, columnFormats);
        var hasStyles = textColumns.Count > 0 || numberColumns.Count > 0;

        // ZipArchive ghi vào bộ đệm, không ghi thẳng vào `output` — xem DrainableBufferStream.
        var buffer = new DrainableBufferStream();
        var archive = await ZipArchive.CreateAsync(buffer, ZipArchiveMode.Create, leaveOpen: true, entryNameEncoding: null, ct);

        await WriteStaticPartAsync(archive, buffer, output, "[Content_Types].xml", hasStyles ? ContentTypesWithStylesXml : ContentTypesXml, ct);
        await WriteStaticPartAsync(archive, buffer, output, "_rels/.rels", RootRelsXml, ct);
        await WriteStaticPartAsync(archive, buffer, output, "xl/workbook.xml", WorkbookXml, ct);
        await WriteStaticPartAsync(archive, buffer, output, "xl/_rels/workbook.xml.rels", hasStyles ? WorkbookRelsWithStylesXml : WorkbookRelsXml, ct);
        if (hasStyles)
            await WriteStaticPartAsync(archive, buffer, output, "xl/styles.xml", StylesXml, ct);

        var sheetStream = await archive.CreateEntry("xl/worksheets/sheet1.xml", CompressionLevel.Fastest).OpenAsync(ct);
        var sheet = XmlWriter.Create(sheetStream, new XmlWriterSettings
        {
            Async = true,
            Encoding = new UTF8Encoding(false),
            CloseOutput = false,
        });

        await sheet.WriteStartDocumentAsync(standalone: true);
        await sheet.WriteStartElementAsync(null, "worksheet", SheetNamespace);

        if (textColumns.Count > 0)
        {
            // <cols> đứng TRƯỚC <sheetData> theo lược đồ. Mỗi cột văn bản: kiểu mặc định của cột = xf số 1 của styles.xml.
            await sheet.WriteStartElementAsync(null, "cols", null);
            foreach (var column in textColumns)
            {
                var number = (column + 1).ToString(System.Globalization.CultureInfo.InvariantCulture);
                await sheet.WriteStartElementAsync(null, "col", null);
                await sheet.WriteAttributeStringAsync(null, "min", null, number);
                await sheet.WriteAttributeStringAsync(null, "max", null, number);
                await sheet.WriteAttributeStringAsync(null, "width", null, TextColumnWidth);
                await sheet.WriteAttributeStringAsync(null, "style", null, TextStyleIndex);
                await sheet.WriteAttributeStringAsync(null, "customWidth", null, "1");
                await sheet.WriteEndElementAsync(); // col
            }

            await sheet.WriteEndElementAsync(); // cols
        }

        await sheet.WriteStartElementAsync(null, "sheetData", null);

        var writer = new XlsxTabularWriter(output, buffer, archive, sheetStream, sheet, [.. numberColumns]);
        await writer.WriteRowCoreAsync(headers, useNumberColumns: false, ct); // tiêu đề luôn là văn bản, kể cả của cột Number
        return writer;
    }

    public Task WriteRowAsync(IReadOnlyList<string?> cells, CancellationToken ct)
        => WriteRowCoreAsync(cells, useNumberColumns: true, ct);

    private async Task WriteRowCoreAsync(IReadOnlyList<string?> cells, bool useNumberColumns, CancellationToken ct)
    {
        if (cells.Count > MaxColumns)
            throw new InvalidOperationException($"Định dạng xlsx tối đa {MaxColumns} cột.");

        if (++_rowNumber > MaxRows)
            throw new InvalidOperationException($"Định dạng xlsx tối đa {MaxRows} dòng.");

        await _sheet.WriteStartElementAsync(null, "row", null);
        await _sheet.WriteAttributeStringAsync(null, "r", null, _rowNumber.ToString(System.Globalization.CultureInfo.InvariantCulture));

        for (var i = 0; i < cells.Count; i++)
        {
            var text = Sanitize(cells[i]);
            if (text.Length == 0)
                continue; // ô trống = không ghi ô.

            await _sheet.WriteStartElementAsync(null, "c", null);
            await _sheet.WriteAttributeStringAsync(null, "r", null, ColumnName(i) + _rowNumber.ToString(System.Globalization.CultureInfo.InvariantCulture));

            if (useNumberColumns && _numberColumns.Contains(i) && IsPlainDecimal(text, out var hasFraction))
            {
                // Ô số: không `t` (mặc định là số), giá trị ở <v>, kiểu hiển thị theo xf. Chữ số, `-`, `.` — không thể là công thức.
                await _sheet.WriteAttributeStringAsync(null, "s", null, hasFraction ? DecimalStyleIndex : IntegerStyleIndex);
                await _sheet.WriteStartElementAsync(null, "v", null);
                await _sheet.WriteStringAsync(text);
                await _sheet.WriteEndElementAsync(); // v
                await _sheet.WriteEndElementAsync(); // c
                continue;
            }

            await _sheet.WriteAttributeStringAsync(null, "t", null, "inlineStr");
            await _sheet.WriteStartElementAsync(null, "is", null);
            await _sheet.WriteStartElementAsync(null, "t", null);
            await _sheet.WriteAttributeStringAsync("xml", "space", "http://www.w3.org/XML/1998/namespace", "preserve");
            await _sheet.WriteStringAsync(text);
            await _sheet.WriteEndElementAsync(); // t
            await _sheet.WriteEndElementAsync(); // is
            await _sheet.WriteEndElementAsync(); // c
        }

        await _sheet.WriteEndElementAsync(); // row
        await _buffer.DrainToAsync(_output, ct);
    }

    public async Task CompleteAsync(CancellationToken ct)
    {
        if (_completed)
            return;

        await _sheet.WriteEndElementAsync(); // sheetData
        await _sheet.WriteEndElementAsync(); // worksheet
        await _sheet.WriteEndDocumentAsync();
        await _sheet.FlushAsync();
        await _sheetStream.DisposeAsync();
        await _buffer.DrainToAsync(_output, ct);
        _completed = true;
    }

    public async ValueTask DisposeAsync()
    {
        if (!_completed)
        {
            // Không gọi CompleteAsync: tệp sẽ KHÔNG hợp lệ — vẫn đóng để không rò tài nguyên.
            await _sheet.DisposeAsync();
            await _sheetStream.DisposeAsync();
        }

        await _archive.DisposeAsync(); // ghi thư mục trung tâm (vào bộ đệm)
        await _buffer.DrainToAsync(_output, CancellationToken.None);
        await _buffer.DisposeAsync();
    }

    // Loại ký tự không hợp lệ trong XML 1.0 (điều khiển trừ tab/xuống dòng): nếu để lại, XmlWriter ném và
    // tệp hỏng giữa chừng — dữ liệu người dùng là thứ ta không kiểm soát được.
    private static string Sanitize(string? value)
    {
        if (string.IsNullOrEmpty(value))
            return string.Empty;

        var builder = new StringBuilder(value.Length);
        for (var i = 0; i < value.Length; i++)
        {
            var c = value[i];
            if (char.IsHighSurrogate(c) && i + 1 < value.Length && char.IsLowSurrogate(value[i + 1]))
            {
                builder.Append(c).Append(value[++i]);
            }
            else if (XmlConvert.IsXmlChar(c))
            {
                builder.Append(c);
            }
        }

        return builder.ToString();
    }

    // Chỉ số (từ 0) các cột mang định dạng `format`, chỉ trong phạm vi tiêu đề.
    private static List<int> ColumnsOf(TabularColumnFormat format, int headerCount, IReadOnlyList<TabularColumnFormat>? columnFormats)
    {
        var columns = new List<int>();
        if (columnFormats is null)
            return columns;

        for (var i = 0; i < Math.Min(headerCount, columnFormats.Count); i++)
        {
            if (columnFormats[i] == format)
                columns.Add(i);
        }

        return columns;
    }

    // Số thập phân CHUẨN dạng invariant — chỉ khi đúng cả bốn điều kiện, vì ô số là thứ Excel diễn giải chứ không giữ nguyên chữ:
    //   - chỉ chữ số ASCII, một dấu `-` ở đầu (không `+`, không khoảng trắng, không dấu nghìn, không ký hiệu khoa học `1e5`);
    //   - phần nguyên không có số 0 đầu (`007` là mã chứ không phải số) và không phải `-0`;
    //   - phần thập phân, nếu có, có ít nhất một chữ số và KHÔNG kết thúc bằng 0 — `1.000` đọc theo tiếng Việt là một nghìn, nên không
    //     dám coi là một. Chỗ gọi PHẢI chuẩn hoá chuỗi (bỏ đuôi 0) trước khi khai Number: `decimal` giữ số chữ số thập phân, nên
    //     `1.50m` ra "1.50" và bị đẩy sang `inlineStr` (docs/wiki-core/be/15-import-export.md §5.4, hàng "Chỗ gọi khai cột Number");
    //   - tổng số chữ số <= 15: Excel giữ 15 chữ số có nghĩa, dài hơn sẽ bị làm tròn im lặng.
    // hasFraction: có phần thập phân (chọn xf `#,##0.00` thay cho `#,##0`).
    internal static bool IsPlainDecimal(string text, out bool hasFraction)
    {
        hasFraction = false;
        var negative = text.Length > 0 && text[0] == '-';
        var i = negative ? 1 : 0;

        var integerStart = i;
        while (i < text.Length && text[i] is >= '0' and <= '9')
            i++;

        var integerLength = i - integerStart;
        if (integerLength == 0 || (integerLength > 1 && text[integerStart] == '0'))
            return false;

        var digits = integerLength;
        if (i < text.Length)
        {
            if (text[i] != '.')
                return false;

            var fractionStart = ++i;
            while (i < text.Length && text[i] is >= '0' and <= '9')
                i++;

            if (i != text.Length || i == fractionStart || text[i - 1] == '0')
                return false;

            digits += i - fractionStart;
            hasFraction = true;
        }

        if (digits > MaxNumberDigits)
            return false;

        // `-0` không phải một số chuẩn (bảng tính hiện `0` hay `-0` tuỳ phiên bản).
        return !(negative && !hasFraction && integerLength == 1 && text[integerStart] == '0');
    }

    // 0 -> A, 25 -> Z, 26 -> AA ...
    internal static string ColumnName(int zeroBasedIndex)
    {
        var name = new StringBuilder();
        for (var n = zeroBasedIndex + 1; n > 0; n = (n - 1) / 26)
            name.Insert(0, (char)('A' + (n - 1) % 26));

        return name.ToString();
    }

    private static async Task WriteStaticPartAsync(
        ZipArchive archive, DrainableBufferStream buffer, Stream output, string name, string content, CancellationToken ct)
    {
        await using (var stream = await archive.CreateEntry(name, CompressionLevel.Fastest).OpenAsync(ct))
        {
            await stream.WriteAsync(new UTF8Encoding(false).GetBytes(content), ct);
        }

        await buffer.DrainToAsync(output, ct);
    }

    private const string ContentTypesXml =
        """<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>""";

    // Kiểu số 49 là `@` — "Text" dựng sẵn của định dạng, không cần khai numFmts. xf 0 = mặc định, xf 1 = văn bản (xf 2, 3: số, ngay dưới StylesXml).
    private const string TextStyleIndex = "1";

    // xf 2 = `#,##0` (numFmtId 3 dựng sẵn: nghìn có phân cách, không phần thập phân) cho số nguyên — tiền đồng, sĩ số, số lượt.
    // xf 3 = `#,##0.00` (numFmtId 4 dựng sẵn) cho số CÓ phần thập phân: `#,##0` sẽ làm tròn 0.5 thành 1 trên màn hình, còn General
    // hiện cả đuôi dài của phép chia. Hai chữ số thập phân là thông lệ của bảng tính; giá trị gốc trong ô không bị làm tròn.
    // Dấu phân cách hiển thị theo vùng của máy mở tệp (vi-VN: `1.500.000`, `0,50`), không phải của tệp.
    private const string IntegerStyleIndex = "2";
    private const string DecimalStyleIndex = "3";

    // Rộng đủ cho một mã dài; bảng tính không tự giãn cột theo định dạng.
    private const string TextColumnWidth = "20";

    private const string ContentTypesWithStylesXml =
        """<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>""";

    private const string WorkbookRelsWithStylesXml =
        """<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>""";

    private const string StylesXml =
        """<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>""";

    private const string RootRelsXml =
        """<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>""";

    private const string WorkbookXml =
        """<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>""";

    private const string WorkbookRelsXml =
        """<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>""";
}
