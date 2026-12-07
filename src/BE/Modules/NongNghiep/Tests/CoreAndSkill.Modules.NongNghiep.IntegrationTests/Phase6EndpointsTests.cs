using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.OrganizationKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Pha 6 (Kiểm soát nội bộ, Thông báo) qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/{question-groups,questions,question-sets,control-plans,control-assessments,system-notices,notice-history}.md.
// Dựng ngân hàng câu hỏi → bộ → kế hoạch → chốt → làm phiếu → hoàn thành; phạm vi nông hộ; gửi thông báo và lịch sử. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class Phase6EndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static string Key(string resource, string action) => CatalogKit.Key(resource, action);

    // ---- Dựng dữ liệu ----------------------------------------------------------------------------------------------------------------

    private async Task<Guid> GroupAsync(string code = "NCH-01", string name = "Vệ sinh vườn")
    {
        var reply = await Api.PostAsync("question-groups", new { code, name, description = (string?)null });
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<Guid> ChoiceAsync(string code, bool correct = true)
    {
        var reply = await Api.PostAsync(
            "questions",
            new
            {
                code,
                content = $"Câu {code}?",
                type = "SINGLE_CHOICE",
                hasCorrectAnswer = correct,
                scoringGuide = (string?)null,
                options = new object[] { new { text = "Có", isCorrect = correct }, new { text = "Không", isCorrect = false } },
            });
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<Guid> SetAsync(string code, Guid group, params Guid[] questions)
    {
        var reply = await Api.PostAsync(
            "question-sets",
            new
            {
                code,
                name = $"Bộ {code}",
                controlType = "INSPECTION",
                passThreshold = 70,
                scoringMethod = "NONE",
                note = (string?)null,
                groups = new object[] { new { questionGroupId = group, weight = (int?)null, items = questions.Select(q => new { questionId = q, level = (string?)null }).ToArray() } },
            });
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<(Guid H1, Guid H2)> HouseholdsAsync()
    {
        var (species, product) = await Host.CropAsync();
        var group = await Host.ProductionGroupAsync("NSX-1", species, product);
        return (await Host.HouseholdAsync(group, "NH-1", "Nông hộ A"), await Host.HouseholdAsync(group, "NH-2", "Nông hộ B"));
    }

    private static object PlanBody(Guid set, Guid[] households, Guid[] assessors, string name = "Kiểm tra quý 4")
        => new
        {
            name,
            questionSetId = set,
            frequency = "PERIODIC",
            startDate = "2026-12-01",
            endDate = "2026-12-31",
            note = (string?)null,
            assessorUserIds = assessors,
            households = households.Select(h => new { householdId = h, plannedDate = (string?)null }).ToArray(),
        };

    private async Task<Guid> PlanAsync(Guid set, Guid[] households, Guid[] assessors, string name = "Kiểm tra quý 4")
    {
        var reply = await Api.PostAsync("control-plans", PlanBody(set, households, assessors, name));
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<string> VersionAsync(string path) => (await Api.GetAsync(path)).Data.GetProperty("version").GetString()!;

    private async Task<ApiReply> LockAsync(Guid plan)
        => await Api.PostAsync($"control-plans/{plan}/lock", new { version = await VersionAsync($"control-plans/{plan}") });

    private async Task<JsonElement> AssessmentsOfAsync(NongNghiepApi api, Guid plan)
    {
        var reply = await api.GetAsync($"control-assessments?controlPlanId={plan}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data.GetProperty("items");
    }

    private static Guid AssessmentOf(JsonElement items, string householdCode)
        => Guid.Parse(items.EnumerateArray().Single(i => i.GetProperty("householdCode").GetString() == householdCode).GetProperty("id").GetString()!);

    // ---- Nhóm câu hỏi, câu hỏi ------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task AGroupInASet_CannotBeDeleted_AndAFreeGroupCan_NCH_AC_01_6()
    {
        var group = await GroupAsync();
        var question = await ChoiceAsync("Q-001");
        await SetAsync("BCH-01", group, question);

        var blocked = await Api.DeleteAsync($"question-groups/{group}");
        blocked.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, blocked.Describe());
        blocked.Text.ShouldContain("NONGNGHIEP.QUESTION_GROUP.IN_USE");

        var free = await GroupAsync("NCH-02", "Hồ sơ ghi chép");
        (await Api.DeleteAsync($"question-groups/{free}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"question-groups/{free}")).Status.ShouldBe(HttpStatusCode.NotFound);

        // CH-TB-12: mã trùng không phân biệt hoa thường.
        var duplicate = await Api.PostAsync("question-groups", new { code = "nch-01", name = "Khác", description = (string?)null });
        duplicate.Text.ShouldContain("NONGNGHIEP.CATALOG.CODE_TAKEN");
    }

    [Fact]
    public async Task AQuestion_RoundTripsItsOptions_Previews_AndRejectsABrokenOptionList_CQ_AC_02_1_02_9()
    {
        var id = await ChoiceAsync("Q-001");
        var detail = (await Api.GetAsync($"questions/{id}")).Data;
        detail.GetProperty("options").GetArrayLength().ShouldBe(2);
        detail.GetProperty("hasCorrectAnswer").GetBoolean().ShouldBeTrue();
        detail.GetProperty("isLocked").GetBoolean().ShouldBeFalse();

        var broken = await Api.PostAsync("questions", new { code = "Q-002", content = "Một đáp án", type = "SINGLE_CHOICE", hasCorrectAnswer = false, options = new object[] { new { text = "Có", isCorrect = false } } });
        broken.Text.ShouldContain("NONGNGHIEP.QUESTION.OPTIONS_MIN");

        var preview = await Api.PostAsync("questions/preview", new { content = "Câu thử", type = "Chọn nhiều đáp án", hasCorrectAnswer = true, options = new object[] { new { text = "A", isCorrect = true }, new { text = "B", isCorrect = true } } });
        preview.Status.ShouldBe(HttpStatusCode.OK, preview.Describe());
        preview.Data.GetProperty("type").GetString().ShouldBe("MULTI_CHOICE");
        (await Api.GetAsync("questions?searchText=Q-002")).Data.GetProperty("items").GetArrayLength().ShouldBe(0, "xem trước không lưu gì");
    }

    // ---- Kế hoạch → phiếu ------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task LockingAPlan_CreatesOneAssessmentPerHousehold_AndFreezesTheSetAndTheQuestion_KS_AC_04_1_BCH_AC_04_2_CQ_AC_04_2()
    {
        var (h1, h2) = await HouseholdsAsync();
        var group = await GroupAsync();
        var question = await ChoiceAsync("Q-001");
        var set = await SetAsync("BCH-01", group, question);
        var assessor = await Host.LoginWithPermissionsAndIdAsync("danh.gia", Key("control-assessments", "read"), Key("control-assessments", "perform"));
        var plan = await PlanAsync(set, [h1, h2], [assessor.UserId]);

        (await Api.GetAsync($"control-assessments?controlPlanId={plan}")).Data.GetProperty("items").GetArrayLength().ShouldBe(0, "kế hoạch Mới chưa có phiếu (DG-AC-01.4)");

        (await LockAsync(plan)).Status.ShouldBe(HttpStatusCode.OK);
        var detail = (await Api.GetAsync($"control-plans/{plan}")).Data;
        detail.GetProperty("status").GetString().ShouldBe("PENDING");
        detail.GetProperty("households").EnumerateArray().ShouldAllBe(h => h.GetProperty("assessmentStatus").GetString() == "NOT_STARTED");
        (await AssessmentsOfAsync(Api, plan)).GetArrayLength().ShouldBe(2);

        // Bộ gắn kế hoạch đã chốt: đổi ngưỡng là LOCKED, chỉ đổi tên được; câu hỏi cũng khoá.
        var setDetail = (await Api.GetAsync($"question-sets/{set}")).Data;
        setDetail.GetProperty("isLocked").GetBoolean().ShouldBeTrue();
        var version = setDetail.GetProperty("version").GetString();
        var groups = new object[] { new { questionGroupId = group, weight = (int?)null, items = new object[] { new { questionId = question, level = "SECONDARY" } } } };
        var changed = await Api.PutAsync($"question-sets/{set}", new { code = "BCH-01", name = "Bộ BCH-01", controlType = "INSPECTION", passThreshold = 90, scoringMethod = "NONE", note = (string?)null, groups, isActive = true, version });
        changed.Text.ShouldContain("NONGNGHIEP.QUESTION_SET.LOCKED");
        var renamed = await Api.PutAsync($"question-sets/{set}", new { code = "BCH-01", name = "Tên mới", controlType = "INSPECTION", passThreshold = 70, scoringMethod = "NONE", note = (string?)null, groups, isActive = true, version });
        renamed.Status.ShouldBe(HttpStatusCode.OK, renamed.Describe());

        var questionDetail = (await Api.GetAsync($"questions/{question}")).Data;
        questionDetail.GetProperty("isLocked").GetBoolean().ShouldBeTrue();
        var edit = await Api.PutAsync($"questions/{question}", new { code = "Q-001", content = "Nội dung khác", type = "SINGLE_CHOICE", hasCorrectAnswer = true, options = new object[] { new { text = "Có", isCorrect = true }, new { text = "Không", isCorrect = false } }, isActive = true, version = questionDetail.GetProperty("version").GetString() });
        edit.Text.ShouldContain("NONGNGHIEP.QUESTION.LOCKED");

        // Kế hoạch đã chốt không xoá (gợi ý Hủy); bộ gắn kế hoạch không xoá.
        (await Api.DeleteAsync($"control-plans/{plan}")).Text.ShouldContain("NONGNGHIEP.CONTROL_PLAN.IN_USE");
        (await Api.DeleteAsync($"question-sets/{set}")).Text.ShouldContain("NONGNGHIEP.QUESTION_SET.IN_USE");
    }

    [Fact]
    public async Task TheAssessorStartsAnswersAndCompletes_ThePlanGoesInProgressThenCompleted_AndOthersCannotPerform_DG_AC_02_1_02_8_02_12_DG_BR_02()
    {
        var (h1, h2) = await HouseholdsAsync();
        var group = await GroupAsync();
        var q1 = await ChoiceAsync("Q-001");
        var q2 = await ChoiceAsync("Q-002");
        var set = await SetAsync("BCH-01", group, q1, q2);
        var perform = new[] { Key("control-assessments", "read"), Key("control-assessments", "perform") };
        var assessor = await Host.LoginWithPermissionsAndIdAsync("danh.gia", perform);
        var stranger = await Host.LoginWithPermissionsAndIdAsync("nguoi.la", perform);
        var plan = await PlanAsync(set, [h1, h2], [assessor.UserId]);
        (await LockAsync(plan)).Status.ShouldBe(HttpStatusCode.OK);

        var items = await AssessmentsOfAsync(assessor.Api, plan);
        var first = AssessmentOf(items, "NH-1");
        var second = AssessmentOf(items, "NH-2");

        // Chỉ XEM không đổi trạng thái (DG-AC-02.1b); người không phụ trách không mở được phiếu.
        var peek = (await assessor.Api.GetAsync($"control-assessments/{first}")).Data;
        peek.GetProperty("status").GetString().ShouldBe("NOT_STARTED");
        peek.GetProperty("isAssessor").GetBoolean().ShouldBeTrue();
        (await stranger.Api.PostAsync($"control-assessments/{first}/start")).Status.ShouldBe(HttpStatusCode.Forbidden);

        (await assessor.Api.PostAsync($"control-assessments/{first}/start")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"control-plans/{plan}")).Data.GetProperty("status").GetString().ShouldBe("IN_PROGRESS");
        var started = (await assessor.Api.GetAsync($"control-assessments/{first}")).Data;
        var questions = started.GetProperty("groups")[0].GetProperty("questions");
        questions.GetArrayLength().ShouldBe(2);
        questions[0].GetProperty("options")[0].GetProperty("isCorrect").ValueKind.ShouldBe(JsonValueKind.Null, "không lộ đáp án trong lúc làm");
        questions[0].GetProperty("isScorable").GetBoolean().ShouldBeTrue();
        started.GetProperty("groupScores").GetArrayLength().ShouldBe(0, "điểm theo nhóm chỉ có khi phiếu đã hoàn thành");

        // Lưu nháp rồi hoàn thành thiếu câu → báo câu thiếu (DG-AC-02.7).
        (await assessor.Api.PutAsync($"control-assessments/{first}", new { note = "Nháp", answers = new object[] { new { questionId = q1, notApplicable = false, selectedOptions = new[] { 0 } } } })).Status.ShouldBe(HttpStatusCode.OK);
        var incomplete = await assessor.Api.PostAsync($"control-assessments/{first}/complete", new { note = "Nháp", answers = Array.Empty<object>() });
        incomplete.Status.ShouldBe(HttpStatusCode.BadRequest, incomplete.Describe());
        incomplete.Text.ShouldContain($"Answers[{q2}]");

        var done = await assessor.Api.PostAsync(
            $"control-assessments/{first}/complete",
            new { note = "Xong", answers = new object[] { new { questionId = q2, notApplicable = false, selectedOptions = new[] { 1 } } } });
        done.Status.ShouldBe(HttpStatusCode.OK, done.Describe());

        var result = (await assessor.Api.GetAsync($"control-assessments/{first}")).Data;
        result.GetProperty("status").GetString().ShouldBe("COMPLETED");
        result.GetProperty("scorePercent").GetDecimal().ShouldBe(50m);
        result.GetProperty("passed").GetBoolean().ShouldBeFalse();
        var groupScore = result.GetProperty("groupScores").EnumerateArray().Single();
        groupScore.GetProperty("groupId").GetString().ShouldBe(group.ToString());
        groupScore.GetProperty("scorePercent").GetDecimal().ShouldBe(50m);
        result.GetProperty("groups")[0].GetProperty("questions").EnumerateArray().ShouldAllBe(q => q.GetProperty("isScorable").GetBoolean());
        (await assessor.Api.PutAsync($"control-assessments/{first}", new { note = "Sửa", answers = Array.Empty<object>() })).Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
        (await Api.GetAsync($"control-plans/{plan}")).Data.GetProperty("status").GetString().ShouldBe("IN_PROGRESS");

        // Phiếu thứ hai: N/A một câu, đúng câu còn lại → 100%; mọi phiếu xong → kế hoạch Hoàn thành.
        (await assessor.Api.PostAsync($"control-assessments/{second}/start")).Status.ShouldBe(HttpStatusCode.OK);
        (await assessor.Api.PostAsync(
            $"control-assessments/{second}/complete",
            new { answers = new object[] { new { questionId = q1, notApplicable = true }, new { questionId = q2, notApplicable = false, selectedOptions = new[] { 0 } } } })).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.GetAsync($"control-plans/{plan}")).Data.GetProperty("status").GetString().ShouldBe("COMPLETED");
        var summary = (await Api.GetAsync($"control-assessments/summary?controlPlanId={plan}")).Data;
        summary.GetProperty("completed").GetInt32().ShouldBe(2);
        summary.GetProperty("passed").GetInt32().ShouldBe(1);
        summary.GetProperty("failed").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task ACancelledPlan_CannotBePerformed_AndCancelIsFinal_KS_AC_05_2_DG_AC_02_13()
    {
        var (h1, _) = await HouseholdsAsync();
        var group = await GroupAsync();
        var set = await SetAsync("BCH-01", group, await ChoiceAsync("Q-001"));
        var assessor = await Host.LoginWithPermissionsAndIdAsync("danh.gia", Key("control-assessments", "read"), Key("control-assessments", "perform"));
        var plan = await PlanAsync(set, [h1], [assessor.UserId]);
        (await LockAsync(plan)).Status.ShouldBe(HttpStatusCode.OK);
        var assessment = AssessmentOf(await AssessmentsOfAsync(Api, plan), "NH-1");

        var cancel = await Api.PostAsync($"control-plans/{plan}/cancel", new { version = await VersionAsync($"control-plans/{plan}") });
        cancel.Status.ShouldBe(HttpStatusCode.OK, cancel.Describe());

        var start = await assessor.Api.PostAsync($"control-assessments/{assessment}/start");
        start.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, start.Describe());
        start.Text.ShouldContain("NONGNGHIEP.CONTROL_ASSESSMENT.PLAN_NOT_OPEN");
        (await Api.PostAsync($"control-plans/{plan}/cancel", new { version = await VersionAsync($"control-plans/{plan}") })).Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
    }

    [Fact]
    public async Task APlanWithoutHouseholdsCanBeSavedButNotLocked_AndOnlyANewPlanCanBeDeleted_KS_AC_02_7_04_2_05_4()
    {
        var group = await GroupAsync();
        var set = await SetAsync("BCH-01", group, await ChoiceAsync("Q-001"));
        var assessor = await Host.LoginWithPermissionsAndIdAsync("danh.gia", Key("control-assessments", "read"));
        var plan = await PlanAsync(set, [], [assessor.UserId]);

        var detail = (await Api.GetAsync($"control-plans/{plan}")).Data;
        detail.GetProperty("status").GetString().ShouldBe("NEW");
        detail.GetProperty("code").GetString().ShouldBe("KS-0001");

        (await LockAsync(plan)).Text.ShouldContain("NONGNGHIEP.CONTROL_PLAN.NO_HOUSEHOLD");
        (await Api.DeleteAsync($"control-plans/{plan}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"control-plans/{plan}")).Status.ShouldBe(HttpStatusCode.NotFound);

        // Mã không dùng lại số của kế hoạch đã xoá (KS-BR-03).
        var next = await PlanAsync(set, [], [assessor.UserId], "Kế hoạch sau");
        (await Api.GetAsync($"control-plans/{next}")).Data.GetProperty("code").GetString().ShouldBe("KS-0002");
    }

    [Fact]
    public async Task TwoConcurrentCreates_GetTwoDifferentCodes_KS_BR_03()
    {
        var group = await GroupAsync();
        var set = await SetAsync("BCH-01", group, await ChoiceAsync("Q-001"));
        var assessor = await Host.LoginWithPermissionsAndIdAsync("danh.gia", Key("control-assessments", "read"));

        var replies = await Task.WhenAll(Enumerable.Range(0, 4).Select(i => Api.PostAsync("control-plans", PlanBody(set, [], [assessor.UserId], $"Kế hoạch {i}"))));
        replies.ShouldAllBe(r => r.Status == HttpStatusCode.Created);

        var codes = new List<string>();
        foreach (var reply in replies)
            codes.Add((await Api.GetAsync($"control-plans/{reply.CreatedId}")).Data.GetProperty("code").GetString()!);

        codes.Order().ShouldBe(new[] { "KS-0001", "KS-0002", "KS-0003", "KS-0004" });
    }

    // ---- Phạm vi nông hộ -------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task ALinkedHouseholdAccount_SeesOnlyThePlansAndAssessmentsOfItsOwnHousehold_AndCannotWrite_ADR_0179_CH_BR_13()
    {
        var (h1, h2) = await HouseholdsAsync();
        var group = await GroupAsync();
        var set = await SetAsync("BCH-01", group, await ChoiceAsync("Q-001"));
        var assessor = await Host.LoginWithPermissionsAndIdAsync("danh.gia", Key("control-assessments", "read"), Key("control-assessments", "perform"));
        var withBoth = await PlanAsync(set, [h1, h2], [assessor.UserId], "Cả hai hộ");
        var onlyH2 = await PlanAsync(set, [h2], [assessor.UserId], "Chỉ hộ B");
        (await LockAsync(withBoth)).Status.ShouldBe(HttpStatusCode.OK);
        (await LockAsync(onlyH2)).Status.ShouldBe(HttpStatusCode.OK);

        var account = await Host.LoginWithPermissionsAndIdAsync(
            "nong.ho", Key("control-plans", "read"), Key("control-plans", "update"), Key("control-plans", "lock"), Key("control-assessments", "read"), Key("control-assessments", "perform"));
        await Host.LinkHouseholdAsync(h1, account.UserId);

        var plans = (await account.Api.GetAsync("control-plans")).Data.GetProperty("items");
        plans.GetArrayLength().ShouldBe(1);
        plans[0].GetProperty("name").GetString().ShouldBe("Cả hai hộ");
        plans[0].GetProperty("householdCount").GetInt32().ShouldBe(1, "chỉ đếm dòng của hộ mình");
        (await account.Api.GetAsync($"control-plans/{onlyH2}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await account.Api.GetAsync($"control-plans/{withBoth}")).Data.GetProperty("households").GetArrayLength().ShouldBe(1);

        var visible = await AssessmentsOfAsync(account.Api, withBoth);
        visible.GetArrayLength().ShouldBe(1);
        visible[0].GetProperty("householdCode").GetString().ShouldBe("NH-1");
        var hidden = AssessmentOf(await AssessmentsOfAsync(Api, withBoth), "NH-2");
        (await account.Api.GetAsync($"control-assessments/{hidden}")).Status.ShouldBe(HttpStatusCode.NotFound);

        // Vai trò đủ quyền mà liên kết vẫn bị giới hạn: không sửa, chốt kế hoạch, không làm phiếu.
        var ownAssessment = Guid.Parse(visible[0].GetProperty("id").GetString()!);
        (await account.Api.PostAsync($"control-plans/{withBoth}/lock", new { version = "1" })).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await account.Api.PostAsync($"control-assessments/{ownAssessment}/start")).Status.ShouldBe(HttpStatusCode.Forbidden);
    }

    // ---- Thông báo hệ thống ----------------------------------------------------------------------------------------------------------

    private async Task<Guid> NoticeAsync(string code, string recipientType, Guid[]? ids = null, string content = "Bảo trì hệ thống lúc 22h")
    {
        var reply = await Api.PostAsync("system-notices", new { code, title = $"Thông báo {code}", content, recipientType, recipientIds = ids ?? [] });
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<int> CountAsync(string sql, params NpgsqlParameter[] parameters)
        => (await Host.Db.QueryAsync(sql, r => r.GetInt32(0), parameters)).Single();

    [Fact]
    public async Task SendingToAll_NotifiesEveryActiveUser_WritesOneLogRowEach_SkipsTheLocked_AndLocksTheNotice_THT_AC_03_1_03_5_03_6()
    {
        var one = await Host.LoginWithPermissionsAndIdAsync("nguoi.nhan", Key("notice-history", "read"));
        var two = await Host.LoginWithPermissionsAndIdAsync("nguoi.nhan", Key("notice-history", "read"));
        var locked = await Host.LoginWithPermissionsAndIdAsync("nguoi.khoa", Key("notice-history", "read"));
        await Host.LockUserAsync(locked.UserId);

        var activeUsers = await CountAsync("SELECT count(*) FROM core.app_user WHERE tenant_id = @t AND is_deleted = false AND lockout_end IS NULL", new NpgsqlParameter("t", Host.Tenant.Id));
        var notice = await NoticeAsync("TB-001", "ALL");
        (await Api.GetAsync($"system-notices/{notice}")).Data.GetProperty("status").GetString().ShouldBe("DRAFT");
        (await CountAsync("SELECT count(*) FROM core.notification")).ShouldBe(0, "bản nháp chưa ai nhận (THT-AC-02.8)");

        var sent = await Api.PostAsync($"system-notices/{notice}/send");
        sent.Status.ShouldBe(HttpStatusCode.OK, sent.Describe());
        sent.Data.GetProperty("recipientCount").GetInt32().ShouldBe(activeUsers);

        (await CountAsync("SELECT count(*) FROM core.notification_recipient")).ShouldBe(activeUsers);
        (await CountAsync("SELECT count(*) FROM nong_nghiep.notice_log")).ShouldBe(activeUsers);
        (await CountAsync("SELECT count(*) FROM core.notification_recipient WHERE user_id = @u", new NpgsqlParameter("u", locked.UserId))).ShouldBe(0, "người bị khoá không nhận");
        (await CountAsync("SELECT count(*) FROM core.notification_recipient WHERE user_id = @u", new NpgsqlParameter("u", one.UserId))).ShouldBe(1);
        (await CountAsync("SELECT count(*) FROM core.notification WHERE code = 'nong-nghiep.system-notice' AND module_key = 'nong-nghiep'")).ShouldBe(1);

        // Đã gửi: khoá nội dung, không xoá, không gửi lại; vẫn bật tắt được Hoạt động (THT-AC-04.1).
        (await Api.PostAsync($"system-notices/{notice}/send")).Text.ShouldContain("NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT");
        (await Api.DeleteAsync($"system-notices/{notice}")).Text.ShouldContain("NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT");
        var detail = (await Api.GetAsync($"system-notices/{notice}")).Data;
        detail.GetProperty("status").GetString().ShouldBe("SENT");
        var version = detail.GetProperty("version").GetString();
        var edit = await Api.PutAsync($"system-notices/{notice}", new { code = "TB-001", title = "Tiêu đề khác", content = "Bảo trì hệ thống lúc 22h", recipientType = "ALL", recipientIds = Array.Empty<Guid>(), isActive = true, version });
        edit.Text.ShouldContain("NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT");
        var toggle = await Api.PutAsync($"system-notices/{notice}", new { code = "TB-001", title = "Thông báo TB-001", content = "Bảo trì hệ thống lúc 22h", recipientType = "ALL", recipientIds = Array.Empty<Guid>(), isActive = false, version });
        toggle.Status.ShouldBe(HttpStatusCode.OK, toggle.Describe());

        // Lịch sử: ba thẻ và danh sách (LSTB-AC-01.1, 01.2).
        var summary = (await Api.GetAsync("notice-history/summary")).Data;
        summary.GetProperty("sent").GetInt32().ShouldBe(activeUsers);
        summary.GetProperty("success").GetInt32().ShouldBe(activeUsers);
        summary.GetProperty("failed").GetInt32().ShouldBe(0);
        var history = (await Api.GetAsync("notice-history?pageSize=100")).Data.GetProperty("items");
        history.GetArrayLength().ShouldBe(activeUsers);
        history.EnumerateArray().ShouldAllBe(l => l.GetProperty("channel").GetString() == "IN_APP" && l.GetProperty("status").GetString() == "SUCCESS");
        (await Api.GetAsync("notice-history?status=FAILED")).Data.GetProperty("items").GetArrayLength().ShouldBe(0);
    }

    [Fact]
    public async Task SendingByUser_ReachesOnlyThoseUsers_AndARoleWithoutActiveUsers_SendsNothing_THT_AC_03_3_03_4()
    {
        var one = await Host.LoginWithPermissionsAndIdAsync("nguoi.nhan", Key("notice-history", "read"));
        await Host.LoginWithPermissionsAndIdAsync("nguoi.nhan", Key("notice-history", "read"));

        var byUser = await NoticeAsync("TB-002", "USER", [one.UserId]);
        (await Api.PostAsync($"system-notices/{byUser}/send")).Data.GetProperty("recipientCount").GetInt32().ShouldBe(1);
        (await CountAsync("SELECT count(*) FROM core.notification_recipient WHERE user_id = @u", new NpgsqlParameter("u", one.UserId))).ShouldBe(1);

        var emptyRole = (await Host.SeedAsync(new CreateRoleCommand("vai-tro-trong"), "vai trò không ai mang")).Id;
        var byRole = await NoticeAsync("TB-003", "ROLE", [emptyRole]);
        var none = await Api.PostAsync($"system-notices/{byRole}/send");
        none.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, none.Describe());
        none.Text.ShouldContain("NONGNGHIEP.SYSTEM_NOTICE.NO_RECIPIENT");
        (await Api.GetAsync($"system-notices/{byRole}")).Data.GetProperty("status").GetString().ShouldBe("DRAFT");
        (await CountAsync("SELECT count(*) FROM nong_nghiep.notice_log")).ShouldBe(1, "lần gửi hỏng không để lại dòng lịch sử");
    }

    [Fact]
    public async Task TwoConcurrentSends_SendOnlyOnce_THT_AC_03_5()
    {
        await Host.LoginWithPermissionsAndIdAsync("nguoi.nhan", Key("notice-history", "read"));
        var notice = await NoticeAsync("TB-004", "ALL");
        var activeUsers = await CountAsync("SELECT count(*) FROM core.app_user WHERE tenant_id = @t AND is_deleted = false AND lockout_end IS NULL", new NpgsqlParameter("t", Host.Tenant.Id));

        var replies = await Task.WhenAll(Api.PostAsync($"system-notices/{notice}/send"), Api.PostAsync($"system-notices/{notice}/send"));

        replies.Count(r => r.Status == HttpStatusCode.OK).ShouldBe(1, string.Join(" | ", replies.Select(r => r.Describe())));
        replies.Single(r => r.Status != HttpStatusCode.OK).Text.ShouldContain("NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT");
        (await CountAsync("SELECT count(*) FROM nong_nghiep.notice_log")).ShouldBe(activeUsers);
    }

    [Fact]
    public async Task SendNeedsItsOwnPermission_AndABankReaderNeedsOnlyCreateOrUpdateOnASet_THT_AC_03_9_BCH_AC_02_16()
    {
        var notice = await NoticeAsync("TB-005", "ALL");
        var editor = await Host.LoginWithPermissionsAsync("soan.tin", Key("system-notices", "read"), Key("system-notices", "update"));
        (await editor.PostAsync($"system-notices/{notice}/send")).Status.ShouldBe(HttpStatusCode.Forbidden);

        await GroupAsync();
        await ChoiceAsync("Q-001");
        var composer = await Host.LoginWithPermissionsAsync("lap.bo", Key("question-sets", "read"), Key("question-sets", "update"));
        (await composer.GetAsync("question-groups")).Status.ShouldBe(HttpStatusCode.Forbidden, "không có quyền Xem menu Nhóm câu hỏi");
        (await composer.GetAsync("question-sets/group-options")).Data.GetProperty("items").GetArrayLength().ShouldBe(1);
        (await composer.GetAsync("question-sets/question-options")).Data.GetProperty("items").GetArrayLength().ShouldBe(1);

        var reader = await Host.LoginWithPermissionsAsync("chi.xem", Key("question-sets", "read"));
        (await reader.GetAsync("question-sets/group-options")).Status.ShouldBe(HttpStatusCode.Forbidden);
    }
}
