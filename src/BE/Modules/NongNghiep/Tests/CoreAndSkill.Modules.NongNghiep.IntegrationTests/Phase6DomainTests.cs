using CoreAndSkill.Modules.NongNghiep.Application.QuestionSets;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Domain.Notices;
using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Bất biến của miền pha 6 — câu hỏi, bộ câu hỏi, kế hoạch kiểm soát, phiếu đánh giá, thông báo hệ thống. Không cần Docker.
public sealed class Phase6DomainTests
{
    private static readonly DateTimeOffset Now = new(2026, 11, 28, 9, 0, 0, TimeSpan.Zero);

    // ---- Câu hỏi ---------------------------------------------------------------------------------------------------------------------

    private static QuestionContent Choice(string type = "Chọn 1 đáp án", bool correct = true, params (string, bool)[] options)
        => new("Q-001", "Vườn có nhật ký phun thuốc không?", type, correct, null,
            [.. (options.Length == 0 ? [("Có", true), ("Không", false)] : options).Select(o => new QuestionOptionInput(o.Item1, o.Item2))]);

    [Fact]
    public void ASingleChoiceQuestionWithOneCorrectAnswer_IsAccepted_AndAcceptsTheVietnameseTypeLabel_CQ_AC_02_1_02_2()
    {
        var created = Question.Create(Choice());

        created.IsSuccess.ShouldBeTrue();
        created.Value.Type.ShouldBe(QuestionTypes.SingleChoice);
        created.Value.Options.Count.ShouldBe(2);
        created.Value.IsScorable.ShouldBeTrue();
    }

    [Fact]
    public void SingleChoice_NeedsExactlyOneCorrectAnswer_WhenTheSwitchIsOn_CQ_AC_02_3()
    {
        Question.Create(Choice(options: [("Có", false), ("Không", false)])).Error!.Code.ShouldBe("NONGNGHIEP.QUESTION.CORRECT_COUNT");
        Question.Create(Choice(options: [("Có", true), ("Không", true)])).Error!.Code.ShouldBe("NONGNGHIEP.QUESTION.CORRECT_COUNT");
    }

    [Fact]
    public void MultiChoice_NeedsAtLeastOneCorrectAnswer_CQ_AC_02_4()
    {
        Question.Create(Choice("MULTI_CHOICE", options: [("A", true), ("B", true), ("C", false)])).IsSuccess.ShouldBeTrue();
        Question.Create(Choice("MULTI_CHOICE", options: [("A", false), ("B", false)])).Error!.Code.ShouldBe("NONGNGHIEP.QUESTION.CORRECT_COUNT");
    }

    [Fact]
    public void WithTheCorrectAnswerSwitchOff_TheQuestionIsNotScored_AndNoOptionIsCorrect_CQ_BR_03()
    {
        var question = Question.Create(Choice(correct: false)).Value;

        question.IsScorable.ShouldBeFalse();
        question.Options.ShouldAllBe(o => !o.IsCorrect);
    }

    [Fact]
    public void ChoiceQuestions_NeedTwoToTenDistinctOptions_CQ_AC_02_5_02_6_02_7()
    {
        Question.Create(Choice(options: [("Có", true)])).Error!.Code.ShouldBe("NONGNGHIEP.QUESTION.OPTIONS_MIN");
        Question.Create(Choice("MULTI_CHOICE", options: [.. Enumerable.Range(1, 11).Select(i => ($"Đáp án {i}", i == 1))])).Error!.Code.ShouldBe("NONGNGHIEP.QUESTION.OPTIONS_MAX");
        Question.Create(Choice(options: [("Có", true), ("CÓ ", false)])).Error!.Code.ShouldBe("NONGNGHIEP.QUESTION.OPTION_DUPLICATE");
    }

    [Fact]
    public void FreeTextAndScale_HaveNoOptions_AndOnlyTheScaleIsScored_CQ_AC_03_1_03_2()
    {
        var text = Question.Create(new QuestionContent("Q-002", "Mô tả tình trạng vệ sinh", "Văn bản tự do", true, null, [new QuestionOptionInput("x", true)])).Value;
        var scale = Question.Create(new QuestionContent("Q-003", "Mức độ vệ sinh", "Thang điểm", false, null, null)).Value;

        text.Options.ShouldBeEmpty();
        text.HasCorrectAnswer.ShouldBeFalse();
        text.IsScorable.ShouldBeFalse();
        scale.IsScorable.ShouldBeTrue();
    }

