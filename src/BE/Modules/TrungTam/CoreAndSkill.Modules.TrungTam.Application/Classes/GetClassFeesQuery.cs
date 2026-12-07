using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// GET /api/v1/trung-tam/classes/{id}/fees — các mức học phí đã đặt (LH-US-02), tháng tăng dần.
public sealed record GetClassFeesQuery(Guid ClassId) : IQuery<IReadOnlyList<ClassFeeDto>>;

// GET /api/v1/trung-tam/classes/{id}/fees/effective?month= — mức hiệu lực của một tháng sau khi kế thừa (LH-BR-05).
public sealed record GetClassEffectiveFeeQuery(Guid ClassId, DateOnly? Month) : IQuery<ClassEffectiveFeeDto>;
