using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ControlAssessments;

// Một câu trả lời trong thân request. `SelectedOptions` là chỉ số đáp án (0 là đáp án đầu theo thứ tự của bộ). Vắng hết giá trị và không đánh dấu `NotApplicable` nghĩa là chưa trả lời.
public sealed record AssessmentAnswerRow(Guid QuestionId, bool NotApplicable, IReadOnlyList<int>? SelectedOptions, string? Text, int? Number);

// POST /api/v1/nong-nghiep/control-assessments/{id}/start — docs/contracts/du-an/control-assessments.md §4. Mở phiếu (Chưa làm → Đang làm); kế hoạch chuyển Đang đánh giá khi là phiếu đầu tiên.
public sealed record StartControlAssessmentCommand(Guid Id) : ICommand;

// PUT /api/v1/nong-nghiep/control-assessments/{id} — §5. Lưu nháp: ghi đè câu trả lời của các câu có trong `Answers`, cộng ghi chú của cả phiếu.
public sealed record SaveControlAssessmentCommand(Guid Id, string? Note, IReadOnlyList<AssessmentAnswerRow>? Answers) : ICommand;

// POST /api/v1/nong-nghiep/control-assessments/{id}/complete — §6. Lưu rồi hoàn thành: mọi câu phải có trả lời (hay Không áp dụng); chấm điểm, đối chiếu ngưỡng; phiếu khoá.
public sealed record CompleteControlAssessmentCommand(Guid Id, string? Note, IReadOnlyList<AssessmentAnswerRow>? Answers) : ICommand;