    [Fact]
    public void ChangingTheTypeToFreeText_DropsTheOptions_CQ_AC_03_3()
    {
        var question = Question.Create(Choice()).Value;

        question.Update(new QuestionContent("Q-001", "Vườn có nhật ký phun thuốc không?", "FREE_TEXT", false, null, null)).IsSuccess.ShouldBeTrue();

        question.Options.Count(o => !o.IsDeleted).ShouldBe(0);
    }

    [Fact]
    public void ALockedSignature_ChangesWithContentButNotWithTheScoringGuide_CQ_AC_04_2()
    {
        var question = Question.Create(Choice()).Value;
        var same = Question.SignatureOfContent(Choice() with { ScoringGuide = "Xem sổ ghi chép" }).Value;
        var changed = Question.SignatureOfContent(Choice() with { Content = "Nội dung khác" }).Value;

        question.LockedSignature().ShouldBe(same);
        question.LockedSignature().ShouldNotBe(changed);

        question.UpdateLocked("Xem sổ", false).IsSuccess.ShouldBeTrue();
        question.ScoringGuide.ShouldBe("Xem sổ");
        question.IsActive.ShouldBeFalse();
    }

    // ---- Bộ câu hỏi ------------------------------------------------------------------------------------------------------------------

    private static readonly Guid G1 = Guid.Parse("11111111-0000-7000-8000-000000000001");
    private static readonly Guid G2 = Guid.Parse("11111111-0000-7000-8000-000000000002");
    private static readonly Guid Q1 = Guid.Parse("22222222-0000-7000-8000-000000000001");
    private static readonly Guid Q2 = Guid.Parse("22222222-0000-7000-8000-000000000002");
    private static readonly Guid Q3 = Guid.Parse("22222222-0000-7000-8000-000000000003");

    private static QuestionSetContent Set(string method = "Không áp dụng trọng số", IReadOnlyList<QuestionSetGroupInput>? groups = null)
        => new("BCH-01", "Đánh giá vườn rau", "Kiểm tra, giám sát", 70, method, "Ghi chú", true,
            groups ?? [new QuestionSetGroupInput(G1, 60, [new QuestionSetItemInput(Q1, null), new QuestionSetItemInput(Q2, "Chính yếu")]), new QuestionSetGroupInput(G2, 40, [new QuestionSetItemInput(Q3, null)])]);

    [Fact]
    public void ASet_AcceptsTheLabels_AndTheLevelDefaultsToSecondary_AndIsKeptWhateverTheMethod_BCH_AC_02_14_02_15()
    {
        var set = QuestionSet.Create(Set()).Value;

        set.ControlType.ShouldBe(ControlTypes.Inspection);
        set.ScoringMethod.ShouldBe(ScoringMethods.None);
        var items = set.Groups.OrderBy(g => g.SortOrder).SelectMany(g => g.Items.OrderBy(i => i.SortOrder)).ToList();
        items.Select(i => i.Level).ShouldBe([QuestionLevels.Secondary, QuestionLevels.Primary, QuestionLevels.Secondary]);

        // Weight chỉ giữ khi cách tính theo nhóm.
        set.Groups.ShouldAllBe(g => g.Weight == null);
        QuestionSet.Create(Set("BY_GROUP")).Value.Groups.Select(g => g.Weight).Order().ShouldBe([40, 60]);
    }

    [Fact]
    public void ASet_RejectsAThresholdOutsideZeroToHundred_AndAnUnknownLevel_BCH_AC_02_10()
    {
        QuestionSet.Create(Set() with { PassThreshold = 101 }).Error!.Code.ShouldBe("NONGNGHIEP.QUESTION_SET.THRESHOLD_INVALID");
        QuestionSet.Create(Set() with { PassThreshold = -1 }).Error!.Code.ShouldBe("NONGNGHIEP.QUESTION_SET.THRESHOLD_INVALID");
        QuestionSet.Create(Set(groups: [new QuestionSetGroupInput(G1, null, [new QuestionSetItemInput(Q1, "Quan trọng")])])).Error!.Code.ShouldBe("NONGNGHIEP.QUESTION_SET.LEVEL_INVALID");
    }

