using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using NSubstitute;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.FakeLibrary;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// ADR-0178 quyết định 6, 8, 11 — thư viện danh mục mẫu. Ba lớp, không cần Docker:
//   (1) tệp thư viện THẬT nạp được và sạch bất biến;
//   (2) bộ nạp bắt từng bất biến sai (sai thì ném);
//   (3) trang hộp và luật sao chép chạy trên tài nguyên GIẢ cha–con: trọn hoặc không khi một mã trùng, bỏ qua khoá đã kế thừa, sao kèm bản cha,
//       xoá mềm rồi sao lại được (ca này ở CanaryDatabaseTests), thua ca đua → 409.
// Khi lượt tài nguyên thêm ILibraryResource thật, ca "mọi bản mẫu qua validator của lệnh Thêm" thêm vào lượt đó.
public sealed class SampleLibraryTests
{
    // Mười một danh mục có nút *Thêm từ hệ thống* — phải có tệp thư viện nhúng, dù rỗng (cơ chế vẫn chạy, hộp hiện CH-TB-17).
    private static readonly string[] ExpectedFiles =
    [
        "active-ingredients", "agri-products", "crop-groups", "crop-species", "crop-varieties", "disease-locations", "diseases", "equipment",
        "fertilizers", "pathogens", "pesticides",
    ];

    // ---- (1) tệp thật ----------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void TheEmbeddedLibrary_HasAFilePerResourceWithTheAddFromSystemButton()
    {
        var library = new SampleLibrary();

        // Tệp thiếu hay thừa so với mười một danh mục có thư viện thì dòng dưới đỏ.
        library.ResourceKeys.Order().ShouldBe(ExpectedFiles);
        foreach (var key in ExpectedFiles)
            library.GetVersion(key)!.ShouldMatch(@"^\d{4}-\d{2}-\d{2}$", key);
    }

    [Fact]
    public void TheEmbeddedLibrary_LoadsClean_WithEveryInvariant_AndCarriesTheTemplatesOfTheNuoiTrongResources()
    {
        var library = new SampleLibrary();

        foreach (var key in ExpectedFiles)
        {
            var items = library.GetItems(key);
            items.Select(i => i.Key).Distinct(StringComparer.Ordinal).Count().ShouldBe(items.Count, $"{key}: key duy nhất");
            items.Select(i => i.Code).Distinct(StringComparer.OrdinalIgnoreCase).Count().ShouldBe(items.Count, $"{key}: code duy nhất");
        }

        // ADR-0178 câu 2: chưa có danh sách bản mẫu thì tệp rỗng. Lượt Danh mục nuôi trồng điền bốn tệp (mục 8 của spec: 2 nhóm, 15 loài, 15 sản phẩm, giống rỗng);
        // các tệp của danh mục còn lại vẫn rỗng cho tới lượt của chúng. Số bản đúng từng tệp: NuoiTrongLibraryFilesTests.
        var filled = new[] { "crop-groups", "crop-species", "agri-products", "crop-varieties" };
        ExpectedFiles.Where(key => !filled.Contains(key)).Sum(key => library.GetItems(key).Count).ShouldBe(0);
        filled.Sum(key => library.GetItems(key).Count).ShouldBe(32);
    }

    [Fact]
    public void AResourceWithoutAFile_HasAnEmptyLibrary_AndNoVersion()
    {
        var library = new SampleLibrary();

        library.GetItems("price-bank").ShouldBeEmpty();
        library.GetVersion("price-bank").ShouldBeNull();
    }

    // ---- (2) bộ nạp bắt bất biến -------------------------------------------------------------------------------------------------------------

    private static Func<object?> Load(string json) => () => SampleLibrary.FromJson(new Dictionary<string, string> { ["x"] = json }).GetItems("x");

    [Fact]
    public void ALibraryFile_WithTheRightShape_LoadsItsItems_AndKeepsTheWholeElement()
    {
        var library = Build(LibraryFile(GroupItem("g1", "CAYAN", "Cây ăn quả")), LibraryFile(SpeciesItem("s1", "XOAI", "Xoài", "g1", "ghi chú")));

        var item = library.GetItems(Species).ShouldHaveSingleItem();
        item.Key.ShouldBe("s1");
        item.GetString("cropGroupKey").ShouldBe("g1");
        item.GetString("note").ShouldBe("ghi chú");
        item.GetString("khongCo").ShouldBeNull();
    }

