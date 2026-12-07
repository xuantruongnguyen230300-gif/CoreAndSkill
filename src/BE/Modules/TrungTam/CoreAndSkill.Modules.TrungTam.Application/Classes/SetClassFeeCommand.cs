using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// PUT /api/v1/trung-tam/classes/{id}/fees — đặt mức học phí áp từ FeeMonth (ngày đầu tháng) trở đi (LH-BR-06). Tháng đã có mức thì ghi đè.
// Quyền riêng `trung-tam.classes.set-fee` (LH-BR-07).
public sealed record SetClassFeeCommand(Guid ClassId, DateOnly? FeeMonth, decimal? Amount) : ICommand;