    [Fact]
    public void ALockedSet_OnlyChangesNameNoteAndActive_AndTheSignatureTellsIfTheStructureChanged_BCH_AC_04_2()
    {
        var set = QuestionSet.Create(Set()).Value;
        set.LockedSignature().ShouldBe(QuestionSet.SignatureOfContent(Set() with { Name = "Tên khác", Note = "x", IsActive = false }).Value);
        set.LockedSignature().ShouldNotBe(QuestionSet.SignatureOfContent(Set() with { PassThreshold = 80 }).Value);
        set.LockedSignature().ShouldNotBe(QuestionSet.SignatureOfContent(Set(groups: [new QuestionSetGroupInput(G1, 100, [new QuestionSetItemInput(Q1, null)])])).Value);

        set.UpdateLocked("Tên khác", "x", false).IsSuccess.ShouldBeTrue();
        set.Name.ShouldBe("Tên khác");
        set.IsActive.ShouldBeFalse();
    }

    [Fact]
    public void UpdatingASetWithTheSameStructure_KeepsTheRows_AndAChangedStructureReplacesTheTree()
    {
        var set = QuestionSet.Create(Set()).Value;
        var before = set.Groups.Select(g => g.Id).ToHashSet();

        set.Update(Set() with { Name = "Đổi tên" }).IsSuccess.ShouldBeTrue();
        set.Groups.Select(g => g.Id).ToHashSet().ShouldBe(before);

        set.Update(Set(groups: [new QuestionSetGroupInput(G1, 100, [new QuestionSetItemInput(Q1, null)])])).IsSuccess.ShouldBeTrue();
        set.Groups.Where(g => !g.IsDeleted).Count().ShouldBe(1);
        before.ShouldAllBe(id => set.Groups.Single(g => g.Id == id).IsDeleted);
    }

    // ---- Bộ kiểm cấu trúc ------------------------------------------------------------------------------------------------------------

    private static IReadOnlyDictionary<Guid, ReferenceState> GroupStates(bool g2Active = true)
        => new Dictionary<Guid, ReferenceState> { [G1] = new("NCH-01", true, false), [G2] = new("NCH-02", g2Active, false) };

    private static IReadOnlyDictionary<Guid, ReferenceState> QuestionStates(bool scorable = true)
        => new Dictionary<Guid, ReferenceState> { [Q1] = new("Q-001", true, scorable), [Q2] = new("Q-002", true, false), [Q3] = new("Q-003", true, false) };

    private static List<(string Path, CoreAndSkill.Core.Domain.Common.Error Error)> Check(
        string method, IReadOnlyList<QuestionSetGroupRow> groups, IReadOnlyDictionary<Guid, ReferenceState>? questions = null, IReadOnlyDictionary<Guid, ReferenceState>? groupStates = null)
        => QuestionSetStructureChecker.Check(method, groups, groupStates ?? GroupStates(), questions ?? QuestionStates(), new HashSet<Guid>(), new HashSet<Guid>());

    [Fact]
    public void TheChecker_AcceptsAValidTree_AndReportsEveryWrongPlaceAtOnce_BCH_TB_01()
    {
        Check("NONE", [new(G1, null, [new(Q1, null)]), new(G2, null, [new(Q2, null)])]).ShouldBeEmpty();

        var errors = Check("NONE", [new(G1, null, []), new(G1, null, [new(Q1, null), new(Q1, null)])]);

        errors.Select(e => e.Path).ShouldContain("Groups[0].Items");
        errors.Select(e => e.Path).ShouldContain("Groups[1].QuestionGroupId");
        errors.Select(e => e.Path).ShouldContain("Groups[1].Items[1].QuestionId");
        errors.Select(e => e.Error.Code).ShouldContain("NONGNGHIEP.QUESTION_SET.DUPLICATE_GROUP");
        errors.Select(e => e.Error.Code).ShouldContain("NONGNGHIEP.QUESTION_SET.DUPLICATE_QUESTION");
        errors.Select(e => e.Error.Code).ShouldContain("NONGNGHIEP.QUESTION_SET.EMPTY_GROUP");
    }