    [Fact]
    public void ADuplicateKey_Throws()
        => Should.Throw<InvalidOperationException>(Load(LibraryFile(GroupItem("k", "A", "A"), GroupItem("k", "B", "B")))).Message.ShouldContain("duplicate `key` 'k'");

    [Fact]
    public void ADuplicateCode_IgnoringCase_Throws()
        => Should.Throw<InvalidOperationException>(Load(LibraryFile(GroupItem("k1", "ma", "A"), GroupItem("k2", "MA", "B")))).Message.ShouldContain("`code`");

    [Theory]
    [InlineData("{ \"key\": \"\", \"code\": \"C\", \"name\": \"N\" }", "key")]
    [InlineData("{ \"key\": \"k\", \"code\": \" \", \"name\": \"N\" }", "code")]
    [InlineData("{ \"key\": \"k\", \"code\": \"C\" }", "name")]
    public void AnEmptyKeyCodeOrName_Throws(string item, string field)
        => Should.Throw<InvalidOperationException>(Load(LibraryFile(item))).Message.ShouldContain(field);

    [Fact]
    public void AMissingItemsArray_OrVersion_Throws()
    {
        Should.Throw<InvalidOperationException>(Load("{ \"version\": \"2026-01-01\" }"));
        Should.Throw<InvalidOperationException>(Load("{ \"items\": [] }"));
    }

    [Fact]
    public void ABrokenFile_KeepsThrowing()
    {
        var library = SampleLibrary.FromJson(new Dictionary<string, string> { ["x"] = LibraryFile(GroupItem("k", "A", "A"), GroupItem("k", "B", "B")) });

        Should.Throw<InvalidOperationException>(() => library.GetItems("x"));
        Should.Throw<InvalidOperationException>(() => library.GetVersion("x"));
    }

    // ---- Toàn vẹn cha–con ---------------------------------------------------------------------------------------------------------------

    private static Dictionary<string, string> Parents => new() { ["cropGroupKey"] = Groups };

    [Fact]
    public void Integrity_AcceptsAParentKeyThatExists()
    {
        var library = Build(LibraryFile(GroupItem("g1", "G", "Nhóm")), LibraryFile(SpeciesItem("s1", "S", "Loài", "g1")));

        SampleLibraryIntegrity.Validate(library, [new FakeLibraryResource(Groups), new FakeLibraryResource(Species, Parents)]).ShouldBeEmpty();
    }

    [Fact]
    public void Integrity_CatchesAParentKeyThatPointsNowhere()
    {
        var library = Build(LibraryFile(GroupItem("g1", "G", "Nhóm")), LibraryFile(SpeciesItem("s1", "S", "Loài", "khong-co")));

        var errors = SampleLibraryIntegrity.Validate(library, [new FakeLibraryResource(Groups), new FakeLibraryResource(Species, Parents)]);

        errors.ShouldHaveSingleItem().ShouldContain("khong-co");
    }

    [Fact]
    public void Integrity_CatchesAParentResourceThatIsNotRegistered()
    {
        var library = Build(LibraryFile(), LibraryFile());

        SampleLibraryIntegrity.Validate(library, [new FakeLibraryResource(Species, Parents)]).ShouldHaveSingleItem().ShouldContain(Groups);
    }

    // ---- (3) trang hộp ---------------------------------------------------------------------------------------------------------------------------

    private static (GetLibraryItemsQueryHandler Handler, FakeLibraryResource Species) Page(params string[] speciesItems)
    {
        var library = Build(
            LibraryFile(GroupItem("g1", "G1", "Cây lương thực"), GroupItem("g2", "G2", "Cây ăn quả")),
            LibraryFile(speciesItems));
        var species = new FakeLibraryResource(Species, Parents, display: ["cropGroupKey", "note"], filters: ["cropGroupKey"]);
        return (new GetLibraryItemsQueryHandler(library, [new FakeLibraryResource(Groups), species]), species);
    }