internal static class AssessmentAnswerRules
{
    public static void Add<T>(AbstractValidator<T> validator, Func<T, string?> note, Func<T, IReadOnlyList<AssessmentAnswerRow>?> answers)
    {
        validator.RuleFor(x => note(x))
            .MaximumLength(ControlAssessment.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("Note");

        validator.RuleForEach(x => answers(x) ?? Array.Empty<AssessmentAnswerRow>()).ChildRules(answer =>
        {
            answer.RuleFor(a => a.QuestionId).RequiredId();
            answer.RuleFor(a => a.Text).MaximumLength(ControlAssessment.TextAnswerMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        }).OverridePropertyName("Answers");
    }
}

internal sealed class SaveControlAssessmentCommandValidator : AbstractValidator<SaveControlAssessmentCommand>
{
    public SaveControlAssessmentCommandValidator() => AssessmentAnswerRules.Add(this, x => x.Note, x => x.Answers);
}

internal sealed class CompleteControlAssessmentCommandValidator : AbstractValidator<CompleteControlAssessmentCommand>
{
    public CompleteControlAssessmentCommandValidator() => AssessmentAnswerRules.Add(this, x => x.Note, x => x.Answers);
}

// Kiểm dùng chung của mọi thao tác làm phiếu: tài khoản liên kết không làm; kế hoạch phải mở (Chờ đánh giá / Đang đánh giá); người làm phải là người phụ trách (DG-BR-02).
internal static class AssessmentGuard
{
    public static Result<ControlPlan> Check(IHouseholdScope scope, ICurrentUser user, ControlPlan? plan)
    {
        if (scope.IsRestricted)
            return Result.Failure<ControlPlan>(ScopeErrors.LinkedAccountReadOnly);

        if (plan is null)
            return Result.Failure<ControlPlan>(ControlPlanErrors.NotFound);

        if (plan.Status is not (ControlPlanStatus.Pending or ControlPlanStatus.InProgress))
            return Result.Failure<ControlPlan>(ControlAssessmentErrors.PlanNotOpen.WithParams(("Status", plan.Status)));

        if (user.UserId is not { } userId || !plan.Assessors.Any(a => !a.IsDeleted && a.UserId == userId))
            return Result.Failure<ControlPlan>(ControlAssessmentErrors.NotAssessor);

        return Result.Success(plan);
    }

    public static IReadOnlyList<AssessmentAnswerInput> ToInputs(IReadOnlyList<AssessmentAnswerRow>? rows)
        => [.. (rows ?? []).Select(r => new AssessmentAnswerInput(r.QuestionId, r.NotApplicable, r.SelectedOptions, r.Text, r.Number))];
}

internal sealed class StartControlAssessmentCommandHandler(
    IControlAssessmentRepository assessments, IHouseholdScope scope, ICurrentUser user, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<StartControlAssessmentCommand, Result>
{
    public async Task<Result> Handle(StartControlAssessmentCommand command, CancellationToken ct)
    {
        var assessment = await assessments.FindByIdAsync(command.Id, ct);
        if (assessment is null)
            return Result.Failure(ControlAssessmentErrors.NotFound);

        var plan = await assessments.FindPlanAsync(assessment.ControlPlanId, ct);
        var guard = AssessmentGuard.Check(scope, user, plan);
        if (guard.IsFailure)
            return Result.Failure(guard.Error!);

        // Đã Đang làm thì mở lại không đổi gì (DG-AC-02.6: mở lại thấy câu trả lời).
        if (assessment.Status == AssessmentStatus.NotStarted)
        {
            var template = await assessments.LoadTemplateAsync(guard.Value.QuestionSetId, ct);
            if (template is null)
                return Result.Failure(ControlPlanErrors.QuestionSetNotFound);

            var started = assessment.Start(time.GetUtcNow(), template.Scoring, template.Sources);
            if (started.IsFailure)
                return started;

            // Phiếu đầu tiên được mở: kế hoạch → Đang đánh giá (KS-BR-02).
            var assessing = guard.Value.StartAssessing();
            if (assessing.IsFailure)
                return assessing;

            audit.Record(CatalogAudit.Of(ControlAssessmentRules.AuditSlug, "start", assessment.Id, guard.Value.Code, new { controlPlanId = assessment.ControlPlanId, householdId = assessment.HouseholdId }));
        }

        return Result.Success();
    }
}

internal sealed class SaveControlAssessmentCommandHandler(
    IControlAssessmentRepository assessments, IHouseholdScope scope, ICurrentUser user, IAuditTrail audit)
    : IRequestHandler<SaveControlAssessmentCommand, Result>
{
    public async Task<Result> Handle(SaveControlAssessmentCommand command, CancellationToken ct)
    {
        var assessment = await assessments.FindByIdAsync(command.Id, ct);
        if (assessment is null)
            return Result.Failure(ControlAssessmentErrors.NotFound);

        var plan = await assessments.FindPlanAsync(assessment.ControlPlanId, ct);
        var guard = AssessmentGuard.Check(scope, user, plan);
        if (guard.IsFailure)
            return Result.Failure(guard.Error!);

        var saved = assessment.SaveAnswers(AssessmentGuard.ToInputs(command.Answers), command.Note);
        if (saved.IsFailure)
            return Result.Failure(ControlAssessmentRules.AtAnswer(saved.Error!));

        audit.Record(CatalogAudit.Of(ControlAssessmentRules.AuditSlug, "save", assessment.Id, guard.Value.Code, new { controlPlanId = assessment.ControlPlanId, householdId = assessment.HouseholdId }));
        return Result.Success();
    }
}

internal sealed class CompleteControlAssessmentCommandHandler(
    IControlAssessmentRepository assessments, IHouseholdScope scope, ICurrentUser user, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<CompleteControlAssessmentCommand, Result>
{
    public async Task<Result> Handle(CompleteControlAssessmentCommand command, CancellationToken ct)
    {
        var assessment = await assessments.FindByIdAsync(command.Id, ct);
        if (assessment is null)
            return Result.Failure(ControlAssessmentErrors.NotFound);

        var plan = await assessments.FindPlanAsync(assessment.ControlPlanId, ct);
        var guard = AssessmentGuard.Check(scope, user, plan);
        if (guard.IsFailure)
            return Result.Failure(guard.Error!);

        var saved = assessment.SaveAnswers(AssessmentGuard.ToInputs(command.Answers), command.Note);
        if (saved.IsFailure)
            return Result.Failure(ControlAssessmentRules.AtAnswer(saved.Error!));

        // DG-AC-02.7, DG-TB-01: còn câu chưa trả lời thì không hoàn thành; chỉ ra từng câu thiếu.
        var missing = assessment.UnansweredQuestionIds();
        if (missing.Count > 0)
            return Result.Failure(CatalogFailures.At(missing.Select(id => (ControlAssessmentRules.AnswerPath(id), ControlAssessmentErrors.AnswerRequired))));

        var now = time.GetUtcNow();
        var completed = assessment.Complete(now, user.UserId);
        if (completed.IsFailure)
            return completed;

        // DG-AC-02.12: phiếu cuối cùng hoàn thành thì kế hoạch → Hoàn thành.
        if (await assessments.CountUnfinishedAsync(assessment.ControlPlanId, assessment.Id, ct) == 0)
        {
            var planDone = guard.Value.Complete(now);
            if (planDone.IsFailure)
                return planDone;
        }

        audit.Record(CatalogAudit.Of(
            ControlAssessmentRules.AuditSlug,
            "complete",
            assessment.Id,
            guard.Value.Code,
            new { controlPlanId = assessment.ControlPlanId, householdId = assessment.HouseholdId, scorePercent = assessment.ScorePercent, passed = assessment.Passed }));
        return Result.Success();
    }
}