    [Fact]
    public void TheChecker_NeedsAGroupAndAScorableQuestion_BCH_AC_02_8_03_10()
    {
        Check("NONE", []).Single().Error.Code.ShouldBe("NONGNGHIEP.QUESTION_SET.NO_GROUP");
        Check("NONE", [new(G1, null, [new(Q1, null)])], QuestionStates(scorable: false)).Single().Error.Code.ShouldBe("NONGNGHIEP.QUESTION_SET.NO_SCORABLE_QUESTION");
    }

    [Fact]
    public void TheChecker_RequiresGroupWeightsSummingToHundred_OnlyForTheByGroupMethod_BCH_AC_03_7()
    {
        Check("BY_GROUP", [new(G1, 50, [new(Q1, null)]), new(G2, 40, [new(Q2, null)])]).Single().Error.Code.ShouldBe("NONGNGHIEP.QUESTION_SET.WEIGHT_SUM");
        Check("BY_GROUP", [new(G1, 60, [new(Q1, null)]), new(G2, 40, [new(Q2, null)])]).ShouldBeEmpty();
        Check("BY_GROUP", [new(G1, null, [new(Q1, null)]), new(G2, 100, [new(Q2, null)])]).Single().Path.ShouldBe("Groups[0].Weight");
        Check("NONE", [new(G1, 10, [new(Q1, null)]), new(G2, 10, [new(Q2, null)])]).ShouldBeEmpty();
        Check("BY_LEVEL", [new(G1, null, [new(Q1, null)]), new(G2, null, [new(Q2, "Chính yếu")])]).ShouldBeEmpty();
    }

    [Fact]
    public void TheChecker_RejectsAnInactiveGroup_OnlyWhenItIsNewToTheSet_BCH_AC_02_7()
    {
        var rows = new List<QuestionSetGroupRow> { new(G1, null, [new(Q1, null)]), new(G2, null, [new(Q2, null)]) };

        QuestionSetStructureChecker.Check("NONE", rows, GroupStates(g2Active: false), QuestionStates(), new HashSet<Guid>(), new HashSet<Guid>())
            .Single().Error.Code.ShouldBe("NONGNGHIEP.QUESTION_SET.INACTIVE_REFERENCE");

        QuestionSetStructureChecker.Check("NONE", rows, GroupStates(g2Active: false), QuestionStates(), new HashSet<Guid> { G2 }, new HashSet<Guid>()).ShouldBeEmpty();
    }

    // ---- Kế hoạch kiểm soát ----------------------------------------------------------------------------------------------------------

    private static readonly Guid SetId = Guid.Parse("33333333-0000-7000-8000-000000000001");
    private static readonly Guid UserA = Guid.Parse("44444444-0000-7000-8000-000000000001");
    private static readonly Guid UserB = Guid.Parse("44444444-0000-7000-8000-000000000002");
    private static readonly Guid H1 = Guid.Parse("55555555-0000-7000-8000-000000000001");
    private static readonly Guid H2 = Guid.Parse("55555555-0000-7000-8000-000000000002");

