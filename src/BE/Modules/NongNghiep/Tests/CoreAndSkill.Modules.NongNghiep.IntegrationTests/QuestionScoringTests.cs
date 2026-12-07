using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Ba cách tính điểm của bộ câu hỏi (spec/nong-nghiep/bo-cau-hoi/business-rules.md BCH-AC-03.x, BCH-BR-04; thuc-hien-danh-gia DG-AC-02.8…10) — hàm THUẦN, không cần Docker.
public sealed class QuestionScoringTests
{
    private static readonly Guid GroupA = Guid.Parse("aaaaaaaa-0000-7000-8000-000000000001");
    private static readonly Guid GroupB = Guid.Parse("bbbbbbbb-0000-7000-8000-000000000002");
    private static readonly Guid GroupC = Guid.Parse("cccccccc-0000-7000-8000-000000000003");

    private static ScoringConfig None() => new(ScoringMethods.None, new Dictionary<Guid, int>());

    private static ScoredQuestion Q(Guid group, decimal credit, string? level = null) => new(group, level, credit);

    private static IReadOnlyList<ScoredQuestion> Many(Guid group, int right, int wrong)
        => [.. Enumerable.Repeat(Q(group, 1m), right), .. Enumerable.Repeat(Q(group, 0m), wrong)];

    // ---- Không áp dụng trọng số ----------------------------------------------------------------------------------------------------

    [Fact]
    public void None_SevenYesOneNoTwoNotApplicable_Is87Point5_BCH_AC_03_3()
    {
        // 10 câu chấm được: 7 đúng, 1 sai, 2 Không áp dụng (không có mặt trong danh sách) → 7 / 8.
        QuestionScoring.Score(None(), Many(GroupA, 7, 1)).ShouldBe(87.5m);
    }

    [Fact]
    public void None_AScaleQuestionCountsItsValueOverTen_BCH_AC_03_3b()
    {
        // Câu A đúng (1 điểm) và câu B thang điểm chọn 8 (0,8 điểm) → (1 + 0,8) / 2 = 90%.
        QuestionScoring.Score(None(), [Q(GroupA, 1m), Q(GroupA, 0.8m)]).ShouldBe(90m);
    }

    [Fact]
    public void ThreeOfFourRight_Is75_AndTwoOfFourIs50_DG_AC_02_8_02_9()
    {
        QuestionScoring.Score(None(), Many(GroupA, 3, 1)).ShouldBe(75m);
        QuestionScoring.Score(None(), Many(GroupA, 2, 2)).ShouldBe(50m);
    }

    [Fact]
    public void NoScorableQuestion_ScoresZero()
        => QuestionScoring.Score(None(), []).ShouldBe(0m);

    [Theory]
    [InlineData(70, 70, true)]
    [InlineData(69.99, 70, false)]
    [InlineData(100, 100, true)]
    [InlineData(0, 0, true)]
    public void Passed_IsAtLeastTheThreshold_DG_AC_02_10(double score, int threshold, bool expected)
        => QuestionScoring.Passed((decimal)score, threshold).ShouldBe(expected);

    // ---- Trọng số theo nhóm --------------------------------------------------------------------------------------------------------

    [Fact]
    public void ByGroup_WeightsSixtyForty_AHundredPercentBFiftyPercent_Is80_BCH_AC_03_5()
    {
        var config = new ScoringConfig(ScoringMethods.ByGroup, new Dictionary<Guid, int> { [GroupA] = 60, [GroupB] = 40 });

        QuestionScoring.Score(config, [.. Many(GroupA, 2, 0), .. Many(GroupB, 1, 1)]).ShouldBe(80m);
    }

    [Fact]
    public void ByGroup_AnAllNotApplicableGroup_HasItsWeightSplitEvenlyAmongTheOthers_BCH_AC_03_6()
    {
        // A 50, B 30, C 20; C toàn Không áp dụng → A 60, B 40; A đạt 100%, B 50% → 80%.
        var config = new ScoringConfig(ScoringMethods.ByGroup, new Dictionary<Guid, int> { [GroupA] = 50, [GroupB] = 30, [GroupC] = 20 });

        QuestionScoring.Score(config, [.. Many(GroupA, 2, 0), .. Many(GroupB, 1, 1)]).ShouldBe(80m);
    }

