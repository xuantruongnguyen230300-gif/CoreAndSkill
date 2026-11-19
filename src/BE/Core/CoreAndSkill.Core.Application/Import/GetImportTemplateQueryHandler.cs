using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Import;

// Tệp mẫu: `.xlsx`, một sheet, ĐÚNG MỘT dòng — tiêu đề là nhãn FE đã gửi cho từng cột, vắng nhãn thì khoá cột, theo thứ tự tham số
// của lệnh tạo. Cột kiểu `text` (và cột tra cứu — giá trị hiển thị là chữ) định dạng VĂN BẢN: mã số 0 đầu, số dài không bị bảng
// tính đổi (wiki 15 §2.2). KHÔNG dòng ví dụ: dòng ví dụ quên xoá sẽ được nhập thành bản ghi thật. Tên tệp: `<tiền tố>-mau-nhap.xlsx`,
// không ngày giờ. Handler chỉ trả MÔ TẢ; thân tệp ghi sau, ra thẳng luồng phản hồi (cùng khuôn endpoint xuất).
internal sealed class GetImportTemplateQueryHandler(
    IEnumerable<IImportDefinition> definitions,
    ITabularWriterFactory writerFactory)
    : IRequestHandler<GetImportTemplateQuery, Result<ExportFile>>
{
    public Task<Result<ExportFile>> Handle(GetImportTemplateQuery query, CancellationToken ct)
    {
        var definition = definitions.FirstOrDefault(d => string.Equals(d.Type, query.Type, StringComparison.Ordinal));
        if (definition is null)
            return Task.FromResult(Result.Failure<ExportFile>(ImportErrors.UnknownType.WithParams(("ImportType", query.Type))));

        var shape = ImportCommandShape.Of(definition);
        var presentation = query.Presentation ?? new ImportPresentation(null, null, null);
        var invalid = presentation.Validate(shape.Fields);
        if (invalid is not null)
            return Task.FromResult(Result.Failure<ExportFile>(invalid));

        var headers = shape.Fields.Select(f => presentation.LabelOf(f.Key)).ToList();
        var formats = shape.Fields
            .Select(f => f.Kind is ImportFieldKind.Text or ImportFieldKind.Lookup ? TabularColumnFormat.Text : TabularColumnFormat.General)
            .ToList();

        var file = new ExportFile(
            $"{definition.FileNamePrefix}-mau-nhap.xlsx",
            ExportFormats.ContentType(ExportFormats.Xlsx),
            async (output, token) =>
            {
                await using var writer = await writerFactory.CreateAsync(TabularFormat.Xlsx, output, headers, formats, token);
                await writer.CompleteAsync(token);
            });

        return Task.FromResult(Result.Success(file));
    }
}