    private static ControlPlanContent Plan(IReadOnlyList<ControlPlanHouseholdInput>? households = null, IReadOnlyList<Guid>? assessors = null)
        => new("Kiểm tra quý 4", SetId, "Định kỳ", new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 31), null, assessors ?? [UserA],
            households ?? [new ControlPlanHouseholdInput(H1, new DateOnly(2026, 12, 15)), new ControlPlanHouseholdInput(H2, null)]);

    [Fact]
    public void ADraftPlan_StartsNew_AndFollowsTheLifecycle_KS_BR_01()
    {
        var plan = ControlPlan.Create("KS-0001", Plan()).Value;

        plan.Status.ShouldBe(ControlPlanStatus.New);
        plan.Frequency.ShouldBe(ControlFrequencies.Periodic);
        plan.Lock(Now).IsSuccess.ShouldBeTrue();
        plan.Status.ShouldBe(ControlPlanStatus.Pending);
        plan.LockedAt.ShouldBe(Now);

        plan.StartAssessing().IsSuccess.ShouldBeTrue();
        plan.Status.ShouldBe(ControlPlanStatus.InProgress);
        plan.StartAssessing().IsSuccess.ShouldBeTrue("mở thêm phiếu không đổi gì");

        plan.Complete(Now).IsSuccess.ShouldBeTrue();
        plan.Status.ShouldBe(ControlPlanStatus.Completed);
        plan.Cancel(Now).IsFailure.ShouldBeTrue("Hoàn thành là trạng thái cuối");
    }

    [Fact]
    public void LockingNeedsAtLeastOneHousehold_AndOnlyFromNew_KS_AC_04_2()
    {
        var empty = ControlPlan.Create("KS-0002", Plan(households: [])).Value;

        empty.Lock(Now).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_PLAN.NO_HOUSEHOLD");
        empty.Status.ShouldBe(ControlPlanStatus.New);

        var plan = ControlPlan.Create("KS-0003", Plan()).Value;
        plan.Lock(Now);
        plan.Lock(Now).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_PLAN.INVALID_STATUS");
    }

    [Fact]
    public void APlan_RejectsAnEndBeforeStart_ADateOutsideTheRange_ADuplicateHousehold_AndNoAssessor_KS_AC_02_4_03_4()
    {
        ControlPlan.Create("K", Plan() with { EndDate = new DateOnly(2026, 11, 30) }).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_PLAN.END_BEFORE_START");
        ControlPlan.Create("K", Plan([new ControlPlanHouseholdInput(H1, new DateOnly(2027, 1, 5))])).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_PLAN.PLANNED_DATE_OUT_OF_RANGE");
        ControlPlan.Create("K", Plan([new ControlPlanHouseholdInput(H1, null), new ControlPlanHouseholdInput(H1, null)])).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_PLAN.DUPLICATE_HOUSEHOLD");
        ControlPlan.Create("K", Plan(assessors: [])).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_PLAN.NO_ASSESSOR");
        ControlPlan.Create("K", Plan() with { Frequency = "Hằng ngày" }).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_PLAN.FREQUENCY_INVALID");
    }

    [Fact]
    public void AfterLocking_OnlyTheNoteAndTheAssessorsChange_AndTheHouseholdsStay_KS_AC_04_3()
    {
        var plan = ControlPlan.Create("KS-0004", Plan()).Value;
        plan.Lock(Now);

        plan.UpdateDraft(Plan()).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_PLAN.INVALID_STATUS");
        plan.UpdateOpen("Lưu ý mới", [UserA, UserB]).IsSuccess.ShouldBeTrue();

        plan.Note.ShouldBe("Lưu ý mới");
        plan.Assessors.Count(a => !a.IsDeleted).ShouldBe(2);
        plan.Households.Count(h => !h.IsDeleted).ShouldBe(2);
        plan.UpdateOpen(null, []).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_PLAN.NO_ASSESSOR");
    }

    [Fact]
    public void EditingTheDraft_SyncsHouseholdsByKey_KeepingRowsAndDatesOfTheOnesThatStay_KS_AC_03_5()
    {
        var plan = ControlPlan.Create("KS-0005", Plan()).Value;
        var h1Row = plan.Households.Single(h => h.HouseholdId == H1);

        plan.UpdateDraft(Plan([new ControlPlanHouseholdInput(H1, new DateOnly(2026, 12, 20))])).IsSuccess.ShouldBeTrue();

        plan.Households.Single(h => h.HouseholdId == H1).ShouldBeSameAs(h1Row);
        h1Row.PlannedDate.ShouldBe(new DateOnly(2026, 12, 20));
        plan.Households.Single(h => h.HouseholdId == H2).IsDeleted.ShouldBeTrue();
    }

    [Fact]
    public void OnlyANewPlanCanBeRemoved_AndACancelledOneKeepsItsLockMarker_KS_AC_05_4_05_5()
    {
        var draft = ControlPlan.Create("KS-0006", Plan()).Value;
        draft.Remove().IsSuccess.ShouldBeTrue();
        draft.IsDeleted.ShouldBeTrue();
        draft.Households.ShouldAllBe(h => h.IsDeleted);

        var locked = ControlPlan.Create("KS-0007", Plan()).Value;
        locked.Lock(Now);
        locked.Remove().IsFailure.ShouldBeTrue();
        locked.Cancel(Now).IsSuccess.ShouldBeTrue();
        locked.Status.ShouldBe(ControlPlanStatus.Cancelled);
        locked.LockedAt.ShouldNotBeNull();
        locked.Cancel(Now).IsFailure.ShouldBeTrue("Hủy là cuối, không hoàn tác");
    }

    // ---- Phiếu đánh giá --------------------------------------------------------------------------------------------------------------

    private static AssessmentQuestionSource Source(Guid group, Guid question, string type, string? level = null, bool hasCorrect = true, params (string, bool)[] options)
        => new(group, "Nhóm", group == G1 ? 60 : 40, question, "Q", "Nội dung", type, hasCorrect, null, level, [.. options.Select(o => new OptionSnapshot(o.Item1, o.Item2))]);

    private static ControlAssessment Started(string method, int threshold, params AssessmentQuestionSource[] sources)
    {
        var assessment = ControlAssessment.Create(Guid.NewGuid(), H1);
        assessment.Start(Now, new AssessmentScoringSnapshot(method, threshold), sources).IsSuccess.ShouldBeTrue();
        return assessment;
    }

    private static AssessmentAnswerInput Pick(Guid question, params int[] selected) => new(question, false, selected, null, null);

    [Fact]
    public void StartingAnAssessment_BuildsTheSnapshotInSetOrder_AndOpeningTwiceChangesNothing_DG_AC_02_1()
    {
        var assessment = Started(
            "NONE", 70,
            Source(G1, Q1, QuestionTypes.SingleChoice, null, true, ("Có", true), ("Không", false)),
            Source(G1, Q2, QuestionTypes.FreeText, null, false));

        assessment.Status.ShouldBe(AssessmentStatus.InProgress);
        assessment.Answers.OrderBy(a => a.SortOrder).Select(a => a.QuestionId).ShouldBe([Q1, Q2]);
        assessment.Start(Now.AddHours(1), new AssessmentScoringSnapshot("NONE", 70), []).IsSuccess.ShouldBeTrue();
        assessment.StartedAt.ShouldBe(Now);
    }

    [Fact]
    public void Answers_FollowTheQuestionType_DG_AC_02_2_02_5()
    {
        var assessment = Started(
            "NONE", 70,
            Source(G1, Q1, QuestionTypes.SingleChoice, null, true, ("Có", true), ("Không", false)),
            Source(G1, Q2, QuestionTypes.MultiChoice, null, true, ("A", true), ("B", true), ("C", false)),
            Source(G2, Q3, QuestionTypes.Scale, null, false));

        assessment.SaveAnswers([Pick(Q1, 0, 1)], null).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_ASSESSMENT.ANSWER_INVALID");
        assessment.SaveAnswers([Pick(Q1, 5)], null).IsFailure.ShouldBeTrue();
        assessment.SaveAnswers([new AssessmentAnswerInput(Q3, false, null, null, 11)], null).IsFailure.ShouldBeTrue();
        assessment.SaveAnswers([new AssessmentAnswerInput(Guid.NewGuid(), false, null, null, 1)], null).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_ASSESSMENT.QUESTION_UNKNOWN");
        assessment.SaveAnswers([Pick(Q2, 0, 1), new AssessmentAnswerInput(Q3, false, null, null, 4)], "Ghi chú").IsSuccess.ShouldBeTrue();

        assessment.Note.ShouldBe("Ghi chú");
        assessment.UnansweredQuestionIds().ShouldBe([Q1], "Q1 còn thiếu — lưu nháp không bắt trả lời đủ (DG-AC-02.6, 02.7)");
    }

    [Fact]
    public void Completing_GradesChoiceByTheSetEquality_ScaleByValueOverTen_AndSkipsNotApplicableAndFreeText_DG_AC_02_8()
    {
        var assessment = Started(
            "NONE", 70,
            Source(G1, Q1, QuestionTypes.SingleChoice, null, true, ("Có", true), ("Không", false)),
            Source(G1, Q2, QuestionTypes.MultiChoice, null, true, ("A", true), ("B", true), ("C", false)),
            Source(G2, Q3, QuestionTypes.Scale, null, false),
            Source(G2, Guid.Parse("66666666-0000-7000-8000-000000000001"), QuestionTypes.FreeText, null, false),
            Source(G2, Guid.Parse("66666666-0000-7000-8000-000000000002"), QuestionTypes.SingleChoice, null, true, ("X", true), ("Y", false)));

        assessment.SaveAnswers(
        [
            Pick(Q1, 0),
            Pick(Q2, 0),
            new AssessmentAnswerInput(Q3, false, null, null, 8),
            new AssessmentAnswerInput(Guid.Parse("66666666-0000-7000-8000-000000000001"), false, null, "nhận xét", null),
            new AssessmentAnswerInput(Guid.Parse("66666666-0000-7000-8000-000000000002"), true, null, null, null),
        ], null).IsSuccess.ShouldBeTrue();

        assessment.Complete(Now, UserA).IsSuccess.ShouldBeTrue();

        // Q1 đúng (1), Q2 chọn thiếu B nên sai (0), Q3 thang 8 (0,8); câu tự do, câu Không áp dụng không vào — (1 + 0 + 0,8) / 3 = 60%.
        assessment.ScorePercent.ShouldBe(60m);
        assessment.Passed.ShouldBe(false);
        assessment.Status.ShouldBe(AssessmentStatus.Completed);
        assessment.CompletedByUserId.ShouldBe(UserA);
        assessment.Answers.Single(a => a.QuestionId == Q2).IsCorrect.ShouldBe(false);
        assessment.SaveAnswers([Pick(Q1, 1)], null).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_ASSESSMENT.INVALID_STATUS");
    }

    [Theory]
    [InlineData(3, 70, true, 75)]
    [InlineData(2, 70, false, 50)]
    [InlineData(3, 75, true, 75)]
    public void ThePassResult_IsAtLeastTheThreshold_DG_AC_02_8_02_9_02_10(int right, int threshold, bool passed, int score)
    {
        var questions = Enumerable.Range(1, 4).Select(i => Guid.Parse($"77777777-0000-7000-8000-00000000000{i}")).ToList();
        var assessment = Started("NONE", threshold, [.. questions.Select(q => Source(G1, q, QuestionTypes.SingleChoice, null, true, ("Đúng", true), ("Sai", false)))]);

        assessment.SaveAnswers([.. questions.Select((q, i) => Pick(q, i < right ? 0 : 1))], null).IsSuccess.ShouldBeTrue();
        assessment.Complete(Now, null).IsSuccess.ShouldBeTrue();

        assessment.ScorePercent.ShouldBe((decimal)score);
        assessment.Passed.ShouldBe(passed);
    }

    [Fact]
    public void ByLevel_UsesTheLevelOfTheSnapshot_WithTheFixedWeights_DG_AC_02_16()
    {
        var assessment = Started(
            "BY_LEVEL", 60,
            Source(G1, Q1, QuestionTypes.SingleChoice, QuestionLevels.Primary, true, ("Có", true), ("Không", false)),
            Source(G1, Q2, QuestionTypes.SingleChoice, QuestionLevels.Secondary, true, ("Có", true), ("Không", false)));

        assessment.SaveAnswers([Pick(Q1, 0), Pick(Q2, 1)], null);
        assessment.Complete(Now, null);

        assessment.ScorePercent.ShouldBe(66.67m);
        assessment.Passed.ShouldBe(true);
    }

    [Fact]
    public void CompletingWithAnUnansweredQuestion_Fails_DG_AC_02_7()
    {
        var assessment = Started("NONE", 70, Source(G1, Q1, QuestionTypes.SingleChoice, null, true, ("Có", true), ("Không", false)));

        assessment.Complete(Now, null).Error!.Code.ShouldBe("NONGNGHIEP.CONTROL_ASSESSMENT.INCOMPLETE");
        assessment.Status.ShouldBe(AssessmentStatus.InProgress);
    }

    // ---- Thông báo hệ thống ----------------------------------------------------------------------------------------------------------

    private static SystemNoticeContent Notice(string type = "Tất cả người dùng của đơn vị", IReadOnlyList<Guid>? ids = null, string content = "Bảo trì hệ thống lúc 22h")
        => new("TB-001", "Bảo trì hệ thống", content, type, ids ?? []);

    [Fact]
    public void ADraftNotice_ForAllUsers_NeedsNoRecipientIds_AndForRolesOrUsersNeedsAtLeastOne_THT_AC_02_5_02_8()
    {
        var all = SystemNotice.Create(Notice(ids: [UserA])).Value;
        all.RecipientType.ShouldBe(NoticeRecipientTypes.All);
        all.Recipients.ShouldBeEmpty("kiểu ALL bỏ danh sách");
        all.Status.ShouldBe(NoticeStatus.Draft);

        SystemNotice.Create(Notice("Theo vai trò")).Error!.Code.ShouldBe("NONGNGHIEP.SYSTEM_NOTICE.NO_RECIPIENT");
        SystemNotice.Create(Notice("Theo người dùng", [UserA, UserB])).Value.Recipients.Count.ShouldBe(2);
        SystemNotice.Create(Notice("Theo vai trò", [UserA])).Value.Recipients.Single().RoleId.ShouldBe(UserA);
    }

    [Fact]
    public void TheContent_IsPlainText_AtMostThousandCharacters_THT_AC_02_6_02_7()
    {
        SystemNotice.Create(Notice(content: new string('a', 1000))).IsSuccess.ShouldBeTrue();
        SystemNotice.Create(Notice(content: new string('a', 1001))).Error!.Code.ShouldBe("NONGNGHIEP.SYSTEM_NOTICE.CONTENT_TOO_LONG");
        SystemNotice.Create(Notice(content: "<b>x</b>")).Value.Content.ShouldBe("<b>x</b>");
    }

    [Fact]
    public void ASentNotice_LocksItsContent_CannotBeSentTwiceNorRemoved_ButTheActiveFlagStaysEditable_THT_BR_04()
    {
        var notice = SystemNotice.Create(Notice("Theo người dùng", [UserA])).Value;
        notice.MarkSent(Now).IsSuccess.ShouldBeTrue();

        notice.IsSent.ShouldBeTrue();
        notice.SentAt.ShouldBe(Now);
        notice.MarkSent(Now).Error!.Code.ShouldBe("NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT");
        notice.UpdateDraft(Notice("Theo người dùng", [UserA])).Error!.Code.ShouldBe("NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT");
        notice.RemoveDraft().IsFailure.ShouldBeTrue();

        notice.LockedSignature().ShouldBe(SystemNotice.SignatureOfContent(Notice("Theo người dùng", [UserA]) with { IsActive = false }).Value);
        notice.LockedSignature().ShouldNotBe(SystemNotice.SignatureOfContent(Notice("Theo người dùng", [UserB])).Value);
        notice.SetActive(false);
        notice.IsActive.ShouldBeFalse();
    }

    [Fact]
    public void ADraftNotice_CanBeEditedAndRemoved_AndTheLogRowSnapshotsTheRecipient_THT_AC_02_10_02_11()
    {
        var notice = SystemNotice.Create(Notice("Theo người dùng", [UserA])).Value;
        notice.UpdateDraft(Notice("Theo người dùng", [UserB])).IsSuccess.ShouldBeTrue();
        notice.Recipients.Single(r => !r.IsDeleted).UserId.ShouldBe(UserB);
        notice.RemoveDraft().IsSuccess.ShouldBeTrue();
        notice.IsDeleted.ShouldBeTrue();

        var log = NoticeLog.Success(notice.Id, UserA, "Võ Thanh Trai", "Bảo trì hệ thống", Now);
        log.Channel.ShouldBe("IN_APP");
        log.NoticeType.ShouldBe("SYSTEM");
        log.Status.ShouldBe("SUCCESS");
    }
}
