using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Tenants;

// POST /api/v1/core/system/tenants/{id}/enter, POST …/leave — docs/contracts/tenants.md §7. Lệnh ghi nhật ký (hai dòng) nên đi qua
// TransactionBehavior; cookie phiên do controller cấp lại sau khi lệnh thành công.
public sealed record EnterWorkingTenantCommand(Guid TenantId) : ICommand;

public sealed record LeaveWorkingTenantCommand : ICommand;

internal sealed class EnterWorkingTenantCommandHandler(ITenantProvisioningService provisioning)
    : IRequestHandler<EnterWorkingTenantCommand, Result>
{
    public Task<Result> Handle(EnterWorkingTenantCommand command, CancellationToken ct)
        => provisioning.EnterWorkingTenantAsync(command.TenantId, ct);
}

internal sealed class LeaveWorkingTenantCommandHandler(ITenantProvisioningService provisioning)
    : IRequestHandler<LeaveWorkingTenantCommand, Result>
{
    public Task<Result> Handle(LeaveWorkingTenantCommand command, CancellationToken ct)
        => provisioning.LeaveWorkingTenantAsync(ct);
}