    [Fact]
    public void ByGroup_WeightsOfSeveralEmptyGroups_AreSplitEvenly()
    {
        // A 40, B 20, C 20, D 20; chỉ A có câu (đạt 50%) → mọi trọng số về A → 50%.
        var config = new ScoringConfig(ScoringMethods.ByGroup, new Dictionary<Guid, int> { [GroupA] = 40, [GroupB] = 20, [GroupC] = 20, [Guid.NewGuid()] = 20 });

        QuestionScoring.Score(config, Many(GroupA, 1, 1)).ShouldBe(50m);
    }

    // ---- Trọng số theo mức độ (Chính yếu 2, Thứ yếu 1) -----------------------------------------------------------------------------

    private static ScoringConfig ByLevel() => new(ScoringMethods.ByLevel, new Dictionary<Guid, int>());

    [Fact]
    public void ByLevel_PrimaryRightSecondaryWrong_Is66Point67_BCH_AC_03_9()
        => QuestionScoring.Score(ByLevel(), [Q(GroupA, 1m, QuestionLevels.Primary), Q(GroupA, 0m, QuestionLevels.Secondary)]).ShouldBe(66.67m);

    [Fact]
    public void ByLevel_ANotApplicableQuestion_ChangesNeitherNumeratorNorDenominator_BCH_AC_03_9b()
    {
        // Câu C Thứ yếu đánh dấu Không áp dụng không có mặt trong danh sách — kết quả vẫn 66,67%.
        var withoutC = QuestionScoring.Score(ByLevel(), [Q(GroupA, 1m, QuestionLevels.Primary), Q(GroupA, 0m, QuestionLevels.Secondary)]);

        withoutC.ShouldBe(66.67m);
    }

    [Fact]
    public void ByLevel_ALevelLeftOutIsWeightedAsSecondary()
        => QuestionScoring.Score(ByLevel(), [Q(GroupA, 1m, null), Q(GroupA, 0m, QuestionLevels.Primary)]).ShouldBe(33.33m);

    [Fact]
    public void TheLevelWeights_AreFixedTwoAndOne_BCH_BR_08()
    {
        QuestionLevels.WeightOf(QuestionLevels.Primary).ShouldBe(2);
        QuestionLevels.WeightOf(QuestionLevels.Secondary).ShouldBe(1);
        QuestionLevels.WeightOf(null).ShouldBe(1);
    }

    // ---- Điểm theo nhóm của chi tiết phiếu --------------------------------------------------------------------------------------------

    [Fact]
    public void GroupPercents_AreEachGroupsRate_RoundedToTwoDecimals_AndAGroupWithoutScoredQuestionsIsAbsent()
    {
        // A: 2/3 đúng → 66,67; B: thang điểm 8 → 80; C không có câu chấm (100% N/A) → vắng.
        var percents = QuestionScoring.GroupPercents([.. Many(GroupA, 2, 1), Q(GroupB, 0.8m)]);

        percents[GroupA].ShouldBe(66.67m);
        percents[GroupB].ShouldBe(80m);
        percents.ContainsKey(GroupC).ShouldBeFalse();
    }

    [Fact]
    public void GroupPercents_TimesTheirWeights_GiveTheByGroupScore_BCH_BR_04()
    {
        // Cùng thành phần với cách tính theo nhóm: 75% × 40 + 50% × 60 = 60%.
        var applicable = (IReadOnlyList<ScoredQuestion>)[.. Many(GroupA, 3, 1), .. Many(GroupB, 1, 1)];
        var config = new ScoringConfig(ScoringMethods.ByGroup, new Dictionary<Guid, int> { [GroupA] = 40, [GroupB] = 60 });

        var percents = QuestionScoring.GroupPercents(applicable);
        (percents[GroupA] * 40 / 100 + percents[GroupB] * 60 / 100).ShouldBe(QuestionScoring.Score(config, applicable));
    }

    [Theory]
    [InlineData(QuestionTypes.SingleChoice, true, true)]
    [InlineData(QuestionTypes.MultiChoice, true, true)]
    [InlineData(QuestionTypes.SingleChoice, false, false)]
    [InlineData(QuestionTypes.Scale, false, true)]
    [InlineData(QuestionTypes.FreeText, false, false)]
    public void IsScorable_IsAChoiceWithACorrectAnswer_OrAScale_BCH_BR_04(string type, bool hasCorrectAnswer, bool expected)
        => QuestionTypes.IsScorable(type, hasCorrectAnswer).ShouldBe(expected);
}
