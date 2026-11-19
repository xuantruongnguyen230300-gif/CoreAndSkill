using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Auth;

internal sealed class ListLoginTenantsQueryHandler(ILoginTenantQueryService loginTenants)
    : IRequestHandler<ListLoginTenantsQuery, Result<IReadOnlyList<LoginTenantDto>>>
{
    public async Task<Result<IReadOnlyList<LoginTenantDto>>> Handle(ListLoginTenantsQuery query, CancellationToken ct)
        => Result.Success(await loginTenants.ListActiveAsync(ct));
}
