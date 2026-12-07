using System.Net;
using System.Text;
using System.Text.Json;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.StockKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// ADR-0183 — tệp đính kèm của chứng từ kho và phiếu thu mua, qua HOST THẬT + PostgreSQL thật (card docs/contracts/du-an/document-attachments.md): tải lên `/api/v1/core/files` với purpose của loại chứng từ, gắn bằng
// `attachmentIds` trong POST/PUT, đọc `attachments` ở chi tiết, tải về theo quyền bản ghi chủ (bốn checker), khoá cùng chứng từ, phạm vi nông hộ của phiếu thu mua. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class DocumentAttachmentDatabaseTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private const string ReceiptPurpose = "nong-nghiep-material-receipt";
    private const string IssuePurpose = "nong-nghiep-material-issue";
    private const string OrderPurpose = "nong-nghiep-purchase-order";

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public async Task InitializeAsync()
    {
        await Host.ResetDataAsync();
        await Api.ConfigureAsync();
    }

    public Task DisposeAsync() => Task.CompletedTask;

    // ---- Tệp mẫu: kiểu xét theo NỘI DUNG (FileContentDetector), không theo đuôi -------------------------------------------------------------------

    private static byte[] Pdf(string marker = "a") => Encoding.ASCII.GetBytes($"%PDF-1.4\n1 0 obj\n<< /Marker ({marker}) >>\nendobj\n%%EOF\n");

    private static byte[] Png() => [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52];

    private static byte[] Csv() => Encoding.ASCII.GetBytes("a,b\n1,2\n");

    private static byte[] Jpeg() => [0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01];

    // docx/xlsx là gói ZIP có `[Content_Types].xml` và thư mục `word/` (hay `xl/`) — đúng cách FileContentDetector phân biệt.
    private static byte[] Docx() => OfficePackage("word/document.xml");

    private static byte[] Xlsx() => OfficePackage("xl/workbook.xml");

    // `.doc` cũ là gói OLE (D0 CF 11 E0 …) và tệp thực thi bắt đầu bằng "MZ" kèm byte không phải UTF-8: Core không nhận ra → null → bị từ chối.
    private static byte[] OldWord() => [0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1, 0x00, 0x00, 0x00, 0x00];

    private static byte[] Executable() => [0x4D, 0x5A, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00, 0xFF, 0xFF, 0x00, 0x00];

    private static byte[] OfficePackage(string part)
    {
        using var stream = new MemoryStream();
        using (var archive = new System.IO.Compression.ZipArchive(stream, System.IO.Compression.ZipArchiveMode.Create, leaveOpen: true))
        {
            foreach (var name in new[] { "[Content_Types].xml", part })
            {
                using var writer = new StreamWriter(archive.CreateEntry(name).Open());
                writer.Write("<x/>");
            }
        }

        return stream.ToArray();
    }

    private async Task<Guid> UploadAsync(string purpose, byte[]? content = null, string fileName = "chung-tu.pdf", NongNghiepApi? api = null)
    {
        var reply = await (api ?? Api).UploadFileAsync(content ?? Pdf(), fileName, purpose);
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data.GetProperty("id").GetGuid();
    }

    // ---- Dựng chứng từ -------------------------------------------------------------------------------------------------------------------------

    private async Task<(Guid Warehouse, Guid Item)> StockSetupAsync()
        => (await Api.WarehouseAsync("Kho A"), await Host.ItemAsync());

    private static object ReceiptWith(Guid warehouse, Guid item, IReadOnlyList<Guid>? attachmentIds)
        => new { businessType = "OTHER_IN", docDate = Iso(Today), lines = new[] { Line(warehouse, item, 5m) }, attachmentIds };

    // Thân Sửa KHÔNG có field attachmentIds (vắng = giữ nguyên).
    private static object ReceiptWithoutAttachmentField(Guid warehouse, Guid item, string version)
        => new { businessType = "OTHER_IN", docDate = Iso(Today), note = "da sua", lines = new[] { Line(warehouse, item, 6m) }, version };

    private static object ReceiptUpdate(Guid warehouse, Guid item, string version, IReadOnlyList<Guid>? attachmentIds)
        => new { businessType = "OTHER_IN", docDate = Iso(Today), lines = new[] { Line(warehouse, item, 6m) }, version, attachmentIds };

    private async Task<JsonElement> DetailAsync(string route, Guid id, NongNghiepApi? api = null)
    {
        var reply = await (api ?? Api).GetAsync($"{route}/{id}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data;
    }

    private async Task<string> VersionAsync(string route, Guid id) => (await DetailAsync(route, id)).GetProperty("version").GetString()!;

    private static IReadOnlyList<Guid> AttachmentIdsOf(JsonElement detail)
        => [.. detail.GetProperty("attachments").EnumerateArray().Select(a => a.GetProperty("id").GetGuid())];

    private async Task<(string? OwnerTable, Guid? OwnerId)> OwnerOfAsync(Guid fileId)
        => (await Host.Db.QueryAsync(
            "SELECT owner_table, owner_id FROM core.file WHERE id = @id",
            r => (r.IsDBNull(0) ? null : r.GetString(0), r.IsDBNull(1) ? (Guid?)null : r.GetGuid(1)),
            new NpgsqlParameter("id", fileId))).Single();

    private async Task<Guid[]> ColumnOfAsync(string table, Guid id)
        => (await Host.Db.QueryAsync(
            $"SELECT attachment_file_ids FROM nong_nghiep.{table} WHERE id = @id",
            r => (Guid[])r.GetValue(0),
            new NpgsqlParameter("id", id))).Single();

    // ---- Gắn, đọc, tải về ------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task AReceipt_AttachesUploadedFiles_ShowsThemInTheDetailOnly_AndTheyDownloadWithTheirOwnerSet()
    {
        var (warehouse, item) = await StockSetupAsync();
        var pdf = Pdf("noi-dung-1");
        var first = await UploadAsync(ReceiptPurpose, pdf, "phieu-nhap.pdf");
        var second = await UploadAsync(ReceiptPurpose, Png(), "anh-ke-hoach.png");

        var created = await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, [first, second]));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        var detail = await DetailAsync("material-receipts", created.CreatedId);
        var attachments = detail.GetProperty("attachments").EnumerateArray().ToList();
        attachments.Count.ShouldBe(2);
        attachments[0].GetProperty("id").GetGuid().ShouldBe(first, "thứ tự của cột");
        attachments[0].GetProperty("originalName").GetString().ShouldBe("phieu-nhap.pdf");
        attachments[0].GetProperty("contentType").GetString().ShouldBe("application/pdf");
        attachments[0].GetProperty("sizeBytes").GetInt64().ShouldBe(pdf.Length);
        attachments[1].GetProperty("id").GetGuid().ShouldBe(second);
        attachments[1].GetProperty("contentType").GetString().ShouldBe("image/png");

        var listItem = (await Api.ItemsAsync("material-receipts")).Single();
        (!listItem.TryGetProperty("attachments", out var inList) || inList.ValueKind == JsonValueKind.Null).ShouldBeTrue("chỉ chi tiết mới có attachments");

        (await ColumnOfAsync("stock_document", created.CreatedId)).ShouldBe([first, second]);
        (await OwnerOfAsync(first)).ShouldBe(("nong_nghiep.stock_document", created.CreatedId));

        var download = await Api.DownloadFileAsync(first);
        download.Status.ShouldBe(HttpStatusCode.OK, download.Describe());
        download.Bytes.ShouldBe(pdf);
    }

    [Fact]
    public async Task APurposeOfAnotherDocumentType_IsRejected_AndNothingIsSavedOrAttached()
    {
        var (warehouse, item) = await StockSetupAsync();
        var wrong = await UploadAsync(IssuePurpose);

        var reply = await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, [wrong]));

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.VALIDATION.FAILED");
        reply.FieldCodes("AttachmentIds[0]").ShouldBe(["NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH"]);
        (await Host.CountRowsAsync("stock_document")).ShouldBe(0, "cả lần Lưu hỏng");
        (await OwnerOfAsync(wrong)).OwnerTable.ShouldBeNull("không tệp nào được gắn");
    }

    [Fact]
    public async Task TheShapeOfAttachmentIds_IsChecked_MoreThanTen_Duplicate_Empty()
    {
        var (warehouse, item) = await StockSetupAsync();
        var many = new List<Guid>();
        for (var i = 0; i < 11; i++)
            many.Add(await UploadAsync(ReceiptPurpose, Pdf($"m{i}")));

        var tooMany = await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, many));
        tooMany.Status.ShouldBe(HttpStatusCode.BadRequest, tooMany.Describe());
        tooMany.FieldCodes("AttachmentIds").ShouldBe(["CORE.VALIDATION.MAX_ITEMS"]);
        tooMany.FieldParam("AttachmentIds", "MaxItems").ShouldBe("10", "ADR-0184: tối đa 10 tệp mỗi chứng từ");

        var duplicate = await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, [many[0], many[0]]));
        duplicate.Status.ShouldBe(HttpStatusCode.BadRequest, duplicate.Describe());
        duplicate.FieldCodes("AttachmentIds").ShouldBe(["CORE.VALIDATION.DUPLICATE_ITEMS"]);

        var empty = await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, [Guid.Empty]));
        empty.Status.ShouldBe(HttpStatusCode.BadRequest, empty.Describe());
        empty.FieldCodes("AttachmentIds[0]").ShouldBe(["CORE.VALIDATION.FORMAT"]);

        var ten = await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, many.Take(10).ToList()));
        ten.Status.ShouldBe(HttpStatusCode.Created, "đúng 10 tệp là hợp lệ: " + ten.Describe());
        AttachmentIdsOf(await DetailAsync("material-receipts", ten.CreatedId)).Count.ShouldBe(10);
        (await Host.CountRowsAsync("stock_document")).ShouldBe(1);
    }

    [Fact]
    public async Task AFileThatDoesNotExist_OrWasUploadedBySomeoneElse_IsNotFound_AtItsOwnIndex()
    {
        var (warehouse, item) = await StockSetupAsync();
        var uploader = await Host.LoginWithPermissionsAsync("nong.tai");
        var theirs = await UploadAsync(ReceiptPurpose, api: uploader);

        var reply = await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, [Guid.NewGuid(), theirs]));

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.FieldCodes("AttachmentIds[0]").ShouldBe(["CORE.FILE.NOT_FOUND"]);
        reply.FieldCodes("AttachmentIds[1]").ShouldBe(["CORE.FILE.NOT_FOUND"], "tệp chưa gắn do người khác tải — không lộ là có tồn tại");
        (await Host.CountRowsAsync("stock_document")).ShouldBe(0);
    }

    [Fact]
    public async Task AFileAttachedToAnotherDocument_CannotBeAttachedAgain_AndTheOtherDocumentKeepsIt()
    {
        var (warehouse, item) = await StockSetupAsync();
        var file = await UploadAsync(ReceiptPurpose);
        var first = await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, [file]));
        first.Status.ShouldBe(HttpStatusCode.Created, first.Describe());

        var second = await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, [file]));

        second.Status.ShouldBe(HttpStatusCode.BadRequest, second.Describe());
        second.FieldCodes("AttachmentIds[0]").ShouldBe(["CORE.FILE.ALREADY_ATTACHED"]);
        (await OwnerOfAsync(file)).ShouldBe(("nong_nghiep.stock_document", first.CreatedId));
    }

    // ---- Sửa: vắng giữ nguyên, [] gỡ hết -----------------------------------------------------------------------------------------------------

    [Fact]
    public async Task OnUpdate_AnAbsentField_KeepsTheFiles_ASubsetDropsTheRest_AndAnEmptyListRemovesAll()
    {
        var (warehouse, item) = await StockSetupAsync();
        var a = await UploadAsync(ReceiptPurpose, Pdf("a"), "a.pdf");
        var b = await UploadAsync(ReceiptPurpose, Pdf("b"), "b.pdf");
        var created = await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, [a, b]));
        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        var id = created.CreatedId;

        var absent = await Api.PutAsync($"material-receipts/{id}", ReceiptWithoutAttachmentField(warehouse, item, await VersionAsync("material-receipts", id)));
        absent.Status.ShouldBe(HttpStatusCode.OK, absent.Describe());
        AttachmentIdsOf(await DetailAsync("material-receipts", id)).ShouldBe([a, b], "vắng field = giữ nguyên");

        var explicitNull = await Api.PutAsync($"material-receipts/{id}", ReceiptUpdate(warehouse, item, await VersionAsync("material-receipts", id), null));
        explicitNull.Status.ShouldBe(HttpStatusCode.OK, explicitNull.Describe());
        AttachmentIdsOf(await DetailAsync("material-receipts", id)).ShouldBe([a, b], "null cũng là giữ nguyên");

        var c = await UploadAsync(ReceiptPurpose, Pdf("c"), "c.pdf");
        var reorder = await Api.PutAsync($"material-receipts/{id}", ReceiptUpdate(warehouse, item, await VersionAsync("material-receipts", id), [c, b]));
        reorder.Status.ShouldBe(HttpStatusCode.OK, reorder.Describe());
        AttachmentIdsOf(await DetailAsync("material-receipts", id)).ShouldBe([c, b], "gỡ a, thêm c, thứ tự theo thân");
        (await OwnerOfAsync(c)).OwnerId.ShouldBe(id);

        var removeAll = await Api.PutAsync($"material-receipts/{id}", ReceiptUpdate(warehouse, item, await VersionAsync("material-receipts", id), []));
        removeAll.Status.ShouldBe(HttpStatusCode.OK, removeAll.Describe());
        (await DetailAsync("material-receipts", id)).GetProperty("attachments").GetArrayLength().ShouldBe(0);
        (await ColumnOfAsync("stock_document", id)).ShouldBeEmpty();
        (await OwnerOfAsync(a)).OwnerId.ShouldBe(id, "ADR-0183 quyết định 7: gỡ chỉ bỏ id khỏi cột, tệp vẫn gắn chủ ở core.file");
    }

    // ---- Khoá cùng chứng từ ------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task APostedReceipt_LocksItsFiles_ButStillShowsAndDownloadsThem()
    {
        var (warehouse, item) = await StockSetupAsync();
        var file = await UploadAsync(ReceiptPurpose, Pdf("khoa"));
        var created = await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, [file]));
        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        var id = created.CreatedId;
        (await Api.PostDocumentAsync("material-receipts", id)).Status.ShouldBe(HttpStatusCode.OK);

        var other = await UploadAsync(ReceiptPurpose, Pdf("sau-khi-khoa"));
        var attempt = await Api.PutAsync($"material-receipts/{id}", ReceiptUpdate(warehouse, item, await VersionAsync("material-receipts", id), [file, other]));

        attempt.Status.ShouldBe(HttpStatusCode.Conflict, attempt.Describe());
        attempt.ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");
        AttachmentIdsOf(await DetailAsync("material-receipts", id)).ShouldBe([file]);
        (await OwnerOfAsync(other)).OwnerTable.ShouldBeNull();
        (await Api.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.OK, "xem và tải về vẫn được");
    }

    // ---- Quyền theo bản ghi chủ -----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task DownloadFollowsTheReadKeyOfTheOwnerResource_NotAnyKey()
    {
        var (warehouse, item) = await StockSetupAsync();
        var file = await UploadAsync(ReceiptPurpose);
        (await Api.PostAsync("material-receipts", ReceiptWith(warehouse, item, [file]))).Status.ShouldBe(HttpStatusCode.Created);

        var reader = await Host.LoginWithPermissionsAsync("nong.doc", Key("material-receipts", "read"));
        var wrongResource = await Host.LoginWithPermissionsAsync("nong.sai", Key("material-issues", "read"), Key("material-transfers", "read"));
        var nothing = await Host.LoginWithPermissionsAsync("nong.khong");

        (await reader.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.OK);
        var denied = await wrongResource.DownloadFileAsync(file);
        denied.Status.ShouldBe(HttpStatusCode.NotFound, denied.Describe());
        denied.ErrorCode.ShouldBe("CORE.FILE.NOT_FOUND");
        (await nothing.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.NotFound);
    }

    // ---- Điều chuyển nông sản có tệp, kiểu và cỡ -----------------------------------------------------------------------------------------------

    // Ca đầy đủ (gắn, đọc theo khoá điều chuyển, phiếu nhập sinh kèm không tệp) ở ProduceStockDatabaseTests. Ở đây chỉ khẳng định validator không còn chặn `attachmentIds` của điều chuyển nông sản (ADR-0184 quyết định 4).
    [Fact]
    public async Task AProduceTransfer_NoLongerRejectsAttachmentIdsAtTheShape_TheHandlerRunsAndFindsNoDocument()
    {
        var file = await UploadAsync("nong-nghiep-produce-transfer");

        var update = await Api.PutAsync(
            $"produce-transfers/{Guid.NewGuid()}",
            new { docDate = Iso(Today), lines = new[] { new { itemId = Guid.NewGuid(), quantity = 1m } }, version = "0", attachmentIds = new[] { file } });

        update.Status.ShouldBe(HttpStatusCode.NotFound, update.Describe());
        update.FieldCodes("AttachmentIds").ShouldBeEmpty();
    }

    [Fact]
    public async Task ThePurposeCatalog_EveryPurposeTakesTheSameTypes_PdfDocxXlsxCsvPngJpeg_AndRefusesDocAndExecutableByContent()
    {
        string[] purposes =
        [
            "nong-nghiep-material-receipt", "nong-nghiep-material-issue", "nong-nghiep-material-transfer", "nong-nghiep-material-stocktake", "nong-nghiep-material-opening-stock",
            "nong-nghiep-produce-receipt", "nong-nghiep-produce-issue", "nong-nghiep-produce-transfer", "nong-nghiep-produce-stocktake", "nong-nghiep-produce-opening-stock",
            "nong-nghiep-purchase-order",
        ];

        foreach (var purpose in purposes)
        {
            (await Api.UploadFileAsync(Pdf(), "a.pdf", purpose)).Status.ShouldBe(HttpStatusCode.OK, $"{purpose} nhận pdf");
            (await Api.UploadFileAsync(Docx(), "a.docx", purpose)).Status.ShouldBe(HttpStatusCode.OK, $"{purpose} nhận docx");
            (await Api.UploadFileAsync(Xlsx(), "a.xlsx", purpose)).Status.ShouldBe(HttpStatusCode.OK, $"{purpose} nhận xlsx");
            (await Api.UploadFileAsync(Csv(), "a.csv", purpose)).Status.ShouldBe(HttpStatusCode.OK, $"{purpose} nhận csv");
            (await Api.UploadFileAsync(Png(), "a.png", purpose)).Status.ShouldBe(HttpStatusCode.OK, $"{purpose} nhận png");
            (await Api.UploadFileAsync(Jpeg(), "a.jpg", purpose)).Status.ShouldBe(HttpStatusCode.OK, $"{purpose} nhận jpeg");

            foreach (var (content, name) in new[] { (OldWord(), "a.doc"), (Executable(), "a.exe") })
            {
                var refused = await Api.UploadFileAsync(content, name, purpose);
                refused.Status.ShouldBe(HttpStatusCode.BadRequest, $"{purpose} không nhận {name}: " + refused.Describe());
                refused.ErrorCode.ShouldBe("CORE.FILE.TYPE_NOT_ALLOWED");
            }
        }

        // Kiểu xét theo NỘI DUNG, không theo đuôi: tệp png đặt tên .pdf vẫn là png (nhận); tệp thực thi hay .doc đổi đuôi thành .pdf/.docx/.xlsx/.csv vẫn bị từ chối;
        // docx đặt tên .xlsx vẫn là docx (nhận — cùng bộ kiểu); văn bản thuần không đuôi .csv chỉ là text/plain nên bị từ chối.
        (await Api.UploadFileAsync(Png(), "doi-duoi.pdf", IssuePurpose)).Status.ShouldBe(HttpStatusCode.OK);
        foreach (var name in new[] { "doi-duoi.pdf", "doi-duoi.docx", "doi-duoi.xlsx", "doi-duoi.csv" })
        {
            (await Api.UploadFileAsync(Executable(), name, IssuePurpose)).ErrorCode.ShouldBe("CORE.FILE.TYPE_NOT_ALLOWED", $"exe đổi thành {name}");
            (await Api.UploadFileAsync(OldWord(), name, IssuePurpose)).ErrorCode.ShouldBe("CORE.FILE.TYPE_NOT_ALLOWED", $"doc đổi thành {name}");
        }

        (await Api.UploadFileAsync(Docx(), "doi-duoi.xlsx", IssuePurpose)).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.UploadFileAsync(Csv(), "khong-phai-csv.pdf", IssuePurpose)).ErrorCode.ShouldBe("CORE.FILE.TYPE_NOT_ALLOWED");
    }

    [Fact]
    public async Task AFileAboveTheOldTwentyMegabyteCeiling_IsAccepted_BecauseTheHostRaisesItToFifty()
    {
        var big = new byte[21 * 1024 * 1024];
        var header = Pdf("lon");
        Array.Copy(header, big, header.Length);

        var reply = await Api.UploadFileAsync(big, "lon.pdf", OrderPurpose);

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("sizeBytes").GetInt64().ShouldBe(big.Length);
    }

    // ---- Các bảng chủ còn lại ------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task AnOpeningStockAndAStocktake_AttachAndShowFiles_ThroughTheirOwnPurposeAndOwnerTable()
    {
        var (warehouse, item) = await StockSetupAsync();
        var openingFile = await UploadAsync("nong-nghiep-material-opening-stock", Pdf("ton-dau"));
        var opening = await Api.PostAsync(
            "material-opening-stocks",
            new { warehouseId = warehouse, fiscalYear = Today.Year, lines = new[] { Line(warehouse, item, 3m) }, attachmentIds = new[] { openingFile } });
        opening.Status.ShouldBe(HttpStatusCode.Created, opening.Describe());
        AttachmentIdsOf(await DetailAsync("material-opening-stocks", opening.CreatedId)).ShouldBe([openingFile]);
        (await OwnerOfAsync(openingFile)).ShouldBe(("nong_nghiep.opening_balance", opening.CreatedId));
        (await Api.DownloadFileAsync(openingFile)).Status.ShouldBe(HttpStatusCode.OK);

        var wrongPurpose = await UploadAsync(ReceiptPurpose, Pdf("sai-loai"));
        var otherWarehouse = await Api.WarehouseAsync("Kho B");
        await Api.StockInAsync(otherWarehouse, item, 5m);
        var rejected = await Api.PostAsync(
            "material-stocktakes",
            new { warehouseId = otherWarehouse, name = "Dot 1", stocktakeAt = DateTimeOffset.UtcNow, lines = new[] { StocktakeLine(item) }, attachmentIds = new[] { wrongPurpose } });
        rejected.Status.ShouldBe(HttpStatusCode.BadRequest, rejected.Describe());
        rejected.FieldCodes("AttachmentIds[0]").ShouldBe(["NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH"]);

        var stocktakeFile = await UploadAsync("nong-nghiep-material-stocktake", Pdf("kiem-ke"));
        var stocktake = await Api.PostAsync(
            "material-stocktakes",
            new { warehouseId = otherWarehouse, name = "Dot 1", stocktakeAt = DateTimeOffset.UtcNow, lines = new[] { StocktakeLine(item) }, attachmentIds = new[] { stocktakeFile } });
        stocktake.Status.ShouldBe(HttpStatusCode.Created, stocktake.Describe());
        AttachmentIdsOf(await DetailAsync("material-stocktakes", stocktake.CreatedId)).ShouldBe([stocktakeFile]);
        (await OwnerOfAsync(stocktakeFile)).ShouldBe(("nong_nghiep.stocktake", stocktake.CreatedId));
        (await Api.DownloadFileAsync(stocktakeFile)).Status.ShouldBe(HttpStatusCode.OK);

        var removed = await Api.PutAsync(
            $"material-stocktakes/{stocktake.CreatedId}",
            new { name = "Dot 1", stocktakeAt = DateTimeOffset.UtcNow, lines = new[] { StocktakeLine(item) }, version = await VersionAsync("material-stocktakes", stocktake.CreatedId), attachmentIds = Array.Empty<Guid>() });
        removed.Status.ShouldBe(HttpStatusCode.OK, removed.Describe());
        (await DetailAsync("material-stocktakes", stocktake.CreatedId)).GetProperty("attachments").GetArrayLength().ShouldBe(0);
    }

    private static object StocktakeLine(Guid item) => new { itemType = "FERTILIZER", itemId = item, bookQuantity = 0m, actualQuantity = 0m };

    // ---- Phiếu thu mua: phạm vi nông hộ -----------------------------------------------------------------------------------------------------

    private static object OrderBody(Guid season, Guid household, string name, IReadOnlyList<Guid>? attachmentIds, string? version = null)
        => new { seasonId = season, householdId = household, harvestRound = 1, name, quantity = 120m, unitPrice = 8500m, debtAmount = 0m, expiryDate = "2099-12-31", version, attachmentIds };

    [Fact]
    public async Task ALinkedHousehold_DownloadsOnlyFilesOfItsOwnCompletedOrders_StaffSeesAll()
    {
        var world = await Host.WorldAsync(Api, "1");
        var season = await Api.RunningPastSeasonAsync(world, "Mua vu 1", mainProductId: world.ProductId);

        var ownDone = await UploadAsync(OrderPurpose, Pdf("ho-a-xong"));
        var ownDraftFile = await UploadAsync(OrderPurpose, Pdf("ho-a-nhap"));
        var theirs = await UploadAsync(OrderPurpose, Pdf("ho-b"));
        var ownOrder = await CreateOrderAsync(OrderBody(season, world.Household1, "Cua ho A", [ownDone]));
        var ownDraft = await CreateOrderAsync(OrderBody(season, world.Household1, "Nhap cua ho A", [ownDraftFile]));
        var theirOrder = await CreateOrderAsync(OrderBody(season, world.Household2, "Cua ho B", [theirs]));
        await CompleteOrderAsync(ownOrder);
        await CompleteOrderAsync(theirOrder);

        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho", Key("purchase-orders", "read"));
        await Host.LinkHouseholdAsync(world.Household1, account.UserId);
        var household = account.Api;

        var own = await household.DownloadFileAsync(ownDone);
        own.Status.ShouldBe(HttpStatusCode.OK, own.Describe());
        AttachmentIdsOf(await DetailAsync("purchase-orders", ownOrder, household)).ShouldBe([ownDone]);

        (await household.DownloadFileAsync(ownDraftFile)).Status.ShouldBe(HttpStatusCode.NotFound, "phiếu nháp của chính hộ vẫn bị chặn như GET {id}");
        (await household.DownloadFileAsync(theirs)).Status.ShouldBe(HttpStatusCode.NotFound, "phiếu của hộ khác");

        foreach (var file in new[] { ownDone, ownDraftFile, theirs })
            (await Api.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.OK, "nhân viên không bị giới hạn nông hộ");

        // tài khoản liên kết không ghi được: gắn tệp qua PUT bị chặn như mọi lệnh ghi.
        var write = await household.PutAsync($"purchase-orders/{ownDraft}", OrderBody(season, world.Household1, "x", [ownDraftFile], "1"));
        write.Status.ShouldBe(HttpStatusCode.Forbidden, write.Describe());
    }

    // PTM-BR-15, PTM-AC-04.6…04.8: hộ là bên bán xem và tải được mọi tệp của phiếu Hoàn thành của mình; không thêm, gỡ, thay tệp — kể cả khi vai trò lỡ có khoá `update`;
    // phiếu của hộ khác như không tồn tại, cả chi tiết lẫn tải tệp lẫn gỡ tệp.
    [Fact]
    public async Task ALinkedHousehold_ReadsEveryFileOfItsOwnCompletedOrder_ButNeverAddsRemovesOrReplacesThem_EvenWithTheUpdateKey_PTM_AC_04_6_04_7()
    {
        var world = await Host.WorldAsync(Api, "1");
        var season = await Api.RunningPastSeasonAsync(world, "Mua vu 1", mainProductId: world.ProductId);
        var photo = await UploadAsync(OrderPurpose, Jpeg(), "anh-can.jpg");
        var invoice = await UploadAsync(OrderPurpose, Pdf("hoa-don"), "hoa-don.pdf");
        var order = await CreateOrderAsync(OrderBody(season, world.Household1, "Cua ho A", [photo, invoice]));
        var draft = await CreateOrderAsync(OrderBody(season, world.Household1, "Nhap cua ho A", null));
        await CompleteOrderAsync(order);

        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho", Key("purchase-orders", "read"), Key("purchase-orders", "update"));
        await Host.LinkHouseholdAsync(world.Household1, account.UserId);
        var household = account.Api;

        AttachmentIdsOf(await DetailAsync("purchase-orders", order, household)).ShouldBe([photo, invoice]);
        foreach (var file in new[] { photo, invoice })
            (await household.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.OK, "bên bán tải được mọi tệp của phiếu Hoàn thành của mình");

        // Gỡ tệp thẳng ở Core: checker từ chối ghi → 404 như không có tệp; tệp vẫn gắn phiếu.
        (await household.DeleteFileAsync(photo)).Status.ShouldBe(HttpStatusCode.NotFound);
        (await OwnerOfAsync(photo)).ShouldBe(("nong_nghiep.purchase_order", order));

        // Thêm, gỡ, thay qua PUT của phiếu: lệnh ghi của tài khoản liên kết bị chặn, trên phiếu Hoàn thành lẫn phiếu nháp của chính hộ.
        var mine = await UploadAsync(OrderPurpose, Png(), "cua-ho.png", household);
        foreach (var (id, ids) in new[] { (order, new[] { photo, invoice, mine }), (order, Array.Empty<Guid>()), (order, new[] { mine }), (draft, new[] { mine }) })
        {
            var write = await household.PutAsync($"purchase-orders/{id}", OrderBody(season, world.Household1, "x", ids, await VersionAsync("purchase-orders", id)));
            write.Status.ShouldBe(HttpStatusCode.Forbidden, write.Describe());
            write.ErrorCode.ShouldBe("NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY");
        }

        AttachmentIdsOf(await DetailAsync("purchase-orders", order)).ShouldBe([photo, invoice], "danh sách tệp giữ nguyên");
        (await OwnerOfAsync(mine)).OwnerTable.ShouldBeNull("tệp hộ vừa tải lên không gắn được vào phiếu");
    }

    [Fact]
    public async Task ALinkedHousehold_SeesAnotherHouseholdsCompletedOrderAndItsFilesAsMissing_PTM_AC_04_8()
    {
        var world = await Host.WorldAsync(Api, "1");
        var season = await Api.RunningPastSeasonAsync(world, "Mua vu 1", mainProductId: world.ProductId);
        var theirs = await UploadAsync(OrderPurpose, Pdf("ho-b"));
        var theirOrder = await CreateOrderAsync(OrderBody(season, world.Household2, "Cua ho B", [theirs]));
        await CompleteOrderAsync(theirOrder);

        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho", Key("purchase-orders", "read"), Key("purchase-orders", "update"));
        await Host.LinkHouseholdAsync(world.Household1, account.UserId);
        var household = account.Api;

        (await household.GetAsync($"purchase-orders/{theirOrder}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await household.DownloadFileAsync(theirs)).Status.ShouldBe(HttpStatusCode.NotFound);
        (await household.DeleteFileAsync(theirs)).Status.ShouldBe(HttpStatusCode.NotFound);
        (await OwnerOfAsync(theirs)).ShouldBe(("nong_nghiep.purchase_order", theirOrder));
        (await Api.DownloadFileAsync(theirs)).Status.ShouldBe(HttpStatusCode.OK, "tệp còn nguyên, chỉ hộ khác không thấy");
    }

    [Fact]
    public async Task AnOrder_KeepsFilesOnUpdateWhenTheFieldIsAbsent_DropsThemOnAnEmptyList_AndLocksOnComplete()
    {
        var world = await Host.WorldAsync(Api, "1");
        var season = await Api.RunningPastSeasonAsync(world, "Mua vu 1", mainProductId: world.ProductId);
        var file = await UploadAsync(OrderPurpose, Png(), "hoa-don.png");
        var id = await CreateOrderAsync(OrderBody(season, world.Household1, "Thu mua", [file]));
        (await OwnerOfAsync(file)).ShouldBe(("nong_nghiep.purchase_order", id));

        // Thân Sửa không có field attachmentIds: anonymous object khác hẳn thân có field.
        var keep = await Api.PutAsync(
            $"purchase-orders/{id}",
            new { seasonId = season, householdId = world.Household1, harvestRound = 1, name = "Thu mua sua", quantity = 130m, unitPrice = 8500m, debtAmount = 0m, expiryDate = "2099-12-31", version = await VersionAsync("purchase-orders", id) });
        keep.Status.ShouldBe(HttpStatusCode.OK, keep.Describe());
        AttachmentIdsOf(await DetailAsync("purchase-orders", id)).ShouldBe([file]);

        var other = await UploadAsync(OrderPurpose, Pdf("thay-the"), "thay.pdf");
        var replace = await Api.PutAsync($"purchase-orders/{id}", OrderBody(season, world.Household1, "Thu mua sua", [other], await VersionAsync("purchase-orders", id)));
        replace.Status.ShouldBe(HttpStatusCode.OK, replace.Describe());
        AttachmentIdsOf(await DetailAsync("purchase-orders", id)).ShouldBe([other]);

        (await CompleteOrderAsync(id)).Status.ShouldBe(HttpStatusCode.OK);
        var late = await UploadAsync(OrderPurpose, Pdf("muon"), "muon.pdf");
        var locked = await Api.PutAsync($"purchase-orders/{id}", OrderBody(season, world.Household1, "Thu mua sua", [], await VersionAsync("purchase-orders", id)));
        locked.Status.ShouldNotBe(HttpStatusCode.OK, "phiếu Hoàn thành khoá: " + locked.Describe());
        AttachmentIdsOf(await DetailAsync("purchase-orders", id)).ShouldBe([other], "không bớt tệp");
        (await OwnerOfAsync(late)).OwnerTable.ShouldBeNull("không thêm tệp");
        (await Api.DownloadFileAsync(other)).Status.ShouldBe(HttpStatusCode.OK);
    }

    private async Task<Guid> CreateOrderAsync(object body)
    {
        var reply = await Api.PostAsync("purchase-orders", body);
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<ApiReply> CompleteOrderAsync(Guid id)
        => await Api.PostAsync($"purchase-orders/{id}/complete", new { version = await VersionAsync("purchase-orders", id) });
}
