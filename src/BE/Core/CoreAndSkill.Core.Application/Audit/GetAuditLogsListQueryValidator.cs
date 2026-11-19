using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Core.Application.Audit;

// docs/contracts/README.md §8 (khuôn chung) + docs/contracts/audit-logs.md §1. Luật B40: khoảng `from`, `to` bắt buộc, tối đa 366 ngày.
internal sealed class GetAuditLogsListQueryValidator : AbstractValidator<GetAuditLogsListQuery>
{
    private static readonly string[] SortByAllowlist = AuditLogsListAllowlists.SortBy;

    public GetAuditLogsListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.PageSize).InclusiveBetween(1, 200).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.From).NotNull().WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.To).NotNull().WithErrorCode(CommonErrors.Required.Code);

        // Hai rule còn lại gắn vào "To" và chỉ chạy khi cả hai đầu có mặt — thiếu một đầu đã là REQUIRED ở trên, không chồng thêm mã.
        // "To không sau From" và "quá trần" loại trừ nhau: khoảng đã sai thì không báo thêm là quá dài.
        RuleFor(x => x.To)
            .Must((query, to) => to!.Value > query.From!.Value)
            .WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .When(query => query.From is not null && query.To is not null);

        RuleFor(x => x.To)
            .Must((query, to, context) =>
            {
                // AppendArgument TRƯỚC khi trả false — FormattedMessagePlaceholderValues chụp lại lúc dựng thất bại.
                context.MessageFormatter.AppendArgument("MaxDays", AuditLogsListAllowlists.MaxRangeDays);
                return to!.Value - query.From!.Value <= TimeSpan.FromDays(AuditLogsListAllowlists.MaxRangeDays);
            })
            .WithErrorCode(CommonErrors.DateRangeTooLong.Code)
            .When(query => query.From is not null && query.To is not null && query.To > query.From);

        RuleFor(x => x.Actor)
            .MaximumLength(AuditLogsListAllowlists.ActorMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.ActionCode)
            .MaximumLength(AuditLogsListAllowlists.ActionCodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}
