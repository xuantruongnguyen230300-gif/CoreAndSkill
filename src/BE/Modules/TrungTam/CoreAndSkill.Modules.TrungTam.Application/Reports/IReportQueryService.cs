namespace CoreAndSkill.Modules.TrungTam.Application.Reports;

// Phía đọc — chiếu thẳng vào DTO, không qua entity (docs/quy-uoc/be-cqrs-handler.md §11.2).
public interface IReportQueryService
{
    // Mọi khối của trang chủ doanh thu trong MỘT giao dịch chỉ đọc (cùng ảnh chụp dữ liệu) để các khối không lệch nhau (TC-BR-02). month là ngày ĐẦU tháng.
    Task<ReportOverviewDto> GetOverviewAsync(DateOnly month, CancellationToken ct);
}
