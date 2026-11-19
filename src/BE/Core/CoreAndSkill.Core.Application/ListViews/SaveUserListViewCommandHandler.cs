using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Domain.ListViews;
using MediatR;

namespace CoreAndSkill.Core.Application.ListViews;

// Upsert cả tài liệu — docs/contracts/list-views.md §2, ADR-0134. Người ghi sau thắng: không token đồng thời, không `version`.
internal sealed class SaveUserListViewCommandHandler(ICurrentUser currentUser, IUserListViewRepository views)
    : IRequestHandler<SaveUserListViewCommand, Result<UserListViewDto>>
{
    public async Task<Result<UserListViewDto>> Handle(SaveUserListViewCommand command, CancellationToken ct)
    {
        var userId = currentUser.UserId
            ?? throw new InvalidOperationException("SaveUserListViewCommand chạy khi chưa xác thực.");

        // Validator đã chặn Document null — tới đây luôn có giá trị.
        var document = command.Document!.Value;
        var json = document.GetRawText();

        var existing = await views.FindForUpdateAsync(userId, command.ListKey, ct);
        if (existing is not null)
        {
            // Ghi đè khoá đã có không bao giờ chạm trần 100 và không bao giờ ra CONFLICT. Lệnh UPDATE chạy lúc UnitOfWork commit.
            var replaced = existing.ReplaceDocument(json);
            if (replaced.IsFailure)
                return Result.Failure<UserListViewDto>(replaced.Error!);

            return new UserListViewDto(command.ListKey, document);
        }

        var count = await views.CountAsync(userId, ct);
        if (count >= ListViewLimits.MaxListsPerUser)
            return Result.Failure<UserListViewDto>(ListViewErrors.LimitReached.WithParams(("MaxLists", ListViewLimits.MaxListsPerUser)));

        var created = UserListView.Create(userId, command.ListKey, json);
        if (created.IsFailure)
            return Result.Failure<UserListViewDto>(created.Error!);

        // Ghi ngay (xem IUserListViewRepository.AddNewAsync) — hai lần ghi đầu tiên cùng lúc: lượt thua nhận CONFLICT.
        var added = await views.AddNewAsync(created.Value, ct);
        if (added.IsFailure)
            return Result.Failure<UserListViewDto>(added.Error!);

        return new UserListViewDto(command.ListKey, document);
    }
}
