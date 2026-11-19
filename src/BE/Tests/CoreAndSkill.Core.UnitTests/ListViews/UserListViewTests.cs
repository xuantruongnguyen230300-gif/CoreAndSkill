using CoreAndSkill.Core.Domain.ListViews;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.ListViews;

// docs/database/schema-core.md §9.9, ADR-0134. Entity chỉ giữ giá trị: khuôn khoá, trần độ dài, hình dạng JSON do validator của
// Application kiểm (lượt L2), không phải entity.
public class UserListViewTests
{
    private const string ListKey = "core.users";
    private const string Document = """{"views":[],"defaultId":null}""";

    [Fact]
    public void Create_KeepsTheOwnerTheKeyAndTheDocument_VerbatimAndNotDeleted()
    {
        var owner = Guid.NewGuid();

        var result = UserListView.Create(owner, ListKey, Document);

        result.IsSuccess.ShouldBeTrue();
        var view = result.Value;
        view.UserId.ShouldBe(owner);
        view.ListKey.ShouldBe(ListKey);
        view.Document.ShouldBe(Document);
        view.IsDeleted.ShouldBeFalse();
        view.Id.ShouldNotBe(Guid.Empty);
        view.TenantId.ShouldBe(Guid.Empty, "đơn vị do interceptor gán lúc lưu, không phải factory");
    }

    [Fact]
    public void ReplaceDocument_ReplacesTheWholeDocument_AndLeavesOwnerKeyAndIdAlone()
    {
        var view = UserListView.Create(Guid.NewGuid(), ListKey, Document).Value;
        var (id, owner) = (view.Id, view.UserId);
        const string replacement = """{"views":[{"id":"v-01"}],"defaultId":"v-01"}""";

        var result = view.ReplaceDocument(replacement);

        result.IsSuccess.ShouldBeTrue();
        view.Document.ShouldBe(replacement);
        view.ListKey.ShouldBe(ListKey);
        view.UserId.ShouldBe(owner);
        view.Id.ShouldBe(id);
    }

    [Fact]
    public void Create_TwoViews_GetDistinctIds()
    {
        var owner = Guid.NewGuid();

        UserListView.Create(owner, ListKey, Document).Value.Id
            .ShouldNotBe(UserListView.Create(owner, ListKey, Document).Value.Id);
    }
}
