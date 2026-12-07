using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Households;

// Hình dạng trên dây — card docs/contracts/du-an/me-household.md §1.
public sealed record MyHouseholdDto(
    Guid HouseholdId,
    string HouseholdCode,
    string HouseholdName,
    Guid? ProductionGroupId,
    string? ProductionGroupName);

// GET /api/v1/nong-nghiep/me/household — `data` là null khi phiên KHÔNG bị giới hạn theo hộ nào. Kiểu trả `MyHouseholdDto?` để envelope mang null.
public sealed record GetMyHouseholdQuery : IQuery<MyHouseholdDto?>;

// Đọc hồ sơ của hộ trong phạm vi — seam của Application, hiện thực ở Infrastructure (EfMyHouseholdReader, ADR-0179 quyết định 6). Nhóm là null khi hộ bị *Loại bỏ khỏi nhóm*.
public interface IMyHouseholdReader
{
    Task<MyHouseholdDto?> FindAsync(Guid householdId, CancellationToken ct);
}

internal sealed class GetMyHouseholdQueryHandler(IHouseholdScope scope, IMyHouseholdReader reader)
    : IRequestHandler<GetMyHouseholdQuery, Result<MyHouseholdDto?>>
{
    public async Task<Result<MyHouseholdDto?>> Handle(GetMyHouseholdQuery query, CancellationToken ct)
    {
        // Bộ lọc nạp phạm vi đã chạy trước action, nên đọc trạng thái là an toàn; chưa nạp thì ném — đúng ý ADR-0179 quyết định 2.3.
        if (scope.HouseholdId is not { } householdId)
            return Result.Success<MyHouseholdDto?>(null);

        return Result.Success(await reader.FindAsync(householdId, ct));
    }
}
