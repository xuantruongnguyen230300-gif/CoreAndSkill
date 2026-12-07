using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Files;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Attachments;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Attachments;

// Bốn checker cho bốn bảng chủ của tệp đính kèm — docs/contracts/du-an/document-attachments.md §4; ADR-0183 quyết định 3. Quyền của tệp là quyền của bản ghi chủ (docs/contracts/files.md §4): đọc = có khoá `read` của đúng tài nguyên
// chứa bản ghi và thấy được bản ghi; ghi = có khoá `update` và bản ghi còn sửa được. Tải về đi qua controller của Core chứ không qua NongNghiepControllerBase nên bộ lọc nạp phạm vi nông hộ KHÔNG chạy: mọi checker tự gọi
// IHouseholdScope.LoadAsync TRƯỚC truy vấn đầu tiên (ADR-0179 quyết định 3.2). Bản ghi không thấy (đơn vị khác, đã xoá, ngoài phạm vi) hay khoá thiếu → false.
internal abstract class DocumentOwnerChecker(IHouseholdScope scope, IPermissionChecker permissions, ICurrentUser currentUser)
{
    protected IHouseholdScope Scope => scope;

    protected Task LoadScopeAsync(CancellationToken ct) => scope.LoadAsync(ct);

    // Người gọi có khoá này không — cờ toàn quyền của tài khoản do IPermissionChecker xử lý, checker không đọc vai trò.
    protected async Task<bool> HasAsync(string? key, CancellationToken ct)
        => key is not null && currentUser.UserId is { } userId && await permissions.HasPermissionAsync(userId, key, ct);
}

// owner_table = nong_nghiep.stock_document — phiếu nhập, xuất, điều chuyển của cả vật tư lẫn nông sản (kể cả điều chuyển nông sản, ADR-0184). Phiếu hệ thống sinh kèm (nhập `TRANSFER_IN`) không tệp: CanWrite false.
internal sealed class StockDocumentFileOwnerAccessChecker(NongNghiepDbContext db, IHouseholdScope scope, IPermissionChecker permissions, ICurrentUser currentUser)
    : DocumentOwnerChecker(scope, permissions, currentUser), IFileOwnerAccessChecker
{
    private sealed record Row(string ItemKind, string DocType, string Status, bool IsSystemGenerated);

    public string OwnerTable => AttachmentOwners.StockDocument;

    public async Task<bool> CanReadAsync(Guid ownerId, CancellationToken ct)
    {
        await LoadScopeAsync(ct);
        var row = await FindAsync(ownerId, ct);
        return row is not null && await HasAsync(Keys(row.ItemKind, row.DocType)?.Read, ct);
    }

    public async Task<bool> CanWriteAsync(Guid ownerId, CancellationToken ct)
    {
        await LoadScopeAsync(ct);
        var row = await FindAsync(ownerId, ct);
        return row is not null
            && row.Status == StockDocStatuses.Draft
            && !row.IsSystemGenerated
            && await HasAsync(Keys(row.ItemKind, row.DocType)?.Update, ct);
    }

    private Task<Row?> FindAsync(Guid id, CancellationToken ct)
        => db.StockDocuments.AsNoTracking()
            .Where(d => d.Id == id)
            .Select(d => new Row(d.ItemKind, d.DocType, d.Status, d.IsSystemGenerated))
            .FirstOrDefaultAsync(ct);

    // Khoá của tài nguyên ứng với (loại hàng, loại phiếu); null chỉ khi bộ đôi không phải loại chứng từ kho nào.
    private static (string Read, string Update)? Keys(string itemKind, string docType) => (itemKind, docType) switch
    {
        (StockItemKinds.Material, StockDocTypes.Receipt) => (NongNghiepPermissions.MaterialReceiptsRead, NongNghiepPermissions.MaterialReceiptsUpdate),
        (StockItemKinds.Material, StockDocTypes.Issue) => (NongNghiepPermissions.MaterialIssuesRead, NongNghiepPermissions.MaterialIssuesUpdate),
        (StockItemKinds.Material, StockDocTypes.Transfer) => (NongNghiepPermissions.MaterialTransfersRead, NongNghiepPermissions.MaterialTransfersUpdate),
        (StockItemKinds.Produce, StockDocTypes.Receipt) => (NongNghiepPermissions.ProduceReceiptsRead, NongNghiepPermissions.ProduceReceiptsUpdate),
        (StockItemKinds.Produce, StockDocTypes.Issue) => (NongNghiepPermissions.ProduceIssuesRead, NongNghiepPermissions.ProduceIssuesUpdate),
        (StockItemKinds.Produce, StockDocTypes.Transfer) => (NongNghiepPermissions.ProduceTransfersRead, NongNghiepPermissions.ProduceTransfersUpdate),
        _ => null,
    };
}

