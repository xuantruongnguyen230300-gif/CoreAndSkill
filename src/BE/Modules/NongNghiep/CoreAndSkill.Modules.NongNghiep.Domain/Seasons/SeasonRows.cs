using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Seasons;

// Vườn tham gia một mùa vụ — bảng nong_nghiep.season_plot (spec mua-vu §6 "Mùa vụ – vườn"). Có CHỦ THỂ NÔNG HỘ (`household_id`, ghi lúc tạo, không đổi — ADR-0179 quyết định 4.3): tài khoản liên kết chỉ thấy dòng
// của hộ mình, nên số nông hộ / diện tích tính từ bảng này tự đúng theo phạm vi (MV-BR-12). Không phải collection của Season: việc thêm/bớt do handler làm qua repository. Dòng chỉ có hai việc đời thường: tạo và gỡ (xoá mềm).
public sealed class SeasonPlot : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public Guid TenantId { get; init; }

    public Guid SeasonId { get; private set; }

    public Guid HouseholdId { get; private set; }

    public Guid PlotId { get; private set; }

    private SeasonPlot()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<SeasonPlot> Create(Guid seasonId, Guid householdId, Guid plotId)
    {
        if (seasonId == Guid.Empty || householdId == Guid.Empty || plotId == Guid.Empty)
            return Result.Failure<SeasonPlot>(CatalogDomainErrors.ParentRequired);

        return Result.Success(new SeasonPlot { SeasonId = seasonId, HouseholdId = householdId, PlotId = plotId });
    }

    // Gỡ vườn khỏi mùa vụ: xoá mềm (index duy nhất loại dòng đã xoá nên gán lại được).
    public void Remove() => IsDeleted = true;
}