    [Fact]
    public async Task ThePage_ByDefault_ListsTheTemplatesNotYetAdded_WithTheDisplayFields()
    {
        var (handler, species) = Page(
            SpeciesItem("s1", "LUA", "Lúa nước", "g1", "n1"),
            SpeciesItem("s2", "XOAI", "Xoài", "g2"),
            SpeciesItem("s3", "NGO", "Ngô", "g1"));
        species.Rows.Add(new FakeLibraryResource.Row(Guid.NewGuid(), "NGO", "s3"));

        var result = await handler.Handle(new GetLibraryItemsQuery(Species), CancellationToken.None);

        var page = result.Value;
        page.Items.Select(i => i.Key).ShouldBe(["s1", "s2"], "mặc định added = false — Dữ liệu chưa thêm");
        page.TotalCount.ShouldBe(2);
        page.Items[0].Added.ShouldBeFalse();
        page.Items[0].Fields["cropGroupKey"].ShouldBe("g1");
        page.Items[0].Fields["note"].ShouldBe("n1");
        page.Items[1].Fields["note"].ShouldBeNull();
    }

    [Fact]
    public async Task ThePage_WithAddedTrue_ListsTheInheritedOnes()
    {
        var (handler, species) = Page(SpeciesItem("s1", "LUA", "Lúa", null), SpeciesItem("s2", "NGO", "Ngô", null));
        species.Rows.Add(new FakeLibraryResource.Row(Guid.NewGuid(), "NGO", "s2"));

        var result = await handler.Handle(new GetLibraryItemsQuery(Species, Added: true), CancellationToken.None);

        result.Value.Items.ShouldHaveSingleItem().Key.ShouldBe("s2");
        result.Value.Items[0].Added.ShouldBeTrue();
    }

    [Fact]
    public async Task ThePage_AnAddedKeyOfASoftDeletedRow_ShowsAgainAsNotAdded()
    {
        // Xoá mềm bản kế thừa thì kho trả KHÔNG còn library_key đó (bộ lọc xoá mềm của DbContext) → bản mẫu hiện lại ở "chưa thêm".
        var (handler, species) = Page(SpeciesItem("s1", "LUA", "Lúa", null));

        (await handler.Handle(new GetLibraryItemsQuery(Species), CancellationToken.None)).Value.Items.Count.ShouldBe(1);
        species.Rows.Add(new FakeLibraryResource.Row(Guid.NewGuid(), "LUA", "s1"));
        (await handler.Handle(new GetLibraryItemsQuery(Species), CancellationToken.None)).Value.Items.Count.ShouldBe(0);
        species.Rows.Clear();
        (await handler.Handle(new GetLibraryItemsQuery(Species), CancellationToken.None)).Value.Items.Count.ShouldBe(1);
    }

    [Theory]
    [InlineData("toan", "Toán cao cấp")]
    [InlineData("TOÁN", "Toán cao cấp")]
    [InlineData("dau nanh", "Đậu nành")]
    [InlineData("đậu", "Đậu nành")]
    public async Task TheSearch_MatchesCodeOrName_IgnoringCaseAndDiacritics(string search, string expectedName)
    {
        var (handler, _) = Page(SpeciesItem("s1", "MA1", "Toán cao cấp", null), SpeciesItem("s2", "MA2", "Đậu nành", null), SpeciesItem("s3", "MA3", "Lúa", null));

        var result = await handler.Handle(new GetLibraryItemsQuery(Species, search), CancellationToken.None);

        result.Value.Items.ShouldHaveSingleItem().Name.ShouldBe(expectedName);
    }

    [Fact]
    public async Task TheSearch_AlsoMatchesTheCode()
    {
        var (handler, _) = Page(SpeciesItem("s1", "XOAI-CAT", "Xoài", null), SpeciesItem("s2", "LUA", "Lúa", null));

        var result = await handler.Handle(new GetLibraryItemsQuery(Species, "cat"), CancellationToken.None);

        result.Value.Items.ShouldHaveSingleItem().Key.ShouldBe("s1");
    }

