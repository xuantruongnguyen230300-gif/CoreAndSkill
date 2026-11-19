using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Bulk;
using CoreAndSkill.Core.Application.Export;
using FluentValidation;

namespace CoreAndSkill.Core.Application.Users;

// Cùng allowlist với GetUsersListQueryValidator (UsersListAllowlists) cộng `format`. Không có Page /
// PageSize — xuất là xuất cả tập.
internal sealed class ExportUsersCommandValidator : AbstractValidator<ExportUsersCommand>
{
    public ExportUsersCommandValidator()
    {
        RuleFor(x => x.Format)
            .Must(ExportFormats.IsSupported).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || UsersListAllowlists.SortBy.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(UsersListAllowlists.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Status)
            .Must(status => status is null || UsersListAllowlists.Status.Contains(status))
            .WithErrorCode(CommonErrors.Format.Code);

        // Khoá ngoài allowlist hay khoá lặp lại là LỖI, không bỏ qua im lặng (ADR-0135 quyết định 3, luật B37).
        // Một luật trên cả mảng — không RuleForEach — để fieldErrors mang đúng khoá "Columns", không "Columns[0]".
        RuleFor(x => x.Columns)
            .Must(columns => columns is null || (columns.All(UsersListAllowlists.ExportColumns.Contains) && columns.Distinct().Count() == columns.Count))
            .WithErrorCode(CommonErrors.Format.Code);

        // `ids` — ADR-0154 quyết định 10: trần 100 (MAX_ITEMS, MaxItems), id lặp (DUPLICATE_ITEMS), đi cùng tham số lọc hay
        // searchText (FORMAT) — gửi cả hai là 400, không vá âm thầm bằng cách bỏ một bên. Sai dạng uuid bị model binding chặn
        // trước validator, cùng FORMAT trên khoá Ids (ModelBindingProblemFactory). Một luật trên cả danh sách: khoá "Ids".
        // `!` chỉ khớp chữ ký non-null của MaximumItems, DistinctItems — hai rule tự cho null đi qua; cây biểu thức vẫn là x.Ids.
        RuleFor(x => x.Ids!)
            .MaximumItems(BulkLimits.MaxItems)
            .DistinctItems(id => id)
            .Must((command, ids) => ids is not { Count: > 0 } || !HasListFilter(command))
            .WithErrorCode(CommonErrors.Format.Code);
    }

    private static bool HasListFilter(ExportUsersCommand command)
        => command.SearchText is not null || command.RoleId is not null || command.Status is not null;
}
