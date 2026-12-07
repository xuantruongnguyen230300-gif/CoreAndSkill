using Shouldly;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Phép chặn dưới cho các test đếm của module: nhiều luồng thi công song song cùng cộng bảng, khoá, migration nên số tuyệt đối chỉ chốt được lúc hợp nhất.
internal static class SetAssertions
{
    public static void ShouldBeSupersetOf<T>(this IEnumerable<T> actual, IEnumerable<T> expected)
        => expected.ShouldBeSubsetOf(actual);
}
