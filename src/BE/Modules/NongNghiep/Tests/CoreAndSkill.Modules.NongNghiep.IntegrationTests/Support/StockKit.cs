using System.Globalization;
using System.Net;
using Npgsql;
using Shouldly;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// Dựng thân request, gieo dữ liệu và đọc tồn dùng chung cho test lõi chứng từ kho (pha 3, ADR-0180). Kho tạo ở chế độ kho ẢO (không cần địa chỉ, người phụ trách) — cấu hình `ConfigureAsync` đặt loại kho công ty là VIRTUAL.
internal static class StockKit
{
    public static string Iso(DateOnly date) => date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    public static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7));

    public static object ConfigBody(
        bool trackByLot = false,
        bool trackExpiry = false,
        bool trackBySeason = false,
        bool allowNegative = false,
        bool allowNegativeByLot = false,
        bool allowNegativeBySeason = false,
        bool resetEnabled = false,
        string resetPeriod = "MONTH",
        string version = "0")
        => new
        {
            companyWarehouseType = "VIRTUAL",
            warehouseCodeMode = "AUTO",
            warehouseCodePrefix = "KHO",
            warehouseCodeSeparator = "-",
            warehouseCodeDigits = 3,
            warehouseCodeMaxLength = 20,
            fiscalYearStartMonth = 1,
            fiscalYearStartDay = 1,
            allowNegativeStock = allowNegative,
            trackByLot,
            allowNegativeByLot,
            trackExpiry,
            expiryWarningDays = trackExpiry ? 30 : (int?)null,
            trackBySeason,
            allowNegativeBySeason,
            numbering = new
            {
                resetEnabled,
                resetPeriod = resetEnabled ? resetPeriod : null,
                cycleSeparator = resetEnabled ? string.Empty : null,
                yearFormat = resetEnabled ? "yyyy" : null,
                separator = string.Empty,
                digits = 3,
                maxLength = 20,
                items = new object[]
                {
                    new { docType = "RECEIPT", displayName = (string?)null, prefix = "PNK" },
                    new { docType = "ISSUE", displayName = (string?)null, prefix = "PXK" },
                    new { docType = "TRANSFER", displayName = (string?)null, prefix = "PDCK" },
                    new { docType = "STOCKTAKE", displayName = (string?)null, prefix = "PKK" },
                },
            },
            version,
        };

    public static async Task ConfigureAsync(
        this NongNghiepApi api,
        bool trackByLot = false,
        bool trackExpiry = false,
        bool trackBySeason = false,
        bool allowNegative = false,
        bool allowNegativeByLot = false,
        bool allowNegativeBySeason = false,
        bool resetEnabled = false)
    {
        var version = await api.VersionOfAsync("material-warehouse-config");
        var reply = await api.PutAsync(
            "material-warehouse-config",
            ConfigBody(trackByLot, trackExpiry, trackBySeason, allowNegative, allowNegativeByLot, allowNegativeBySeason, resetEnabled, version: version));
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
    }

    public static async Task<Guid> WarehouseAsync(this NongNghiepApi api, string name)
    {
        var reply = await api.PostAsync("material-warehouses", new { name, isActive = true });
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    // Một phân bón làm mặt hàng (đơn vị gốc kg).
    public static async Task<Guid> ItemAsync(this NongNghiepTestHost host, string suffix = "1")
    {
        var supplier = await host.SupplierAsync($"DNV-{suffix}");
        return await host.FertilizerAsync(supplier, $"PBK-{suffix}", $"Phân bón kho {suffix}");
    }

    public static object Line(Guid warehouse, Guid item, decimal quantity, string? lot = null, string? expiry = null, Guid? counter = null, Guid? season = null)
        => new
        {
            warehouseId = warehouse,
            counterWarehouseId = counter,
            itemType = "FERTILIZER",
            itemId = item,
            lotNo = lot,
            expiryDate = expiry,
            seasonId = season,
            quantity,
        };

    public static object ReceiptBody(DateOnly? date = null, string businessType = "OTHER_IN", params object[] lines)
        => new { businessType, docDate = Iso(date ?? Today), lines };

    public static object IssueBody(DateOnly? date = null, string businessType = "DISPOSAL", params object[] lines)
        => new { businessType, docDate = Iso(date ?? Today), lines };

    public static object TransferBody(DateOnly? date = null, params object[] lines)
        => new { docDate = Iso(date ?? Today), lines };

    public static async Task<(Guid Id, string DocNo)> SaveAsync(this NongNghiepApi api, string route, object body)
    {
        var reply = await api.PostAsync(route, body);
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return (reply.CreatedId, reply.Data.GetProperty("docNo").GetString()!);
    }

    public static Task<ApiReply> PostDocumentAsync(this NongNghiepApi api, string route, Guid id) => api.PostAsync($"{route}/{id}/post");

    // Lập rồi ghi sổ một phiếu nhập — tạo tồn nhanh cho ca test.
    public static async Task StockInAsync(this NongNghiepApi api, Guid warehouse, Guid item, decimal quantity, string? lot = null, string? expiry = null, DateOnly? date = null)
    {
        var (id, _) = await api.SaveAsync("material-receipts", ReceiptBody(date, "OTHER_IN", Line(warehouse, item, quantity, lot, expiry)));
        var posted = await api.PostDocumentAsync("material-receipts", id);
        posted.Status.ShouldBe(HttpStatusCode.OK, posted.Describe());
    }

    public static async Task<decimal> StockAsync(this NongNghiepTestHost host, Guid warehouse, Guid item, string? lot = null)
    {
        var rows = await host.Db.QueryAsync(
            "SELECT quantity FROM nong_nghiep.stock_balance WHERE warehouse_id = @w AND item_id = @i AND lot_no IS NOT DISTINCT FROM @l::varchar AND is_deleted = false",
            r => r.GetDecimal(0),
            new NpgsqlParameter("w", warehouse),
            new NpgsqlParameter("i", item),
            new NpgsqlParameter("l", (object?)lot ?? DBNull.Value));
        return rows.Count == 0 ? 0m : rows.Single();
    }

    public static async Task<long> LedgerCountAsync(this NongNghiepTestHost host, string where = "true", params NpgsqlParameter[] parameters)
        => await host.Db.CountAsync($"SELECT count(*) FROM nong_nghiep.stock_ledger_entry WHERE {where}", parameters);
}
