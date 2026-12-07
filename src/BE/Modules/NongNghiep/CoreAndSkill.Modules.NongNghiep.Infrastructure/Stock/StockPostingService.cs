using System.Globalization;
using System.Text.Json;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Stock;

// Thời hạn chờ khoá của module — cùng giá trị với Core (ADR-0180 quyết định 9). Core giữ giá trị ở `src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/LockTimeout.cs`, hằng `SetLockTimeoutSql`; đó là `internal`
// nên module giữ bản của mình; Core đổi giá trị thì đổi theo. Hết hạn chờ (55P03) thì request thành 500 và không thử lại.
internal static class StockLockTimeout
{
    public const string Sql = "SET LOCAL lock_timeout = '5s'";
}

// Dịch vụ GHI SỔ lõi — ADR-0180 quyết định 3. Mọi thao tác đổi tồn hay chốt năm là MỘT giao dịch (của TransactionBehavior, hay của ExecuteInTransactionAsync cho kết chuyển từng kho), thứ tự CỐ ĐỊNH:
//   1. SET LOCAL lock_timeout;
//   2. khoá dòng chứng từ gốc (FOR UPDATE, điều kiện đơn vị tường minh), rồi MỚI nạp bằng EF — nên người sau thấy trạng thái đã commit mới nhất;
//   3. kiểm không cần khoá kho;
//   4. khoá dòng mọi kho chạm tới theo id TĂNG DẦN (ORDER BY id FOR UPDATE);
//   5. kiểm năm đã chốt dưới khoá kho;
//   6. gộp dòng theo bộ chiều tồn (so TỔNG các dòng cùng lô);
//   7. nạp dòng tồn, kiểm âm kho theo ba công tắc và kiểm một lô một hạn;
//   8. đổi bảng tồn + ghi sổ biến động;
//   9. chứng từ sinh kèm tạo, cấp số, ghi sổ qua bước 5–8 cùng giao dịch;
//   10. đổi trạng thái, ghi nhật ký.
// Thứ tự khoá toàn module: dòng chứng từ → dòng kho theo id tăng dần → dòng đếm. Mọi lỗi nghiệp vụ trả Result thất bại — giao dịch quay lại cả khối. Không lối nào ghi `stock_balance` mà không ghi `stock_ledger_entry`.
internal sealed class StockPostingService(
    NongNghiepDbContext db,
    ITenantContext tenant,
    ICurrentUser user,
    TimeProvider time,
    IAuditTrail audit,
    IUnitOfWork uow,
    StockNumbering numbering,
    IWarehouseConfigStore configs,
    IStockLookup lookup,
    IUserLookupService users) : IStockPosting
{
    // Trạng thái dùng chung trong MỘT giao dịch: cấu hình và các dòng tồn đã nạp (theo dõi) — nhiều chứng từ sinh kèm cùng thấy một bản tồn.
    private sealed class PostingState(WarehouseConfig config)
    {
        public WarehouseConfig Config { get; } = config;

        public Dictionary<StockDimension, StockBalance> Balances { get; } = [];
    }

    // ---- Ghi sổ phiếu nhập, xuất, điều chuyển ------------------------------------------------------------------------------------------------------------------------------------------------------------

    public async Task<Result<PostedDocumentResult>> PostAsync(string itemKind, Guid documentId, string docType, CancellationToken ct)
    {
        var tenantId = await BeginAsync(ct);

        // Bước 2 — khoá dòng chứng từ gốc rồi nạp bằng EF (bộ lọc đơn vị, xoá mềm, phạm vi nông hộ).
        var locked = await db.Database
            .SqlQuery<Guid>($"SELECT id AS \"Value\" FROM nong_nghiep.stock_document WHERE tenant_id = {tenantId} AND id = {documentId} AND is_deleted = false FOR UPDATE")
            .ToListAsync(ct);
        if (locked.Count == 0)
            return Result.Failure<PostedDocumentResult>(StockDocumentErrors.NotFound);

        var document = await db.StockDocuments.Include(d => d.Lines).FirstOrDefaultAsync(d => d.Id == documentId && d.ItemKind == itemKind && d.DocType == docType, ct);
        if (document is null)
            return Result.Failure<PostedDocumentResult>(StockDocumentErrors.NotFound);

        // Bước 3 — kiểm không cần khoá kho.
        var editable = document.CheckEditable();
        if (editable.IsFailure)
            return Result.Failure<PostedDocumentResult>(editable.Error!);

        var lines = document.ActiveLines;
        if (lines.Count == 0)
            return Result.Failure<PostedDocumentResult>(StockDocumentDomainErrors.NoLines);

        if (lines.Any(l => l.WarehouseId is null))
            return Result.Failure<PostedDocumentResult>(StockDocumentErrors.WarehouseRequired);

        var isTransfer = document.DocType == StockDocTypes.Transfer;
        var warehouseIds = lines.SelectMany(l => new[] { l.WarehouseId, isTransfer ? l.CounterWarehouseId : null }).OfType<Guid>().Distinct().ToList();

        var itemCheck = await CheckItemsActiveAsync(itemKind, lines.Select(l => (l.ItemType, l.ItemId)).Distinct().ToList(), ct);
        if (itemCheck is not null)
            return Result.Failure<PostedDocumentResult>(itemCheck);

        // Bước 4 — khoá dòng kho theo id tăng dần.
        var warehouseCheck = await LockAndCheckWarehousesAsync(tenantId, itemKind, warehouseIds, ct);
        if (warehouseCheck is not null)
            return Result.Failure<PostedDocumentResult>(warehouseCheck);

        var config = (await configs.LoadAsync(itemKind, ct)).Config;
        var state = new PostingState(config);
        await LoadBalancesAsync(state, warehouseIds, lines.Select(l => l.ItemId).Distinct().ToList(), ct);

        // Bước 5 — năm đã chốt, đọc dưới khoá kho.
        if (await FindClosedYearAsync(itemKind, warehouseIds, config.FiscalYearOf(document.DocDate), ct) is { } closedYear)
            return Result.Failure<PostedDocumentResult>(PeriodClosed(document.DocDate, closedYear));

        // Điều chuyển nông sản (pha 5, NSDC-BR-04): chỉ giữa kho vật lý và cần đủ điều kiện lập — kiểm lại dưới khoá kho.
        var produceTransfer = isTransfer && itemKind == StockItemKinds.Produce;
        if (produceTransfer)
        {
            if (await ProduceTransferRules.CheckAvailabilityAsync(config, lookup, ct) is { } unavailable)
                return Result.Failure<PostedDocumentResult>(unavailable);

            var refs = await lookup.FindWarehousesAsync(itemKind, warehouseIds, ct);
            if (refs.Values.Any(w => w.WarehouseType != WarehouseTypes.Physical))
                return Result.Failure<PostedDocumentResult>(StockDocumentErrors.WarehouseNotPhysical);
        }

        var now = time.GetUtcNow();
        var generated = new List<GeneratedDocumentDto>();

        if (isTransfer)
        {
            // Điều chuyển một bước (P3-Q17): sinh phiếu xuất ở kho đi và phiếu nhập ở kho đến, cả hai POSTED, cùng giao dịch — hỏng phần nào thì cả khối quay lại (ca f).
            var issueLines = lines
                .Select(l => ToInput(l.WarehouseId, null, l, l.LotNo, l.ExpiryDate))
                .ToList();
            var receiptLines = lines
                .Select(l => ToInput(l.CounterWarehouseId, null, l, l.LotNo, state.Balances.TryGetValue(l.Dimension(l.WarehouseId!.Value), out var source) && source.ExpiryDate is { } e ? e : l.ExpiryDate))
                .ToList();

            var issueNo = await numbering.NextDocNoAsync(itemKind, NumberingDocTypes.Issue, ct);
            var issue = StockDocument.Create(
                itemKind, StockDocTypes.Issue, StockBusinessTypes.TransferOut, issueNo, document.DocDate, null, null, null, issueLines,
                isSystemGenerated: true, sourceDocumentId: document.Id, posted: true, postedBy: user.UserName, postedAt: now);
            if (issue.IsFailure)
                return Result.Failure<PostedDocumentResult>(issue.Error!);

            var receiptNo = await numbering.NextDocNoAsync(itemKind, NumberingDocTypes.Receipt, ct);
            // Kho nông sản: điều chuyển HAI bước (NSDC-BR-02) — phiếu nhập sinh kèm ở PENDING_RECEIPT, tồn kho nhận CHƯA tăng cho tới khi người phụ trách kho nhận duyệt.
            var receipt = StockDocument.Create(
                itemKind, StockDocTypes.Receipt, StockBusinessTypes.TransferIn, receiptNo, document.DocDate, null, null, null, receiptLines,
                isSystemGenerated: true, sourceDocumentId: document.Id, posted: !produceTransfer, postedBy: produceTransfer ? null : user.UserName, postedAt: produceTransfer ? null : now,
                pendingReceipt: produceTransfer);
            if (receipt.IsFailure)
                return Result.Failure<PostedDocumentResult>(receipt.Error!);

            db.StockDocuments.Add(issue.Value);
            db.StockDocuments.Add(receipt.Value);

            var issued = Apply(state, issue.Value, now);
            if (issued.IsFailure)
                return Result.Failure<PostedDocumentResult>(issued.Error!);

            if (!produceTransfer)
            {
                var received = Apply(state, receipt.Value, now);
                if (received.IsFailure)
                    return Result.Failure<PostedDocumentResult>(received.Error!);
            }

            generated.Add(new GeneratedDocumentDto(issue.Value.Id, StockDocTypes.Issue, issueNo, StockDocStatuses.Posted));
            generated.Add(new GeneratedDocumentDto(receipt.Value.Id, StockDocTypes.Receipt, receiptNo, receipt.Value.Status));
        }
        else
        {
            var applied = Apply(state, document, now);
            if (applied.IsFailure)
                return Result.Failure<PostedDocumentResult>(applied.Error!);
        }

        var marked = document.MarkPosted(now, user.UserName);
        if (marked.IsFailure)
            return Result.Failure<PostedDocumentResult>(marked.Error!);

        audit.Record(new AuditEntry(
            StockDocumentRules.PostedAction, "nong-nghiep.stock-document", document.Id.ToString(), document.DocNo,
            JsonSerializer.Serialize(new { docNo = document.DocNo, docType = document.DocType, lineCount = lines.Count })));

        return Result.Success(new PostedDocumentResult(document.Id, document.DocNo, lines.Count, now, generated));
    }

    // ---- Duyệt, từ chối phiếu nhập chờ duyệt kho nhận (kho nông sản, pha 5) ------------------------------------------------------------------------------------------------------------------------

    public async Task<Result<PostedDocumentResult>> ApproveReceiptAsync(string itemKind, Guid receiptId, CancellationToken ct)
    {
        var prepared = await PrepareReceiveAsync(itemKind, receiptId, [], ct);
        if (prepared.Error is not null)
            return Result.Failure<PostedDocumentResult>(prepared.Error);

        var (document, lines, warehouseIds, config) = prepared.Value!;
        var state = new PostingState(config);
        await LoadBalancesAsync(state, warehouseIds, lines.Select(l => l.ItemId).Distinct().ToList(), ct);

        if (await FindClosedYearAsync(itemKind, warehouseIds, config.FiscalYearOf(document.DocDate), ct) is { } closedYear)
            return Result.Failure<PostedDocumentResult>(PeriodClosed(document.DocDate, closedYear));

        var now = time.GetUtcNow();
        var applied = Apply(state, document, now);
        if (applied.IsFailure)
            return Result.Failure<PostedDocumentResult>(applied.Error!);

        var marked = document.MarkReceived(now, user.UserName);
        if (marked.IsFailure)
            return Result.Failure<PostedDocumentResult>(marked.Error!);

        audit.Record(new AuditEntry(
            StockDocumentRules.ReceivedAction, "nong-nghiep.stock-document", document.Id.ToString(), document.DocNo,
            JsonSerializer.Serialize(new { docNo = document.DocNo, docType = document.DocType, lineCount = lines.Count })));

        return Result.Success(new PostedDocumentResult(document.Id, document.DocNo, lines.Count, now, []));
    }

    public async Task<Result<PostedDocumentResult>> RejectReceiptAsync(string itemKind, Guid receiptId, string reason, CancellationToken ct)
    {
        // Phiếu điều chuyển nguồn (nếu có) cho biết kho xuất để hoàn hàng — đọc trước để khoá kho xuất cùng lượt khoá kho nhận, theo id tăng dần.
        var sourceId = await db.StockDocuments.AsNoTracking().Where(d => d.Id == receiptId && d.ItemKind == itemKind).Select(d => d.SourceDocumentId).FirstOrDefaultAsync(ct);
        StockDocument? transfer = sourceId is { } sid
            ? await db.StockDocuments.AsNoTracking().Include(d => d.Lines).FirstOrDefaultAsync(d => d.Id == sid && d.DocType == StockDocTypes.Transfer, ct)
            : null;
        var returnWarehouseIds = transfer?.ActiveLines.Select(l => l.WarehouseId).OfType<Guid>().Distinct().ToList() ?? [];

        var prepared = await PrepareReceiveAsync(itemKind, receiptId, returnWarehouseIds, ct);
        if (prepared.Error is not null)
            return Result.Failure<PostedDocumentResult>(prepared.Error);

        var (document, lines, warehouseIds, config) = prepared.Value!;
        var now = time.GetUtcNow();
        var generated = new List<GeneratedDocumentDto>();

        if (transfer is not null)
        {
            var transferLines = transfer.ActiveLines;
            if (transferLines.Count == lines.Count)
            {
                // Phiếu nhập sinh kèm giữ đúng thứ tự dòng của phiếu điều chuyển — hoàn hàng dòng nào về kho xuất của dòng đó.
                var returnLines = lines.Select((l, i) => ToInput(transferLines[i].WarehouseId, null, l, l.LotNo, l.ExpiryDate)).ToList();
                var allIds = warehouseIds.Concat(returnWarehouseIds).Distinct().ToList();

                var state = new PostingState(config);
                await LoadBalancesAsync(state, allIds, lines.Select(l => l.ItemId).Distinct().ToList(), ct);

                var returnDate = StockQueryHelpers.Today(time);
                if (await FindClosedYearAsync(itemKind, returnWarehouseIds, config.FiscalYearOf(returnDate), ct) is { } closedYear)
                    return Result.Failure<PostedDocumentResult>(PeriodClosed(returnDate, closedYear));

                var docNo = await numbering.NextDocNoAsync(itemKind, NumberingDocTypes.Receipt, ct);
                var created = StockDocument.Create(
                    itemKind, StockDocTypes.Receipt, StockBusinessTypes.TransferIn, docNo, returnDate, reason, null, null, returnLines,
                    isSystemGenerated: true, sourceDocumentId: document.Id, posted: true, postedBy: user.UserName, postedAt: now);
                if (created.IsFailure)
                    return Result.Failure<PostedDocumentResult>(created.Error!);

                db.StockDocuments.Add(created.Value);
                var applied = Apply(state, created.Value, now);
                if (applied.IsFailure)
                    return Result.Failure<PostedDocumentResult>(applied.Error!);

                generated.Add(new GeneratedDocumentDto(created.Value.Id, StockDocTypes.Receipt, docNo, StockDocStatuses.Posted));
            }
        }

        var rejected = document.Reject(reason, now, user.UserName);
        if (rejected.IsFailure)
            return Result.Failure<PostedDocumentResult>(rejected.Error!);

        audit.Record(new AuditEntry(
            StockDocumentRules.RejectedAction, "nong-nghiep.stock-document", document.Id.ToString(), document.DocNo,
            JsonSerializer.Serialize(new { docNo = document.DocNo, docType = document.DocType, lineCount = lines.Count, generatedCount = generated.Count })));

        return Result.Success(new PostedDocumentResult(document.Id, document.DocNo, lines.Count, now, generated));
    }

    private sealed record ReceiveContext(StockDocument Document, IReadOnlyList<StockDocumentLine> Lines, IReadOnlyList<Guid> WarehouseIds, WarehouseConfig Config);

    private sealed record Prepared(ReceiveContext? Value, Error? Error);

    // Phần chung của duyệt và từ chối (thứ tự khoá như PostAsync): khoá dòng phiếu, nạp, kiểm trạng thái, khoá kho nhận (và kho hoàn hàng) theo id tăng dần, kiểm quyền duyệt theo người phụ trách HIỆN TẠI.
    private async Task<Prepared> PrepareReceiveAsync(string itemKind, Guid receiptId, IReadOnlyCollection<Guid> extraWarehouseIds, CancellationToken ct)
    {
        var tenantId = await BeginAsync(ct);

        var locked = await db.Database
            .SqlQuery<Guid>($"SELECT id AS \"Value\" FROM nong_nghiep.stock_document WHERE tenant_id = {tenantId} AND id = {receiptId} AND is_deleted = false FOR UPDATE")
            .ToListAsync(ct);
        if (locked.Count == 0)
            return new Prepared(null, StockDocumentErrors.NotFound);

        var document = await db.StockDocuments.Include(d => d.Lines).FirstOrDefaultAsync(d => d.Id == receiptId && d.ItemKind == itemKind && d.DocType == StockDocTypes.Receipt, ct);
        if (document is null)
            return new Prepared(null, StockDocumentErrors.NotFound);

        if (document.Status == StockDocStatuses.Posted)
            return new Prepared(null, StockDocumentDomainErrors.AlreadyPosted);

        if (document.Status != StockDocStatuses.PendingReceipt)
            return new Prepared(null, StockDocumentDomainErrors.ReceiveNotPending);

        var lines = document.ActiveLines;
        if (lines.Count == 0)
            return new Prepared(null, StockDocumentDomainErrors.NoLines);

        var receiving = lines.Select(l => l.WarehouseId).OfType<Guid>().Distinct().ToList();
        var warehouseCheck = await LockAndCheckWarehousesAsync(tenantId, itemKind, [.. receiving, .. extraWarehouseIds], ct, requireActive: false);
        if (warehouseCheck is not null)
            return new Prepared(null, warehouseCheck);

        // NSNK-BR-06: người phụ trách HIỆN TẠI của MỌI kho nhận, hay quản trị đơn vị (cờ bypass của Core). Đọc sau khoá kho nên đổi người phụ trách đồng thời không lọt.
        var currentUser = user.UserId;
        var assigned = currentUser is { } uid
            && (await users.HasPermissionBypassAsync(uid, ct)
                || !await db.Warehouses.AsNoTracking().AnyAsync(w => receiving.Contains(w.Id) && w.ResponsibleUserId != uid, ct));
        if (!assigned)
            return new Prepared(null, ProduceDocumentErrors.ReceiveNotAssigned);

        var config = (await configs.LoadAsync(itemKind, ct)).Config;
        return new Prepared(new ReceiveContext(document, lines, receiving, config), null);
    }

    // ---- Chốt sổ tồn đầu kỳ (khai báo lần đầu) --------------------------------------------------------------------------------------------------------------------------------------------------------

    public async Task<Result<OpeningCloseResult>> CloseOpeningAsync(string itemKind, Guid openingId, CancellationToken ct)
    {
        var tenantId = await BeginAsync(ct);

        var locked = await db.Database
            .SqlQuery<Guid>($"SELECT id AS \"Value\" FROM nong_nghiep.opening_balance WHERE tenant_id = {tenantId} AND id = {openingId} AND is_deleted = false FOR UPDATE")
            .ToListAsync(ct);
        if (locked.Count == 0)
            return Result.Failure<OpeningCloseResult>(OpeningStockErrors.NotFound);

        var opening = await db.OpeningBalances.Include(o => o.Lines).FirstOrDefaultAsync(o => o.Id == openingId && o.ItemKind == itemKind, ct);
        if (opening is null)
            return Result.Failure<OpeningCloseResult>(OpeningStockErrors.NotFound);

        if (opening.Status != OpeningStatuses.Draft || opening.Origin != OpeningOrigins.Initial)
            return Result.Failure<OpeningCloseResult>(OpeningBalanceDomainErrors.AlreadyClosed);

        var lines = opening.ActiveLines;
        if (lines.Count == 0)
            return Result.Failure<OpeningCloseResult>(StockDocumentDomainErrors.NoLines);

        var itemCheck = await CheckItemsActiveAsync(itemKind, lines.Select(l => (l.ItemType, l.ItemId)).Distinct().ToList(), ct);
        if (itemCheck is not null)
            return Result.Failure<OpeningCloseResult>(itemCheck);

        var warehouseCheck = await LockAndCheckWarehousesAsync(tenantId, itemKind, [opening.WarehouseId], ct);
        if (warehouseCheck is not null)
            return Result.Failure<OpeningCloseResult>(warehouseCheck);

        // Chỉ khai báo lần đầu cho kho chưa có chứng từ ghi sổ (VTTK-AC-01.10) — kiểm dưới khoá kho để không lọt phiếu ghi sổ đồng thời.
        var hasActivity = await (from l in db.StockDocumentLines.AsNoTracking()
                                 join d in db.StockDocuments.AsNoTracking() on l.StockDocumentId equals d.Id
                                 where d.Status == StockDocStatuses.Posted && (l.WarehouseId == opening.WarehouseId || l.CounterWarehouseId == opening.WarehouseId)
                                 select l.Id).AnyAsync(ct);
        if (hasActivity)
            return Result.Failure<OpeningCloseResult>(OpeningStockErrors.WarehouseHasActivity);

        var config = (await configs.LoadAsync(itemKind, ct)).Config;
        var state = new PostingState(config);
        await LoadBalancesAsync(state, [opening.WarehouseId], lines.Select(l => l.ItemId).Distinct().ToList(), ct);

        var docDate = config.FiscalYearStart(opening.FiscalYear);
        if (await FindClosedYearAsync(itemKind, [opening.WarehouseId], config.FiscalYearOf(docDate), ct) is { } closedYear)
            return Result.Failure<OpeningCloseResult>(PeriodClosed(docDate, closedYear));

        var now = time.GetUtcNow();
        var docNo = await numbering.NextDocNoAsync(itemKind, NumberingDocTypes.Receipt, ct);
        var created = StockDocument.Create(
            itemKind, StockDocTypes.Receipt, StockBusinessTypes.Opening, docNo, docDate, opening.Note, null, null, [.. lines.Select(l => l.ToInput(opening.WarehouseId))],
            isSystemGenerated: true, originType: StockOriginTypes.OpeningBalance, originId: opening.Id, posted: true, postedBy: user.UserName, postedAt: now);
        if (created.IsFailure)
            return Result.Failure<OpeningCloseResult>(created.Error!);

        db.StockDocuments.Add(created.Value);

        var applied = Apply(state, created.Value, now);
        if (applied.IsFailure)
            return Result.Failure<OpeningCloseResult>(applied.Error!);

        var marked = opening.MarkClosed(now, user.UserName, created.Value.Id);
        if (marked.IsFailure)
            return Result.Failure<OpeningCloseResult>(marked.Error!);

        audit.Record(new AuditEntry(
            $"nong-nghiep.{OpeningStockRules.AuditSlug}.{OpeningStockRules.CloseAction}", $"nong-nghiep.{OpeningStockRules.AuditSlug}", opening.Id.ToString(), opening.DocNo,
            JsonSerializer.Serialize(new { docNo = opening.DocNo, fiscalYear = opening.FiscalYear, lineCount = lines.Count })));

        return Result.Success(new OpeningCloseResult(opening.Id, created.Value.Id, lines.Count));
    }

    // ---- Cân bằng kiểm kê ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

    public async Task<Result<BalancedStocktakeResult>> BalanceStocktakeAsync(string itemKind, Guid stocktakeId, CancellationToken ct)
    {
        var tenantId = await BeginAsync(ct);

        var locked = await db.Database
            .SqlQuery<Guid>($"SELECT id AS \"Value\" FROM nong_nghiep.stocktake WHERE tenant_id = {tenantId} AND id = {stocktakeId} AND is_deleted = false FOR UPDATE")
            .ToListAsync(ct);
        if (locked.Count == 0)
            return Result.Failure<BalancedStocktakeResult>(StocktakeErrors.NotFound);

        var stocktake = await db.Stocktakes.Include(s => s.Lines).FirstOrDefaultAsync(s => s.Id == stocktakeId && s.ItemKind == itemKind, ct);
        if (stocktake is null)
            return Result.Failure<BalancedStocktakeResult>(StocktakeErrors.NotFound);

        if (stocktake.Status != StocktakeStatuses.InProgress)
            return Result.Failure<BalancedStocktakeResult>(StocktakeDomainErrors.AlreadyBalanced);

        var lines = stocktake.ActiveLines;
        var warehouseCheck = await LockAndCheckWarehousesAsync(tenantId, itemKind, [stocktake.WarehouseId], ct, requireActive: false);
        if (warehouseCheck is not null)
            return Result.Failure<BalancedStocktakeResult>(warehouseCheck);

        var config = (await configs.LoadAsync(itemKind, ct)).Config;
        var state = new PostingState(config);
        await LoadBalancesAsync(state, [stocktake.WarehouseId], lines.Select(l => l.ItemId).Distinct().ToList(), ct);

        // Tồn sổ phải còn đúng số đã lấy (P3-Q26, VTKK-AC-02.3): lệch thì phải lấy lại sổ sách.
        foreach (var line in lines)
        {
            var dimension = new StockDimension(stocktake.WarehouseId, line.ItemType, line.ItemId, line.LotNo, line.SeasonId, line.GradeId);
            var current = state.Balances.TryGetValue(dimension, out var balance) ? balance.Quantity : 0m;
            if (current != line.BookQuantity)
            {
                return Result.Failure<BalancedStocktakeResult>(StocktakeErrors.StaleBook.WithParams(
                    ("ItemCode", line.ItemCode), ("LotNo", line.LotNo ?? string.Empty), ("BookQuantity", StockFormat.Number(line.BookQuantity)), ("CurrentQuantity", StockFormat.Number(current))));
            }
        }

        var now = time.GetUtcNow();
        var docDate = DateOnly.FromDateTime(stocktake.StocktakeAt.ToOffset(SeasonRules.LocalOffset).DateTime);
        var generated = new List<GeneratedDocumentDto>();

        if (lines.Any(l => l.Difference != 0m) && await FindClosedYearAsync(itemKind, [stocktake.WarehouseId], config.FiscalYearOf(docDate), ct) is { } closedYear)
            return Result.Failure<BalancedStocktakeResult>(PeriodClosed(docDate, closedYear));

        var gains = lines.Where(l => l.Difference > 0).Select(l => AdjustmentLine(stocktake.WarehouseId, l, l.Difference)).ToList();
        var losses = lines.Where(l => l.Difference < 0).Select(l => AdjustmentLine(stocktake.WarehouseId, l, -l.Difference)).ToList();

        // Phiếu xuất kiểm kê trước, phiếu nhập sau — hai phiếu cùng kho, cùng giao dịch, đều POSTED.
        foreach (var (docType, businessType, adjustLines) in new[]
        {
            (StockDocTypes.Issue, StockBusinessTypes.StocktakeOut, losses),
            (StockDocTypes.Receipt, StockBusinessTypes.StocktakeIn, gains),
        })
        {
            if (adjustLines.Count == 0)
                continue;

            var docNo = await numbering.NextDocNoAsync(itemKind, docType, ct);
            var created = StockDocument.Create(
                itemKind, docType, businessType, docNo, docDate, stocktake.Name, null, null, adjustLines,
                isSystemGenerated: true, originType: StockOriginTypes.Stocktake, originId: stocktake.Id, posted: true, postedBy: user.UserName, postedAt: now);
            if (created.IsFailure)
                return Result.Failure<BalancedStocktakeResult>(created.Error!);

            db.StockDocuments.Add(created.Value);

            var applied = Apply(state, created.Value, now);
            if (applied.IsFailure)
                return Result.Failure<BalancedStocktakeResult>(applied.Error!);

            generated.Add(new GeneratedDocumentDto(created.Value.Id, docType, docNo));
        }

        var marked = stocktake.MarkBalanced(now, user.UserName);
        if (marked.IsFailure)
            return Result.Failure<BalancedStocktakeResult>(marked.Error!);

        audit.Record(new AuditEntry(
            $"nong-nghiep.{StocktakeRules.AuditSlug}.{StocktakeRules.BalanceAction}", $"nong-nghiep.{StocktakeRules.AuditSlug}", stocktake.Id.ToString(), stocktake.DocNo,
            JsonSerializer.Serialize(new { docNo = stocktake.DocNo, generatedCount = generated.Count })));

        return Result.Success(new BalancedStocktakeResult(stocktake.Id, generated));
    }

    // ---- Kết chuyển năm: mỗi kho một giao dịch --------------------------------------------------------------------------------------------------------------------------------------------------------

    public async Task<IReadOnlyList<CarryForwardWarehouseResult>> CarryForwardAsync(string itemKind, IReadOnlyList<Guid> warehouseIds, int fromYear, int toYear, CancellationToken ct)
    {
        var results = new List<CarryForwardWarehouseResult>();

        // Theo id tăng dần; một kho hỏng không quay lại kho đã xong (VTTK-AC-02.15) — mỗi kho một lần ExecuteInTransactionAsync.
        foreach (var warehouseId in warehouseIds.Distinct().Order())
        {
            var result = await uow.ExecuteInTransactionAsync(
                async innerCt =>
                {
                    var one = await CarryForwardOneAsync(itemKind, warehouseId, fromYear, toYear, innerCt);
                    return new TransactionOutcome<CarryForwardWarehouseResult>(one, one.Outcome != CarryForwardOutcomes.Failed);
                },
                ct);

            results.Add(result);
        }

        return results;
    }

    private async Task<CarryForwardWarehouseResult> CarryForwardOneAsync(string itemKind, Guid warehouseId, int fromYear, int toYear, CancellationToken ct)
    {
        var tenantId = await BeginAsync(ct);

        var warehouseCheck = await LockAndCheckWarehousesAsync(tenantId, itemKind, [warehouseId], ct, requireActive: false);
        var warehouse = await db.Warehouses.AsNoTracking().Where(w => w.Id == warehouseId && w.ItemKind == itemKind).Select(w => new { w.Code }).FirstOrDefaultAsync(ct);
        if (warehouseCheck is not null || warehouse is null)
            return Fail(warehouseId, string.Empty, warehouseCheck ?? StockErrors.WarehouseNotFound);

        var code = warehouse.Code;

        // Đã chốt rồi: không làm gì, trả kết quả của lần trước (VTTK-AC-02.7).
        var closed = await db.FiscalYearCloses.AsNoTracking().FirstOrDefaultAsync(f => f.ItemKind == itemKind && f.WarehouseId == warehouseId && f.FiscalYear == fromYear, ct);
        if (closed is not null)
        {
            var docs = closed.OpeningBalanceId is { } openingId
                ? await db.StockDocuments.AsNoTracking().Where(d => d.OriginType == StockOriginTypes.YearClose && d.OriginId == openingId).ToListAsync(ct)
                : [];
            return new CarryForwardWarehouseResult(
                warehouseId, code, CarryForwardOutcomes.AlreadyDone, docs.FirstOrDefault(d => d.DocType == StockDocTypes.Issue)?.Id, docs.FirstOrDefault(d => d.DocType == StockDocTypes.Receipt)?.Id,
                closed.OpeningBalanceId, null, null);
        }

        var sourceClosed = await db.OpeningBalances.AsNoTracking().AnyAsync(
            o => o.ItemKind == itemKind && o.WarehouseId == warehouseId && o.FiscalYear == fromYear && o.Status == OpeningStatuses.Closed, ct);
        if (!sourceClosed)
            return Fail(warehouseId, code, OpeningStockErrors.NotEligible);

        if (await db.OpeningBalances.AsNoTracking().AnyAsync(o => o.ItemKind == itemKind && o.WarehouseId == warehouseId && o.FiscalYear == toYear, ct))
            return Fail(warehouseId, code, OpeningStockErrors.TargetExists);

        var config = (await configs.LoadAsync(itemKind, ct)).Config;
        var yearStart = config.FiscalYearStart(fromYear);
        var yearEnd = config.FiscalYearEnd(fromYear);

        // Còn chứng từ chưa ghi sổ ngày thuộc năm nguồn thì từ chối (VTTK-AC-02.14).
        var pending = await (from l in db.StockDocumentLines.AsNoTracking()
                             join d in db.StockDocuments.AsNoTracking() on l.StockDocumentId equals d.Id
                             where d.ItemKind == itemKind && (d.Status == StockDocStatuses.Draft || d.Status == StockDocStatuses.PendingReceipt)
                                 && d.DocDate >= yearStart && d.DocDate <= yearEnd && (l.WarehouseId == warehouseId || l.CounterWarehouseId == warehouseId)
                             select d.Id).Distinct().CountAsync(ct);
        if (pending > 0)
            return Fail(warehouseId, code, OpeningStockErrors.PendingDocuments.WithParams(("Count", pending)));

        var now = time.GetUtcNow();
        var by = user.UserName;
        var balances = await db.StockBalances.Where(b => b.WarehouseId == warehouseId && b.Quantity > 0).ToListAsync(ct);

        Guid? openingId2 = null;
        Guid? issueId = null;
        Guid? receiptId = null;

        if (balances.Count > 0)
        {
            var items = await lookup.FindItemsAsync(itemKind, [.. balances.Select(b => (b.ItemType, b.ItemId)).Distinct()], ct);
            StockLineInput LineOf(StockBalance b)
            {
                items.TryGetValue((b.ItemType, b.ItemId), out var item);
                var itemCode = item?.Code ?? b.ItemId.ToString("N")[..8];
                var unit = item?.BaseUnit ?? "?";
                return new StockLineInput(warehouseId, null, b.ItemType, b.ItemId, itemCode, item?.Name ?? itemCode, unit, unit, b.Quantity, b.LotNo, b.ExpiryDate, b.SeasonId, b.GradeId, null);
            }

            var lineInputs = balances.Select(LineOf).ToList();

            var openingNo = await numbering.NextYearlyAsync(itemKind, SequenceKeys.Opening, SequenceKeys.OpeningPrefix, ct);
            var opening = OpeningBalance.Create(itemKind, openingNo, warehouseId, toYear, OpeningOrigins.CarryForward, now, null, lineInputs, closed: true, closedBy: by);
            if (opening.IsFailure)
                return Fail(warehouseId, code, opening.Error!);

            var state = new PostingState(config);
            foreach (var b in balances)
                state.Balances[b.Dimension] = b;

            // Hai chứng từ chốt sổ: xuất ngày cuối năm nguồn, nhập ngày đầu năm đích — cùng số lượng nên tồn không đổi (VTTK-AC-02.11).
            var issueNo = await numbering.NextDocNoAsync(itemKind, NumberingDocTypes.Issue, ct);
            var issue = StockDocument.Create(
                itemKind, StockDocTypes.Issue, StockBusinessTypes.YearCloseOut, issueNo, yearEnd, null, null, null, lineInputs,
                isSystemGenerated: true, originType: StockOriginTypes.YearClose, originId: opening.Value.Id, posted: true, postedBy: by, postedAt: now);
            if (issue.IsFailure)
                return Fail(warehouseId, code, issue.Error!);

            var receiptNo = await numbering.NextDocNoAsync(itemKind, NumberingDocTypes.Receipt, ct);
            var receipt = StockDocument.Create(
                itemKind, StockDocTypes.Receipt, StockBusinessTypes.YearCloseIn, receiptNo, config.FiscalYearStart(toYear), null, null, null, lineInputs,
                isSystemGenerated: true, originType: StockOriginTypes.YearClose, originId: opening.Value.Id, posted: true, postedBy: by, postedAt: now);
            if (receipt.IsFailure)
                return Fail(warehouseId, code, receipt.Error!);

            db.StockDocuments.Add(issue.Value);
            db.StockDocuments.Add(receipt.Value);
            db.OpeningBalances.Add(opening.Value);

            var issued = Apply(state, issue.Value, now);
            if (issued.IsFailure)
                return Fail(warehouseId, code, issued.Error!);

            var received = Apply(state, receipt.Value, now);
            if (received.IsFailure)
                return Fail(warehouseId, code, received.Error!);

            openingId2 = opening.Value.Id;
            issueId = issue.Value.Id;
            receiptId = receipt.Value.Id;
        }

        // Dấu chốt thêm SAU hai phiếu để phiếu ngày cuối năm nguồn không tự vấp PERIOD_CLOSED; index duy nhất là hàng rào cuối (ADR-0180 quyết định 6.3).
        db.FiscalYearCloses.Add(FiscalYearClose.Create(itemKind, warehouseId, fromYear, now, by, openingId2));

        audit.Record(new AuditEntry(
            $"nong-nghiep.{OpeningStockRules.AuditSlug}.{OpeningStockRules.CarryForwardAction}", $"nong-nghiep.{OpeningStockRules.AuditSlug}", warehouseId.ToString(), code,
            JsonSerializer.Serialize(new { warehouseCode = code, fromYear, toYear, lineCount = balances.Count })));

        return new CarryForwardWarehouseResult(warehouseId, code, CarryForwardOutcomes.Done, issueId, receiptId, openingId2, null, null);
    }

    private static CarryForwardWarehouseResult Fail(Guid warehouseId, string code, Error error)
        => new(warehouseId, code, CarryForwardOutcomes.Failed, null, null, null, error.Code, error.Params);

    // ---- Kiểm tồn sớm lúc Lưu ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------

    public async Task<IReadOnlyList<StockShortage>> FindShortagesAsync(string itemKind, IReadOnlyList<StockLineQuantity> issued, CancellationToken ct)
    {
        if (issued.Count == 0)
            return [];

        var grouped = issued.GroupBy(i => i.Dimension).Select(g => new { Dimension = g.Key, g.First().ItemCode, Requested = g.Sum(x => x.Quantity) }).ToList();
        var warehouseIds = grouped.Select(g => g.Dimension.WarehouseId).Distinct().ToList();
        var itemIds = grouped.Select(g => g.Dimension.ItemId).Distinct().ToList();

        var balances = (await db.StockBalances.AsNoTracking().Where(b => warehouseIds.Contains(b.WarehouseId) && itemIds.Contains(b.ItemId)).ToListAsync(ct))
            .ToDictionary(b => b.Dimension, b => b.Quantity);

        return [.. grouped
            .Select(g => new StockShortage(g.Dimension, g.ItemCode, balances.GetValueOrDefault(g.Dimension), g.Requested))
            .Where(s => s.Available - s.Requested < 0)];
    }

    // ---- Bước dùng chung -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

    // Bước 1: giao dịch phải đã mở (khoá ngoài giao dịch nhả ngay — bảo vệ biến mất trong im lặng), đơn vị có, rồi đặt thời hạn chờ khoá.
    private async Task<Guid> BeginAsync(CancellationToken ct)
    {
        if (db.Database.CurrentTransaction is null)
            throw new InvalidOperationException("Ghi sổ kho phải chạy trong giao dịch (TransactionBehavior hay IUnitOfWork.ExecuteInTransactionAsync).");

        var tenantId = tenant.TenantId ?? throw new InvalidOperationException("Ghi sổ kho khi chưa có đơn vị hiện hành — lỗi lập trình.");
        await db.Database.ExecuteSqlRawAsync(StockLockTimeout.Sql, ct);
        return tenantId;
    }

    // Bước 4: khoá dòng kho theo id TĂNG DẦN rồi kiểm kho có và hoạt động (đọc SAU khoá). Trả lỗi hay null.
    private async Task<Error?> LockAndCheckWarehousesAsync(Guid tenantId, string itemKind, IReadOnlyCollection<Guid> warehouseIds, CancellationToken ct, bool requireActive = true)
    {
        var wanted = warehouseIds.Distinct().Order().ToArray();
        var locked = await db.Database
            .SqlQuery<Guid>(
                $"""
                SELECT id AS "Value" FROM nong_nghiep.warehouse
                WHERE tenant_id = {tenantId} AND id = ANY({wanted}) AND is_deleted = false
                ORDER BY id
                FOR UPDATE
                """)
            .ToListAsync(ct);

        if (locked.Count != wanted.Length)
            return StockErrors.WarehouseNotFound;

        var rows = await db.Warehouses.AsNoTracking().Where(w => wanted.Contains(w.Id) && w.ItemKind == itemKind).Select(w => new { w.Id, w.IsActive }).ToListAsync(ct);
        if (rows.Count != wanted.Length)
            return StockErrors.WarehouseNotFound;

        return requireActive && rows.Any(r => !r.IsActive) ? StockErrors.WarehouseInactive : null;
    }

    private async Task<Error?> CheckItemsActiveAsync(string itemKind, IReadOnlyCollection<(string ItemType, Guid ItemId)> keys, CancellationToken ct)
    {
        var items = await lookup.FindItemsAsync(itemKind, keys, ct);
        foreach (var key in keys)
        {
            if (!items.TryGetValue((key.ItemType, key.ItemId), out var item))
                return StockErrors.ItemNotFound;

            if (!item.IsActive)
                return StockErrors.ItemInactive;
        }

        return null;
    }

    // Bước 5: ngày chứng từ thuộc năm tài chính đã chốt (hay trước đó) của một kho nào đó thì từ chối. Trả năm đã chốt lớn nhất; null nếu không.
    private async Task<int?> FindClosedYearAsync(string itemKind, IReadOnlyCollection<Guid> warehouseIds, int fiscalYear, CancellationToken ct)
    {
        var ids = warehouseIds.ToList();
        return await db.FiscalYearCloses.AsNoTracking()
            .Where(f => f.ItemKind == itemKind && ids.Contains(f.WarehouseId) && f.FiscalYear >= fiscalYear)
            .MaxAsync(f => (int?)f.FiscalYear, ct);
    }

    private static Error PeriodClosed(DateOnly docDate, int closedYear)
        => StockErrors.PeriodClosed.WithParams(("DocDate", docDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)), ("ClosedYear", closedYear));

    private async Task LoadBalancesAsync(PostingState state, IReadOnlyCollection<Guid> warehouseIds, IReadOnlyCollection<Guid> itemIds, CancellationToken ct)
    {
        var warehouses = warehouseIds.ToList();
        var items = itemIds.ToList();
        foreach (var balance in await db.StockBalances.Where(b => warehouses.Contains(b.WarehouseId) && items.Contains(b.ItemId)).ToListAsync(ct))
            state.Balances[balance.Dimension] = balance;
    }

    private static StockLineInput ToInput(Guid? warehouseId, Guid? counterWarehouseId, StockDocumentLine l, string? lotNo, DateOnly? expiry)
        => new(warehouseId, counterWarehouseId, l.ItemType, l.ItemId, l.ItemCode, l.ItemName, l.BaseUnit, l.Unit, l.Quantity, lotNo, expiry, l.SeasonId, l.GradeId, l.Reason);

    private static StockLineInput AdjustmentLine(Guid warehouseId, StocktakeLine l, decimal quantity)
        => new(warehouseId, null, l.ItemType, l.ItemId, l.ItemCode, l.ItemName, l.BaseUnit, l.BaseUnit, quantity, l.LotNo, l.ExpiryDate, l.SeasonId, l.GradeId, l.Reason);

    // Bước 6–8 cho MỘT chứng từ đã được khoá kho: gộp dòng theo bộ chiều, kiểm âm kho và một lô một hạn, đổi tồn, ghi sổ biến động. Chỉ đổi thực thể được theo dõi — việc lưu do giao dịch bao ngoài.
    private Result Apply(PostingState state, StockDocument document, DateTimeOffset now)
    {
        var lines = document.ActiveLines;
        var direction = document.DocType == StockDocTypes.Issue ? -1 : 1;

        var groups = lines.GroupBy(l => l.Dimension(l.WarehouseId!.Value)).ToList();
        foreach (var group in groups)
        {
            var delta = direction * group.Sum(l => l.BaseQuantity);
            state.Balances.TryGetValue(group.Key, out var existing);
            var current = existing?.Quantity ?? 0m;
            var first = group.First();

            if (direction < 0 && current + delta < 0m && !state.Config.NegativeAllowed)
            {
                return Result.Failure(StockErrors.Insufficient.WithParams(
                    ("ItemCode", first.ItemCode), ("LotNo", group.Key.LotNo ?? string.Empty), ("Available", StockFormat.Number(current)), ("Requested", StockFormat.Number(-delta))));
            }

            if (direction > 0)
            {
                var incoming = group.Select(l => l.ExpiryDate).Where(e => e is not null).Distinct().ToList();
                var known = existing?.ExpiryDate;
                if (incoming.Count > 1 || (known is { } k && incoming.Count == 1 && incoming[0] != k))
                {
                    var shown = known ?? incoming[0]!.Value;
                    return Result.Failure(StockErrors.LotExpiryMismatch.WithParams(
                        ("ItemCode", first.ItemCode), ("LotNo", group.Key.LotNo ?? string.Empty), ("ExpiryDate", shown.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture))));
                }
            }
        }

        foreach (var line in lines)
        {
            var dimension = line.Dimension(line.WarehouseId!.Value);
            if (!state.Balances.TryGetValue(dimension, out var balance))
            {
                balance = StockBalance.Create(dimension, null);
                db.StockBalances.Add(balance);
                state.Balances[dimension] = balance;
            }

            var delta = direction * line.BaseQuantity;
            var after = balance.Apply(delta, direction > 0 ? line.ExpiryDate : null);
            db.StockLedgerEntries.Add(StockLedgerEntry.Create(document.Id, line.Id, dimension, delta, after, now));
        }

        return Result.Success();
    }
}