    [Fact]
    public async Task TheOwnFilter_MatchesTheDeclaredFieldOnly_CaseInsensitive()
    {
        var (handler, _) = Page(SpeciesItem("s1", "A", "A", "g1"), SpeciesItem("s2", "B", "B", "g2"), SpeciesItem("s3", "C", "C", "g1"));

        var filtered = await handler.Handle(
            new GetLibraryItemsQuery(Species, Filters: new Dictionary<string, string> { ["cropGroupKey"] = "G1" }), CancellationToken.None);
        filtered.Value.Items.Select(i => i.Key).ShouldBe(["s1", "s3"]);

        // Trường không khai ở FilterFields thì bị bỏ qua, không lọc được bằng trường lạ.
        var undeclared = await handler.Handle(
            new GetLibraryItemsQuery(Species, Filters: new Dictionary<string, string> { ["note"] = "x" }), CancellationToken.None);
        undeclared.Value.TotalCount.ShouldBe(3);
    }

    [Fact]
    public async Task ThePage_IsOrderedByCodeWithViVn_ThenKey_AndPaged()
    {
        var (handler, _) = Page(
            SpeciesItem("k3", "B", "x", null), SpeciesItem("k1", "Ă", "x", null), SpeciesItem("k2", "A", "x", null), SpeciesItem("k4", "C", "x", null));

        var first = (await handler.Handle(new GetLibraryItemsQuery(Species, Page: 1, PageSize: 3), CancellationToken.None)).Value;
        var second = (await handler.Handle(new GetLibraryItemsQuery(Species, Page: 2, PageSize: 3), CancellationToken.None)).Value;

        first.Items.Select(i => i.Code).ShouldBe(["A", "Ă", "B"], "vi-VN: A < Ă < B");
        first.TotalCount.ShouldBe(4);
        first.Page.ShouldBe(1);
        first.PageSize.ShouldBe(3);
        second.Items.Select(i => i.Code).ShouldBe(["C"]);
    }

    [Fact]
    public async Task AnEmptyLibrary_GivesAnEmptyPage()
    {
        var (handler, _) = Page();

        var result = await handler.Handle(new GetLibraryItemsQuery(Species), CancellationToken.None);

        result.Value.Items.ShouldBeEmpty();
        result.Value.TotalCount.ShouldBe(0);
    }

    [Fact]
    public async Task AnUnregisteredResource_IsAProgrammingError_NotAUserError()
    {
        var (handler, _) = Page();

        await Should.ThrowAsync<InvalidOperationException>(() => handler.Handle(new GetLibraryItemsQuery("price-bank"), CancellationToken.None));
    }

    [Fact]
    public void ThePageValidator_ChecksPagingAndSearchLength()
    {
        var validator = new GetLibraryItemsQueryValidator();

        validator.Validate(new GetLibraryItemsQuery(Species)).IsValid.ShouldBeTrue();
        validator.Validate(new GetLibraryItemsQuery(Species, Page: 0)).Errors.Single().PropertyName.ShouldBe("Page");
        validator.Validate(new GetLibraryItemsQuery(Species, PageSize: 201)).Errors.Single().PropertyName.ShouldBe("PageSize");
        validator.Validate(new GetLibraryItemsQuery(Species, Search: new string('x', 101))).Errors.Single().ErrorCode.ShouldBe(CommonErrors.MaxLength.Code);
    }

    // ---- (3) sao chép ----------------------------------------------------------------------------------------------------------------------------

    private sealed class Copy
    {
        public FakeLibraryResource GroupsRes { get; } = new(Groups);

        public FakeLibraryResource SpeciesRes { get; } = new(Species, Parents);

        public FakeStoreSession Store { get; }

        public IAuditTrail Audit { get; } = Substitute.For<IAuditTrail>();

        public CopyLibraryItemsCommandHandler Handler { get; }

        public Copy(bool flushResult = true)
        {
            var library = Build(
                LibraryFile(GroupItem("g1", "G1", "Cây lương thực"), GroupItem("g2", "G2", "Cây ăn quả")),
                LibraryFile(SpeciesItem("s1", "LUA", "Lúa", "g1"), SpeciesItem("s2", "NGO", "Ngô", "g1"), SpeciesItem("s3", "XOAI", "Xoài", "g2"), SpeciesItem("s4", "RAU", "Rau", null)));
            Store = new FakeStoreSession(flushResult);
            Handler = new CopyLibraryItemsCommandHandler(library, [GroupsRes, SpeciesRes], Store, Audit);
        }

