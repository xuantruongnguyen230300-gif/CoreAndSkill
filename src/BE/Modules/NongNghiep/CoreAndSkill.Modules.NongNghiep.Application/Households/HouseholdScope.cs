using CoreAndSkill.Core.Application.Common.Interfaces;

namespace CoreAndSkill.Modules.NongNghiep.Application.Households;

// Phạm vi nông hộ của MỘT request — ADR-0179 quyết định 2. Scoped: một trạng thái mỗi request, mỗi lượt việc nền.
//
// Trạng thái: giới hạn hay không; HouseholdId; ProductionGroupId của hộ đó. Hai thao tác: LoadAsync và đọc trạng thái.
// ĐỌC TRẠNG THÁI KHI CHƯA NẠP THÌ NÉM InvalidOperationException — đóng mặc định: quên nạp ở một lối vào mới là lỗi 500 ngay lần chạy đầu,
// không phải rò dữ liệu hộ khác (quyết định 2.3). Bộ lọc `HouseholdScope` của NongNghiepDbContext đọc ba thuộc tính này MỖI LẦN truy vấn chạy.
public interface IHouseholdScope
{
    bool IsLoaded { get; }

    // true: tài khoản liên kết một nông hộ → chỉ thấy bản ghi của hộ đó. Ném khi chưa nạp.
    bool IsRestricted { get; }

    // Id nông hộ — null khi KHÔNG giới hạn. Ném khi chưa nạp.
    Guid? HouseholdId { get; }

    // Id nhóm sản xuất của hộ — null khi KHÔNG giới hạn. Ném khi chưa nạp.
    Guid? ProductionGroupId { get; }

    // Nạp một lần mỗi scope; gọi lần hai là không làm gì (quyết định 2.2). Ai gọi: NongNghiepControllerBase cho mọi action của module; mọi lối vào
    // KHÔNG qua controller của module — định nghĩa nhập tệp chạy trong việc nền của Core, executor việc nền của module nếu có — gọi TRƯỚC truy vấn đầu
    // tiên (quyết định 3.2).
    Task LoadAsync(CancellationToken ct);
}

// Hộ mà một tài khoản liên kết tới, cùng nhóm của nó. Nhóm là null khi hộ bị *Loại bỏ khỏi nhóm* (NH-US-04): bộ lọc nhóm khi đó không khớp nhóm nào — hộ không còn thấy nhóm cũ (NH-AC-05.11).
public sealed record HouseholdScopeSnapshot(Guid HouseholdId, Guid? ProductionGroupId);

// Nguồn dữ liệu của phép nạp phạm vi — seam của Application, hiện thực ở Infrastructure. Truy vấn: nông hộ chưa xoá của đơn vị hiện hành có `user_id`
// bằng người đó, BỎ bộ lọc HouseholdScope (chính truy vấn này quyết phạm vi nên không thể chịu phạm vi), giữ bộ lọc đơn vị và xoá mềm (quyết định 2.2).
// Trả null khi người dùng không liên kết hộ nào.
//
// Hiện thực: Infrastructure/Households/HouseholdScopeSource — lấy NongNghiepDbContext LƯỜI qua IServiceProvider bên trong FindByUserAsync, vì DbContext nhận IHouseholdScope
// qua constructor (không vòng phụ thuộc).
public interface IHouseholdScopeSource
{
    Task<HouseholdScopeSnapshot?> FindByUserAsync(Guid userId, CancellationToken ct);
}

// Hiện thực mặc định của IHouseholdScope. Public ở Application (không dính EF) để test dựng được không cần container.
public sealed class HouseholdScope(ICurrentUser currentUser, IHouseholdScopeSource source) : IHouseholdScope
{
    private bool _loaded;
    private HouseholdScopeSnapshot? _snapshot;

    public bool IsLoaded => _loaded;

    public bool IsRestricted
    {
        get
        {
            EnsureLoaded();
            return _snapshot is not null;
        }
    }

    public Guid? HouseholdId
    {
        get
        {
            EnsureLoaded();
            return _snapshot?.HouseholdId;
        }
    }

    public Guid? ProductionGroupId
    {
        get
        {
            EnsureLoaded();
            return _snapshot?.ProductionGroupId;
        }
    }

    public async Task LoadAsync(CancellationToken ct)
    {
        if (_loaded)
            return;

        // Không có người dùng — tiến trình hệ thống — thì KHÔNG giới hạn (quyết định 2.2). Người dùng không liên kết hộ nào cũng không giới hạn:
        // tài khoản vận hành đang làm việc trong đơn vị không có dòng nông hộ trong đơn vị đó (quyết định 2.4). Vai trò không miễn phạm vi:
        // tài khoản toàn quyền mà bị liên kết vẫn bị giới hạn (LTK-AC-03.2), nên không có nhánh nào đọc vai trò ở đây.
        var snapshot = currentUser.UserId is { } userId
            ? await source.FindByUserAsync(userId, ct)
            : null;

        // Gán sau khi truy vấn xong: truy vấn ném thì trạng thái vẫn là CHƯA NẠP, không lọt sang "không giới hạn".
        _snapshot = snapshot;
        _loaded = true;
    }

    private void EnsureLoaded()
    {
        if (!_loaded)
        {
            throw new InvalidOperationException(
                "Phạm vi nông hộ chưa được nạp — gọi IHouseholdScope.LoadAsync trước truy vấn đầu tiên (ADR-0179 quyết định 2.3, 3). "
                + "Controller của module kế thừa NongNghiepControllerBase nên được nạp tự động; lối vào khác (việc nền) phải tự gọi.");
        }
    }
}
