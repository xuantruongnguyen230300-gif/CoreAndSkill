using CoreAndSkill.Core.Domain.Common;
using FluentValidation;

namespace CoreAndSkill.Core.Application.Common.Behaviors;

// MỘT chỗ chạy validator của một request và gom lỗi theo thuộc tính — ValidationBehavior (đường HTTP) và bước kiểm trước của
// nhập tệp (ADR-0158 quyết định 4) dùng chung, nên luật và placeholder lọc ra dây không thể lệch nhau.
internal static class ValidationRunner
{
    // Rỗng = hợp lệ. Khoá là PropertyName của FluentValidation.
    public static async Task<IReadOnlyDictionary<string, IReadOnlyList<FieldError>>> RunAsync<T>(
        IEnumerable<IValidator<T>> validators, T instance, CancellationToken ct)
        where T : notnull
    {
        var byField = new Dictionary<string, List<FieldError>>(StringComparer.Ordinal);

        foreach (var validator in validators)
        {
            // MỘT ValidationContext RIÊNG cho mỗi validator — be-cqrs-handler.md §6.2. Dùng chung context làm lỗi bị
            // đếm lặp theo số validator khi rule Custom/CustomAsync ghi thẳng vào context.
            var context = new ValidationContext<T>(instance);
            var result = await validator.ValidateAsync(context, ct);

            foreach (var failure in result.Errors)
            {
                var fieldErrors = byField.TryGetValue(failure.PropertyName, out var existing)
                    ? existing
                    : byField[failure.PropertyName] = [];

                fieldErrors.Add(new FieldError(
                    failure.ErrorCode,
                    MessageParamPolicy.Filter(failure.FormattedMessagePlaceholderValues)));
            }
        }

        return byField.ToDictionary(
            kv => kv.Key,
            IReadOnlyList<FieldError> (kv) => kv.Value,
            StringComparer.Ordinal);
    }
}
