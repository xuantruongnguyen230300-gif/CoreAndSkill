using System.Text.Json;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.ListViews;

internal sealed class GetUserListViewQueryHandler(ICurrentUser currentUser, IUserListViewRepository views)
    : IRequestHandler<GetUserListViewQuery, Result<UserListViewDto>>
{
    public async Task<Result<UserListViewDto>> Handle(GetUserListViewQuery query, CancellationToken ct)
    {
        var userId = currentUser.UserId
            ?? throw new InvalidOperationException("GetUserListViewQuery chạy khi chưa xác thực.");

        var json = await views.FindDocumentAsync(userId, query.ListKey, ct);

        // Chưa lưu gì ⇒ 200 với document null, không phải NotFound (card §1).
        return new UserListViewDto(query.ListKey, json is null ? null : Parse(json));
    }

    private static JsonElement Parse(string json)
    {
        using var document = JsonDocument.Parse(json);
        return document.RootElement.Clone();
    }
}
