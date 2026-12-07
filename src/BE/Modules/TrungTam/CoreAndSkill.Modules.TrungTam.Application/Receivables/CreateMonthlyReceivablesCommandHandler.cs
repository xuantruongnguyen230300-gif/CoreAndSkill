using System.Globalization;
using System.Text.Json;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Application.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Receivables;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// "Tạo phiếu thu tháng" (HP-US-01). Chạy lại được: chỉ BỔ SUNG khoản còn thiếu — mỗi (ghi danh, tháng) tối đa một khoản (HP-BR-01), bảo vệ cuối cùng
// là index unique ux_receivable_tenant_enrollment_month_active (hai kế toán bấm cùng lúc: lượt sau vướng index, không tạo trùng).
internal sealed class CreateMonthlyReceivablesCommandHandler(
    IReceivableRepository receivables,
    IAuditTrail auditTrail,
    TimeProvider timeProvider)
    : IRequestHandler<CreateMonthlyReceivablesCommand, Result<MonthlyReceivablesResultDto>>
{
    public async Task<Result<MonthlyReceivablesResultDto>> Handle(CreateMonthlyReceivablesCommand command, CancellationToken ct)
    {
        // Validator đã chặn tháng vắng và tháng không phải ngày đầu tháng nên `!.Value` luôn có giá trị.
        var month = command.Month!.Value;

        // HP-TB-10, HP-AC-01.10: chỉ tạo được tới tháng kế tiếp của tháng hiện tại; tháng đã qua và tháng hiện tại đều được.
        var maxMonth = ReceivableRules.MaxBillingMonth(timeProvider);
        if (month > maxMonth)
            return Failure(ReceivableErrors.MonthTooFar.WithParams(("MaxMonth", maxMonth.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture))));

        if (command.ClassId is { } classId && !await receivables.ClassExistsAsync(classId, ct))
            return Failure(ReceivableErrors.ClassNotFound);

        var enrollments = await receivables.GetBillingEnrollmentsAsync(month, command.ClassId, ct);

        // Lớp cần xét: lớp có ghi danh hiệu lực trong tháng, cộng lớp được chọn tường minh (kể cả chưa có ghi danh nào). Lớp "mọi lớp" mà không có
        // ghi danh hiệu lực nào thì không đáng báo (không có gì để tạo) nên không vào tập này.
        var classIds = enrollments.Select(e => e.ClassId).ToHashSet();
        if (command.ClassId is { } explicitClassId)
            classIds.Add(explicitClassId);

        var classes = await receivables.GetBillingClassesAsync(classIds.ToList(), ct);

        var skipped = new List<MonthlyReceivablesSkippedClassDto>();
        var amountByClass = new Dictionary<Guid, decimal>();
        // `classes` đã theo tên (collation core.vi_vn) rồi id — skippedClasses giữ đúng thứ tự đó, như mọi danh sách của module.
        foreach (var billingClass in classes)
        {
            // HP-BR-02, HP-AC-01.4, HP-AC-01.9: không phát sinh ngoài thời gian chạy của lớp.
            if (!ReceivableRules.IsClassRunningIn(month, billingClass.StartDate, billingClass.EndDate))
            {
                skipped.Add(new MonthlyReceivablesSkippedClassDto(billingClass.Id, billingClass.Name, ReceivableRules.SkipNotRunning));
                continue;
            }

            // HP-BR-02, LH-BR-05: số phải thu = mức học phí hiệu lực của lớp tại tháng — chụp lại vào khoản. Chưa có mức: không tạo.
            var effective = ClassFeeResolver.Resolve(billingClass.Fees, month);
            if (effective.Amount is not { } amount)
            {
                skipped.Add(new MonthlyReceivablesSkippedClassDto(billingClass.Id, billingClass.Name, ReceivableRules.SkipNoFee));
                continue;
            }

            amountByClass[billingClass.Id] = amount;
        }

        var toCreate = new List<BillingEnrollment>();
        var existing = 0;
        foreach (var enrollment in enrollments)
        {
            if (!amountByClass.ContainsKey(enrollment.ClassId))
                continue;

            // HP-BR-01: đã có khoản của (ghi danh, tháng) thì bỏ qua, không tạo trùng.
            if (enrollment.HasReceivable)
                existing++;
            else
                toCreate.Add(enrollment);
        }

        if (toCreate.Count > 0)
        {
            var codes = await GenerateReferenceCodesAsync(toCreate.Count, ct);

            var created = new List<Receivable>(toCreate.Count);
            for (var i = 0; i < toCreate.Count; i++)
            {
                var receivable = Receivable.Create(toCreate[i].EnrollmentId, month, amountByClass[toCreate[i].ClassId], codes[i]);
                if (receivable.IsFailure)
                    return Failure(receivable.Error!);

                created.Add(receivable.Value);
            }

            // Hai lượt cùng tạo phiếu thu một tháng, tập lớp chồng nhau, chạy đồng thời: lượt thua vướng index unique ở lúc lưu sớm này và KHÔNG ghi gì
            // (kể cả khoản không trùng, kể cả nhật ký) — 409 như mọi ca "người khác vừa ghi trước"; bấm lại thì chỉ bổ sung phần còn thiếu (HP-AC-01.2).
            if (!await receivables.AddRangeAsync(created, ct))
                return Failure(CommonErrors.ConcurrencyConflict);

            // HP-BR-14: một dòng nhật ký cho cả lượt tạo (không một dòng mỗi khoản — hàng trăm dòng không thêm thông tin). Không có khoản nào mới thì
            // không có gì đổi nên không ghi.
            auditTrail.Record(new AuditEntry(
                TrungTamAuditActions.ReceivableCreateMonthly,
                TrungTamAuditActions.ReceivableTarget,
                month.ToString("yyyy-MM", CultureInfo.InvariantCulture),
                null,
                JsonSerializer.Serialize(new
                {
                    month = month.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                    classId = command.ClassId,
                    created = created.Count,
                    existing,
                })));
        }

        return Result.Success(new MonthlyReceivablesResultDto(month, toCreate.Count, existing, skipped));
    }

    // Sinh `count` mã tham chiếu đôi một khác nhau VÀ chưa từng dùng trong trung tâm (kể cả của khoản đã xoá — HP-BR-10). Va chạm gần như không xảy ra
    // (~8,5e11 mã); vòng thử lại chỉ là lưới an toàn, và index ux_receivable_tenant_reference_code là bảo vệ cuối cùng.
    private async Task<IReadOnlyList<string>> GenerateReferenceCodesAsync(int count, CancellationToken ct)
    {
        var accepted = new List<string>(count);
        var acceptedSet = new HashSet<string>(StringComparer.Ordinal);

        for (var round = 0; round < ReceivableRules.ReferenceCodeMaxRounds && accepted.Count < count; round++)
        {
            var candidates = new HashSet<string>(StringComparer.Ordinal);
            while (accepted.Count + candidates.Count < count)
            {
                var code = ReceivableReferenceCode.Generate();
                if (!acceptedSet.Contains(code))
                    candidates.Add(code);
            }

            var used = await receivables.GetUsedReferenceCodesAsync(candidates, ct);
            foreach (var code in candidates)
            {
                if (used.Contains(code))
                    continue;

                accepted.Add(code);
                acceptedSet.Add(code);
            }
        }

        // Không sinh đủ mã duy nhất sau ngần ấy vòng là điều không thể xảy ra với không gian mã này: lỗi hệ thống, không phải lỗi nghiệp vụ.
        return accepted.Count == count
            ? accepted
            : throw new InvalidOperationException("Không sinh đủ mã tham chiếu duy nhất cho khoản phải thu.");
    }

    private static Result<MonthlyReceivablesResultDto> Failure(Error error) => Result.Failure<MonthlyReceivablesResultDto>(error);
}