        public Task<Result<CopyLibraryResultDto>> Run(params string[] keys)
            => Handler.Handle(new CopyLibraryItemsCommand(Species, keys), CancellationToken.None);
    }

    [Fact]
    public async Task Copy_OfAnItemWithoutParent_AddsOne_WithTheDeclaredShape()
    {
        var copy = new Copy();

        var result = await copy.Run("s4");

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        result.Value.AddedCount.ShouldBe(1);
        result.Value.Items.ShouldHaveSingleItem().Key.ShouldBe("s4");
        result.Value.Items[0].Id.ShouldBe(copy.SpeciesRes.Rows.Single().Id);
        copy.SpeciesRes.Added.ShouldHaveSingleItem().ParentIds.ShouldBeEmpty();
        copy.Store.Calls.ShouldBe(1);
    }

    [Fact]
    public async Task Copy_OfAChild_CopiesTheMissingParentFirst_InTheSameRun_AndPassesItsId()
    {
        var copy = new Copy();

        var result = await copy.Run("s1");

        result.Value.AddedCount.ShouldBe(2, "gồm cả bản cha sao kèm");
        result.Value.Items.Select(i => i.Key).ShouldBe(["g1", "s1"], "cha dựng TRƯỚC con");
        var groupId = copy.GroupsRes.Rows.Single().Id;
        copy.SpeciesRes.Added.Single().ParentIds["cropGroupKey"].ShouldBe(groupId);
        copy.Store.Calls.ShouldBe(1, "lưu một lần cho cả chuỗi cha–con");
    }

    [Fact]
    public async Task Copy_OfTwoChildrenOfTheSameParent_CopiesTheParentOnce()
    {
        var copy = new Copy();

        var result = await copy.Run("s1", "s2");

        result.Value.AddedCount.ShouldBe(3);
        copy.GroupsRes.Added.Count.ShouldBe(1);
        copy.SpeciesRes.Added.Select(a => a.ParentIds["cropGroupKey"]).Distinct().Count().ShouldBe(1);
    }

    [Fact]
    public async Task Copy_UsesTheParentTheUnitAlreadyInherited_AndDoesNotCopyItAgain()
    {
        var copy = new Copy();
        var existingParent = Guid.NewGuid();
        copy.GroupsRes.Rows.Add(new FakeLibraryResource.Row(existingParent, "KHAC-MA", "g1"));

        var result = await copy.Run("s1");

        result.Value.AddedCount.ShouldBe(1, "bản cha đã có thì không tính");
        copy.GroupsRes.Added.ShouldBeEmpty();
        copy.SpeciesRes.Added.Single().ParentIds["cropGroupKey"].ShouldBe(existingParent);
    }

    [Fact]
    public async Task Copy_SkipsAKeyTheUnitAlreadyInherited_WithoutErrorAndWithoutCounting()
    {
        var copy = new Copy();
        copy.SpeciesRes.Rows.Add(new FakeLibraryResource.Row(Guid.NewGuid(), "LUA", "s1"));

        var result = await copy.Run("s1", "s4");

        result.IsSuccess.ShouldBeTrue();
        result.Value.AddedCount.ShouldBe(1);
        result.Value.Items.ShouldHaveSingleItem().Key.ShouldBe("s4");
    }

    [Fact]
    public async Task Copy_OfOnlyInheritedKeys_IsASuccessOfZero_WithNoSaveAndNoAudit()
    {
        var copy = new Copy();
        copy.SpeciesRes.Rows.Add(new FakeLibraryResource.Row(Guid.NewGuid(), "LUA", "s1"));

        var result = await copy.Run("s1");

        result.IsSuccess.ShouldBeTrue();
        result.Value.AddedCount.ShouldBe(0);
        result.Value.Items.ShouldBeEmpty();
        copy.Store.Calls.ShouldBe(0);
        copy.Audit.DidNotReceive().Record(Arg.Any<AuditEntry>());
    }