// owner_table = nong_nghiep.stocktake — đợt kiểm kê; ghi chỉ khi còn IN_PROGRESS.
internal sealed class StocktakeFileOwnerAccessChecker(NongNghiepDbContext db, IHouseholdScope scope, IPermissionChecker permissions, ICurrentUser currentUser)
    : DocumentOwnerChecker(scope, permissions, currentUser), IFileOwnerAccessChecker
{
    private sealed record Row(string ItemKind, string Status);

    public string OwnerTable => AttachmentOwners.Stocktake;

    public async Task<bool> CanReadAsync(Guid ownerId, CancellationToken ct)
    {
        await LoadScopeAsync(ct);
        var row = await FindAsync(ownerId, ct);
        return row is not null && await HasAsync(Keys(row.ItemKind)?.Read, ct);
    }

    public async Task<bool> CanWriteAsync(Guid ownerId, CancellationToken ct)
    {
        await LoadScopeAsync(ct);
        var row = await FindAsync(ownerId, ct);
        return row is not null && row.Status == StocktakeStatuses.InProgress && await HasAsync(Keys(row.ItemKind)?.Update, ct);
    }

    private Task<Row?> FindAsync(Guid id, CancellationToken ct)
        => db.Stocktakes.AsNoTracking().Where(s => s.Id == id).Select(s => new Row(s.ItemKind, s.Status)).FirstOrDefaultAsync(ct);

    private static (string Read, string Update)? Keys(string itemKind) => itemKind switch
    {
        StockItemKinds.Material => (NongNghiepPermissions.MaterialStocktakesRead, NongNghiepPermissions.MaterialStocktakesUpdate),
        StockItemKinds.Produce => (NongNghiepPermissions.ProduceStocktakesRead, NongNghiepPermissions.ProduceStocktakesUpdate),
        _ => null,
    };
}

// owner_table = nong_nghiep.opening_balance — bản tồn đầu kỳ; ghi chỉ khi INITIAL còn DRAFT.
internal sealed class OpeningBalanceFileOwnerAccessChecker(NongNghiepDbContext db, IHouseholdScope scope, IPermissionChecker permissions, ICurrentUser currentUser)
    : DocumentOwnerChecker(scope, permissions, currentUser), IFileOwnerAccessChecker
{
    private sealed record Row(string ItemKind, string Status, string Origin);

    public string OwnerTable => AttachmentOwners.OpeningBalance;

    public async Task<bool> CanReadAsync(Guid ownerId, CancellationToken ct)
    {
        await LoadScopeAsync(ct);
        var row = await FindAsync(ownerId, ct);
        return row is not null && await HasAsync(Keys(row.ItemKind)?.Read, ct);
    }

    public async Task<bool> CanWriteAsync(Guid ownerId, CancellationToken ct)
    {
        await LoadScopeAsync(ct);
        var row = await FindAsync(ownerId, ct);
        return row is not null
            && row.Status == OpeningStatuses.Draft
            && row.Origin == OpeningOrigins.Initial
            && await HasAsync(Keys(row.ItemKind)?.Update, ct);
    }

    private Task<Row?> FindAsync(Guid id, CancellationToken ct)
        => db.OpeningBalances.AsNoTracking().Where(o => o.Id == id).Select(o => new Row(o.ItemKind, o.Status, o.Origin)).FirstOrDefaultAsync(ct);

    private static (string Read, string Update)? Keys(string itemKind) => itemKind switch
    {
        StockItemKinds.Material => (NongNghiepPermissions.MaterialOpeningStocksRead, NongNghiepPermissions.MaterialOpeningStocksUpdate),
        StockItemKinds.Produce => (NongNghiepPermissions.ProduceOpeningStocksRead, NongNghiepPermissions.ProduceOpeningStocksUpdate),
        _ => null,
    };
}

// owner_table = nong_nghiep.purchase_order — phiếu thu mua là bản ghi cấp nông hộ. Tài khoản liên kết nông hộ (IsRestricted) đọc tệp của phiếu mà hộ mình là BÊN BÁN, chỉ phiếu COMPLETED — đúng như `GET {id}`
// (purchase-orders.md §0, PTM-BR-11, PTM-BR-15): bộ lọc HouseholdScope của DbContext đã giữ phiếu của hộ mình, checker so thêm `household_id` với hộ của phạm vi để luật bên bán đọc được ngay tại đây.
// Ghi (thêm, gỡ, thay tệp): chỉ tài khoản không bị giới hạn, có khoá `update`, phiếu còn DRAFT — tài khoản nông hộ không bao giờ ghi, kể cả khi vai trò lỡ có `update` (PTM-AC-04.7).
internal sealed class PurchaseOrderFileOwnerAccessChecker(NongNghiepDbContext db, IHouseholdScope scope, IPermissionChecker permissions, ICurrentUser currentUser)
    : DocumentOwnerChecker(scope, permissions, currentUser), IFileOwnerAccessChecker
{
    private sealed record Row(Guid HouseholdId, string Status);

    public string OwnerTable => AttachmentOwners.PurchaseOrder;

    public async Task<bool> CanReadAsync(Guid ownerId, CancellationToken ct)
    {
        await LoadScopeAsync(ct);
        if (!await HasAsync(NongNghiepPermissions.PurchaseOrdersRead, ct))
            return false;

        var row = await FindAsync(ownerId, ct);
        if (row is null)
            return false;

        return !Scope.IsRestricted || (row.HouseholdId == Scope.HouseholdId && row.Status == PurchaseOrderStatus.Completed);
    }

    public async Task<bool> CanWriteAsync(Guid ownerId, CancellationToken ct)
    {
        await LoadScopeAsync(ct);
        if (Scope.IsRestricted || !await HasAsync(NongNghiepPermissions.PurchaseOrdersUpdate, ct))
            return false;

        return (await FindAsync(ownerId, ct))?.Status == PurchaseOrderStatus.Draft;
    }

    private Task<Row?> FindAsync(Guid id, CancellationToken ct)
        => db.PurchaseOrders.AsNoTracking().Where(o => o.Id == id).Select(o => new Row(o.HouseholdId, o.Status)).FirstOrDefaultAsync(ct);
}
