namespace CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;

// Một câu ĐÃ CHẤM của phiếu: chấm được điểm (loại chọn có đáp án đúng, hay thang điểm) và KHÔNG được đánh dấu *Không áp dụng*. `Credit` ∈ [0, 1]: câu chọn đúng là 1, sai là 0; câu thang điểm là giá trị / 10.
// Câu văn bản tự do, câu chọn không bật đáp án đúng, câu *Không áp dụng* KHÔNG vào danh sách này — chúng không có mặt ở cả tử lẫn mẫu (P6-Q02 d, P6-Q03).
public sealed record ScoredQuestion(Guid GroupId, string? Level, decimal Credit);

// Cấu hình tính điểm của phiếu — chép từ bộ câu hỏi lúc mở phiếu. `GroupWeights` có đủ MỌI nhóm của bộ (kể cả nhóm toàn Không áp dụng — để chia lại trọng số), chỉ dùng khi theo nhóm.
public sealed record ScoringConfig(string Method, IReadOnlyDictionary<Guid, int> GroupWeights);

// Ba cách tính điểm của bộ câu hỏi (BCH-BR-04, công thức là chữ của nguồn đọc 27/11/2026) — hàm THUẦN, không đọc database. Điểm là phần trăm 0..100 làm tròn 2 chữ số thập phân (xa số 0).
//   • NONE     — Tỷ lệ đạt tổng = (Tổng điểm câu) / (Tổng câu chấm − Không áp dụng) × 100%; câu thang điểm chấm giá trị ÷ 10 (P6-Q19).
//   • BY_GROUP — Tổng (Tỷ lệ đạt của nhóm × Trọng số nhóm); nhóm không còn câu chấm nào (100% N/A) thì trọng số của nó chia ĐỀU cho các nhóm còn lại (BCH-AC-03.6).
//   • BY_LEVEL — Σ(điểm câu × trọng số mức) ÷ Σ(trọng số mức) × 100%, trọng số cố định Chính yếu 2, Thứ yếu 1 (P6-Q18).
// Không còn câu nào chấm được thì điểm 0.
public static class QuestionScoring
{
    public static decimal Score(ScoringConfig config, IReadOnlyList<ScoredQuestion> applicable)
    {
        if (applicable.Count == 0)
            return 0m;

        decimal percent = config.Method switch
        {
            ScoringMethods.ByGroup => ByGroup(config, applicable),
            ScoringMethods.ByLevel => ByLevel(applicable),
            _ => Rate(applicable) * 100m,
        };

        return decimal.Round(percent, 2, MidpointRounding.AwayFromZero);
    }

    public static bool Passed(decimal scorePercent, int passThreshold) => scorePercent >= passThreshold;

    // Tỷ lệ đạt từng nhóm (%, 2 chữ số thập phân) — đúng thành phần cách tính theo nhóm dùng. Nhóm không có câu nào trong `applicable` vắng khỏi kết quả.
    public static IReadOnlyDictionary<Guid, decimal> GroupPercents(IReadOnlyList<ScoredQuestion> applicable)
        => GroupRates(applicable).ToDictionary(pair => pair.Key, pair => decimal.Round(pair.Value * 100m, 2, MidpointRounding.AwayFromZero));

    private static Dictionary<Guid, decimal> GroupRates(IReadOnlyList<ScoredQuestion> applicable)
        => applicable.GroupBy(q => q.GroupId).ToDictionary(g => g.Key, g => Rate(g));

    private static decimal Rate(IEnumerable<ScoredQuestion> questions)
    {
        var list = questions as IReadOnlyCollection<ScoredQuestion> ?? [.. questions];
        return list.Count == 0 ? 0m : list.Sum(q => q.Credit) / list.Count;
    }

    private static decimal ByGroup(ScoringConfig config, IReadOnlyList<ScoredQuestion> applicable)
    {
        var withData = GroupRates(applicable);
        var weights = config.GroupWeights.Where(pair => withData.ContainsKey(pair.Key)).ToList();
        if (weights.Count == 0)
            return 0m;

        // Trọng số của nhóm không còn câu nào chia đều cho nhóm còn lại.
        var freed = config.GroupWeights.Where(pair => !withData.ContainsKey(pair.Key)).Sum(pair => pair.Value);
        var share = (decimal)freed / weights.Count;

        return weights.Sum(pair => withData[pair.Key] * (pair.Value + share));
    }

    // Σ(điểm câu × trọng số mức) ÷ Σ(điểm tối đa × trọng số mức) × 100% (BCH-BR-04, P6-Q18): trọng số mức cố định, câu Không áp dụng không vào cả tử lẫn mẫu; điểm tối đa mỗi câu là 1.
    private static decimal ByLevel(IReadOnlyList<ScoredQuestion> applicable)
    {
        var numerator = applicable.Sum(q => q.Credit * QuestionLevels.WeightOf(q.Level));
        var denominator = applicable.Sum(q => QuestionLevels.WeightOf(q.Level));
        return denominator == 0 ? 0m : numerator / denominator * 100m;
    }
}