    [Fact]
    public async Task Copy_OfAnUnknownKey_Fails_ListingEveryUnknownKey_AndAddsNothing()
    {
        var copy = new Copy();

        var result = await copy.Run("s4", "khong-co-1", "khong-co-2");

        result.Error!.Code.ShouldBe("NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND");
        result.Error.Type.ShouldBe(ErrorType.BusinessRule);
        result.Error.Params["Keys"].ShouldBe("khong-co-1, khong-co-2");
        copy.SpeciesRes.Added.ShouldBeEmpty();
        copy.Store.Calls.ShouldBe(0);
    }

    [Fact]
    public async Task Copy_WithATakenCode_FailsAllOrNothing_NamingEveryTakenCode_LcTAc043()
    {
        var copy = new Copy();
        copy.SpeciesRes.Rows.Add(new FakeLibraryResource.Row(Guid.NewGuid(), "  lua ", null));     // bản tự tạo mã `lua` — trùng `LUA` không phân biệt hoa thường
        copy.SpeciesRes.Rows.Add(new FakeLibraryResource.Row(Guid.NewGuid(), "RAU", null));

        var result = await copy.Run("s1", "s2", "s4");

        result.Error!.Code.ShouldBe("NONGNGHIEP.LIBRARY.CODE_TAKEN");
        result.Error.Type.ShouldBe(ErrorType.BusinessRule);
        result.Error.Params["Codes"].ShouldBe("LUA, RAU");
        copy.SpeciesRes.Added.ShouldBeEmpty("trọn hoặc không: không thêm gì kể cả bản không trùng");
        copy.GroupsRes.Added.ShouldBeEmpty("cả bản cha cũng không được sao khi cả lô thất bại");
        copy.Store.Calls.ShouldBe(0);
    }

    [Fact]
    public async Task Copy_TheParentGoesThroughTheCodeRuleToo()
    {
        var copy = new Copy();
        copy.GroupsRes.Rows.Add(new FakeLibraryResource.Row(Guid.NewGuid(), "g1", null)); // bản tự tạo của đơn vị mang mã `g1` — trùng mã của bản cha mẫu G1

        var result = await copy.Run("s2");

        result.Error!.Code.ShouldBe("NONGNGHIEP.LIBRARY.CODE_TAKEN");
        result.Error.Params["Codes"].ShouldBe("G1");
        copy.SpeciesRes.Added.ShouldBeEmpty();
    }

    [Fact]
    public async Task Copy_WhenAnItemFailsItsAddValidator_TheWholeRunFails_AndNothingIsSavedOrAudited()
    {
        var copy = new Copy();
        var invalid = new Error("CORE.VALIDATION.FAILED", "x", ErrorType.Validation);
        copy.SpeciesRes.Reject = item => item.Key == "s2" ? invalid : null;

        var result = await copy.Run("s1", "s2");

        result.Error.ShouldBe(invalid);
        copy.Store.Calls.ShouldBe(0);
        copy.Audit.DidNotReceive().Record(Arg.Any<AuditEntry>());
    }

    [Fact]
    public async Task Copy_WhenLosingTheRaceOnTheLibraryKeyIndex_Returns409AlreadyAdded_WithoutAudit()
    {
        var copy = new Copy(flushResult: false);

        var result = await copy.Run("s4");

        result.Error!.Code.ShouldBe("NONGNGHIEP.LIBRARY.ALREADY_ADDED");
        result.Error.Type.ShouldBe(ErrorType.Conflict);
        copy.Audit.DidNotReceive().Record(Arg.Any<AuditEntry>());
    }

    [Fact]
    public async Task Copy_RecordsOneAuditLine_ForTheWholeRun_CarryingTheAddedCount()
    {
        var copy = new Copy();

        await copy.Run("s1", "s4");

        var entry = copy.Audit.ReceivedCalls().Single().GetArguments().Single().ShouldBeOfType<AuditEntry>();
        entry.ActionCode.ShouldBe("nong-nghiep.library.copy");
        entry.TargetType.ShouldBe("nong-nghiep.library");
        entry.TargetId.ShouldBe(Species);
        entry.AfterValueJson.ShouldNotBeNull();
        System.Text.Json.JsonDocument.Parse(entry.AfterValueJson!).RootElement.GetProperty("addedCount").GetInt32().ShouldBe(3);
    }

