using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

internal sealed class SetClassFeeCommandHandler(IClassRepository classes)
    : IRequestHandler<SetClassFeeCommand, Result>
{
    public async Task<Result> Handle(SetClassFeeCommand command, CancellationToken ct)
    {
        var classEntity = await classes.FindByIdAsync(command.ClassId, ct);
        if (classEntity is null)
            return Result.Failure(ClassErrors.NotFound);

        // LH-BR-06: áp từ tháng này trở đi; tháng đã có mức thì ghi đè. Không sửa ngược khoản phải thu đã tạo. Nhập mức cho tháng
        // trước tháng bắt đầu của lớp không bị chặn — spec không cấm (xem card).
        return classEntity.SetFee(command.FeeMonth!.Value, command.Amount!.Value);
    }
}
