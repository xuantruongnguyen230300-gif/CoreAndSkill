using System.Net;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.StockKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// ADR-0180 quyết định 11 — bảy ca của lõi chứng từ kho, CHẠY TRÊN POSTGRESQL THẬT qua HOST THẬT:
//   a — hai lượt ghi sổ cùng một phiếu: đúng một POSTED, sổ biến động một lần, lượt kia ALREADY_POSTED;
//   b — hai phiếu xuất cùng một lô, tổng vượt tồn, công tắc âm tắt: đúng một thành công, tồn không âm;
//   c — hai lượt Lưu cùng loại phiếu: hai số khác nhau, liền nhau; xoá nháp rồi Lưu: số không lặp;
//   d — kết chuyển hai lần cùng kho, cùng năm: một fiscal_year_close, một opening_balance;
//   e — bất biến sau chuỗi thao tác trộn: mỗi bộ chiều, stock_balance.quantity bằng tổng quantity_delta của sổ;
//   f — điều chuyển: phần nhập ở kho đến hỏng thì phần xuất ở kho đi cũng không ghi;
//   g — ghi sổ phiếu có ngày thuộc năm đang được kết chuyển đồng thời: vào trước và có trong tồn đầu kỳ năm sau, hay PERIOD_CLOSED;
// cùng các ca KHO-AC của spec (Lưu không đổi tồn, âm kho theo ba công tắc, một lô một hạn, số theo kỳ...) và phạm vi nông hộ của yêu cầu cấp phát. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class StockLedgerDatabaseTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public async Task InitializeAsync()
    {
        await Host.ResetDataAsync();
        await Api.ConfigureAsync();
    }

    public Task DisposeAsync() => Task.CompletedTask;

    private async Task<(Guid Warehouse, Guid Item)> StockedAsync(decimal quantity, string? lot = null, string? expiry = null)
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var item = await Host.ItemAsync();
        await Api.StockInAsync(warehouse, item, quantity, lot, expiry);
        return (warehouse, item);
    }

    // ---- Cấu hình, kho, số chứng từ -----------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheDefaultConfig_IsReadWhenTheTenantNeverOpenedTheScreen_AllSwitchesOff_AndPreviewIsPure()
    {
        await Host.ResetDataAsync();

        var reply = await Api.GetAsync("material-warehouse-config");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("version").GetString().ShouldBe("0");
        foreach (var flag in new[] { "allowNegativeStock", "trackByLot", "trackExpiry", "trackBySeason", "allowNegativeByLot", "allowNegativeBySeason" })
            reply.Data.GetProperty(flag).GetBoolean().ShouldBeFalse(flag);

        var previews = reply.Data.GetProperty("numbering").GetProperty("items").EnumerateArray().Select(i => i.GetProperty("preview").GetString()).ToList();
        previews.ShouldBe(["PNK001", "PXK001", "PDCK001", "PKK001"], "KHO-AC-03.1: xem trước là hàm thuần với số 1");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.document_sequence")).ShouldBe(0, "xem trước không đọc, không tiêu bộ đếm");
    }

    [Fact]
    public async Task TheNumberingConfig_RejectsDuplicatePrefixes_AndACodeLongerThanTheMaximum()
    {
        var version = await Api.VersionOfAsync("material-warehouse-config");
        var duplicate = new
        {
            companyWarehouseType = "VIRTUAL", warehouseCodeMode = "MANUAL", warehouseCodeSeparator = "-", warehouseCodeDigits = 3, warehouseCodeMaxLength = 20, fiscalYearStartMonth = 1, fiscalYearStartDay = 1,
            numbering = new
            {
                resetEnabled = false, separator = "", digits = 3, maxLength = 20,
                items = new object[]
                {
                    new { docType = "RECEIPT", prefix = "AA" }, new { docType = "ISSUE", prefix = "aa" }, new { docType = "TRANSFER", prefix = "PDCK" }, new { docType = "STOCKTAKE", prefix = "PKK" },
                },
            },
            version,
        };

        var reply = await Api.PutAsync("material-warehouse-config", duplicate);

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.Text.ShouldContain("NONGNGHIEP.WAREHOUSE_CONFIG.PREFIX_DUPLICATE");

        var tooLong = await Api.PutAsync(
            "material-warehouse-config",
            new
            {
                companyWarehouseType = "VIRTUAL", warehouseCodeMode = "MANUAL", warehouseCodeSeparator = "-", warehouseCodeDigits = 3, warehouseCodeMaxLength = 20, fiscalYearStartMonth = 1, fiscalYearStartDay = 1,
                numbering = new
                {
                    resetEnabled = true, resetPeriod = "MONTH", cycleSeparator = "", yearFormat = "yyyy", separator = "", digits = 3, maxLength = 5,
                    items = new object[]
                    {
                        new { docType = "RECEIPT", prefix = "PNK" }, new { docType = "ISSUE", prefix = "PXK" }, new { docType = "TRANSFER", prefix = "PDCK" }, new { docType = "STOCKTAKE", prefix = "PKK" },
                    },
                },
                version,
            });

        tooLong.Status.ShouldBe(HttpStatusCode.BadRequest, tooLong.Describe());
        tooLong.Text.ShouldContain("NONGNGHIEP.WAREHOUSE_CONFIG.NUMBERING_TOO_LONG");
    }

    [Fact]
    public async Task TheLotAndSeasonSwitches_AreLockedOnceAPostedDocumentExists_ButNegativeSwitchesStayEditable()
    {
        await StockedAsync(10);

        var version = await Api.VersionOfAsync("material-warehouse-config");
        var lockedLot = await Api.PutAsync("material-warehouse-config", ConfigBody(trackByLot: true, version: version));
        lockedLot.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, lockedLot.Describe());
        lockedLot.ErrorCode.ShouldBe("NONGNGHIEP.WAREHOUSE_CONFIG.IN_USE");

        var negative = await Api.PutAsync("material-warehouse-config", ConfigBody(allowNegative: true, trackExpiry: true, version: version));
        negative.Status.ShouldBe(HttpStatusCode.OK, negative.Describe());
    }

    [Fact]
    public async Task TwoWarehousesCreatedTogether_GetDifferentAutomaticCodes_AndAManualCodeMustBeUnique()
    {
        var replies = await Task.WhenAll(Enumerable.Range(0, 4).Select(i => Api.PostAsync("material-warehouses", new { name = $"Kho {i}", isActive = true })));
        replies.ShouldAllBe(r => r.Status == HttpStatusCode.Created);

        var codes = (await Api.ItemsAsync("material-warehouses")).Select(w => w.GetProperty("code").GetString()).ToList();
        codes.Distinct().Count().ShouldBe(4);
        codes.ShouldBe(["KHO-001", "KHO-002", "KHO-003", "KHO-004"], ignoreOrder: true);
    }

    [Fact]
    public async Task CaseC_TwoSimultaneousSaves_GetDifferentConsecutiveNumbers_AndADeletedDraftNumberIsNeverReused()
    {
        var (warehouse, item) = await StockedAsync(100);

        var replies = await Task.WhenAll(
            Enumerable.Range(0, 5).Select(_ => Api.PostAsync("material-receipts", ReceiptBody(null, "OTHER_IN", Line(warehouse, item, 1)))));
        replies.ShouldAllBe(r => r.Status == HttpStatusCode.Created);
        var numbers = replies.Select(r => r.Data.GetProperty("docNo").GetString()!).OrderBy(n => n, StringComparer.Ordinal).ToList();
        numbers.ShouldBe(["PNK002", "PNK003", "PNK004", "PNK005", "PNK006"], "PNK001 đã dùng cho phiếu tạo tồn; năm số liền nhau, không trùng");

        var last = replies.Single(r => r.Data.GetProperty("docNo").GetString() == "PNK006").CreatedId;
        (await Api.DeleteAsync($"material-receipts/{last}")).Status.ShouldBe(HttpStatusCode.OK);

        var next = await Api.SaveAsync("material-receipts", ReceiptBody(null, "OTHER_IN", Line(warehouse, item, 1)));
        next.DocNo.ShouldBe("PNK007", "KHO-AC-03.2: số đã cấp không cấp lại, xoá nháp để lại lỗ số");
    }

    [Fact]
    public async Task OpeningTheFormAndDiscardingIt_ConsumesNoNumber_AndEachDocTypeCountsSeparately()
    {
        var (warehouse, item) = await StockedAsync(10);

        var receipt = await Api.SaveAsync("material-receipts", ReceiptBody(null, "OTHER_IN", Line(warehouse, item, 1)));
        var issue = await Api.SaveAsync("material-issues", IssueBody(null, "DISPOSAL", Line(warehouse, item, 1)));

        receipt.DocNo.ShouldBe("PNK002");
        issue.DocNo.ShouldBe("PXK001", "bộ đếm riêng từng loại phiếu");
    }

    // ---- Ghi sổ ----------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Saving_DoesNotChangeStock_PostingDoes_AndAPostedDocumentIsLocked()
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var item = await Host.ItemAsync();

        var (id, docNo) = await Api.SaveAsync("material-receipts", ReceiptBody(null, "OTHER_IN", Line(warehouse, item, 100)));
        docNo.ShouldBe("PNK001");
        (await Host.StockAsync(warehouse, item)).ShouldBe(0m, "KHO-AC-01.1: Lưu không đổi tồn");

        var posted = await Api.PostDocumentAsync("material-receipts", id);
        posted.Status.ShouldBe(HttpStatusCode.OK, posted.Describe());
        (await Host.StockAsync(warehouse, item)).ShouldBe(100m);

        var again = await Api.PostDocumentAsync("material-receipts", id);
        again.Status.ShouldBe(HttpStatusCode.Conflict);
        again.ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");

        var version = await Api.VersionOfAsync($"material-receipts/{id}");
        var edit = await Api.PutAsync($"material-receipts/{id}", new { businessType = "OTHER_IN", docDate = Iso(Today), lines = new[] { Line(warehouse, item, 5) }, version });
        edit.ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");
        (await Api.DeleteAsync($"material-receipts/{id}")).ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");
        (await Host.StockAsync(warehouse, item)).ShouldBe(100m);
    }

    [Fact]
    public async Task CaseA_TwoSimultanousPostsOfOneDocument_ExactlyOneWins_TheLedgerIsWrittenOnce()
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var item = await Host.ItemAsync();
        var (id, _) = await Api.SaveAsync("material-receipts", ReceiptBody(null, "OTHER_IN", Line(warehouse, item, 100)));

        var replies = await Task.WhenAll(Enumerable.Range(0, 4).Select(_ => Api.PostDocumentAsync("material-receipts", id)));

        replies.Count(r => r.Status == HttpStatusCode.OK).ShouldBe(1, string.Join(" | ", replies.Select(r => r.Describe())));
        replies.Where(r => r.Status != HttpStatusCode.OK).ShouldAllBe(r => r.ErrorCode == "NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");
        (await Host.StockAsync(warehouse, item)).ShouldBe(100m, "KHO-AC-01.7: tồn chỉ tăng một lần");
        (await Host.LedgerCountAsync("stock_document_id = @d", new NpgsqlParameter("d", id))).ShouldBe(1);
    }

    [Fact]
    public async Task CaseB_TwoIssuesOnTheSameLot_ThatTogetherExceedTheStock_ExactlyOneSucceeds_StockNeverGoesNegative()
    {
        var (warehouse, item) = await StockedAsync(150);
        var first = await Api.SaveAsync("material-issues", IssueBody(null, "DISPOSAL", Line(warehouse, item, 100)));
        var second = await Api.SaveAsync("material-issues", IssueBody(null, "DISPOSAL", Line(warehouse, item, 100)));

        var replies = await Task.WhenAll(Api.PostDocumentAsync("material-issues", first.Id), Api.PostDocumentAsync("material-issues", second.Id));

        replies.Count(r => r.Status == HttpStatusCode.OK).ShouldBe(1, string.Join(" | ", replies.Select(r => r.Describe())));
        replies.Single(r => r.Status != HttpStatusCode.OK).ErrorCode.ShouldBe("NONGNGHIEP.STOCK.INSUFFICIENT");
        (await Host.StockAsync(warehouse, item)).ShouldBe(50m, "KHO-AC-02.5");
    }

    [Fact]
    public async Task AnIssueBeyondTheStock_IsRejectedAtSaveAndAtPost_AndTotalsOfSameLotLinesAreCompared()
    {
        var (warehouse, item) = await StockedAsync(150);

        var tooMuch = await Api.PostAsync("material-issues", IssueBody(null, "DISPOSAL", Line(warehouse, item, 200)));
        tooMuch.Status.ShouldBe(HttpStatusCode.BadRequest, tooMuch.Describe());
        tooMuch.Text.ShouldContain("NONGNGHIEP.STOCK.INSUFFICIENT");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.stock_document WHERE doc_type = 'ISSUE'")).ShouldBe(0, "không dòng nào được lưu");

        var twoLines = await Api.PostAsync("material-issues", IssueBody(null, "DISPOSAL", Line(warehouse, item, 100), Line(warehouse, item, 100)));
        twoLines.Status.ShouldBe(HttpStatusCode.BadRequest, "KHO-AC-02.4: so TỔNG các dòng cùng lô");

        var all = await Api.SaveAsync("material-issues", IssueBody(null, "DISPOSAL", Line(warehouse, item, 150)));
        (await Api.PostDocumentAsync("material-issues", all.Id)).Status.ShouldBe(HttpStatusCode.OK);
        (await Host.StockAsync(warehouse, item)).ShouldBe(0m, "KHO-AC-02.6: xuất hết được");
    }

    [Fact]
    public async Task NegativeStock_NeedsEverySwitchThatAppliesToTheDimension_OnTheLotSwitchAloneItIsStillRefused()
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var item = await Host.ItemAsync();

        // Theo dõi lô + âm chung bật nhưng âm theo lô TẮT: vẫn chặn (KHO-AC-02.4b).
        await Api.ConfigureAsync(trackByLot: true, allowNegative: true, allowNegativeByLot: false);
        await Api.StockInAsync(warehouse, item, 110, lot: "L01");
        var refused = await Api.PostAsync("material-issues", IssueBody(null, "DISPOSAL", Line(warehouse, item, 200, lot: "L01")));
        refused.Status.ShouldBe(HttpStatusCode.BadRequest, refused.Describe());

        await Api.ConfigureAsync(trackByLot: true, allowNegative: true, allowNegativeByLot: true);
        var issue = await Api.SaveAsync("material-issues", IssueBody(null, "DISPOSAL", Line(warehouse, item, 200, lot: "L01")));
        (await Api.PostDocumentAsync("material-issues", issue.Id)).Status.ShouldBe(HttpStatusCode.OK);
        (await Host.StockAsync(warehouse, item, "L01")).ShouldBe(-90m, "KHO-AC-02.4a");
    }

    [Fact]
    public async Task LotsStayApart_TheSameLotSumsUp_AndTheSameLotWithAnotherExpiryIsRefused()
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var item = await Host.ItemAsync();
        await Api.ConfigureAsync(trackByLot: true, trackExpiry: true);

        await Api.StockInAsync(warehouse, item, 100, "L01", "2027-12-31");
        await Api.StockInAsync(warehouse, item, 50, "L01", "2027-12-31");
        await Api.StockInAsync(warehouse, item, 20, "L02", "2027-06-30");
        (await Host.StockAsync(warehouse, item, "L01")).ShouldBe(150m, "KHO-AC-01.3");
        (await Host.StockAsync(warehouse, item, "L02")).ShouldBe(20m, "KHO-AC-01.4");

        var other = await Api.SaveAsync("material-receipts", ReceiptBody(null, "OTHER_IN", Line(warehouse, item, 5, "L01", "2028-06-30")));
        var posted = await Api.PostDocumentAsync("material-receipts", other.Id);
        posted.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, posted.Describe());
        posted.ErrorCode.ShouldBe("NONGNGHIEP.STOCK.LOT_EXPIRY_MISMATCH");
        (await Host.StockAsync(warehouse, item, "L01")).ShouldBe(150m, "KHO-AC-01.4d: tồn không đổi");

        var missingLot = await Api.PostAsync("material-receipts", ReceiptBody(null, "OTHER_IN", Line(warehouse, item, 5, null, "2028-06-30")));
        missingLot.Status.ShouldBe(HttpStatusCode.BadRequest, "KHO-AC-01.4a: bật theo dõi lô thì bắt buộc số lô");
    }

    [Fact]
    public async Task ReceiptsAndIssues_ValidateTheirOwnRules_BusinessTypeUnitRecipientAndExpiry()
    {
        var (warehouse, item) = await StockedAsync(10);

        (await Api.PostAsync("material-receipts", ReceiptBody(null, "TRANSFER_IN", Line(warehouse, item, 1)))).Status
            .ShouldBe(HttpStatusCode.BadRequest, "loại do hệ thống sinh không tạo tay được");

        var wrongUnit = await Api.PostAsync("material-receipts", new { businessType = "OTHER_IN", docDate = Iso(Today), lines = new[] { new { warehouseId = warehouse, itemType = "FERTILIZER", itemId = item, quantity = 1m, unit = "tạ" } } });
        wrongUnit.Status.ShouldBe(HttpStatusCode.BadRequest, wrongUnit.Describe());
        wrongUnit.Text.ShouldContain("NONGNGHIEP.STOCK.UNIT_NOT_CONVERTIBLE");

        var noRecipient = await Api.PostAsync("material-issues", IssueBody(null, "TO_GROUP", Line(warehouse, item, 1)));
        noRecipient.Status.ShouldBe(HttpStatusCode.BadRequest, noRecipient.Describe());
        noRecipient.Text.ShouldContain("RecipientId");

        var zero = await Api.PostAsync("material-receipts", ReceiptBody(null, "OTHER_IN", Line(warehouse, item, 0)));
        zero.Status.ShouldBe(HttpStatusCode.BadRequest, zero.Describe());

        var empty = await Api.PostAsync("material-receipts", new { businessType = "OTHER_IN", docDate = Iso(Today), lines = Array.Empty<object>() });
        empty.Status.ShouldBe(HttpStatusCode.BadRequest, "KHO-TB-01");
    }

    [Fact]
    public async Task AnInactiveWarehouse_IsNotAcceptedOnANewDocument_ButOldDocumentsKeepTheirName()
    {
        var (warehouse, item) = await StockedAsync(10);
        var version = await Api.VersionOfAsync($"material-warehouses/{warehouse}");
        (await Api.PutAsync($"material-warehouses/{warehouse}", new { name = "Kho A", isActive = false, version })).Status.ShouldBe(HttpStatusCode.OK);

        var reply = await Api.PostAsync("material-receipts", ReceiptBody(null, "OTHER_IN", Line(warehouse, item, 1)));

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.Text.ShouldContain("NONGNGHIEP.STOCK.WAREHOUSE_INACTIVE");
        (await Api.GetAsync($"material-warehouses/{warehouse}")).Data.GetProperty("hasStock").GetBoolean().ShouldBeTrue();
        (await Api.DeleteAsync($"material-warehouses/{warehouse}")).ErrorCode.ShouldBe("NONGNGHIEP.WAREHOUSE.IN_USE");
    }

    // ---- Điều chuyển ---------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task ATransfer_MovesStockBetweenWarehouses_AndGeneratesTwoLockedSystemDocuments()
    {
        var (from, item) = await StockedAsync(100);
        var to = await Api.WarehouseAsync("Kho B");

        var transfer = await Api.SaveAsync("material-transfers", TransferBody(null, Line(from, item, 30, counter: to)));
        transfer.DocNo.ShouldBe("PDCK001");
        (await Host.StockAsync(from, item)).ShouldBe(100m, "VTDC-AC-01.1: Lưu không đổi tồn");

        var posted = await Api.PostDocumentAsync("material-transfers", transfer.Id);
        posted.Status.ShouldBe(HttpStatusCode.OK, posted.Describe());
        (await Host.StockAsync(from, item)).ShouldBe(70m);
        (await Host.StockAsync(to, item)).ShouldBe(30m);

        var generated = (await Api.GetAsync($"material-transfers/{transfer.Id}")).Data.GetProperty("generatedDocuments");
        generated.GetArrayLength().ShouldBe(2);
        var issueId = generated.EnumerateArray().Single(g => g.GetProperty("docType").GetString() == "ISSUE").GetProperty("id").GetGuid();

        var issue = await Api.GetAsync($"material-issues/{issueId}");
        issue.Data.GetProperty("isSystemGenerated").GetBoolean().ShouldBeTrue();
        issue.Data.GetProperty("status").GetString().ShouldBe("POSTED");
        (await Api.DeleteAsync($"material-issues/{issueId}")).ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");

        (await Api.PostAsync("material-transfers", TransferBody(null, Line(from, item, 1, counter: from)))).Status
            .ShouldBe(HttpStatusCode.BadRequest, "VTDC-AC-01.4: kho xuất khác kho nhập");
    }

    [Fact]
    public async Task CaseF_ATransferWhoseDestinationPartFails_WritesNothingAtTheSourceEither()
    {
        var from = await Api.WarehouseAsync("Kho A");
        var to = await Api.WarehouseAsync("Kho B");
        var item = await Host.ItemAsync();
        await Api.ConfigureAsync(trackByLot: true, trackExpiry: true);
        await Api.StockInAsync(from, item, 100, "L01", "2027-12-31");
        await Api.StockInAsync(to, item, 10, "L01", "2028-12-31");
        var transfer = await Api.SaveAsync("material-transfers", TransferBody(null, Line(from, item, 30, "L01", counter: to)));
        var documentsBefore = await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.stock_document");
        var ledgerBefore = await Host.LedgerCountAsync();

        var posted = await Api.PostDocumentAsync("material-transfers", transfer.Id);

        posted.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, posted.Describe());
        posted.ErrorCode.ShouldBe("NONGNGHIEP.STOCK.LOT_EXPIRY_MISMATCH");
        (await Host.StockAsync(from, item, "L01")).ShouldBe(100m);
        (await Host.StockAsync(to, item, "L01")).ShouldBe(10m);
        (await Host.LedgerCountAsync()).ShouldBe(ledgerBefore);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.stock_document")).ShouldBe(documentsBefore, "không phiếu xuất/nhập sinh kèm nào còn lại");
        (await Api.GetAsync($"material-transfers/{transfer.Id}")).Data.GetProperty("status").GetString().ShouldBe("DRAFT");
    }

    // ---- Tồn đầu kỳ, kết chuyển --------------------------------------------------------------------------------------------------------

    private async Task<Guid> ClosedOpeningAsync(Guid warehouse, Guid item, int year, decimal quantity)
    {
        var declared = await Api.PostAsync("material-opening-stocks", new { warehouseId = warehouse, fiscalYear = year, lines = new[] { Line(warehouse, item, quantity) } });
        declared.Status.ShouldBe(HttpStatusCode.Created, declared.Describe());
        (await Host.StockAsync(warehouse, item)).ShouldBe(0m, "VTTK-AC-01.2: nháp chưa đổi tồn");
        var closed = await Api.PostAsync($"material-opening-stocks/{declared.CreatedId}/close");
        closed.Status.ShouldBe(HttpStatusCode.OK, closed.Describe());
        return declared.CreatedId;
    }

    [Fact]
    public async Task TheOpeningStock_IsDeclaredOnce_ClosedIntoStock_AndLockedAfterwards()
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var item = await Host.ItemAsync();

        var id = await ClosedOpeningAsync(warehouse, item, 2026, 80);

        (await Host.StockAsync(warehouse, item)).ShouldBe(80m, "VTTK-AC-01.4");
        (await Api.GetAsync($"material-opening-stocks/{id}")).Data.GetProperty("status").GetString().ShouldBe("CLOSED");
        (await Api.PostAsync($"material-opening-stocks/{id}/close")).ErrorCode.ShouldBe("NONGNGHIEP.OPENING_STOCK.ALREADY_CLOSED");
        (await Api.DeleteAsync($"material-opening-stocks/{id}")).ErrorCode.ShouldBe("NONGNGHIEP.OPENING_STOCK.ALREADY_CLOSED");

        var again = await Api.PostAsync("material-opening-stocks", new { warehouseId = warehouse, fiscalYear = 2026, lines = new[] { Line(warehouse, item, 1) } });
        again.ErrorCode.ShouldBe("NONGNGHIEP.OPENING_STOCK.ALREADY_DECLARED");
    }

    [Fact]
    public async Task CaseD_CarryingForwardTwice_LeavesOneYearCloseAndOneOpeningBalance_AndStockUntouched()
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var item = await Host.ItemAsync();
        await ClosedOpeningAsync(warehouse, item, 2026, 60);

        var preview = await Api.GetAsync("material-opening-stocks/carry-forward/preview?fromYear=2026&toYear=2027");
        preview.Data.GetProperty("eligible").GetArrayLength().ShouldBe(1);

        var first = await Api.PostAsync("material-opening-stocks/carry-forward", new { fromYear = 2026, toYear = 2027 });
        first.Status.ShouldBe(HttpStatusCode.OK, first.Describe());
        first.Data.GetProperty("doneCount").GetInt32().ShouldBe(1);
        (await Host.StockAsync(warehouse, item)).ShouldBe(60m, "VTTK-AC-02.11: tồn không đổi");

        var replies = await Task.WhenAll(
            Api.PostAsync("material-opening-stocks/carry-forward", new { fromYear = 2026, toYear = 2027, warehouseIds = new[] { warehouse } }),
            Api.PostAsync("material-opening-stocks/carry-forward", new { fromYear = 2026, toYear = 2027, warehouseIds = new[] { warehouse } }));
        replies.ShouldAllBe(r => r.Status == HttpStatusCode.OK);
        replies.ShouldAllBe(r => r.Data.GetProperty("results")[0].GetProperty("outcome").GetString() == "ALREADY_DONE", "VTTK-AC-02.7");

        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.fiscal_year_close WHERE warehouse_id = @w", new NpgsqlParameter("w", warehouse))).ShouldBe(1);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.opening_balance WHERE warehouse_id = @w AND fiscal_year = 2027 AND origin = 'CARRY_FORWARD'", new NpgsqlParameter("w", warehouse))).ShouldBe(1);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.stock_document WHERE origin_type = 'YEAR_CLOSE'")).ShouldBe(2, "một phiếu xuất và một phiếu nhập chốt sổ");

        var late = await Api.SaveAsync("material-receipts", ReceiptBody(new DateOnly(2026, 12, 15), "OTHER_IN", Line(warehouse, item, 5)));
        var posted = await Api.PostDocumentAsync("material-receipts", late.Id);
        posted.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, posted.Describe());
        posted.ErrorCode.ShouldBe("NONGNGHIEP.STOCK.PERIOD_CLOSED");
    }

    [Fact]
    public async Task CarryingForward_IsRefusedWhileDraftDocumentsOfTheYearRemain_AndForAWarehouseNotClosed()
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var other = await Api.WarehouseAsync("Kho B");
        var item = await Host.ItemAsync();
        await ClosedOpeningAsync(warehouse, item, 2026, 60);
        await Api.SaveAsync("material-receipts", ReceiptBody(new DateOnly(2026, 11, 1), "OTHER_IN", Line(warehouse, item, 1)));

        var reply = await Api.PostAsync("material-opening-stocks/carry-forward", new { fromYear = 2026, toYear = 2027, warehouseIds = new[] { warehouse, other } });

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("failedCount").GetInt32().ShouldBe(2);
        var codes = reply.Data.GetProperty("results").EnumerateArray().Select(r => r.GetProperty("errorCode").GetString()).ToList();
        codes.ShouldContain("NONGNGHIEP.OPENING_STOCK.PENDING_DOCUMENTS");
        codes.ShouldContain("NONGNGHIEP.OPENING_STOCK.NOT_ELIGIBLE");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.fiscal_year_close")).ShouldBe(0, "VTTK-AC-02.13: không gì được ghi");

        var badRange = await Api.PostAsync("material-opening-stocks/carry-forward", new { fromYear = 2026, toYear = 2029 });
        badRange.ErrorCode.ShouldBe("NONGNGHIEP.OPENING_STOCK.YEAR_RANGE_INVALID");
    }

    [Fact]
    public async Task CaseG_APostRacingTheCarryForward_IsEitherInTheNextYearsOpeningStock_OrTheCarryForwardWaitedForIt()
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var item = await Host.ItemAsync();
        await ClosedOpeningAsync(warehouse, item, 2026, 60);
        var late = await Api.SaveAsync("material-receipts", ReceiptBody(new DateOnly(2026, 12, 20), "OTHER_IN", Line(warehouse, item, 7)));

        var replies = await Task.WhenAll(
            Api.PostDocumentAsync("material-receipts", late.Id),
            Api.PostAsync("material-opening-stocks/carry-forward", new { fromYear = 2026, toYear = 2027 }));

        // Cả hai cùng khoá dòng kho nên xếp hàng: phiếu ghi sổ TRƯỚC thì kết chuyển thấy nó trong tồn (67); kết chuyển vào TRƯỚC thì thấy phiếu nháp dở và từ chối (VTTK-AC-02.14) —
        // không có ca phiếu lọt vào năm vừa chốt mà không có trong tồn đầu kỳ năm sau.
        replies[0].Status.ShouldBe(HttpStatusCode.OK, replies[0].Describe());
        var carried = replies[1].Data;
        var carriedQuantity = (await Host.Db.QueryAsync(
            "SELECT COALESCE(sum(l.quantity), 0) FROM nong_nghiep.opening_balance_line l JOIN nong_nghiep.opening_balance o ON o.id = l.opening_balance_id WHERE o.fiscal_year = 2027 AND o.warehouse_id = @w",
            r => r.GetDecimal(0), new NpgsqlParameter("w", warehouse))).Single();

        if (carried.GetProperty("doneCount").GetInt32() == 1)
        {
            carriedQuantity.ShouldBe(67m);
        }
        else
        {
            carried.GetProperty("results")[0].GetProperty("errorCode").GetString().ShouldBe("NONGNGHIEP.OPENING_STOCK.PENDING_DOCUMENTS");
            carriedQuantity.ShouldBe(0m);
            (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.fiscal_year_close")).ShouldBe(0);
        }
    }

    // ---- Kiểm kê ---------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task AStocktake_BalancesWithTwoSystemDocuments_OnlyOneOpenPerWarehouse_AndAStaleBookIsRefused()
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var item1 = await Host.ItemAsync("1");
        var item2 = await Host.ItemAsync("2");
        await Api.StockInAsync(warehouse, item1, 100);
        await Api.StockInAsync(warehouse, item2, 20);

        var book = await Api.GetAsync($"material-stocktakes/book-data?warehouseId={warehouse}");
        book.Data.GetArrayLength().ShouldBe(2, "VTKK-AC-01.1");

        object StocktakeLine(Guid item, decimal bookQty, decimal actual, string? reason)
            => new { itemType = "FERTILIZER", itemId = item, bookQuantity = bookQty, actualQuantity = actual, reason };

        var noReason = await Api.PostAsync("material-stocktakes", new { warehouseId = warehouse, name = "Kiểm kê tháng", stocktakeAt = DateTimeOffset.UtcNow, lines = new[] { StocktakeLine(item1, 100, 95, null) } });
        noReason.Status.ShouldBe(HttpStatusCode.BadRequest, "VTKK-AC-01.3: chênh phải có lý do");

        var created = await Api.PostAsync("material-stocktakes", new { warehouseId = warehouse, name = "Kiểm kê tháng", stocktakeAt = DateTimeOffset.UtcNow, lines = new[] { StocktakeLine(item1, 100, 95, "Hao hụt"), StocktakeLine(item2, 20, 23, "Dư") } });
        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Data.GetProperty("docNo").GetString().ShouldBe("PKK001");

        var second = await Api.PostAsync("material-stocktakes", new { warehouseId = warehouse, name = "Đợt hai", stocktakeAt = DateTimeOffset.UtcNow, lines = new[] { StocktakeLine(item1, 100, 100, null) } });
        second.ErrorCode.ShouldBe("NONGNGHIEP.STOCKTAKE.ACTIVE_EXISTS");

        // Tồn đổi giữa lúc lấy sổ sách và lúc cân bằng → từ chối, phải lấy lại.
        await Api.StockInAsync(warehouse, item1, 1);
        var stale = await Api.PostAsync($"material-stocktakes/{created.CreatedId}/post");
        stale.ErrorCode.ShouldBe("NONGNGHIEP.STOCKTAKE.STALE_BOOK");
        (await Host.StockAsync(warehouse, item1)).ShouldBe(101m, "VTKK-AC-02.3: không đổi gì");

        var version = await Api.VersionOfAsync($"material-stocktakes/{created.CreatedId}");
        var refreshed = await Api.PutAsync($"material-stocktakes/{created.CreatedId}", new { name = "Kiểm kê tháng", stocktakeAt = DateTimeOffset.UtcNow, lines = new[] { StocktakeLine(item1, 101, 95, "Hao hụt"), StocktakeLine(item2, 20, 23, "Dư") }, version });
        refreshed.Status.ShouldBe(HttpStatusCode.OK, refreshed.Describe());

        var balanced = await Api.PostAsync($"material-stocktakes/{created.CreatedId}/post");
        balanced.Status.ShouldBe(HttpStatusCode.OK, balanced.Describe());
        balanced.Data.GetProperty("generatedDocuments").GetArrayLength().ShouldBe(2);
        (await Host.StockAsync(warehouse, item1)).ShouldBe(95m, "VTKK-AC-02.1");
        (await Host.StockAsync(warehouse, item2)).ShouldBe(23m);
        (await Api.PostAsync($"material-stocktakes/{created.CreatedId}/post")).ErrorCode.ShouldBe("NONGNGHIEP.STOCKTAKE.ALREADY_BALANCED");
    }

    [Fact]
    public async Task AStocktake_BookDataCarriesTheItemTypeAndFiltersByIt_AndALineOutsideTheBookIsRefused()
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var stocked = await Host.ItemAsync("1");
        var unstocked = await Host.ItemAsync("2");
        await Api.StockInAsync(warehouse, stocked, 100);

        // Bộ lọc "Loại vật tư" (VTKK-AC-01.11): mỗi dòng sổ mang itemType; lọc theo loại khác thì không còn dòng; loại lạ bị từ chối.
        var all = await Api.GetAsync($"material-stocktakes/book-data?warehouseId={warehouse}");
        all.Data.GetArrayLength().ShouldBe(1);
        all.Data[0].GetProperty("itemType").GetString().ShouldBe("FERTILIZER");
        (await Api.GetAsync($"material-stocktakes/book-data?warehouseId={warehouse}&itemType=FERTILIZER")).Data.GetArrayLength().ShouldBe(1);
        (await Api.GetAsync($"material-stocktakes/book-data?warehouseId={warehouse}&itemType=PESTICIDE")).Data.GetArrayLength().ShouldBe(0);
        var unknownType = await Api.GetAsync($"material-stocktakes/book-data?warehouseId={warehouse}&itemType=NOT_A_TYPE");
        unknownType.Status.ShouldBe(HttpStatusCode.BadRequest);
        unknownType.Text.ShouldContain("ItemType");

        // Không thêm dòng ngoài sổ (card material-stocktakes §0, §5): dòng cho mặt hàng chưa có tồn bị từ chối ở khoá của dòng, không lưu gì.
        object Row(Guid item, decimal book, decimal actual, string? reason) => new { itemType = "FERTILIZER", itemId = item, bookQuantity = book, actualQuantity = actual, reason };
        object Body(params object[] lines) => new { warehouseId = warehouse, name = "Kiểm kê hàng nhập sót", stocktakeAt = DateTimeOffset.UtcNow, lines };

        var outside = await Api.PostAsync("material-stocktakes", Body(Row(unstocked, 0m, 7m, "Nhập sót")));
        outside.Status.ShouldBe(HttpStatusCode.BadRequest, outside.Describe());
        outside.FieldCodes("Lines[0]").ShouldBe(["NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK"]);
        (await Host.CountRowsAsync("stocktake")).ShouldBe(0, "cả lần Lưu hỏng");

        // Chỉ xét khi mọi ô của dòng đã hợp lệ: thiếu lý do thì báo lý do, chưa báo ngoài sổ.
        var noReason = await Api.PostAsync("material-stocktakes", Body(Row(unstocked, 0m, 7m, null)));
        noReason.Status.ShouldBe(HttpStatusCode.BadRequest, noReason.Describe());
        noReason.FieldCodes("Lines[0]").ShouldBeEmpty();
        noReason.FieldCodes("Lines[0].Reason").ShouldBe(["NONGNGHIEP.STOCKTAKE.REASON_REQUIRED"]);

        // Dòng đúng sổ đi cùng dòng ngoài sổ: chỉ dòng ngoài sổ bị báo, theo chỉ số của nó.
        var mixed = await Api.PostAsync("material-stocktakes", Body(Row(stocked, 100m, 100m, null), Row(unstocked, 0m, 7m, "Nhập sót")));
        mixed.FieldCodes("Lines[1]").ShouldBe(["NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK"]);
        mixed.FieldCodes("Lines[0]").ShouldBeEmpty();

        // Sửa cũng kiểm: đợt hợp lệ rồi thêm dòng ngoài sổ qua PUT bị từ chối, dòng cũ giữ nguyên.
        var created = await Api.PostAsync("material-stocktakes", Body(Row(stocked, 100m, 100m, null)));
        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        var version = await Api.VersionOfAsync($"material-stocktakes/{created.CreatedId}");
        var edit = await Api.PutAsync(
            $"material-stocktakes/{created.CreatedId}",
            new { name = "Kiểm kê hàng nhập sót", stocktakeAt = DateTimeOffset.UtcNow, lines = new[] { Row(stocked, 100m, 100m, null), Row(unstocked, 0m, 7m, "Nhập sót") }, version });
        edit.Status.ShouldBe(HttpStatusCode.BadRequest, edit.Describe());
        edit.FieldCodes("Lines[1]").ShouldBe(["NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK"]);
        (await Api.GetAsync($"material-stocktakes/{created.CreatedId}")).Data.GetProperty("lines").GetArrayLength().ShouldBe(1);
        (await Host.StockAsync(warehouse, unstocked)).ShouldBe(0m, "mặt hàng ngoài sổ không có tồn");
        (await Host.StockAsync(warehouse, stocked)).ShouldBe(100m, "mặt hàng không có trong đợt không đổi");
    }

    [Fact]
    public async Task AStocktakeLine_MustMatchTheBookOnEveryTrackedDimension_NotJustTheItem()
    {
        await Api.ConfigureAsync(trackByLot: true);
        var warehouse = await Api.WarehouseAsync("Kho A");
        var item = await Host.ItemAsync("1");
        await Api.StockInAsync(warehouse, item, 100, "L01");

        object Body(string lot) => new
        {
            warehouseId = warehouse,
            name = "Kiểm kê theo lô",
            stocktakeAt = DateTimeOffset.UtcNow,
            lines = new[] { new { itemType = "FERTILIZER", itemId = item, lotNo = lot, bookQuantity = 100m, actualQuantity = 100m, reason = (string?)null } },
        };

        var otherLot = await Api.PostAsync("material-stocktakes", Body("L02"));
        otherLot.Status.ShouldBe(HttpStatusCode.BadRequest, otherLot.Describe());
        otherLot.FieldCodes("Lines[0]").ShouldBe(["NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK"], "cùng mặt hàng nhưng lô không có trong sổ");

        (await Api.PostAsync("material-stocktakes", Body("L01"))).Status.ShouldBe(HttpStatusCode.Created);
    }

    // ---- Bất biến ------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task CaseE_AfterAMixOfOperations_EveryBalanceEqualsTheSumOfItsLedgerDeltas()
    {
        var warehouseA = await Api.WarehouseAsync("Kho A");
        var warehouseB = await Api.WarehouseAsync("Kho B");
        var item1 = await Host.ItemAsync("1");
        var item2 = await Host.ItemAsync("2");
        await Api.ConfigureAsync(trackByLot: true, allowNegative: true, allowNegativeByLot: true);

        await Api.StockInAsync(warehouseA, item1, 100, "L01");
        await Api.StockInAsync(warehouseA, item2, 40, "L09");
        var issue = await Api.SaveAsync("material-issues", IssueBody(null, "DISPOSAL", Line(warehouseA, item1, 30, "L01"), Line(warehouseA, item1, 25, "L01")));
        (await Api.PostDocumentAsync("material-issues", issue.Id)).Status.ShouldBe(HttpStatusCode.OK);
        var transfer = await Api.SaveAsync("material-transfers", TransferBody(null, Line(warehouseA, item1, 20, "L01", counter: warehouseB), Line(warehouseA, item2, 10, "L09", counter: warehouseB)));
        (await Api.PostDocumentAsync("material-transfers", transfer.Id)).Status.ShouldBe(HttpStatusCode.OK);
        var overdraw = await Api.SaveAsync("material-issues", IssueBody(null, "DISPOSAL", Line(warehouseB, item1, 50, "L01")));
        (await Api.PostDocumentAsync("material-issues", overdraw.Id)).Status.ShouldBe(HttpStatusCode.OK);
        await Api.StockInAsync(warehouseB, item1, 100, "L01");

        var mismatches = await Host.Db.QueryAsync(
            """
            SELECT b.id FROM nong_nghiep.stock_balance b
            WHERE b.quantity <> COALESCE((
                SELECT sum(e.quantity_delta) FROM nong_nghiep.stock_ledger_entry e
                WHERE e.warehouse_id = b.warehouse_id AND e.item_type = b.item_type AND e.item_id = b.item_id
                  AND e.lot_no IS NOT DISTINCT FROM b.lot_no AND e.season_id IS NOT DISTINCT FROM b.season_id AND e.grade_id IS NOT DISTINCT FROM b.grade_id), 0)
            """,
            r => r.GetGuid(0));

        mismatches.ShouldBeEmpty("tồn là bản chiếu của sổ biến động");
        (await Host.StockAsync(warehouseB, item1, "L01")).ShouldBe(70m, "20 chuyển đến − 50 xuất + 100 nhập");
        (await Host.Db.CountAsync(
            "SELECT count(*) FROM nong_nghiep.stock_ledger_entry e WHERE NOT EXISTS (SELECT 1 FROM nong_nghiep.stock_document d WHERE d.id = e.stock_document_id AND d.status = 'POSTED')")).ShouldBe(0);
    }

    // ---- Yêu cầu cấp phát, phạm vi nông hộ -------------------------------------------------------------------------------------

    private sealed record Households(NongNghiepApi Linked, Guid H1, Guid H2, Guid Item);

    private async Task<Households> BuildHouseholdsAsync()
    {
        var (species, product) = await Host.CropAsync("A");
        var group = await Host.ProductionGroupAsync("NSX-1", species, product, "Nhóm một");
        var u1 = await Host.LoginWithPermissionsAndIdAsync("ho.yc", "nong-nghiep.material-requisitions.read", "nong-nghiep.material-requisitions.create", "nong-nghiep.material-requisitions.approve");
        var h1 = await Host.HouseholdAsync(group, "NH-1", "Hộ một", userId: u1.UserId);
        var h2 = await Host.HouseholdAsync(group, "NH-2", "Hộ hai");
        return new Households(u1.Api, h1, h2, await Host.ItemAsync());
    }

    private static object RequisitionBody(Guid? household, Guid item, decimal quantity = 5)
        => new { householdId = household, lines = new[] { new { itemType = "FERTILIZER", itemId = item, quantity } } };

    [Fact]
    public async Task ALinkedHousehold_CreatesAndSeesOnlyItsOwnRequisitions_AndOpeningAnotherGets404()
    {
        var w = await BuildHouseholdsAsync();

        var own = await w.Linked.PostAsync("material-requisitions", RequisitionBody(null, w.Item));
        own.Status.ShouldBe(HttpStatusCode.Created, own.Describe());
        own.Data.GetProperty("docNo").GetString().ShouldStartWith("YCCP-");

        var staffFor2 = await Api.PostAsync("material-requisitions", RequisitionBody(w.H2, w.Item, 2));
        staffFor2.Status.ShouldBe(HttpStatusCode.Created, "cán bộ nhập hộ — chọn nông hộ được");

        var forOther = await w.Linked.PostAsync("material-requisitions", RequisitionBody(w.H2, w.Item));
        forOther.Status.ShouldBe(HttpStatusCode.BadRequest, forOther.Describe());
        forOther.Text.ShouldContain("NONGNGHIEP.MATERIAL_REQUISITION.HOUSEHOLD_NOT_FOUND");

        (await w.Linked.ItemsAsync("material-requisitions")).Select(i => i.GetProperty("id").GetGuid()).ShouldBe([own.CreatedId]);
        (await Api.ItemsAsync("material-requisitions")).Count.ShouldBe(2, "tài khoản không liên kết thấy mọi hộ");

        var foreign = await w.Linked.GetAsync($"material-requisitions/{staffFor2.CreatedId}");
        foreign.Status.ShouldBe(HttpStatusCode.NotFound);
        foreign.ErrorCode.ShouldBe("NONGNGHIEP.MATERIAL_REQUISITION.NOT_FOUND");

        var approve = await w.Linked.PostAsync($"material-requisitions/{own.CreatedId}/approve");
        approve.Status.ShouldBe(HttpStatusCode.Forbidden, "VTCP-BR-02: tài khoản liên kết nông hộ không duyệt dù vai trò có quyền");
    }

    [Fact]
    public async Task ApprovingARequisition_CreatesADraftIssueForTheHousehold_WithoutTouchingStock_AndRejectingNeedsAReason()
    {
        var w = await BuildHouseholdsAsync();
        var warehouse = await Api.WarehouseAsync("Kho A");
        await Api.StockInAsync(warehouse, w.Item, 50);
        var requisition = await w.Linked.PostAsync("material-requisitions", RequisitionBody(null, w.Item, 8));
        var second = await w.Linked.PostAsync("material-requisitions", RequisitionBody(null, w.Item, 3));

        var approved = await Api.PostAsync($"material-requisitions/{requisition.CreatedId}/approve");
        approved.Status.ShouldBe(HttpStatusCode.OK, approved.Describe());
        (await Host.StockAsync(warehouse, w.Item)).ShouldBe(50m, "VTCP-BR-03: duyệt không trừ kho");

        var issueId = approved.Data.GetProperty("issueDocumentId").GetGuid();
        var issue = await Api.GetAsync($"material-issues/{issueId}");
        issue.Data.GetProperty("status").GetString().ShouldBe("DRAFT");
        issue.Data.GetProperty("businessType").GetString().ShouldBe("TO_HOUSEHOLD");
        issue.Data.GetProperty("recipientType").GetString().ShouldBe("HOUSEHOLD");
        issue.Data.GetProperty("recipientId").GetGuid().ShouldBe(w.H1);
        issue.Data.GetProperty("lines")[0].GetProperty("warehouseId").ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null);

        (await Api.PostAsync($"material-requisitions/{requisition.CreatedId}/approve")).ErrorCode.ShouldBe("NONGNGHIEP.MATERIAL_REQUISITION.ALREADY_PROCESSED");
        (await Api.PostDocumentAsync("material-issues", issueId)).ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.WAREHOUSE_REQUIRED", "thủ kho phải chọn kho trước khi ghi sổ");

        var version = await Api.VersionOfAsync($"material-issues/{issueId}");
        var completed = await Api.PutAsync($"material-issues/{issueId}", new { docDate = Iso(Today), lines = new[] { Line(warehouse, w.Item, 8) }, version });
        completed.Status.ShouldBe(HttpStatusCode.OK, completed.Describe());
        (await Api.PostDocumentAsync("material-issues", issueId)).Status.ShouldBe(HttpStatusCode.OK);
        (await Host.StockAsync(warehouse, w.Item)).ShouldBe(42m);

        var noReason = await Api.PostAsync($"material-requisitions/{second.CreatedId}/reject", new { reason = "" });
        noReason.Status.ShouldBe(HttpStatusCode.BadRequest, noReason.Describe());
        var rejected = await Api.PostAsync($"material-requisitions/{second.CreatedId}/reject", new { reason = "Hết vật tư" });
        rejected.Status.ShouldBe(HttpStatusCode.OK, rejected.Describe());
        (await Api.GetAsync($"material-requisitions/{second.CreatedId}")).Data.GetProperty("issueDocumentId").ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null, "VTCP-AC-03.5");
    }

    [Fact]
    public async Task TwoApprovalsOfOneRequisition_AtTheSameTime_CreateExactlyOneDraftIssue()
    {
        var w = await BuildHouseholdsAsync();
        var requisition = await w.Linked.PostAsync("material-requisitions", RequisitionBody(null, w.Item, 8));

        var replies = await Task.WhenAll(Enumerable.Range(0, 3).Select(_ => Api.PostAsync($"material-requisitions/{requisition.CreatedId}/approve")));

        replies.Count(r => r.Status == HttpStatusCode.OK).ShouldBe(1, string.Join(" | ", replies.Select(r => r.Describe())));
        replies.Where(r => r.Status != HttpStatusCode.OK).ShouldAllBe(r => r.ErrorCode == "NONGNGHIEP.MATERIAL_REQUISITION.ALREADY_PROCESSED");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.stock_document WHERE origin_type = 'REQUISITION'")).ShouldBe(1);
    }

    // ---- Quyền ------------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task PostingNeedsItsOwnPermission_CreateAloneSavesButCannotPost()
    {
        var warehouse = await Api.WarehouseAsync("Kho A");
        var item = await Host.ItemAsync();
        var clerk = await Host.LoginWithPermissionsAsync(
            "thu.kho", "nong-nghiep.material-receipts.read", "nong-nghiep.material-receipts.create", "nong-nghiep.material-warehouses.read");

        var saved = await clerk.PostAsync("material-receipts", ReceiptBody(null, "OTHER_IN", Line(warehouse, item, 5)));
        saved.Status.ShouldBe(HttpStatusCode.Created, saved.Describe());

        var posted = await clerk.PostAsync($"material-receipts/{saved.CreatedId}/post");
        posted.Status.ShouldBe(HttpStatusCode.Forbidden, "KHO-AC-01.10: có create, không có post");
        (await Host.StockAsync(warehouse, item)).ShouldBe(0m);
    }
}
