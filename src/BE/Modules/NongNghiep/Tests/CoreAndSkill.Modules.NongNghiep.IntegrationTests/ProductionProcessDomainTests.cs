using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData;
using FluentValidation;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Luật thuần của Quy trình sản xuất và Quy định xử lý dịch bệnh — không cần database, không cần Docker (card docs/contracts/du-an/production-processes.md, disease-regulations.md;
// spec/nong-nghiep/{quy-trinh-san-xuat,quy-dinh-dich-benh}/business-rules.md): cây 1/2/3 cấp, id giữ qua PUT, tổng số ngày, xuất bản chụp phiên bản không đổi, kiểm điều kiện xuất bản, trạng thái,
// bộ rule của lệnh (khoá lỗi của dòng trong cây) và thư viện quy trình mẫu nhúng.
public sealed class ProductionProcessDomainTests
{
    private static readonly Guid Species = Guid.NewGuid();

    private static ProcessTaskInput Task(
        string? name = "Việc", int? start = 1, int? end = 3, Guid? id = null, bool required = false, bool recurring = false, IReadOnlyList<ProcessMaterial>? materials = null)
        => new(id, name, null, required, false, false, recurring, start, end, null, null, materials ?? []);

    private static ProcessContentInput Content(
        int levels = 3,
        string name = "Quy trình A",
        IReadOnlyList<ProcessStageInput>? stages = null,
        IReadOnlyList<ProcessStepInput>? steps = null,
        IReadOnlyList<ProcessTaskInput>? tasks = null,
        decimal? yield = null,
        string? yieldUnit = null)
        => new(name, "Trồng trọt", Species, null, "vietgap", ["80"], yield, yieldUnit, "ha", levels, false, null, stages ?? [], steps ?? [], tasks ?? []);

    private static ProcessStageInput Stage(string name, params ProcessStepInput[] steps) => new(null, name, steps);

    private static ProcessStepInput Step(string name, params ProcessTaskInput[] tasks) => new(null, name, tasks);

    private static ProductionProcess ThreeLevels()
        => ProductionProcess.Create(Content(
            stages:
            [
                Stage("Chuẩn bị", Step("Làm đất", Task("Cày", 1, 3), Task("Bón lót", 4, 5))),
                Stage("Chăm sóc", Step("Tưới", Task("Tưới nước", 9, 58))),
            ])).Value;

    // ---- Tạo, chuẩn hoá ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public void ANewProcess_IsADraft_NormalizesNameFieldAndStandard_AndComputesTheFoldedNameKey_QT_AC_01_3()
    {
        var process = ProductionProcess.Create(Content(name: "  Quy  trình   Tía tô  VietGAP ")).Value;

        process.Name.ShouldBe("Quy trình Tía tô VietGAP");
        process.NameKey.ShouldBe("quy trinh tia to vietgap", "không phân biệt hoa thường và dấu (P2-Q31)");
        process.Field.ShouldBe("CROP");
        process.Standard.ShouldBe("VIETGAP");
        process.Status.ShouldBe(ProcessStatus.Draft);
        process.PublishedVersionNo.ShouldBe(0);
        process.HasUnpublishedChanges.ShouldBeFalse();
        process.TotalDays.ShouldBe(0, "chưa có công việc");
        ProductionProcess.ToNameKey("QUY TRÌNH TÍA TÔ").ShouldBe(ProductionProcess.ToNameKey("quy trinh tia to"));
    }

    [Fact]
    public void TheYieldAndItsUnit_GoTogether_OrNotAtAll()
    {
        ProductionProcess.Create(Content(yield: 15m, yieldUnit: "tấn")).Value.YieldUnit.ShouldBe("tan");
        ProductionProcess.Create(Content(yield: 15m)).IsFailure.ShouldBeTrue("có năng suất mà không có đơn vị");
        ProductionProcess.Create(Content(yieldUnit: "tan")).IsFailure.ShouldBeTrue("có đơn vị mà không có năng suất");
        ProductionProcess.Create(Content(yield: -1m, yieldUnit: "tan")).IsFailure.ShouldBeTrue();
    }

    [Fact]
    public void AProcess_NeedsAtLeastOneProvince_AndNoRepeats()
    {
        ProductionProcess.Create(Content() with { ProvinceCodes = [] }).IsFailure.ShouldBeTrue();
        ProductionProcess.Create(Content() with { ProvinceCodes = ["80", "80"] }).IsFailure.ShouldBeTrue();
        ProductionProcess.Create(Content() with { ProvinceCodes = ["80", "01"] }).Value.ProvinceCodes.ShouldBe(["80", "01"]);
    }

    [Fact]
    public void OnlyTheArrayOfTheStructureLevel_MayBeFilled_QT_AC_02_x()
    {
        ProductionProcess.Create(Content(levels: 3, tasks: [Task()])).IsFailure.ShouldBeTrue("3 cấp: mảng công việc gốc phải rỗng");
        ProductionProcess.Create(Content(levels: 2, stages: [Stage("G")])).IsFailure.ShouldBeTrue();
        ProductionProcess.Create(Content(levels: 1, steps: [Step("C")])).IsFailure.ShouldBeTrue();
        ProductionProcess.Create(Content(levels: 4)).IsFailure.ShouldBeTrue();
        ProductionProcess.Create(Content(levels: 0)).IsFailure.ShouldBeTrue();
    }

    // ---- Cây 1/2/3 cấp ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public void TheThreeLevelTree_IsNumbered_1_1_1_1_1_1_AndTheTotalDaysIsTheLatestEndDay_P2_Q19()
    {
        var process = ThreeLevels();

        var roots = ProcessTree.Build(process.StructureLevels, process.Items);

        roots.Select(n => n.Number).ShouldBe(["1", "2"]);
        roots[0].Children.Select(n => n.Number).ShouldBe(["1.1"]);
        roots[0].Children[0].Children.Select(n => n.Number).ShouldBe(["1.1.1", "1.1.2"]);
        process.TotalDays.ShouldBe(58, "ngày kết thúc muộn nhất của mọi công việc");
        ProcessTree.DaysOf(roots[0]).ShouldBe(5, "giai đoạn 1: ngày 1 tới ngày 5");
        ProcessTree.DaysOf(roots[1]).ShouldBe(50, "giai đoạn 2: ngày 9 tới ngày 58");
        ProcessTree.Count(process.Items).ShouldBe((2, 2, 3));
    }

    [Fact]
    public void TheTwoLevelTree_HasStepsAtTheTop_AndTheOneLevelTree_HasTasksAtTheTop()
    {
        var two = ProductionProcess.Create(Content(levels: 2, steps: [Step("A", Task("x", 1, 2)), Step("B", Task("y", 5, 9), Task("z", 3, 4))])).Value;
        var one = ProductionProcess.Create(Content(levels: 1, tasks: [Task("a", 1, 2), Task("b", 2, 40)])).Value;

        var twoRoots = ProcessTree.Build(2, two.Items);
        twoRoots.Select(n => n.Number).ShouldBe(["1", "2"]);
        twoRoots[1].Children.Select(n => n.Number).ShouldBe(["2.1", "2.2"]);
        two.TotalDays.ShouldBe(9);
        ProcessTree.Count(two.Items).ShouldBe((0, 2, 3));

        var oneRoots = ProcessTree.Build(1, one.Items);
        oneRoots.Select(n => n.Item.Name).ShouldBe(["a", "b"]);
        one.TotalDays.ShouldBe(40);
        ProcessTree.Count(one.Items).ShouldBe((0, 0, 2));
    }

    [Fact]
    public void APut_KeepsTheRowsWhoseIdIsSent_AddsNewOnes_AndSoftDeletesTheRest_AndReorders_QT_AC_02_5()
    {
        var process = ThreeLevels();
        var stage1 = ProcessTree.Build(3, process.Items)[0];
        var stage2 = ProcessTree.Build(3, process.Items)[1];
        var task = stage1.Children[0].Children[0].Item;
        var oldIds = process.Items.Select(i => i.Id).ToHashSet();

        // Kéo giai đoạn 2 lên trước, bỏ công việc "Bón lót", thêm một công việc mới vào giai đoạn 1.
        var updated = process.UpdateContent(Content(stages:
        [
            new ProcessStageInput(stage2.Item.Id, "Chăm sóc", [new ProcessStepInput(stage2.Children[0].Item.Id, "Tưới", [Task("Tưới nước", 9, 58, stage2.Children[0].Children[0].Item.Id)])]),
            new ProcessStageInput(stage1.Item.Id, "Chuẩn bị", [new ProcessStepInput(stage1.Children[0].Item.Id, "Làm đất", [Task("Cày sâu", 1, 3, task.Id), Task("Mới", 6, 7)])]),
        ]));

        updated.IsSuccess.ShouldBeTrue();
        var roots = ProcessTree.Build(3, process.Items);
        roots.Select(n => n.Item.Name).ShouldBe(["Chăm sóc", "Chuẩn bị"], "thứ tự mảng là thứ tự hiển thị");
        roots.Select(n => n.Number).ShouldBe(["1", "2"], "số thứ tự đánh lại");
        roots[1].Children[0].Children.Select(n => n.Number).ShouldBe(["2.1.1", "2.1.2"]);
        roots[1].Children[0].Children[0].Item.Id.ShouldBe(task.Id, "id gửi lại thì giữ dòng");
        roots[1].Children[0].Children[0].Item.Name.ShouldBe("Cày sâu");
        oldIds.ShouldNotContain(roots[1].Children[0].Children[1].Item.Id, "không gửi id thì là dòng mới");
        process.Items.Count(i => i.IsDeleted).ShouldBe(1, "chỉ \"Bón lót\" bị xoá mềm");
        process.Items.Single(i => i.IsDeleted).Name.ShouldBe("Bón lót");
    }

    [Fact]
    public void AnUnknownIdOrAWrongTierId_IsTreatedAsANewRow_NotAnError()
    {
        var process = ThreeLevels();
        var stage = ProcessTree.Build(3, process.Items)[0];

        var updated = process.UpdateContent(Content(stages:
        [
            // id của GIAI ĐOẠN dùng cho một CÔNG ĐOẠN, và id lạ cho công việc.
            Stage("Chuẩn bị", new ProcessStepInput(stage.Item.Id, "Làm đất", [Task("Cày", 1, 3, Guid.NewGuid())])),
        ]));

        updated.IsSuccess.ShouldBeTrue();
        var roots = ProcessTree.Build(3, process.Items);
        roots.Count.ShouldBe(1);
        roots[0].Children[0].Item.Id.ShouldNotBe(stage.Item.Id);
        process.Items.Count(i => !i.IsDeleted && i.Kind == ProcessItemKind.Stage).ShouldBe(1);
    }

    [Fact]
    public void ChangingTheStructureLevel_SoftDeletesTheRowsThatAreNotInTheNewTree_QT_AC_02_4()
    {
        var process = ThreeLevels();

        process.UpdateContent(Content(levels: 2, steps: [Step("Công đoạn trống")])).IsSuccess.ShouldBeTrue();

        process.StructureLevels.ShouldBe(2);
        var alive = process.Items.Where(i => !i.IsDeleted).ToList();
        alive.Select(i => i.Kind).ShouldBe([ProcessItemKind.Step]);
        process.Items.Count(i => i.IsDeleted).ShouldBe(7, "2 giai đoạn + 2 công đoạn + 3 công việc");
        process.TotalDays.ShouldBe(0);
    }

    [Fact]
    public void AFailedUpdate_ChangesNothing()
    {
        var process = ThreeLevels();
        var before = process.Items.Count;

        process.UpdateContent(Content(name: "   ")).IsFailure.ShouldBeTrue();

        process.Name.ShouldBe("Quy trình A");
        process.Items.Count.ShouldBe(before);
        process.Items.ShouldAllBe(i => !i.IsDeleted);
    }

    [Fact]
    public void TheTaskRows_KeepEveryFieldIncludingMaterials()
    {
        var material = new ProcessMaterial("FERTILIZER", Guid.NewGuid(), 2000m);
        var process = ProductionProcess.Create(Content(levels: 1, tasks:
        [
            new ProcessTaskInput(null, "  Bón  lót ", "  Hướng dẫn ", true, true, true, true, 2, 4, " Công làm đất ", 16m, [material]),
        ])).Value;

        var item = process.Items.Single();
        item.Name.ShouldBe("Bón lót");
        item.Instruction.ShouldBe("Hướng dẫn");
        (item.IsRequired, item.NeedsTechnicalCheck, item.NeedsApproval, item.IsRecurring).ShouldBe((true, true, true, true));
        (item.StartDay, item.EndDay).ShouldBe((2, 4));
        item.LaborCostType.ShouldBe("Công làm đất");
        item.LaborNorm.ShouldBe(16m);
        item.Materials.ShouldBe([material]);
    }

    // ---- Xuất bản, phiên bản ----------------------------------------------------------------------------------------------------------

    [Fact]
    public void Publish_SnapshotsTheContentAsVersion1_AndTheProcessBecomesActive_QT_AC_03_1()
    {
        var process = ThreeLevels();

        var published = process.Publish();

        published.IsSuccess.ShouldBeTrue();
        published.Value.VersionNo.ShouldBe(1);
        published.Value.ProcessId.ShouldBe(process.Id);
        published.Value.TotalDays.ShouldBe(58);
        published.Value.StructureLevels.ShouldBe(3);
        process.Status.ShouldBe(ProcessStatus.Active);
        process.PublishedVersionNo.ShouldBe(1);
        process.HasUnpublishedChanges.ShouldBeFalse();

        var snapshot = process.Items.Where(i => i.VersionNo == 1).ToList();
        snapshot.Count.ShouldBe(7);
        snapshot.Select(i => i.Id).Intersect(process.Items.Where(i => i.VersionNo == 0).Select(i => i.Id)).ShouldBeEmpty("bản chụp có id mới");
        ProcessTree.Count(snapshot).ShouldBe((2, 2, 3));
        ProcessTree.Build(3, snapshot).Select(n => n.Number).ShouldBe(["1", "2"], "cây của phiên bản nối cha–con bằng id mới");
        ProcessTree.Build(3, snapshot)[0].Children[0].Children.Count.ShouldBe(2);
    }

    [Fact]
    public void EditingAnActiveProcess_KeepsTheStatusAndTheOldVersionUntouched_ThenAVersion2IsPublished_QT_AC_03_3()
    {
        var process = ThreeLevels();
        process.Publish().IsSuccess.ShouldBeTrue();
        var version1Names = process.Items.Where(i => i.VersionNo == 1).Select(i => i.Name).Order().ToList();

        var stage = ProcessTree.Build(3, process.Items.Where(i => i.VersionNo == 0))[0];
        process.UpdateContent(Content(name: "Quy trình A (sửa)", stages: [new ProcessStageInput(stage.Item.Id, "Chuẩn bị mới", [Step("Làm đất mới", Task("Cày mới", 1, 9))])]))
            .IsSuccess.ShouldBeTrue();

        process.Status.ShouldBe(ProcessStatus.Active, "sửa không đổi trạng thái");
        process.HasUnpublishedChanges.ShouldBeTrue();
        process.PublishedVersionNo.ShouldBe(1);
        process.Items.Where(i => i.VersionNo == 1).Select(i => i.Name).Order().ToList().ShouldBe(version1Names, "phiên bản 1 không đổi");
        process.Items.Where(i => i.VersionNo == 1).ShouldAllBe(i => !i.IsDeleted, "xoá mềm nút của bản đang soạn không chạm bản chụp");

        var version2 = process.Publish();

        version2.Value.VersionNo.ShouldBe(2);
        version2.Value.TotalDays.ShouldBe(9);
        process.Items.Where(i => i.VersionNo == 2 && !i.IsDeleted).Select(i => i.Name).Order().ShouldBe(["Cày mới", "Chuẩn bị mới", "Làm đất mới"]);
        process.Items.Where(i => i.VersionNo == 1).Select(i => i.Name).Order().ToList().ShouldBe(version1Names);
    }

    [Fact]
    public void PublishingAnActiveProcessWithNoChanges_IsRefused()
    {
        var process = ThreeLevels();
        process.Publish().IsSuccess.ShouldBeTrue();

        var again = process.Publish();

        again.IsFailure.ShouldBeTrue();
        again.Error!.Code.ShouldBe(ProductionProcessDomainErrors.NothingToPublish.Code);
        process.PublishedVersionNo.ShouldBe(1);
    }

    [Fact]
    public void AnInactiveProcess_CanBePublishedAgain_AndBecomesActive()
    {
        var process = ThreeLevels();
        process.Publish();
        process.Deactivate().IsSuccess.ShouldBeTrue();
        process.Status.ShouldBe(ProcessStatus.Inactive);

        process.Publish().IsSuccess.ShouldBeTrue();

        process.Status.ShouldBe(ProcessStatus.Active);
        process.PublishedVersionNo.ShouldBe(2);
    }

    [Fact]
    public void Deactivate_OnlyWorksOnAnActiveProcess_QT_AC_03_4()
    {
        var draft = ThreeLevels();
        draft.Deactivate().Error!.Code.ShouldBe(ProductionProcessDomainErrors.NotActive.Code);

        var active = ThreeLevels();
        active.Publish();
        active.Deactivate().IsSuccess.ShouldBeTrue();
        active.Deactivate().IsFailure.ShouldBeTrue("đã dừng rồi");
        active.PublishedVersionNo.ShouldBe(1);
    }

    [Fact]
    public void RemovingAProcess_SoftDeletesTheLoadedWorkingRows()
    {
        var process = ThreeLevels();

        process.Remove();

        process.IsDeleted.ShouldBeTrue();
        process.Items.ShouldAllBe(i => i.IsDeleted);
    }

    // ---- Điều kiện xuất bản -----------------------------------------------------------------------------------------------------------

    [Fact]
    public void AProcessWithNoTasks_CannotBePublished_AndSaysSo_QT_AC_03_2()
    {
        var process = ProductionProcess.Create(Content(levels: 3)).Value;

        var issues = process.FindPublishIssues();

        issues.ShouldBe([new ProcessPublishIssue("Stages", ProcessPublishIssueKind.NoTasks)]);
        process.Publish().Error!.Code.ShouldBe(ProductionProcessDomainErrors.PublishIncomplete.Code);
        process.Status.ShouldBe(ProcessStatus.Draft);
        process.PublishedVersionNo.ShouldBe(0);
        process.Items.ShouldAllBe(i => i.VersionNo == 0, "xuất bản hỏng không để lại bản chụp nửa vời");
    }

    [Fact]
    public void Publish_ListsEveryMissingPiece_UnderTheKeyOfItsNode_QT_AC_02_9()
    {
        var process = ProductionProcess.Create(Content(stages:
        [
            Stage("", Step("Làm đất", Task("Cày", null, 3), Task("", 4, null))),
            Stage("Trống"),
            Stage("Có công đoạn trống", Step("Rỗng")),
        ])).Value;

        var issues = process.FindPublishIssues().Select(i => (i.Path, i.Kind)).ToList();

        issues.ShouldContain(("Stages[0].Name", ProcessPublishIssueKind.NodeNameRequired));
        issues.ShouldContain(("Stages[0].Steps[0].Tasks[0].StartDay", ProcessPublishIssueKind.TaskDaysRequired));
        issues.ShouldContain(("Stages[0].Steps[0].Tasks[1].Name", ProcessPublishIssueKind.NodeNameRequired));
        issues.ShouldContain(("Stages[0].Steps[0].Tasks[1].EndDay", ProcessPublishIssueKind.TaskDaysRequired));
        issues.ShouldContain(("Stages[1].Steps", ProcessPublishIssueKind.EmptyBranch), "giai đoạn không có công đoạn");
        issues.ShouldContain(("Stages[2].Steps[0].Tasks", ProcessPublishIssueKind.EmptyBranch), "công đoạn không có công việc");
        issues.ShouldNotContain(i => i.Kind == ProcessPublishIssueKind.NoTasks, "có công việc (dù thiếu ngày)");
    }

    [Fact]
    public void TheIssuesOfTheTwoAndOneLevelTrees_UseTheirOwnRootKeys()
    {
        var two = ProductionProcess.Create(Content(levels: 2, steps: [Step("A"), Step("B", Task("", 1, 2))])).Value;
        var one = ProductionProcess.Create(Content(levels: 1, tasks: [Task("a", null, null)])).Value;

        two.FindPublishIssues().Select(i => i.Path).ShouldBe(["Steps[0].Tasks", "Steps[1].Tasks[0].Name"], ignoreOrder: true);
        one.FindPublishIssues().Select(i => i.Path).ShouldBe(["Tasks[0].StartDay", "Tasks[0].EndDay"], ignoreOrder: true);
    }

    // ---- Bộ rule của lệnh (validator) -------------------------------------------------------------------------------------------------

    private static CreateProductionProcessCommand Command(
        string? name = "Quy trình",
        IReadOnlyList<string>? provinces = null,
        int? levels = 3,
        IReadOnlyList<ProcessStageRow>? stages = null,
        IReadOnlyList<ProcessStepRow>? steps = null,
        IReadOnlyList<ProcessTaskRow>? tasks = null,
        decimal? yield = null,
        string? yieldUnit = null,
        string? standard = "VIETGAP")
        => new(name, "CROP", Species, null, standard, provinces ?? ["80"], yield, yieldUnit, levels, false, null, stages, steps, tasks);

    private static ProcessTaskRow TaskRow(
        string? name = "Việc", int? start = 1, int? end = 2, IReadOnlyList<ProcessMaterialRow>? materials = null, string? instruction = null, string? labor = null, decimal? laborNorm = null)
        => new(null, name, instruction, false, false, false, false, start, end, labor, laborNorm, materials);

    private static IReadOnlyDictionary<string, List<string>> Errors(CreateProductionProcessCommand command)
    {
        var validator = (IValidator<CreateProductionProcessCommand>)Activator.CreateInstance(
            typeof(CreateProductionProcessCommand).Assembly.GetType("CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses.CreateProductionProcessCommandValidator")!)!;
        return validator.Validate(command).Errors
            .GroupBy(e => e.PropertyName)
            .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorCode).ToList());
    }

    [Fact]
    public void TheValidator_AcceptsADraftWithEmptyNamesAndNoDates_ButNotMissingTopLevelFields_QT_AC_01_2()
    {
        Errors(Command(stages: [new ProcessStageRow(null, "", [new ProcessStepRow(null, null, [TaskRow(null, null, null)])])])).ShouldBeEmpty("bản nháp được để trống tên và ngày");

        var empty = Errors(new CreateProductionProcessCommand(null, null, Guid.Empty, null, null, null, null, null, null, false, null, null, null, null));
        foreach (var field in new[] { "Name", "Field", "CropSpeciesId", "Standard", "ProvinceCodes", "StructureLevels" })
            empty[field].ShouldContain("CORE.VALIDATION.REQUIRED", field);
    }

    [Fact]
    public void TheValidator_PutsEachLimitUnderTheKeyOfTheExactRow()
    {
        var errors = Errors(Command(
            name: new string('n', 201),
            provinces: ["80", "80"],
            standard: "ISO_9001",
            stages:
            [
                new ProcessStageRow(null, new string('g', 201), [new ProcessStepRow(null, "C", [
                    TaskRow("ok", 0, 2),
                    TaskRow("ok", 5, 3),
                    TaskRow("ok", 1, 4000),
                    TaskRow(new string('v', 201), 1, 2, instruction: new string('h', 1001), labor: new string('l', 101), laborNorm: -1m),
                    TaskRow("ok", 1, 2, [new ProcessMaterialRow("LẠ", Guid.NewGuid(), 1m), new ProcessMaterialRow("PESTICIDE", Guid.Empty, null), new ProcessMaterialRow("PESTICIDE", Guid.NewGuid(), -2m)]),
                ])]),
            ]));

        errors["Name"].ShouldBe(["CORE.VALIDATION.MAX_LENGTH"]);
        errors["Standard"].ShouldBe(["CORE.VALIDATION.FORMAT"]);
        errors["ProvinceCodes"].ShouldBe(["CORE.VALIDATION.DUPLICATE_ITEMS"]);
        errors["Stages[0].Name"].ShouldBe(["CORE.VALIDATION.MAX_LENGTH"]);
        const string tasks = "Stages[0].Steps[0].Tasks";
        errors[$"{tasks}[0].StartDay"].ShouldBe(["CORE.VALIDATION.FORMAT"]);
        errors[$"{tasks}[1].EndDay"].ShouldBe(["CORE.VALIDATION.FORMAT"], "ngày kết thúc trước ngày bắt đầu");
        errors[$"{tasks}[2].EndDay"].ShouldBe(["CORE.VALIDATION.FORMAT"], "quá 3650 ngày");
        errors[$"{tasks}[3].Name"].ShouldBe(["CORE.VALIDATION.MAX_LENGTH"]);
        errors[$"{tasks}[3].Instruction"].ShouldBe(["CORE.VALIDATION.MAX_LENGTH"]);
        errors[$"{tasks}[3].LaborCostType"].ShouldBe(["CORE.VALIDATION.MAX_LENGTH"]);
        errors[$"{tasks}[3].LaborNorm"].ShouldBe(["CORE.VALIDATION.FORMAT"]);
        errors[$"{tasks}[4].Materials[0].MaterialGroup"].ShouldBe(["CORE.VALIDATION.FORMAT"]);
        errors[$"{tasks}[4].Materials[1].MaterialId"].ShouldBe(["CORE.VALIDATION.REQUIRED"]);
        errors[$"{tasks}[4].Materials[1].Norm"].ShouldBe(["CORE.VALIDATION.REQUIRED"]);
        errors[$"{tasks}[4].Materials[2].Norm"].ShouldBe(["CORE.VALIDATION.FORMAT"]);
    }

    [Fact]
    public void TheValidator_RejectsTheArrayOfAnotherLevel_AndBadLevelsAndYield()
    {
        Errors(Command(levels: 3, steps: [new ProcessStepRow(null, "x", null)], tasks: [TaskRow()]))
            .Keys.ShouldBe(["Steps", "Tasks"], ignoreOrder: true);
        Errors(Command(levels: 2, stages: [new ProcessStageRow(null, "x", null)]))["Stages"].ShouldBe(["CORE.VALIDATION.FORMAT"]);
        Errors(Command(levels: 4))["StructureLevels"].ShouldBe(["CORE.VALIDATION.FORMAT"]);
        Errors(Command(yield: 5m))["YieldUnit"].ShouldBe(["CORE.VALIDATION.REQUIRED"]);
        Errors(Command(yield: 5m, yieldUnit: "lạ"))["YieldUnit"].ShouldBe(["CORE.VALIDATION.FORMAT"]);
        Errors(Command(yieldUnit: "tan"))["YieldUnit"].ShouldBe(["CORE.VALIDATION.FORMAT"]);
        Errors(Command(provinces: []))["ProvinceCodes"].ShouldBe(["CORE.VALIDATION.REQUIRED"]);
        Errors(Command(provinces: [.. Enumerable.Range(1, 71).Select(n => n.ToString("00"))]))["ProvinceCodes"].ShouldBe(["CORE.VALIDATION.MAX_ITEMS"]);
    }

    [Fact]
    public void TheValidator_CapsTheTreeSize()
    {
        var manyStages = Enumerable.Range(0, ProductionProcess.MaxStages + 1).Select(_ => new ProcessStageRow(null, "g", null)).ToList();
        var manyTasks = Enumerable.Range(0, ProductionProcess.MaxTasks + 1).Select(_ => TaskRow()).ToList();

        Errors(Command(levels: 3, stages: manyStages))["Stages"].ShouldBe(["CORE.VALIDATION.MAX_ITEMS"]);
        Errors(Command(levels: 1, tasks: manyTasks))["Tasks"].ShouldBe(["CORE.VALIDATION.MAX_ITEMS"]);
    }

    // ---- Nơi dùng khi xoá (seam của lượt Mùa vụ) -----------------------------------------------------------------------------------------

    // Seam thay bằng bản trả hai mùa vụ để kiểm lỗi, tham số và việc không xoá gì (QT-AC-05.2, QT-TB-03); hiện thực thật (đếm mùa vụ trong database) được kiểm ở SeasonLaunchEndpointsTests.
    [Fact]
    public async Task Delete_IsRefusedWhileASeasonUsesTheProcess_AndCarriesTheNamesOfTheSeasons_QT_AC_05_2()
    {
        var process = ThreeLevels();
        var repository = Substitute.For<IProductionProcessRepository>();
        repository.FindByIdAsync(process.Id, Arg.Any<CancellationToken>()).Returns(process);
        var usage = Substitute.For<IProductionProcessUsage>();
        usage.FindSeasonsAsync(process.Id, Arg.Any<CancellationToken>()).Returns(new SeasonUsage(7, ["V1", "V2", "V3", "V4", "V5", "V6", "V7"]));
        var handler = new DeleteProductionProcessCommandHandler(repository, usage, Substitute.For<IAuditTrail>());

        var refused = await handler.Handle(new DeleteProductionProcessCommand(process.Id), CancellationToken.None);

        refused.IsFailure.ShouldBeTrue();
        refused.Error!.Code.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.IN_USE");
        refused.Error.Type.ShouldBe(ErrorType.BusinessRule);
        refused.Error.Params!["Name"].ShouldBe("Quy trình A");
        refused.Error.Params["SeasonCount"].ShouldBe("7");
        refused.Error.Params["SeasonNames"].ShouldBe("V1, V2, V3, V4, V5", "tối đa 5 tên");
        process.IsDeleted.ShouldBeFalse("không xoá gì");
        await repository.DidNotReceive().RemoveSnapshotsAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Delete_OfARegulation_IsRefusedWhileASeasonChoosesIt_QD_AC_03_2()
    {
        var regulation = DiseaseRegulation.Create("Quy định", "CROP", Species, null, null, "Mô tả").Value;
        var repository = Substitute.For<IDiseaseRegulationRepository>();
        repository.FindByIdAsync(regulation.Id, Arg.Any<CancellationToken>()).Returns(regulation);
        var usage = Substitute.For<IDiseaseRegulationUsage>();
        usage.FindSeasonsAsync(regulation.Id, Arg.Any<CancellationToken>()).Returns(new SeasonUsage(1, ["Vụ xuân"]));
        var scope = Substitute.For<IHouseholdScope>();
        scope.IsRestricted.Returns(false);
        var handler = new DeleteDiseaseRegulationCommandHandler(repository, usage, scope, Substitute.For<IAuditTrail>());

        var refused = await handler.Handle(new DeleteDiseaseRegulationCommand(regulation.Id), CancellationToken.None);

        refused.IsFailure.ShouldBeTrue();
        refused.Error!.Code.ShouldBe("NONGNGHIEP.DISEASE_REGULATION.IN_USE");
        refused.Error.Params!["SeasonCount"].ShouldBe("1");
        refused.Error.Params["SeasonNames"].ShouldBe("Vụ xuân");
        regulation.IsDeleted.ShouldBeFalse();
    }

    [Fact]
    public async Task Delete_WhenNoSeasonUsesIt_SoftDeletesTheProcessAndItsSnapshots()
    {
        var process = ThreeLevels();
        var repository = Substitute.For<IProductionProcessRepository>();
        repository.FindByIdAsync(process.Id, Arg.Any<CancellationToken>()).Returns(process);
        var usage = Substitute.For<IProductionProcessUsage>();
        usage.FindSeasonsAsync(process.Id, Arg.Any<CancellationToken>()).Returns(SeasonUsage.None);
        var handler = new DeleteProductionProcessCommandHandler(repository, usage, Substitute.For<IAuditTrail>());

        var deleted = await handler.Handle(new DeleteProductionProcessCommand(process.Id), CancellationToken.None);

        deleted.IsSuccess.ShouldBeTrue();
        process.IsDeleted.ShouldBeTrue();
        await repository.Received(1).RemoveSnapshotsAsync(process.Id, Arg.Any<CancellationToken>());
    }

    // ---- Thư viện quy trình mẫu -------------------------------------------------------------------------------------------------------

    [Fact]
    public void TheEmbeddedSampleLibrary_Loads_AndEverySampleCanBePublishedAsIs_QT_AC_06_x()
    {
        var library = new ProcessSampleLibrary();

        library.All.Count.ShouldBeGreaterThanOrEqualTo(2);
        library.All.Select(s => s.StructureLevels).Distinct().Order().ToList().ShouldBe([1, 3], "mẫu minh hoạ đủ cấu trúc 3 và 1 cấp");
        library.All.Select(s => s.Key).Distinct().Count().ShouldBe(library.All.Count);
        library.All.ShouldAllBe(s => s.Key.StartsWith("production-process."));

        foreach (var sample in library.All)
        {
            var process = ProductionProcess.Create(new ProcessContentInput(
                sample.Name, "CROP", Species, null, sample.Standard, ["80"], null, null, "ha", sample.StructureLevels, false, sample.Description, sample.Stages, sample.Steps, sample.Tasks)).Value;

            process.FindPublishIssues().ShouldBeEmpty(sample.Key);
            process.Publish().IsSuccess.ShouldBeTrue(sample.Key);
        }
    }

    [Fact]
    public void TheSampleViews_ComputeNumbersDaysAndCounts_LikeTheTree()
    {
        var sample = new ProcessSampleLibrary().Find("production-process.tia-to-vietgap")!;

        var summary = ProcessSampleViews.Summary(sample);
        var detail = ProcessSampleViews.Detail(sample);
        detail.Stages.ShouldNotBeNull();

        summary.Stages.ShouldBeNull("tóm tắt không có cây");
        (summary.StageCount, summary.StepCount, summary.TaskCount).ShouldBe((3, 6, 10));
        summary.TotalDays.ShouldBe(70);
        detail.Stages!.Select(s => s.Number).ShouldBe(["1", "2", "3"]);
        detail.Stages[0].Steps[0].Tasks.Select(t => t.Number).ShouldBe(["1.1.1", "1.1.2"]);
        detail.Stages[0].Days.ShouldBe(6, "ngày 1 tới ngày 6");
        detail.Steps.ShouldBeNull();
        detail.Tasks.ShouldBeNull();

        var flat = ProcessSampleViews.Detail(new ProcessSampleLibrary().Find("production-process.cai-thia-ngan-ngay")!);
        flat.Tasks!.Select(t => t.Number).ShouldBe(["1", "2", "3", "4", "5", "6"]);
        flat.Stages.ShouldBeNull();
    }

    [Fact]
    public void TheSampleLibrary_RejectsABadFile_WhenLoadingNotHalfway()
    {
        const string head = "{\"version\":\"1\",\"items\":[";
        const string good = "{\"key\":\"production-process.a\",\"name\":\"A\",\"cropSpeciesLibraryKey\":\"crop-species.1\",\"cropSpeciesName\":\"L\",\"standard\":\"VIETGAP\",\"structureLevels\":1,\"tasks\":[{\"name\":\"t\",\"startDay\":1,\"endDay\":2}]}";

        ProcessSampleLibrary.FromJson(head + good + "]}").All.Count.ShouldBe(1);

        string[] bad =
        [
            head + good + "," + good + "]}", // key lặp
            head + good.Replace("\"VIETGAP\"", "\"ISO_9001\"") + "]}", // tiêu chuẩn lạ
            head + good.Replace("\"endDay\":2", "\"endDay\":0") + "]}", // ngày sai
            head + good.Replace("\"structureLevels\":1", "\"structureLevels\":3") + "]}", // mảng không khớp số cấp
            head + good.Replace("\"name\":\"t\"", "\"name\":\"\"") + "]}", // công việc không tên
            head + good.Replace("\"key\":\"production-process.a\"", "\"key\":\"\"") + "]}", // key rỗng
            head + good.Replace("\"cropSpeciesLibraryKey\":\"crop-species.1\",", string.Empty) + "]}", // thiếu khoá loài
        ];

        foreach (var json in bad)
            Should.Throw<InvalidOperationException>(() => ProcessSampleLibrary.FromJson(json).All, json);
    }

    [Fact]
    public void TheSampleFile_IsAnEmbeddedResourceOfTheModule_AndEverySpeciesKeyIsInTheSpeciesLibrary()
    {
        using var stream = ReferenceDataFiles.OpenProcessLibrary();
        stream.Length.ShouldBeGreaterThan(0);

        // Loài của mẫu phải có trong thư viện danh mục mẫu (crop-species.json) — nếu không, "Sao chép" luôn báo thiếu loài.
        var speciesKeys = new SampleLibrary().GetItems("crop-species").Select(item => item.Key).ToHashSet();
        foreach (var sample in new ProcessSampleLibrary().All)
        {
            speciesKeys.ShouldContain(sample.CropSpeciesLibraryKey, sample.Key);
            new SampleLibrary().GetItems("crop-species").Single(item => item.Key == sample.CropSpeciesLibraryKey).Name.ShouldBe(sample.CropSpeciesName, sample.Key);
        }
    }

    // ---- Quy định xử lý dịch bệnh -----------------------------------------------------------------------------------------------------

    [Fact]
    public void ARegulation_NormalizesItsFields_IsActiveByDefault_AndFoldsTheName_QD_AC_01_x()
    {
        var regulation = DiseaseRegulation.Create("  Xử lý  Sâu tơ ", "Trồng trọt", Species, null, " haccp ", "  Phun thuốc sinh học  ").Value;

        regulation.Name.ShouldBe("Xử lý Sâu tơ");
        regulation.NameKey.ShouldBe("xu ly sau to");
        regulation.Field.ShouldBe("CROP");
        regulation.Standard.ShouldBe("HACCP");
        regulation.Description.ShouldBe("Phun thuốc sinh học");
        regulation.IsActive.ShouldBeTrue();
        DiseaseRegulation.Create("A", "CROP", Species, null, null, "m").Value.Standard.ShouldBeNull("tiêu chuẩn tuỳ chọn");
    }

    [Fact]
    public void ARegulation_RequiresNameSpeciesAndDescription_AndAKnownStandard()
    {
        DiseaseRegulation.Create(" ", "CROP", Species, null, null, "m").IsFailure.ShouldBeTrue();
        DiseaseRegulation.Create("A", "CROP", Species, null, null, "  ").IsFailure.ShouldBeTrue("mô tả bắt buộc (QD-AC-01.4)");
        DiseaseRegulation.Create("A", "CROP", Guid.Empty, null, null, "m").IsFailure.ShouldBeTrue();
        DiseaseRegulation.Create("A", "CROP", Species, Guid.Empty, null, "m").IsFailure.ShouldBeTrue("dịch bệnh có thì không rỗng");
        DiseaseRegulation.Create("A", "CROP", Species, null, "ISO_9001", "m").IsFailure.ShouldBeTrue();
        DiseaseRegulation.Create("A", "LIVESTOCK", Species, null, null, "m").IsFailure.ShouldBeTrue("chỉ Trồng trọt");
    }

    [Fact]
    public void UpdatingARegulation_DoesNotTouchItsStatus_AndAFailedUpdateChangesNothing()
    {
        var regulation = DiseaseRegulation.Create("A", "CROP", Species, null, null, "m", isActive: false).Value;

        regulation.Update("B", "CROP", Species, null, "HACCP", "mới").IsSuccess.ShouldBeTrue();
        regulation.IsActive.ShouldBeFalse("Cập nhật không đổi trạng thái — quyền riêng update-status");
        regulation.Update("C", "CROP", Species, null, null, " ").IsFailure.ShouldBeTrue();

        regulation.Name.ShouldBe("B");
        regulation.Description.ShouldBe("mới");
        regulation.SetActive(true);
        regulation.IsActive.ShouldBeTrue();
        regulation.Remove();
        regulation.IsDeleted.ShouldBeTrue();
    }

    [Fact]
    public void TheAddressCatalogOfTheCopy_HasProvincesWithinTheProvinceLimit()
    {
        // Sao chép mẫu chọn "mọi tỉnh" — số tỉnh của danh mục hành chính phải nằm trong trần 70 của quy trình, nếu không mọi lần sao chép đều hỏng.
        IAdministrativeUnitCatalog catalog = new AdministrativeUnitCatalog();

        catalog.GetProvinces().Count.ShouldBeInRange(1, ProductionProcess.MaxProvinces);
    }
}