    [Fact]
    public async Task Copy_AuditIsWrittenOnlyAfterTheSaveSucceeded()
    {
        // Lượt thua ca đua gỡ sạch bộ theo dõi — dòng nhật ký ghi trước sẽ mất. Ghi SAU khi lưu thành công.
        var order = new List<string>();
        var library = Build(LibraryFile(GroupItem("g1", "G1", "N")), LibraryFile(SpeciesItem("s1", "A", "A", null)));
        var store = Substitute.For<ILibraryStoreSession>();
        store.FlushAsync(Arg.Any<CancellationToken>()).Returns(_ => { order.Add("flush"); return true; });
        var audit = Substitute.For<IAuditTrail>();
        audit.When(a => a.Record(Arg.Any<AuditEntry>())).Do(_ => order.Add("audit"));
        var handler = new CopyLibraryItemsCommandHandler(library, [new FakeLibraryResource(Groups), new FakeLibraryResource(Species, Parents)], store, audit);

        await handler.Handle(new CopyLibraryItemsCommand(Species, ["s1"]), CancellationToken.None);

        order.ShouldBe(["flush", "audit"]);
    }

    [Fact]
    public async Task Copy_OfAnUnregisteredResource_IsAProgrammingError()
    {
        var copy = new Copy();

        await Should.ThrowAsync<InvalidOperationException>(
            () => copy.Handler.Handle(new CopyLibraryItemsCommand("price-bank", ["x"]), CancellationToken.None));
    }

    [Fact]
    public async Task Copy_AParentThatTheLibraryDoesNotHave_IsAProgrammingError_NotAUserError()
    {
        var library = Build(LibraryFile(), LibraryFile(SpeciesItem("s1", "A", "A", "khong-co")));
        var handler = new CopyLibraryItemsCommandHandler(
            library, [new FakeLibraryResource(Groups), new FakeLibraryResource(Species, Parents)], new FakeStoreSession(), Substitute.For<IAuditTrail>());

        await Should.ThrowAsync<InvalidOperationException>(() => handler.Handle(new CopyLibraryItemsCommand(Species, ["s1"]), CancellationToken.None));
    }

    // ---- Validator của lệnh sao chép ----------------------------------------------------------------------------------------------------------

    [Fact]
    public void TheCopyValidator_RequiresBetweenOneAndOneHundredDistinctShortKeys()
    {
        var validator = new CopyLibraryItemsCommandValidator();

        validator.Validate(new CopyLibraryItemsCommand(Species, ["a"])).IsValid.ShouldBeTrue();
        validator.Validate(new CopyLibraryItemsCommand(Species, Enumerable.Range(0, 100).Select(i => "k" + i).ToList())).IsValid.ShouldBeTrue();

        validator.Validate(new CopyLibraryItemsCommand(Species, [])).Errors.Single().ErrorCode.ShouldBe(CommonErrors.Required.Code);
        validator.Validate(new CopyLibraryItemsCommand(Species, Enumerable.Range(0, 101).Select(i => "k" + i).ToList())).Errors.Select(e => e.ErrorCode)
            .ShouldContain(CommonErrors.MaxItems.Code);
        validator.Validate(new CopyLibraryItemsCommand(Species, ["a", "a"])).Errors.Single().ErrorCode.ShouldBe(CommonErrors.DuplicateItems.Code);
        validator.Validate(new CopyLibraryItemsCommand(Species, [" "])).Errors.Single().ErrorCode.ShouldBe(CommonErrors.Format.Code);
        validator.Validate(new CopyLibraryItemsCommand(Species, [new string('x', 101)])).Errors.Single().ErrorCode.ShouldBe(CommonErrors.Format.Code);
        validator.Validate(new CopyLibraryItemsCommand(Species, [])).Errors.Single().PropertyName.ShouldBe("Keys");
    }
}
