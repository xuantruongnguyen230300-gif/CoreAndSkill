using System.Net;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.OrganizationKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.StockKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Pha 5 — kho nông sản qua HOST THẬT + PostgreSQL thật (card docs/contracts/du-an/produce-receipts.md và các card cùng thư mục; spec spec/nong-nghiep/nong-san-*): lõi chứng từ dùng chung hai loại hàng nên phần kiểm tra chỉ là chỗ KHÁC vật tư —
// phân loại sản phẩm (chiều thứ tư của tồn, mục lá, đã dùng thì không xoá), loại nghiệp vụ tạo tay, lý do huỷ, nguồn nhập, nhập thu mua từ phiếu thu mua, điều chuyển HAI bước với kho nhận duyệt theo người phụ trách,
// công tắc kho nhóm, và chặn VTCP-BR-06 của phiếu xuất cấp phát. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ProduceStockDatabaseTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    private Guid AdminId => Host.Tenant.AdminUserId;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    // ---- Dựng dữ liệu ---------------------------------------------------------------------------------------------------------------------------

    private static object ConfigBody(
        string company = "VIRTUAL", bool trackByLot = false, bool trackExpiry = false, bool trackByGrade = false, bool useGroupWarehouse = false, bool allowNegative = false, int digits = 3, string version = "0")
        => new
        {
            companyWarehouseType = company,
            warehouseCodeMode = "AUTO",
            warehouseCodePrefix = "NS",
            warehouseCodeSeparator = "-",
            warehouseCodeDigits = digits,
            fiscalYearStartMonth = 1,
            fiscalYearStartDay = 1,
            allowNegativeStock = allowNegative,
            trackByLot,
            allowNegativeByLot = false,
            trackExpiry,
            expiryWarningDays = trackExpiry ? 7 : (int?)null,
            trackBySeason = false,
            trackByGrade,
            useGroupWarehouse,
            numbering = new
            {
                resetEnabled = false,
                separator = string.Empty,
                digits,
                items = new object[]
                {
                    new { docType = "RECEIPT", prefix = "PNK" },
                    new { docType = "ISSUE", prefix = "PXK" },
                    new { docType = "TRANSFER", prefix = "PDCK" },
                    new { docType = "STOCKTAKE", prefix = "PKK" },
                },
            },
            version,
        };

    private async Task<ApiReply> PutConfigAsync(string company = "VIRTUAL", bool trackByLot = false, bool trackExpiry = false, bool trackByGrade = false, bool useGroupWarehouse = false, bool allowNegative = false, int digits = 3)
        => await Api.PutAsync(
            "produce-warehouse-config",
            ConfigBody(company, trackByLot, trackExpiry, trackByGrade, useGroupWarehouse, allowNegative, digits, await Api.VersionOfAsync("produce-warehouse-config")));

    private async Task ConfigureAsync(string company = "VIRTUAL", bool trackByLot = false, bool trackExpiry = false, bool trackByGrade = false, bool useGroupWarehouse = false, bool allowNegative = false)
        => (await PutConfigAsync(company, trackByLot, trackExpiry, trackByGrade, useGroupWarehouse, allowNegative)).Status.ShouldBe(HttpStatusCode.OK);

    private async Task<Guid> ProductAsync(string suffix = "1")
        => (await Host.CropAsync($"K{suffix}")).ProductId;

    private async Task<Guid> ClassificationAsync(string name, Guid? parent = null, bool isActive = true)
    {
        var reply = await Api.PostAsync("product-classifications", new { parentId = parent, name, isActive });
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<Guid> WarehouseAsync(string name, bool physical = false, Guid? responsible = null, Guid? group = null)
    {
        var body = physical
            ? (object)new { name, provinceCode = Province, wardCode = Ward, addressDetail = "Ấp Trong", responsibleUserId = responsible ?? AdminId, areaM2 = 100m, capacityTons = 50m, isActive = true }
            : new { name, productionGroupId = group, isActive = true };
        var reply = await Api.PostAsync("produce-warehouses", body);
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private static object NsLine(Guid item, decimal quantity, string? lot = null, string? expiry = null, Guid? grade = null, string? reason = null, Guid? warehouse = null, Guid? counter = null)
        => new { warehouseId = warehouse, counterWarehouseId = counter, itemId = item, lotNo = lot, expiryDate = expiry, gradeId = grade, quantity, reason };

    private static object Doc(string? businessType, Guid? warehouse, Guid? counter = null, string? sourceParty = null, string? originType = null, Guid? originId = null, params object[] lines)
        => new { businessType, docDate = Iso(Today), warehouseId = warehouse, counterWarehouseId = counter, sourceParty, originType, originId, lines };

    private async Task<(Guid Id, string DocNo)> SaveAsync(string route, object body) => await Api.SaveAsync(route, body);

    private async Task PostedAsync(string route, Guid id) => (await Api.PostDocumentAsync(route, id)).Status.ShouldBe(HttpStatusCode.OK);

    private async Task StockInAsync(Guid warehouse, Guid item, decimal quantity, string? lot = null, Guid? grade = null)
    {
        var (id, _) = await SaveAsync("produce-receipts", Doc("OTHER_IN", warehouse, null, "EXTERNAL_SUPPLIER", null, null, NsLine(item, quantity, lot, grade: grade)));
        await PostedAsync("produce-receipts", id);
    }

    private async Task<decimal> BalanceAsync(Guid warehouse, Guid item, Guid? grade = null)
    {
        var rows = await Host.Db.QueryAsync(
            "SELECT quantity FROM nong_nghiep.stock_balance WHERE warehouse_id = @w AND item_id = @i AND grade_id IS NOT DISTINCT FROM @g AND is_deleted = false",
            r => r.GetDecimal(0),
            new NpgsqlParameter("w", warehouse),
            new NpgsqlParameter("i", item),
            new NpgsqlParameter("g", NpgsqlTypes.NpgsqlDbType.Uuid) { Value = (object?)grade ?? DBNull.Value });
        return rows.Count == 0 ? 0m : rows.Single();
    }

    // ---- Cấu hình ---------------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheDefaultProduceConfig_AllSwitchesOff_FixedMaxLength_AndIndependentOfTheMaterialConfig()
    {
        var reply = await Api.GetAsync("produce-warehouse-config");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("itemKind").GetString().ShouldBe("PRODUCE");
        reply.Data.GetProperty("version").GetString().ShouldBe("0");
        foreach (var flag in new[] { "trackByGrade", "useGroupWarehouse", "trackByLot", "trackExpiry", "trackBySeason", "allowNegativeStock", "allowNegativeBySeason" })
            reply.Data.GetProperty(flag).GetBoolean().ShouldBeFalse(flag);

        reply.Data.GetProperty("numbering").GetProperty("items").EnumerateArray().Select(i => i.GetProperty("preview").GetString()).ToList()
            .ShouldBe(["PNK001", "PXK001", "PDCK001", "PKK001"]);

        await Api.ConfigureAsync(trackByLot: true);
        (await Api.GetAsync("produce-warehouse-config")).Data.GetProperty("trackByLot").GetBoolean().ShouldBeFalse("NSCH-BR-01: hai bộ cấu hình độc lập");
    }

    [Fact]
    public async Task TheProduceConfig_AcceptsOnlyThreeFourFiveDigits_AndLocksTheGradeSwitchAfterAPostedDocument()
    {
        var bad = await PutConfigAsync(digits: 6);
        bad.Status.ShouldBe(HttpStatusCode.BadRequest, bad.Describe());
        bad.FieldCodes("WarehouseCodeDigits").ShouldContain("CORE.VALIDATION.FORMAT");
        bad.FieldCodes("Numbering.Digits").ShouldContain("CORE.VALIDATION.FORMAT");

        await ConfigureAsync(trackByGrade: true);
        var warehouse = await WarehouseAsync("Kho nông sản 1");
        var product = await ProductAsync();
        var leaf = await ClassificationAsync("Loại 1");
        await StockInAsync(warehouse, product, 10, grade: leaf);

        var flipped = await PutConfigAsync(trackByGrade: false);
        flipped.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, flipped.Describe());
        flipped.ErrorCode.ShouldBe("NONGNGHIEP.WAREHOUSE_CONFIG.IN_USE");
        (await Api.GetAsync("produce-warehouse-config")).Data.GetProperty("lockedSwitches").EnumerateArray().Select(e => e.GetString()).ShouldContain("trackByGrade");
        (await PutConfigAsync(trackByGrade: true, allowNegative: true)).Status.ShouldBe(HttpStatusCode.OK, "NSCH-AC-03.8a: xuất âm đổi được bất cứ lúc nào");
    }

    [Fact]
    public async Task AGroupWarehouse_NeedsTheSwitch_AndTheSwitchCannotBeTurnedOffOnceTheGroupWarehouseHasStock()
    {
        var (species, product) = await Host.CropAsync("G");
        var group = await Host.ProductionGroupAsync("NSX-G", species, product, "Nhóm G");

        var disabled = await Api.PostAsync("produce-warehouses", new { name = "Kho nhóm", productionGroupId = group, isActive = true });
        disabled.Status.ShouldBe(HttpStatusCode.BadRequest, disabled.Describe());
        disabled.FieldCodes("ProductionGroupId").ShouldContain("NONGNGHIEP.WAREHOUSE.GROUP_WAREHOUSE_DISABLED");

        await ConfigureAsync(useGroupWarehouse: true);
        var groupWarehouse = await WarehouseAsync("Kho nhóm", group: group);
        (await PutConfigAsync(useGroupWarehouse: false)).Status.ShouldBe(HttpStatusCode.OK, "kho nhóm chưa có tồn hay chứng từ thì tắt được");

        await ConfigureAsync(useGroupWarehouse: true);
        await StockInAsync(groupWarehouse, product, 5);
        var off = await PutConfigAsync(useGroupWarehouse: false);
        off.ErrorCode.ShouldBe("NONGNGHIEP.WAREHOUSE_CONFIG.IN_USE", "NSCH-AC-01.3");
        (await Api.GetAsync("produce-warehouse-config")).Data.GetProperty("lockedSwitches").EnumerateArray().Select(e => e.GetString()).ShouldContain("useGroupWarehouse");
    }

    // ---- Phân loại sản phẩm ----------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheClassificationTree_HasTwoLevels_UniqueNamesPerLevel_AndOnlyLeavesAreListedAsLeaves()
    {
        var a = await ClassificationAsync("Loại A");
        var a1 = await ClassificationAsync("A1", a);
        var b = await ClassificationAsync("Loại B");
        await ClassificationAsync("Loại C");

        var duplicate = await Api.PostAsync("product-classifications", new { parentId = (Guid?)null, name = "loại a" });
        duplicate.Status.ShouldBe(HttpStatusCode.BadRequest, duplicate.Describe());
        duplicate.FieldCodes("Name").ShouldContain("NONGNGHIEP.PRODUCT_CLASSIFICATION.NAME_DUPLICATE");

        (await Api.PostAsync("product-classifications", new { parentId = b, name = "A1" })).Status.ShouldBe(HttpStatusCode.Created, "NSCH-AC-04.4: trùng tên khác cấp cha");

        var tooDeep = await Api.PostAsync("product-classifications", new { parentId = a1, name = "A11" });
        tooDeep.FieldCodes("ParentId").ShouldContain("NONGNGHIEP.PRODUCT_CLASSIFICATION.TOO_DEEP");

        var leaves = (await Api.ItemsAsync("product-classifications?leafOnly=true&activeOnly=true")).Strings("name").ToList();
        leaves.ShouldBe(["A1", "A1", "Loại C"], "mục gốc có con không là lá (NSCH-AC-04.10); mục gốc không con là lá");

        var all = await Api.ItemsAsync("product-classifications");
        all.Count.ShouldBe(5);
        all[0].GetProperty("level").GetInt32().ShouldBe(1);
        all[1].GetProperty("parentName").GetString().ShouldBe("Loại A");
    }

    [Fact]
    public async Task AUsedClassification_CannotBeDeleted_AnUnusedOneCan_AndAnInactiveOrNonLeafOneCannotBeChosen()
    {
        await ConfigureAsync(trackByGrade: true);
        var warehouse = await WarehouseAsync("Kho 1");
        var product = await ProductAsync();
        var parent = await ClassificationAsync("Loại 1");
        var used = await ClassificationAsync("Hạng A", parent);
        var spare = await ClassificationAsync("Hạng B", parent);
        var inactive = await ClassificationAsync("Hạng C", parent, isActive: false);
        await StockInAsync(warehouse, product, 10, grade: used);

        var inUse = await Api.DeleteAsync($"product-classifications/{used}");
        inUse.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, inUse.Describe());
        inUse.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCT_CLASSIFICATION.IN_USE");
        (await Api.DeleteAsync($"product-classifications/{parent}")).ErrorCode.ShouldBe("NONGNGHIEP.PRODUCT_CLASSIFICATION.IN_USE", "cây con đã dùng thì cả cây không xoá");

        (await Api.DeleteAsync($"product-classifications/{spare}")).Status.ShouldBe(HttpStatusCode.OK, "NSCH-AC-04.6");

        var notLeaf = await Api.PostAsync("produce-receipts", Doc("OTHER_IN", warehouse, null, "AGENT", null, null, NsLine(product, 1, grade: parent)));
        notLeaf.FieldCodes("Lines[0].GradeId").ShouldContain("NONGNGHIEP.STOCK.GRADE_NOT_LEAF");
        var notActive = await Api.PostAsync("produce-receipts", Doc("OTHER_IN", warehouse, null, "AGENT", null, null, NsLine(product, 1, grade: inactive)));
        notActive.FieldCodes("Lines[0].GradeId").ShouldContain("NONGNGHIEP.STOCK.GRADE_INACTIVE");
        var missing = await Api.PostAsync("produce-receipts", Doc("OTHER_IN", warehouse, null, "AGENT", null, null, NsLine(product, 1, grade: Guid.NewGuid())));
        missing.FieldCodes("Lines[0].GradeId").ShouldContain("NONGNGHIEP.STOCK.GRADE_NOT_FOUND");
    }

    [Fact]
    public async Task ClassificationRequired_WhenTheSwitchIsOn_EmptyCatalogHasItsOwnCode_AndTheSwitchOffIgnoresTheValue()
    {
        await ConfigureAsync();
        var warehouse = await WarehouseAsync("Kho 1");
        var product = await ProductAsync();
        var leaf = await ClassificationAsync("Loại 1");

        await ConfigureAsync(trackByGrade: false);
        var ignored = await SaveAsync("produce-receipts", Doc("OTHER_IN", warehouse, null, "AGENT", null, null, NsLine(product, 5, grade: leaf)));
        (await Api.GetAsync($"produce-receipts/{ignored.Id}")).Data.GetProperty("lines")[0].GetProperty("gradeId").ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null, "NSCH-AC-03.3: công tắc tắt thì bỏ giá trị gửi lên");

        await ConfigureAsync(trackByGrade: true);
        var required = await Api.PostAsync("produce-receipts", Doc("OTHER_IN", warehouse, null, "AGENT", null, null, NsLine(product, 5)));
        required.Status.ShouldBe(HttpStatusCode.BadRequest, required.Describe());
        required.FieldCodes("Lines[0].GradeId").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.CLASSIFICATION_REQUIRED");

        (await Api.DeleteAsync($"product-classifications/{leaf}")).Status.ShouldBe(HttpStatusCode.OK);
        var empty = await Api.PostAsync("produce-receipts", Doc("OTHER_IN", warehouse, null, "AGENT", null, null, NsLine(product, 5)));
        empty.FieldCodes("Lines[0].GradeId").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.CLASSIFICATION_EMPTY");
    }

    [Fact]
    public async Task TheSameLotWithTwoClassifications_IsTwoBalanceRows_AndAnIssueDrawsOnlyFromTheChosenOne()
    {
        await ConfigureAsync(trackByGrade: true, trackByLot: true);
        var warehouse = await WarehouseAsync("Kho 1");
        var product = await ProductAsync();
        var grade1 = await ClassificationAsync("Loại 1");
        var grade2 = await ClassificationAsync("Loại 2");
        await StockInAsync(warehouse, product, 100, "L01", grade1);
        await StockInAsync(warehouse, product, 40, "L01", grade2);

        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.stock_balance WHERE warehouse_id = @w", new NpgsqlParameter("w", warehouse))).ShouldBe(2, "NSNK-AC-01.5a");
        (await BalanceAsync(warehouse, product, grade1)).ShouldBe(100m);
        (await BalanceAsync(warehouse, product, grade2)).ShouldBe(40m);

        var over = await Api.PostAsync("produce-issues", Doc("USE_UP", warehouse, null, null, null, null, NsLine(product, 60, "L01", grade: grade2)));
        over.Status.ShouldBe(HttpStatusCode.BadRequest, over.Describe());
        over.FieldCodes("Lines[0].Quantity").ShouldContain("NONGNGHIEP.STOCK.INSUFFICIENT");

        var issue = await SaveAsync("produce-issues", Doc("USE_UP", warehouse, null, null, null, null, NsLine(product, 30, "L01", grade: grade1)));
        await PostedAsync("produce-issues", issue.Id);
        (await BalanceAsync(warehouse, product, grade1)).ShouldBe(70m);
        (await BalanceAsync(warehouse, product, grade2)).ShouldBe(40m);

        var balances = await Api.GetAsync($"produce-warehouses/{warehouse}/balances?gradeId={grade2}");
        balances.Data.EnumerateArray().Count().ShouldBe(1);
        balances.Data[0].GetProperty("gradeName").GetString().ShouldBe("Loại 2");
    }

    // ---- Phiếu nhập, phiếu xuất ------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task AReceipt_NeedsASourceParty_ExpiryWhenTheSwitchIsOn_AndOnlyHandTypesCanBeCreated()
    {
        await ConfigureAsync(trackExpiry: true);
        var warehouse = await WarehouseAsync("Kho 1");
        var product = await ProductAsync();

        var noParty = await Api.PostAsync("produce-receipts", Doc("OTHER_IN", warehouse, null, null, null, null, NsLine(product, 5, expiry: Iso(Today.AddDays(30)))));
        noParty.Status.ShouldBe(HttpStatusCode.BadRequest, noParty.Describe());
        noParty.FieldCodes("SourceParty").ShouldContain("CORE.VALIDATION.REQUIRED");

        var noExpiry = await Api.PostAsync("produce-receipts", Doc("OTHER_IN", warehouse, null, "AGENT", null, null, NsLine(product, 5)));
        noExpiry.FieldCodes("Lines[0].ExpiryDate").ShouldContain("CORE.VALIDATION.REQUIRED");

        foreach (var system in new[] { "TRANSFER_IN", "STOCKTAKE_IN", "HARVEST_IN", "FROM_GROUP" })
        {
            var reply = await Api.PostAsync("produce-receipts", Doc(system, warehouse, null, "AGENT", null, null, NsLine(product, 5, expiry: Iso(Today.AddDays(30)))));
            reply.FieldCodes("BusinessType").ShouldContain("CORE.VALIDATION.FORMAT", system);
        }

        var good = await SaveAsync("produce-receipts", Doc("REINSTATE", warehouse, null, "LINKED_HOUSEHOLD", null, null, NsLine(product, 5, expiry: Iso(Today.AddDays(30)))));
        var detail = (await Api.GetAsync($"produce-receipts/{good.Id}")).Data;
        detail.GetProperty("sourceParty").GetString().ShouldBe("LINKED_HOUSEHOLD");
        detail.GetProperty("warehouseId").GetGuid().ShouldBe(warehouse);
        detail.GetProperty("totalQuantity").GetDecimal().ShouldBe(5m);
        detail.GetProperty("itemKind").GetString().ShouldBe("PRODUCE");
    }

    [Fact]
    public async Task AnIssue_DisposalNeedsAReasonPerLine_OtherTypesDropIt_AndSystemTypesCannotBeCreated()
    {
        await ConfigureAsync();
        var warehouse = await WarehouseAsync("Kho 1");
        var product = await ProductAsync();
        await StockInAsync(warehouse, product, 100);

        var noReason = await Api.PostAsync("produce-issues", Doc("DISPOSAL", warehouse, null, null, null, null, NsLine(product, 5)));
        noReason.Status.ShouldBe(HttpStatusCode.BadRequest, noReason.Describe());
        noReason.FieldCodes("Lines[0].Reason").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.WASTE_REASON_REQUIRED");

        var disposal = await SaveAsync("produce-issues", Doc("DISPOSAL", warehouse, null, null, null, null, NsLine(product, 5, reason: "Héo úa")));
        (await Api.GetAsync($"produce-issues/{disposal.Id}")).Data.GetProperty("lines")[0].GetProperty("reason").GetString().ShouldBe("Héo úa");

        var useUp = await SaveAsync("produce-issues", Doc("USE_UP", warehouse, null, null, null, null, NsLine(product, 5, reason: "Làm mẫu")));
        (await Api.GetAsync($"produce-issues/{useUp.Id}")).Data.GetProperty("lines")[0].GetProperty("reason").ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null, "NSXK-AC-01.3");

        foreach (var system in new[] { "PURCHASE_OUT", "TO_DNLK", "TRANSFER_OUT", "STOCKTAKE_OUT" })
        {
            var reply = await Api.PostAsync("produce-issues", Doc(system, warehouse, null, null, null, null, NsLine(product, 5)));
            reply.FieldCodes("BusinessType").ShouldContain("CORE.VALIDATION.FORMAT", system);
        }

        await PostedAsync("produce-issues", disposal.Id);
        (await BalanceAsync(warehouse, product)).ShouldBe(95m);
    }

    // ---- Nhập thu mua -----------------------------------------------------------------------------------------------------------------------------

    private async Task<(Guid Order, Guid Product, Guid Warehouse)> CompletedPurchaseAsync(decimal quantity = 120m)
    {
        await ConfigureAsync();
        var world = await Host.WorldAsync(Api, "T");
        var season = await Api.RunningPastSeasonAsync(world, "Mùa vụ thu mua", mainProductId: world.ProductId);
        var created = await Api.PostAsync("purchase-orders", new
        {
            seasonId = season,
            householdId = world.Household1,
            harvestRound = 1,
            name = "Thu mua đợt 1",
            quantity,
            unitPrice = 8500m,
            debtAmount = 0m,
            expiryDate = "2099-12-31",
        });
        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        var version = await Api.VersionOfAsync($"purchase-orders/{created.CreatedId}");
        (await Api.PostAsync($"purchase-orders/{created.CreatedId}/complete", new { version })).Status.ShouldBe(HttpStatusCode.OK);
        return (created.CreatedId, world.ProductId, await WarehouseAsync("Kho thu mua"));
    }

    [Fact]
    public async Task APurchaseReceipt_TakesACompletedPurchaseOrderAsSource_NeverMoreThanItsQuantity_AndADraftOrderIsNotAChoice()
    {
        var (order, product, warehouse) = await CompletedPurchaseAsync(120m);

        var sources = await Api.GetAsync("produce-receipts/purchase-sources");
        sources.Status.ShouldBe(HttpStatusCode.OK, sources.Describe());
        var listed = sources.Data.GetProperty("items").EnumerateArray().Single(i => i.GetProperty("id").GetGuid() == order);
        listed.GetProperty("lines")[0].GetProperty("agriProductId").GetGuid().ShouldBe(product);
        listed.GetProperty("lines")[0].GetProperty("remainingQuantity").GetDecimal().ShouldBe(120m);

        var tooMuch = await Api.PostAsync("produce-receipts", Doc("PURCHASE_IN", warehouse, null, null, "PURCHASE_ORDER", order, NsLine(product, 130)));
        tooMuch.Status.ShouldBe(HttpStatusCode.BadRequest, tooMuch.Describe());
        tooMuch.FieldCodes("Lines[0].Quantity").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.SOURCE_QUANTITY_EXCEEDED");
        tooMuch.FieldParam("Lines[0].Quantity", "Remaining").ShouldBe("120");

        var noSource = await Api.PostAsync("produce-receipts", Doc("PURCHASE_IN", warehouse, null, null, null, null, NsLine(product, 10)));
        noSource.FieldCodes("OriginId").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.SOURCE_REQUIRED");
        var unknown = await Api.PostAsync("produce-receipts", Doc("PURCHASE_IN", warehouse, null, null, "PURCHASE_ORDER", Guid.NewGuid(), NsLine(product, 10)));
        unknown.FieldCodes("OriginId").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.SOURCE_NOT_FOUND");

        var first = await SaveAsync("produce-receipts", Doc("PURCHASE_IN", warehouse, null, null, "PURCHASE_ORDER", order, NsLine(product, 100)));
        var detail = (await Api.GetAsync($"produce-receipts/{first.Id}")).Data;
        detail.GetProperty("originType").GetString().ShouldBe("PURCHASE_ORDER");
        detail.GetProperty("sourceParty").GetString().ShouldBe("LINKED_HOUSEHOLD", "mặc định nông hộ liên kết khi vắng");

        var second = await Api.PostAsync("produce-receipts", Doc("PURCHASE_IN", warehouse, null, null, "PURCHASE_ORDER", order, NsLine(product, 30)));
        second.FieldCodes("Lines[0].Quantity").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.SOURCE_QUANTITY_EXCEEDED");
        second.FieldParam("Lines[0].Quantity", "Remaining").ShouldBe("20", "NSNK-TB-02: nêu số còn nhập được");
        (await SaveAsync("produce-receipts", Doc("PURCHASE_IN", warehouse, null, null, "PURCHASE_ORDER", order, NsLine(product, 20)))).Id.ShouldNotBe(Guid.Empty);

        (await Api.GetAsync("produce-receipts/purchase-sources")).Data.GetProperty("items").EnumerateArray().Any(i => i.GetProperty("id").GetGuid() == order)
            .ShouldBeFalse("đã lập đủ số lượng thì không còn là nguồn");
    }

    [Fact]
    public async Task ADraftPurchaseOrder_CannotBeChosenAsSource()
    {
        await ConfigureAsync();
        var world = await Host.WorldAsync(Api, "D");
        var season = await Api.RunningPastSeasonAsync(world, "Mùa vụ nháp", mainProductId: world.ProductId);
        var draft = await Api.PostAsync("purchase-orders", new { seasonId = season, householdId = world.Household1, harvestRound = 1, name = "Nháp", quantity = 50m, unitPrice = 8500m, debtAmount = 0m, expiryDate = "2099-12-31" });
        draft.Status.ShouldBe(HttpStatusCode.Created, draft.Describe());
        var warehouse = await WarehouseAsync("Kho 1");

        var reply = await Api.PostAsync("produce-receipts", Doc("PURCHASE_IN", warehouse, null, null, "PURCHASE_ORDER", draft.CreatedId, NsLine(world.ProductId, 10)));

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.FieldCodes("OriginId").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.SOURCE_NOT_COMPLETED", "NSNK-AC-02.4");
        (await Api.GetAsync("produce-receipts/purchase-sources")).Data.GetProperty("items").GetArrayLength().ShouldBe(0);
    }

    // ---- Điều chuyển hai bước, kho nhận duyệt -------------------------------------------------------------------------------------------------

    private async Task<(Guid From, Guid To, Guid Product, NongNghiepApi Receiver, Guid ReceiverId)> TwoPhysicalWarehousesAsync(decimal stock = 100m)
    {
        await ConfigureAsync("PHYSICAL");
        var receiver = await Host.LoginWithPermissionsAndIdAsync("thukho.nhan", "nong-nghiep.produce-receipts.read", "nong-nghiep.produce-receipts.receive-approve");
        var from = await WarehouseAsync("Kho A", physical: true);
        var to = await WarehouseAsync("Kho B", physical: true, responsible: receiver.UserId);
        var product = await ProductAsync();
        await StockInAsync(from, product, stock);
        return (from, to, product, receiver.Api, receiver.UserId);
    }

    [Fact]
    public async Task TransferAvailability_NeedsAPhysicalCompanyWarehouseAndTwoActivePhysicalWarehouses()
    {
        await ConfigureAsync("VIRTUAL");
        var virtual1 = await WarehouseAsync("Kho ảo 1");
        var virtual2 = await WarehouseAsync("Kho ảo 2");
        (await Api.GetAsync("produce-transfers/availability")).Data.GetProperty("available").GetBoolean().ShouldBeFalse("NSDC-AC-03.4: kho công ty là kho ảo");

        await ConfigureAsync("PHYSICAL", allowNegative: true);
        var a = await WarehouseAsync("Kho A", physical: true);
        var product = await ProductAsync();
        var one = (await Api.GetAsync("produce-transfers/availability")).Data;
        one.GetProperty("activePhysicalWarehouseCount").GetInt32().ShouldBe(1);
        one.GetProperty("minRequiredWarehouses").GetInt32().ShouldBe(2);
        one.GetProperty("available").GetBoolean().ShouldBeFalse("NSDC-AC-03.2");

        var virtualPair = await Api.PostAsync("produce-transfers", Doc(null, virtual1, virtual2, null, null, null, NsLine(product, 1)));
        virtualPair.Status.ShouldBe(HttpStatusCode.BadRequest, virtualPair.Describe());
        virtualPair.FieldCodes("Lines[0].WarehouseId").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.WAREHOUSE_NOT_PHYSICAL");

        var b = await WarehouseAsync("Kho B", physical: true);
        (await Api.GetAsync("produce-transfers/availability")).Data.GetProperty("available").GetBoolean().ShouldBeTrue("NSDC-AC-03.3");
        var draft = await SaveAsync("produce-transfers", Doc(null, a, b, null, null, null, NsLine(product, 1)));

        // Điều kiện mất (kho công ty đổi sang ảo) sau khi đã có phiếu nháp: phiếu vẫn xem được, nhưng lập mới và Điều chuyển đều bị chặn.
        await ConfigureAsync("VIRTUAL", allowNegative: true);
        var gone = (await Api.GetAsync("produce-transfers/availability")).Data;
        gone.GetProperty("available").GetBoolean().ShouldBeFalse();
        gone.GetProperty("companyWarehouseType").GetString().ShouldBe("VIRTUAL");
        var blockedNew = await Api.PostAsync("produce-transfers", Doc(null, a, b, null, null, null, NsLine(product, 1)));
        blockedNew.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, blockedNew.Describe());
        blockedNew.ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.TRANSFER_NOT_AVAILABLE");
        var blockedPost = await Api.PostDocumentAsync("produce-transfers", draft.Id);
        blockedPost.ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.TRANSFER_NOT_AVAILABLE");
        (await Api.GetAsync($"produce-transfers/{draft.Id}")).Status.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task ATransfer_DebitsTheSourceAtOnce_LeavesTheReceiptPending_AndOnlyTheResponsibleUserOrAnAdminApproves()
    {
        var (from, to, product, receiver, receiverId) = await TwoPhysicalWarehousesAsync();
        var transfer = await SaveAsync("produce-transfers", Doc(null, from, to, null, null, null, NsLine(product, 30)));
        (await BalanceAsync(from, product)).ShouldBe(100m, "NSDC-AC-01.1: Lưu không đổi tồn");

        var posted = await Api.PostDocumentAsync("produce-transfers", transfer.Id);
        posted.Status.ShouldBe(HttpStatusCode.OK, posted.Describe());
        (await BalanceAsync(from, product)).ShouldBe(70m, "NSDC-AC-01.2: kho xuất trừ ngay");
        (await BalanceAsync(to, product)).ShouldBe(0m, "NSDC-AC-01.5: kho nhận CHƯA tăng");

        var generated = posted.Data.GetProperty("generatedDocuments").EnumerateArray().ToList();
        generated.Single(g => g.GetProperty("docType").GetString() == "ISSUE").GetProperty("status").GetString().ShouldBe("POSTED");
        var receiptId = generated.Single(g => g.GetProperty("docType").GetString() == "RECEIPT").GetProperty("id").GetGuid();

        var receipt = (await Api.GetAsync($"produce-receipts/{receiptId}")).Data;
        receipt.GetProperty("status").GetString().ShouldBe("PENDING_RECEIPT");
        receipt.GetProperty("businessType").GetString().ShouldBe("TRANSFER_IN");
        receipt.GetProperty("warehouseResponsibleUserId").GetGuid().ShouldBe(receiverId);
        receipt.GetProperty("isReceiveResponsible").GetBoolean().ShouldBeTrue("admin có cờ bypass nên thấy mình là người duyệt được");

        var asReceiver = (await receiver.GetAsync($"produce-receipts/{receiptId}")).Data;
        asReceiver.GetProperty("isReceiveResponsible").GetBoolean().ShouldBeTrue("NSNK-AC-03.7: người phụ trách kho nhận");

        var edit = await Api.PutAsync($"produce-receipts/{receiptId}", Doc("OTHER_IN", to, null, "AGENT", null, null, NsLine(product, 1)));
        edit.Status.ShouldBe(HttpStatusCode.Conflict, "NSNK-AC-03.6: phiếu chờ duyệt không sửa");
        (await Api.PostDocumentAsync("produce-receipts", receiptId)).Status.ShouldBe(HttpStatusCode.Conflict);

        var approved = await receiver.PostAsync($"produce-receipts/{receiptId}/approve");
        approved.Status.ShouldBe(HttpStatusCode.OK, approved.Describe());
        (await BalanceAsync(to, product)).ShouldBe(30m, "NSNK-AC-03.1");
        (await Api.GetAsync($"produce-receipts/{receiptId}")).Data.GetProperty("status").GetString().ShouldBe("POSTED");

        var again = await receiver.PostAsync($"produce-receipts/{receiptId}/approve");
        again.Status.ShouldBe(HttpStatusCode.Conflict);
        again.ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");
        (await BalanceAsync(to, product)).ShouldBe(30m, "duyệt lần hai không cộng tồn lần nữa");
    }

    // ADR-0184 quyết định 4: điều chuyển nông sản có khối tệp như điều chuyển vật tư — purpose riêng, đọc bằng khoá đọc điều chuyển nông sản; phiếu nhập TRANSFER_IN hệ thống sinh kèm không có tệp.
    [Fact]
    public async Task AProduceTransfer_AttachesFilesWithItsOwnPurpose_ReadsThemByTheTransferKey_AndTheGeneratedReceiptHasNone()
    {
        var (from, to, product, receiver, _) = await TwoPhysicalWarehousesAsync();
        var pdf = System.Text.Encoding.ASCII.GetBytes("%PDF-1.4\n1 0 obj\n<< /Marker (dieu-chuyen) >>\nendobj\n%%EOF\n");

        var wrong = await Api.UploadFileAsync(pdf, "sai.pdf", "nong-nghiep-produce-issue");
        wrong.Status.ShouldBe(HttpStatusCode.OK, wrong.Describe());
        object Body(params Guid[] files) => new { docDate = Iso(Today), warehouseId = from, counterWarehouseId = to, lines = new[] { NsLine(product, 30) }, attachmentIds = files };
        var mismatch = await Api.PostAsync("produce-transfers", Body(wrong.Data.GetProperty("id").GetGuid()));
        mismatch.Status.ShouldBe(HttpStatusCode.BadRequest, mismatch.Describe());
        mismatch.FieldCodes("AttachmentIds[0]").ShouldBe(["NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH"]);

        var upload = await Api.UploadFileAsync(pdf, "dieu-chuyen.pdf", "nong-nghiep-produce-transfer");
        upload.Status.ShouldBe(HttpStatusCode.OK, upload.Describe());
        var file = upload.Data.GetProperty("id").GetGuid();
        var (id, _) = await SaveAsync("produce-transfers", Body(file));

        var detail = (await Api.GetAsync($"produce-transfers/{id}")).Data;
        detail.GetProperty("attachments").EnumerateArray().Select(a => a.GetProperty("id").GetGuid()).ShouldBe([file]);
        (await Host.Db.QueryAsync(
            "SELECT owner_table, owner_id FROM core.file WHERE id = @id",
            r => (r.GetString(0), r.GetGuid(1)),
            new NpgsqlParameter("id", file))).Single().ShouldBe(("nong_nghiep.stock_document", id));

        (await Api.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.OK);
        var reader = await Host.LoginWithPermissionsAsync("nong.dc", "nong-nghiep.produce-transfers.read");
        (await reader.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.OK, "khoá đọc điều chuyển nông sản đủ để tải tệp");
        var denied = await receiver.DownloadFileAsync(file);
        denied.Status.ShouldBe(HttpStatusCode.NotFound, "chỉ có khoá phiếu nhập thì không đọc được tệp của phiếu điều chuyển (ADR-0184 *Tiêu cực*)");
        denied.ErrorCode.ShouldBe("CORE.FILE.NOT_FOUND");

        var posted = await Api.PostDocumentAsync("produce-transfers", id);
        posted.Status.ShouldBe(HttpStatusCode.OK, posted.Describe());
        var receiptId = posted.Data.GetProperty("generatedDocuments").EnumerateArray().Single(g => g.GetProperty("docType").GetString() == "RECEIPT").GetProperty("id").GetGuid();
        (await Api.GetAsync($"produce-receipts/{receiptId}")).Data.GetProperty("attachments").GetArrayLength().ShouldBe(0, "phiếu hệ thống sinh kèm luôn không tệp");
    }

    [Fact]
    public async Task AUserWhoIsNotTheResponsiblePerson_CannotApproveThatWarehouse_ButAnAdminCanApproveAny()
    {
        var (from, to, product, receiver, _) = await TwoPhysicalWarehousesAsync();
        var other = await Host.LoginWithPermissionsAndIdAsync("thukho.khac", "nong-nghiep.produce-receipts.read", "nong-nghiep.produce-receipts.receive-approve");
        var transfer = await SaveAsync("produce-transfers", Doc(null, from, to, null, null, null, NsLine(product, 30)));
        var receiptId = (await Api.PostDocumentAsync("produce-transfers", transfer.Id)).Data.GetProperty("generatedDocuments").EnumerateArray()
            .Single(g => g.GetProperty("docType").GetString() == "RECEIPT").GetProperty("id").GetGuid();

        var denied = await other.Api.PostAsync($"produce-receipts/{receiptId}/approve");
        denied.Status.ShouldBe(HttpStatusCode.Forbidden, denied.Describe());
        denied.ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_ASSIGNED");
        (await other.Api.GetAsync($"produce-receipts/{receiptId}")).Data.GetProperty("isReceiveResponsible").GetBoolean().ShouldBeFalse();
        (await BalanceAsync(to, product)).ShouldBe(0m);

        // NSNK-AC-03.9: đổi người phụ trách khi phiếu đang chờ — chỉ người phụ trách HIỆN TẠI duyệt được.
        var version = await Api.VersionOfAsync($"produce-warehouses/{to}");
        var changed = await Api.PutAsync(
            $"produce-warehouses/{to}",
            new { name = "Kho B", provinceCode = Province, wardCode = Ward, addressDetail = "Ấp Trong", responsibleUserId = other.UserId, areaM2 = 100m, capacityTons = 50m, isActive = true, version });
        changed.Status.ShouldBe(HttpStatusCode.OK, changed.Describe());
        (await receiver.PostAsync($"produce-receipts/{receiptId}/approve")).ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_ASSIGNED");

        (await Api.PostAsync($"produce-receipts/{receiptId}/approve")).Status.ShouldBe(HttpStatusCode.OK, "quản trị đơn vị duyệt mọi kho (NSNK-AC-03.8)");
        (await BalanceAsync(to, product)).ShouldBe(30m);
    }

    [Fact]
    public async Task RejectingAPendingReceipt_NeedsAReason_ReturnsTheGoodsToTheSourceWarehouse_AndMarksItRejected()
    {
        var (from, to, product, receiver, _) = await TwoPhysicalWarehousesAsync();
        var transfer = await SaveAsync("produce-transfers", Doc(null, from, to, null, null, null, NsLine(product, 30)));
        var receiptId = (await Api.PostDocumentAsync("produce-transfers", transfer.Id)).Data.GetProperty("generatedDocuments").EnumerateArray()
            .Single(g => g.GetProperty("docType").GetString() == "RECEIPT").GetProperty("id").GetGuid();

        var noReason = await receiver.PostAsync($"produce-receipts/{receiptId}/reject", new { reason = " " });
        noReason.Status.ShouldBe(HttpStatusCode.BadRequest, noReason.Describe());
        noReason.FieldCodes("Reason").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.REJECT_REASON_REQUIRED");

        var rejected = await receiver.PostAsync($"produce-receipts/{receiptId}/reject", new { reason = "Hàng dập nát" });
        rejected.Status.ShouldBe(HttpStatusCode.OK, rejected.Describe());
        (await BalanceAsync(from, product)).ShouldBe(100m, "NSNK-AC-03.4: hàng về lại kho xuất");
        (await BalanceAsync(to, product)).ShouldBe(0m);

        var detail = (await Api.GetAsync($"produce-receipts/{receiptId}")).Data;
        detail.GetProperty("status").GetString().ShouldBe("REJECTED");
        detail.GetProperty("rejectReason").GetString().ShouldBe("Hàng dập nát");
        detail.GetProperty("isReceiveResponsible").GetBoolean().ShouldBeFalse("hết chờ duyệt thì không còn cờ");
        var back = detail.GetProperty("generatedDocuments").EnumerateArray().Single();
        back.GetProperty("status").GetString().ShouldBe("POSTED");

        (await Api.GetAsync($"produce-receipts?status=REJECTED")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1);
        (await receiver.PostAsync($"produce-receipts/{receiptId}/approve")).ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_PENDING");

        (await Host.Db.CountAsync(
            """
            SELECT count(*) FROM nong_nghiep.stock_balance b WHERE b.quantity <> COALESCE((SELECT sum(e.quantity_delta) FROM nong_nghiep.stock_ledger_entry e
              WHERE e.warehouse_id = b.warehouse_id AND e.item_id = b.item_id AND e.grade_id IS NOT DISTINCT FROM b.grade_id), 0)
            """)).ShouldBe(0, "tồn là bản chiếu của sổ biến động");
    }

    [Fact]
    public async Task TwoApprovalsAtOnce_AddStockExactlyOnce()
    {
        var (from, to, product, receiver, _) = await TwoPhysicalWarehousesAsync();
        var transfer = await SaveAsync("produce-transfers", Doc(null, from, to, null, null, null, NsLine(product, 30)));
        var receiptId = (await Api.PostDocumentAsync("produce-transfers", transfer.Id)).Data.GetProperty("generatedDocuments").EnumerateArray()
            .Single(g => g.GetProperty("docType").GetString() == "RECEIPT").GetProperty("id").GetGuid();

        var replies = await Task.WhenAll(Enumerable.Range(0, 4).Select(_ => receiver.PostAsync($"produce-receipts/{receiptId}/approve")));

        replies.Count(r => r.Status == HttpStatusCode.OK).ShouldBe(1, string.Join(" | ", replies.Select(r => r.Describe())));
        (await BalanceAsync(to, product)).ShouldBe(30m);
    }

    // ---- Kiểm kê, tồn đầu kỳ có phân loại ------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task AStocktake_CountsPerClassification_AndTheGeneratedDocumentsCarryTheClassification()
    {
        await ConfigureAsync("PHYSICAL", trackByGrade: true);
        var warehouse = await WarehouseAsync("Kho 1", physical: true);
        var product = await ProductAsync();
        var grade1 = await ClassificationAsync("Loại 1");
        var grade2 = await ClassificationAsync("Loại 2");
        await StockInAsync(warehouse, product, 200, grade: grade1);
        await StockInAsync(warehouse, product, 50, grade: grade2);

        var book = await Api.GetAsync($"produce-stocktakes/book-data?warehouseId={warehouse}");
        book.Data.GetArrayLength().ShouldBe(2, "NSKK-AC-01.4: mỗi (sản phẩm, lô, phân loại) một dòng");
        book.Data.EnumerateArray().Select(l => l.GetProperty("gradeId").GetGuid()).ShouldBe([grade1, grade2], ignoreOrder: true);

        object Row(Guid grade, decimal book, decimal actual, string? reason) => new { itemId = product, gradeId = grade, bookQuantity = book, actualQuantity = actual, reason };
        var noGrade = await Api.PostAsync("produce-stocktakes", new { warehouseId = warehouse, name = "Đợt 1", stocktakeAt = DateTimeOffset.UtcNow, lines = new object[] { new { itemId = product, bookQuantity = 200m, actualQuantity = 190m, reason = "Hao" } } });
        noGrade.FieldCodes("Lines[0].GradeId").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.CLASSIFICATION_REQUIRED");
        var noReason = await Api.PostAsync("produce-stocktakes", new { warehouseId = warehouse, name = "Đợt 1", stocktakeAt = DateTimeOffset.UtcNow, lines = new[] { Row(grade1, 200, 190, null) } });
        noReason.Status.ShouldBe(HttpStatusCode.BadRequest, noReason.Describe());

        var created = await Api.PostAsync("produce-stocktakes", new { warehouseId = warehouse, name = "Đợt 1", stocktakeAt = DateTimeOffset.UtcNow, lines = new[] { Row(grade1, 200, 190, "Hao hụt tự nhiên"), Row(grade2, 50, 50, null) } });
        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());

        var balanced = await Api.PostAsync($"produce-stocktakes/{created.CreatedId}/post");
        balanced.Status.ShouldBe(HttpStatusCode.OK, balanced.Describe());
        (await BalanceAsync(warehouse, product, grade1)).ShouldBe(190m);
        (await BalanceAsync(warehouse, product, grade2)).ShouldBe(50m);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.stock_document_line l JOIN nong_nghiep.stock_document d ON d.id = l.stock_document_id WHERE d.business_type = 'STOCKTAKE_OUT' AND l.grade_id = @g", new NpgsqlParameter("g", grade1))).ShouldBe(1);

        var detail = (await Api.GetAsync($"produce-stocktakes/{created.CreatedId}")).Data;
        detail.GetProperty("responsibleUserId").GetGuid().ShouldBe(AdminId, "người phụ trách của kho kiểm kê");
        detail.GetProperty("lines")[0].GetProperty("gradeName").GetString().ShouldBe("Loại 1");
    }

    [Fact]
    public async Task TheOpeningStock_RequiresTheClassificationToo_AndClosingItCreatesTheClassifiedBalance()
    {
        await ConfigureAsync(trackByGrade: true);
        var warehouse = await WarehouseAsync("Kho 1");
        var product = await ProductAsync();
        var grade = await ClassificationAsync("Loại 1");

        var missing = await Api.PostAsync("produce-opening-stocks", new { warehouseId = warehouse, fiscalYear = Today.Year, lines = new object[] { new { itemId = product, quantity = 80m } } });
        missing.Status.ShouldBe(HttpStatusCode.BadRequest, missing.Describe());
        missing.FieldCodes("Lines[0].GradeId").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.CLASSIFICATION_REQUIRED", "NSTK-AC-01.1");

        var created = await Api.PostAsync("produce-opening-stocks", new { warehouseId = warehouse, fiscalYear = Today.Year, lines = new object[] { new { itemId = product, gradeId = grade, quantity = 80m } } });
        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        (await Api.PostAsync($"produce-opening-stocks/{created.CreatedId}/close")).Status.ShouldBe(HttpStatusCode.OK);
        (await BalanceAsync(warehouse, product, grade)).ShouldBe(80m);
        (await Api.GetAsync($"produce-opening-stocks/{created.CreatedId}")).Data.GetProperty("lines")[0].GetProperty("gradeId").GetGuid().ShouldBe(grade);
    }

    // ---- VTCP-BR-06: phiếu xuất sinh từ yêu cầu cấp phát ------------------------------------------------------------------------------------------

    [Fact]
    public async Task ARequisitionIssue_OnlyAllowsWarehouseLotAndQuantityEdits_NoLineAddedRemovedOrReplaced()
    {
        await Api.ConfigureAsync();
        var (species, crop) = await Host.CropAsync("R");
        var group = await Host.ProductionGroupAsync("NSX-R", species, crop, "Nhóm R");
        var user = await Host.LoginWithPermissionsAndIdAsync("ho.yc", "nong-nghiep.material-requisitions.read", "nong-nghiep.material-requisitions.create");
        var household = await Host.HouseholdAsync(group, "NH-R", "Hộ R", userId: user.UserId);
        var item = await Host.ItemAsync("R1");
        var other = await Host.ItemAsync("R2");
        var warehouse = await Api.WarehouseAsync("Kho R");
        await Api.StockInAsync(warehouse, item, 50);

        var requisition = await user.Api.PostAsync("material-requisitions", new { householdId = (Guid?)null, lines = new[] { new { itemType = "FERTILIZER", itemId = item, quantity = 8m } } });
        requisition.Status.ShouldBe(HttpStatusCode.Created, requisition.Describe());
        var approved = await Api.PostAsync($"material-requisitions/{requisition.CreatedId}/approve");
        var issueId = approved.Data.GetProperty("issueDocumentId").GetGuid();
        var version = await Api.VersionOfAsync($"material-issues/{issueId}");

        var added = await Api.PutAsync($"material-issues/{issueId}", new { docDate = Iso(Today), lines = new[] { Line(warehouse, item, 8), Line(warehouse, item, 2) }, version });
        added.Status.ShouldBe(HttpStatusCode.BadRequest, added.Describe());
        added.FieldCodes("Lines").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.REQUISITION_LINES_FIXED");

        var removed = await Api.PutAsync($"material-issues/{issueId}", new { docDate = Iso(Today), lines = Array.Empty<object>(), version });
        removed.Status.ShouldBe(HttpStatusCode.BadRequest, removed.Describe());

        var swapped = await Api.PutAsync($"material-issues/{issueId}", new { docDate = Iso(Today), lines = new[] { Line(warehouse, other, 8) }, version });
        swapped.Status.ShouldBe(HttpStatusCode.BadRequest, swapped.Describe());
        swapped.FieldCodes("Lines[0].ItemId").ShouldContain("NONGNGHIEP.STOCK_DOCUMENT.REQUISITION_ITEM_FIXED");

        var ok = await Api.PutAsync($"material-issues/{issueId}", new { docDate = Iso(Today), lines = new[] { Line(warehouse, item, 6, null) }, version });
        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        await PostedAsync("material-issues", issueId);
        (await Host.StockAsync(warehouse, item)).ShouldBe(44m);

        var locked = await Api.PutAsync($"material-issues/{issueId}", new { docDate = Iso(Today), lines = new[] { Line(warehouse, item, 6) }, version = await Api.VersionOfAsync($"material-issues/{issueId}") });
        locked.ErrorCode.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED", "sau Ghi sổ khoá hẳn");
        household.ShouldNotBe(Guid.Empty);
    }
}
