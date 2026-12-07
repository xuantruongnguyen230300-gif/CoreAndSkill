using Microsoft.AspNetCore.Http;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Phần HTTP dùng chung của hai endpoint thư viện mẫu ở mọi controller danh mục (docs/contracts/du-an/library.md): thân của `library/copy` và bộ lọc riêng của hộp
// lấy từ query string theo tên trường đã khai ở card tài nguyên. Bộ lọc lạ không nằm trong `fields` thì không đọc — handler cũng chỉ áp bộ lọc ILibraryResource.FilterFields.
public sealed record CopyLibraryRequest(IReadOnlyList<string>? Keys);

internal static class LibraryRequests
{
    public static IReadOnlyDictionary<string, string> Filters(IQueryCollection query, params string[] fields)
    {
        var filters = new Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var field in fields)
        {
            var value = query[field].ToString();
            if (!string.IsNullOrWhiteSpace(value))
                filters[field] = value;
        }

        return filters;
    }
}
