using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Attendances;
using FluentValidation;
using FluentValidation.Results;

namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

// Bộ rule dùng chung cho lệnh Điểm danh buổi mới, Sửa điểm danh và truy vấn bảng điểm danh (DD-BR-01…03).
internal static class AttendanceFieldRules
{
    // Id bắt buộc: vắng, null hay Guid.Empty đều là REQUIRED.
    public static IRuleBuilderOptions<T, Guid?> RequiredId<T>(this IRuleBuilder<T, Guid?> rule)
        => rule.Must(id => id is not null && id.Value != Guid.Empty).WithErrorCode(CommonErrors.Required.Code);

    // Ngày buổi: bắt buộc, rồi không sau hôm nay theo giờ trung tâm (DD-BR-03, DD-TB-01).
    public static IRuleBuilderOptions<T, DateOnly?> SessionDateRules<T>(
        this IRuleBuilderInitial<T, DateOnly?> rule, TimeProvider timeProvider)
        => rule
            .Cascade(CascadeMode.Stop)
            .NotNull().WithErrorCode(CommonErrors.Required.Code)
            .Must(date => date is null || date.Value <= AttendanceRules.Today(timeProvider))
            .WithErrorCode(AttendanceErrors.SessionDateFuture.Code);

    public static IRuleBuilderOptions<T, string?> OptionalNote<T>(this IRuleBuilder<T, string?> rule)
        => rule.MaximumLength(AttendanceRules.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

    // Danh sách dòng điểm danh: bắt buộc và không rỗng (không có buổi rỗng — DD-AC-01.8), tối đa MaxRows dòng. Mỗi dòng cần ghi danh (id
    // khác rỗng, không lặp), trạng thái thuộc ba giá trị, ghi chú tối đa NoteMaxLength. Lỗi gắn vào đúng ô của đúng dòng — khoá
    // fieldErrors dạng Rows[chỉ số từ 0].EnrollmentId | Status | Note. Viết tay một rule trên cả danh sách vì luật trùng cần so các dòng
    // với nhau. Dòng trùng là dòng ĐỨNG SAU (id đã gặp ở dòng trước).
    public static IRuleBuilderOptionsConditions<T, IReadOnlyList<AttendanceRowInput>> RowsRules<T>(
        this IRuleBuilder<T, IReadOnlyList<AttendanceRowInput>> rule)
        => rule
            .MaximumItems(AttendanceRules.MaxRows)
            .Custom((rows, context) =>
            {
                if (rows is null || rows.Count == 0)
                {
                    Fail(context, "Rows", CommonErrors.Required.Code);
                    return;
                }

                var seen = new HashSet<Guid>();
                for (var i = 0; i < rows.Count; i++)
                {
                    var row = rows[i];
                    var prefix = $"Rows[{i}]";
                    if (row is null)
                    {
                        Fail(context, prefix, CommonErrors.Required.Code);
                        continue;
                    }

                    if (row.EnrollmentId is null || row.EnrollmentId.Value == Guid.Empty)
                        Fail(context, prefix + ".EnrollmentId", CommonErrors.Required.Code);
                    else if (!seen.Add(row.EnrollmentId.Value))
                        Fail(context, prefix + ".EnrollmentId", AttendanceDomainErrors.RowDuplicate.Code);

                    if (string.IsNullOrWhiteSpace(row.Status))
                        Fail(context, prefix + ".Status", CommonErrors.Required.Code);
                    else if (!AttendanceStatusCodes.TryParse(row.Status, out _))
                        Fail(context, prefix + ".Status", CommonErrors.Format.Code);

                    if (row.Note is not null && row.Note.Length > AttendanceRules.NoteMaxLength)
                    {
                        var failure = new ValidationFailure(prefix + ".Note", CommonErrors.MaxLength.Code)
                        {
                            ErrorCode = CommonErrors.MaxLength.Code,
                            FormattedMessagePlaceholderValues = new Dictionary<string, object>
                            {
                                ["MaxLength"] = AttendanceRules.NoteMaxLength,
                            },
                        };
                        context.AddFailure(failure);
                    }
                }
            });

    // Dòng điểm danh đã qua validator → đầu vào của entity.
    public static IReadOnlyList<AttendanceInput> ToInputs(IReadOnlyList<AttendanceRowInput> rows)
        => rows
            .Select(row =>
            {
                AttendanceStatusCodes.TryParse(row.Status, out var status);
                return new AttendanceInput(row.EnrollmentId!.Value, status, row.Note);
            })
            .ToList();

    // Câu hiển thị không nằm ở BE (luật R8): thông điệp của failure chỉ là chính mã; ra dây chỉ có mã (ValidationRunner).
    private static void Fail<T>(ValidationContext<T> context, string property, string code)
        => context.AddFailure(new ValidationFailure(property, code) { ErrorCode = code });
}
