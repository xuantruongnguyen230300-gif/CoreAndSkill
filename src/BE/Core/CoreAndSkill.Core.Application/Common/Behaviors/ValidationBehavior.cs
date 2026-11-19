using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Core.Application.Common.Behaviors;

// Chạy TRƯỚC TransactionBehavior — docs/quy-uoc/be-cqrs-handler.md §5.1, §5.2. Trả Result lỗi,
// KHÔNG bao giờ ném ValidationException — mọi lỗi đi qua MỘT đường dựng envelope.
internal sealed class ValidationBehavior<TRequest, TResponse>(IEnumerable<IValidator<TRequest>> validators)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
    where TResponse : IResultFactory<TResponse>
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken)
    {
        if (!validators.Any())
            return await next(cancellationToken);

        var fieldErrors = await ValidationRunner.RunAsync(validators, request, cancellationToken);

        if (fieldErrors.Count == 0)
            return await next(cancellationToken);

        return TResponse.FromError(CommonErrors.ValidationFailed.WithFieldErrors(fieldErrors));
    }
}
