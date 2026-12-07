using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Chữ trong TỆP XUẤT của nhóm Kiểm soát nội bộ (pha 6) — tiếng Việt cả tiêu đề lẫn giá trị, như ViExportText (hình dạng 9 của luật R8). Mã trên dây là ASCII; nhãn tiếng Việt chỉ sinh ra ở đây.
// Nhãn lấy đúng câu chữ của spec cau-hoi, bo-cau-hoi.
internal static class ControlExportText
{
    public static string QuestionType(string code) => code switch
    {
        QuestionTypes.SingleChoice => "Chọn 1 đáp án",
        QuestionTypes.MultiChoice => "Chọn nhiều đáp án",
        QuestionTypes.FreeText => "Văn bản tự do",
        QuestionTypes.Scale => "Thang điểm",
        _ => code,
    };

    public static string ControlType(string code) => code switch
    {
        ControlTypes.Survey => "Khảo sát nông hộ",
        ControlTypes.Inspection => "Kiểm tra, giám sát",
        ControlTypes.RiskAssessment => "Đánh giá rủi ro",
        ControlTypes.InternalAudit => "Thanh tra nội bộ",
        _ => code,
    };

    public static string ScoringMethod(string code) => code switch
    {
        ScoringMethods.None => "Không áp dụng trọng số",
        ScoringMethods.ByGroup => "Trọng số theo nhóm",
        ScoringMethods.ByLevel => "Trọng số theo mức độ",
        _ => code,
    };
}
