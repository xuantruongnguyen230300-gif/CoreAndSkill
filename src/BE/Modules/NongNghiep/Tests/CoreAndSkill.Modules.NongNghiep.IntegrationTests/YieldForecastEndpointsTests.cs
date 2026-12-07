using System.Net;
using System.Text.Json;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.OrganizationKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.SeasonKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.TaskKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Dự báo sản lượng thu hoạch qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/yield-forecasts.md; nghiệp vụ spec/nong-nghiep/du-bao-san-luong/business-rules.md (DBSL-AC-*): thiết lập kỳ và ràng buộc ngày,
// trạng thái theo ngày + đóng tay, sửa theo trạng thái, nhập số của từng nông hộ (ghi đè, cộng tổng), bốn thẻ tổng, phạm vi nông hộ, hộ Ngừng hoạt động, quyền từng khoá. Mùa vụ BẮT ĐẦU TRONG QUÁ KHỨ và chạy tới 2099
// nên dựng được kỳ Đang diễn ra (quanh hôm nay), Chưa diễn ra (2098) và đã hết hạn (2021). Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class YieldForecastEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static string Key(string action) => CatalogKit.Key("yield-forecasts", action);

    // Hai kỳ cố định (không phụ thuộc ngày chạy): Chưa diễn ra, đã hết hạn.
    private const string UpcomingFrom = "2098-01-01";
    private const string UpcomingTo = "2098-01-31";
    private const string ExpiredFrom = "2021-01-01";
    private const string ExpiredTo = "2021-01-31";

    private static string RunningFrom => Iso(Today.AddDays(-5));

    private static string RunningTo => Iso(Today.AddDays(5));

    private static object Period(Guid season, string? type = "MONTH", string? from = UpcomingFrom, string? to = UpcomingTo)
        => new { seasonId = season, periodType = type, startDate = from, endDate = to };

    private async Task<Guid> CreatePeriodAsync(NongNghiepApi api, Guid season, string? type = "MONTH", string? from = UpcomingFrom, string? to = UpcomingTo)
    {
        var reply = await api.PostAsync("yield-forecasts", Period(season, type, from, to));
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<JsonElement> PeriodAsync(NongNghiepApi api, Guid id)
    {
        var reply = await api.GetAsync($"yield-forecasts/{id}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data;
    }

    private async Task<string> VersionAsync(Guid id) => (await PeriodAsync(Api, id)).GetProperty("version").GetString()!;

    private async Task<ApiReply> EnterAsync(NongNghiepApi api, Guid period, Guid household, object? quantity)
        => await api.PutAsync($"yield-forecasts/{period}/entries/{household}", new { quantity });

    private async Task<NongNghiepApi> LinkedAsync(Guid householdId, params string[] actions)
    {
        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho", [.. actions.Select(Key)]);
        await Host.LinkHouseholdAsync(householdId, account.UserId);
        return account.Api;
    }

    // ---- Thiết lập kỳ ----------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_GeneratesTheName_ReadsBackTheSixSeasonFields_AndStartsUpcoming_DBSL_AC_01_1_01_3_01_10()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world, mainProductId: world.ProductId);

        var id = await CreatePeriodAsync(Api, season, "Quý");

        var data = await PeriodAsync(Api, id);
        data.GetProperty("name").GetString().ShouldBe("Tía tô vụ quá khứ – QUARTER 01/01/2098 – 31/01/2098", "tên tự sinh (không ép độ dài kỳ — DBSL-BR-04)");
        data.GetProperty("periodType").GetString().ShouldBe("QUARTER", "nhãn tiếng Việt chuẩn hoá về mã");
        data.GetProperty("status").GetString().ShouldBe("UPCOMING");
        data.GetProperty("seasonName").GetString().ShouldBe("Tía tô vụ quá khứ");
        data.GetProperty("productionGroupName").GetString().ShouldBe("Nhóm sản xuất 1");
        data.GetProperty("forecast").ValueKind.ShouldBe(JsonValueKind.Null, "chưa có dự báo (DBSL-AC-02.1)");
        data.GetProperty("householdCount").GetInt32().ShouldBe(0);
        data.GetProperty("unit").GetString().ShouldNotBeNullOrWhiteSpace("đơn vị = đơn vị tính của sản phẩm chính");
        data.GetProperty("cropSpeciesName").GetString().ShouldBe("Loài 1");
        data.GetProperty("mainProductName").GetString().ShouldBe("Sản phẩm 1");
        data.GetProperty("processName").GetString().ShouldBe("Quy trình 1");
        data.GetProperty("standard").GetString().ShouldBe("VIETGAP");
        data.GetProperty("cropVarietyName").ValueKind.ShouldBe(JsonValueKind.Null);
        data.GetProperty("expectedYield").GetDecimal().ShouldBe(15m * (Plot1Area + Plot2Area), "năng suất/ha của phiên bản đã ghim × diện tích vườn");
        data.GetProperty("expectedYieldUnit").GetString().ShouldBe("tan");
        (await Host.AuditCountAsync("nong-nghiep.yield-forecast.create")).ShouldBe(1);

        var listItem = (await Api.GetAsync("yield-forecasts")).Data.GetProperty("items")[0];
        listItem.TryGetProperty("cropSpeciesName", out var species).ShouldBeTrue();
        species.ValueKind.ShouldBe(JsonValueKind.Null, "danh sách không mang sáu ô chỉ đọc");
    }

    [Fact]
    public async Task Create_RefusesWhatTheSpecRefuses_WithTheFieldThatIsWrong_DBSL_AC_01_4_01_5_01_6_01_7_01_9()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var created = await Api.CreateSeasonAsync(PastSeasonBody(world, "Chưa khởi chạy", [], launch: false));
        var cancelled = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Sẽ huỷ", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05"));
        (await Api.CancelSeasonAsync(cancelled)).Status.ShouldBe(HttpStatusCode.OK);

        var empty = await Api.PostAsync("yield-forecasts", new { });
        empty.Status.ShouldBe(HttpStatusCode.BadRequest, empty.Describe());
        foreach (var field in new[] { "SeasonId", "PeriodType", "StartDate", "EndDate" })
            empty.FieldCodes(field).ShouldContain("CORE.VALIDATION.REQUIRED", field);

        (await Api.PostAsync("yield-forecasts", Period(season, "NAM"))).FieldCodes("PeriodType").ShouldContain("CORE.VALIDATION.FORMAT");
        (await Api.PostAsync("yield-forecasts", Period(season, "WEEK", "2098-01-10", "2098-01-09"))).FieldCodes("EndDate").ShouldContain("NONGNGHIEP.YIELD_FORECAST.END_BEFORE_START");

        var outOfSeason = await Api.PostAsync("yield-forecasts", Period(season, "MONTH", "2099-12-15", "2100-01-15"));
        outOfSeason.Status.ShouldBe(HttpStatusCode.BadRequest, outOfSeason.Describe());
        outOfSeason.FieldCodes("StartDate").ShouldContain("NONGNGHIEP.YIELD_FORECAST.PERIOD_OUT_OF_SEASON");
        outOfSeason.FieldParam("StartDate", "From").ShouldBe(PastStart);
        outOfSeason.FieldParam("StartDate", "To").ShouldBe(FarEnd);
        (await Api.PostAsync("yield-forecasts", Period(season, "MONTH", "2019-12-01", "2020-01-31"))).FieldCodes("StartDate").ShouldContain("NONGNGHIEP.YIELD_FORECAST.PERIOD_OUT_OF_SEASON");

        (await Api.PostAsync("yield-forecasts", Period(Guid.NewGuid()))).FieldCodes("SeasonId").ShouldContain("NONGNGHIEP.YIELD_FORECAST.SEASON_NOT_FOUND");
        var closed = await Api.PostAsync("yield-forecasts", Period(cancelled, "MONTH", "2099-08-01", "2099-08-31"));
        closed.FieldCodes("SeasonId").ShouldContain("NONGNGHIEP.YIELD_FORECAST.SEASON_INVALID_STATUS", "mùa vụ Đã huỷ không thêm kỳ (DBSL-AC-01.9)");
        closed.FieldParam("SeasonId", "Status").ShouldBe("CANCELLED");
        (await Host.CountRowsAsync("yield_forecast_period")).ShouldBe(0);

        (await Api.PostAsync("yield-forecasts", Period(created, "TUAN", "2098-03-01", "2098-03-07"))).Status.ShouldBe(HttpStatusCode.Created, "mùa vụ Khởi tạo thêm kỳ được");
        (await Api.PostAsync("yield-forecasts", Period(season, "Tự chọn", "2098-03-01", "2098-03-01"))).Status.ShouldBe(HttpStatusCode.Created, "kỳ một ngày, loại chỉ là nhãn");
    }

    [Fact]
    public async Task Create_RefusesAPeriodThatOverlapsAnotherOfTheSameSeason_BoundaryDaysIncluded_DBSL_AC_01_7()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var otherSeason = await Api.CreateSeasonAsync(PastSeasonBody(world, "Mùa khác", [], launch: false));
        await CreatePeriodAsync(Api, season, "MONTH", "2098-05-01", "2098-05-31");

        var inside = await Api.PostAsync("yield-forecasts", Period(season, "CUSTOM", "2098-05-15", "2098-06-15"));
        inside.Status.ShouldBe(HttpStatusCode.BadRequest, inside.Describe());
        inside.FieldCodes("StartDate").ShouldContain("NONGNGHIEP.YIELD_FORECAST.PERIOD_OVERLAP");
        inside.FieldParam("StartDate", "Name").ShouldBe("Tía tô vụ quá khứ – MONTH 01/05/2098 – 31/05/2098", "lỗi nêu kỳ bị chồng (DBSL-TB-01)");
        (await Api.PostAsync("yield-forecasts", Period(season, "CUSTOM", "2098-05-31", "2098-06-15"))).FieldCodes("StartDate").ShouldContain("NONGNGHIEP.YIELD_FORECAST.PERIOD_OVERLAP", "chạm nhau ở ngày biên là chồng");
        (await Api.PostAsync("yield-forecasts", Period(season, "CUSTOM", "2098-04-01", "2098-05-01"))).FieldCodes("StartDate").ShouldContain("NONGNGHIEP.YIELD_FORECAST.PERIOD_OVERLAP");

        (await Api.PostAsync("yield-forecasts", Period(season, "MONTH", "2098-06-01", "2098-06-30"))).Status.ShouldBe(HttpStatusCode.Created, "kỳ liền sau không chồng");
        (await Api.PostAsync("yield-forecasts", Period(otherSeason, "MONTH", "2098-05-01", "2098-05-31"))).Status.ShouldBe(HttpStatusCode.Created, "kỳ của mùa vụ khác không tính");
    }

    // ---- Trạng thái, lọc, đóng kỳ ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheStatus_IsComputedByDate_AndTheListFiltersByIt_DBSL_AC_03_4_04_1_04_2()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world, mainProductId: world.ProductId);
        var expired = await CreatePeriodAsync(Api, season, "MONTH", ExpiredFrom, ExpiredTo);
        var running = await CreatePeriodAsync(Api, season, "WEEK", RunningFrom, RunningTo);
        var upcoming = await CreatePeriodAsync(Api, season, "MONTH", UpcomingFrom, UpcomingTo);

        (await PeriodAsync(Api, expired)).GetProperty("status").GetString().ShouldBe("CLOSED", "kỳ hết hạn tự đóng");
        (await PeriodAsync(Api, running)).GetProperty("status").GetString().ShouldBe("RUNNING");
        (await PeriodAsync(Api, upcoming)).GetProperty("status").GetString().ShouldBe("UPCOMING");

        IReadOnlyList<Guid> Ids(ApiReply reply) => reply.Data.GetProperty("items").Ids("id");

        Ids(await Api.GetAsync("yield-forecasts?status=RUNNING")).ShouldBe([running]);
        Ids(await Api.GetAsync("yield-forecasts?status=UPCOMING")).ShouldBe([upcoming]);
        Ids(await Api.GetAsync("yield-forecasts?status=CLOSED")).ShouldBe([expired]);
        Ids(await Api.GetAsync("yield-forecasts?status=RUNNING&status=UPCOMING&sortDescending=false")).ShouldBe([running, upcoming]);
        Ids(await Api.GetAsync("yield-forecasts")).ShouldBe([upcoming, running, expired], "mặc định ngày bắt đầu giảm dần");
        Ids(await Api.GetAsync("yield-forecasts?periodType=WEEK")).ShouldBe([running]);
        Ids(await Api.GetAsync("yield-forecasts?periodType=Tháng&periodType=Tuần&sortBy=startDate&sortDescending=false")).ShouldBe([expired, running, upcoming], "HOẶC trong cùng tiêu chí, nhận nhãn tiếng Việt");
        Ids(await Api.GetAsync("yield-forecasts?searchText=th%C3%A1ng%2001%2F05")).ShouldBeEmpty();
        Ids(await Api.GetAsync("yield-forecasts?searchText=tia to")).Count.ShouldBe(3, "tên mùa vụ, không phân biệt dấu");
        Ids(await Api.GetAsync("yield-forecasts?searchText=week")).ShouldBe([running], "tên kỳ");
        Ids(await Api.GetAsync($"yield-forecasts?seasonId={season}")).Count.ShouldBe(3);
        Ids(await Api.GetAsync($"yield-forecasts?productionGroupId={world.GroupId}")).Count.ShouldBe(3);
        Ids(await Api.GetAsync($"yield-forecasts?productionGroupId={Guid.NewGuid()}")).ShouldBeEmpty();
        Ids(await Api.GetAsync("yield-forecasts?from=2098-01-31")).ShouldBe([upcoming], "giao ở ngày biên");
        Ids(await Api.GetAsync("yield-forecasts?from=2021-02-01&to=2097-12-31")).ShouldBe([running]);

        var byStatus = (await Api.GetAsync("yield-forecasts?sortBy=status&sortDescending=false")).Data.GetProperty("items").Strings("status");
        byStatus.ShouldBe(["UPCOMING", "RUNNING", "CLOSED"]);
        (await Api.GetAsync("yield-forecasts?sortBy=seasonName")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("yield-forecasts?status=KHONG_CO")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("yield-forecasts?periodType=KHONG_CO")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("yield-forecasts?from=2098-02-01&to=2098-01-01")).FieldCodes("To").ShouldContain("CORE.VALIDATION.DATE_RANGE_INVALID");
    }

    [Fact]
    public async Task Close_WorksForUpcomingAndRunning_NeverTwice_AndTheClosedPeriodCannotBeEdited_DBSL_AC_04_3_04_6()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var upcoming = await CreatePeriodAsync(Api, season, "MONTH", UpcomingFrom, UpcomingTo);
        var running = await CreatePeriodAsync(Api, season, "WEEK", RunningFrom, RunningTo);

        (await Api.PostAsync($"yield-forecasts/{upcoming}/close", new { version = await VersionAsync(upcoming) })).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.PostAsync($"yield-forecasts/{running}/close", new { version = await VersionAsync(running) })).Status.ShouldBe(HttpStatusCode.OK);

        foreach (var id in new[] { upcoming, running })
        {
            var data = await PeriodAsync(Api, id);
            data.GetProperty("status").GetString().ShouldBe("CLOSED", "không mở lại");
            data.GetProperty("closedAt").ValueKind.ShouldBe(JsonValueKind.String);

            var again = await Api.PostAsync($"yield-forecasts/{id}/close", new { version = data.GetProperty("version").GetString() });
            again.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, again.Describe());
            again.ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.INVALID_STATUS");
            again.ErrorParam("Status").ShouldBe("CLOSED");

            var edit = await Api.PutAsync($"yield-forecasts/{id}", new { periodType = "MONTH", startDate = UpcomingFrom, endDate = UpcomingTo, version = data.GetProperty("version").GetString() });
            edit.ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.INVALID_STATUS", "kỳ Đã đóng chỉ xem (DBSL-AC-04.6)");
        }

        (await Host.AuditCountAsync("nong-nghiep.yield-forecast.close")).ShouldBe(2);
        var missing = await Api.PostAsync($"yield-forecasts/{Guid.NewGuid()}/close", new { version = "1" });
        missing.ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.NOT_FOUND");
        (await Api.PostAsync($"yield-forecasts/{upcoming}/close", new { })).ErrorCode.ShouldBe("CORE.CONCURRENCY.CONFLICT", "thiếu version");
    }

    [Fact]
    public async Task Update_UpcomingChangesAllFields_RunningOnlyTheEnd_DBSL_AC_04_4_04_5()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var upcoming = await CreatePeriodAsync(Api, season, "MONTH", UpcomingFrom, UpcomingTo);
        var running = await CreatePeriodAsync(Api, season, "MONTH", RunningFrom, RunningTo);

        var changed = await Api.PutAsync($"yield-forecasts/{upcoming}", new { periodType = "Tuần", startDate = "2098-02-02", endDate = "2098-02-08", version = await VersionAsync(upcoming) });
        changed.Status.ShouldBe(HttpStatusCode.OK, changed.Describe());
        var data = await PeriodAsync(Api, upcoming);
        (data.GetProperty("periodType").GetString(), data.GetProperty("startDate").GetString(), data.GetProperty("endDate").GetString()).ShouldBe(("WEEK", "2098-02-02", "2098-02-08"));
        data.GetProperty("name").GetString().ShouldBe("Tía tô vụ quá khứ – WEEK 02/02/2098 – 08/02/2098", "tên sinh lại");

        var locked = await Api.PutAsync($"yield-forecasts/{running}", new { periodType = "WEEK", startDate = Iso(Today.AddDays(-4)), endDate = Iso(Today.AddDays(9)), version = await VersionAsync(running) });
        locked.Status.ShouldBe(HttpStatusCode.BadRequest, locked.Describe());
        locked.FieldCodes("PeriodType").ShouldContain("NONGNGHIEP.YIELD_FORECAST.FIELD_LOCKED");
        locked.FieldCodes("StartDate").ShouldContain("NONGNGHIEP.YIELD_FORECAST.FIELD_LOCKED");

        var endOnly = await Api.PutAsync($"yield-forecasts/{running}", new { periodType = "Tháng", startDate = RunningFrom, endDate = Iso(Today.AddDays(9)), version = await VersionAsync(running) });
        endOnly.Status.ShouldBe(HttpStatusCode.OK, endOnly.Describe());
        (await PeriodAsync(Api, running)).GetProperty("endDate").GetString().ShouldBe(Iso(Today.AddDays(9)));
        (await Host.AuditCountAsync("nong-nghiep.yield-forecast.update")).ShouldBe(2);
    }

    [Fact]
    public async Task Update_ChecksTheSameDateRulesAsCreate_AndTheVersion_DBSL_AC_01_6_01_7()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var first = await CreatePeriodAsync(Api, season, "MONTH", "2098-05-01", "2098-05-31");
        var second = await CreatePeriodAsync(Api, season, "MONTH", "2098-07-01", "2098-07-31");
        var version = await VersionAsync(second);

        var overlap = await Api.PutAsync($"yield-forecasts/{second}", new { periodType = "MONTH", startDate = "2098-05-20", endDate = "2098-07-31", version });
        overlap.FieldCodes("StartDate").ShouldContain("NONGNGHIEP.YIELD_FORECAST.PERIOD_OVERLAP");
        (await Api.PutAsync($"yield-forecasts/{second}", new { periodType = "MONTH", startDate = "2098-07-01", endDate = "2100-01-01", version })).FieldCodes("StartDate").ShouldContain("NONGNGHIEP.YIELD_FORECAST.PERIOD_OUT_OF_SEASON");
        (await Api.PutAsync($"yield-forecasts/{second}", new { periodType = "MONTH", startDate = "2098-07-10", endDate = "2098-07-01", version })).FieldCodes("EndDate").ShouldContain("NONGNGHIEP.YIELD_FORECAST.END_BEFORE_START");
        (await Api.PutAsync($"yield-forecasts/{second}", new { periodType = "MONTH", startDate = "2098-07-02", endDate = "2098-07-31" })).ErrorCode.ShouldBe("CORE.CONCURRENCY.CONFLICT");
        (await Api.PutAsync($"yield-forecasts/{second}", new { periodType = "MONTH", startDate = "2098-07-02", endDate = "2098-07-31", version = "1" })).ErrorCode.ShouldBe("CORE.CONCURRENCY.CONFLICT", "version lệch");
        (await Api.PutAsync($"yield-forecasts/{Guid.NewGuid()}", new { periodType = "MONTH", startDate = "2098-07-02", endDate = "2098-07-31", version })).ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.NOT_FOUND");

        (await Api.PutAsync($"yield-forecasts/{second}", new { periodType = "MONTH", startDate = "2098-07-02", endDate = "2098-07-31", version })).Status.ShouldBe(HttpStatusCode.OK, "tự chồng chính mình không tính");
        (await PeriodAsync(Api, first)).GetProperty("startDate").GetString().ShouldBe("2098-05-01");
    }

    [Fact]
    public async Task ThePeriodsOfAClosedSeason_StayReadable_ButCannotBeEditedOrFed_DBSL_AC_04_8()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var period = await CreatePeriodAsync(Api, season, "WEEK", RunningFrom, RunningTo);
        (await Api.CancelSeasonAsync(season)).Status.ShouldBe(HttpStatusCode.OK);

        (await PeriodAsync(Api, period)).GetProperty("seasonStatus").GetString().ShouldBe("CANCELLED");
        var edit = await Api.PutAsync($"yield-forecasts/{period}", new { periodType = "WEEK", startDate = RunningFrom, endDate = Iso(Today.AddDays(8)), version = await VersionAsync(period) });
        edit.ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.SEASON_INVALID_STATUS");
        edit.ErrorParam("Status").ShouldBe("CANCELLED");
        var enter = await EnterAsync(Api, period, world.Household1, 100m);
        enter.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, enter.Describe());
        enter.ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.SEASON_INVALID_STATUS");
    }

    // ---- Nhập số của từng nông hộ ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Entries_ListEveryHouseholdOfTheSeason_EvenThoseWithoutANumber_DBSL_US_02()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world, mainProductId: world.ProductId);
        var period = await CreatePeriodAsync(Api, season, "WEEK", RunningFrom, RunningTo);

        var list = (await Api.GetAsync($"yield-forecasts/{period}/entries")).Data;

        list.GetProperty("totalCount").GetInt32().ShouldBe(2);
        var items = list.GetProperty("items").EnumerateArray().ToList();
        items.Select(i => i.GetProperty("householdName").GetString()).ShouldBe(["Nông hộ A", "Nông hộ B"], "sắp theo mã nông hộ");
        items.ShouldAllBe(i => i.GetProperty("quantity").ValueKind == JsonValueKind.Null && i.GetProperty("updatedAt").ValueKind == JsonValueKind.Null);
        items.ShouldAllBe(i => i.GetProperty("householdIsActive").GetBoolean());
        items[0].GetProperty("unit").GetString().ShouldNotBeNullOrWhiteSpace();
        (await Api.GetAsync($"yield-forecasts/{period}/entries?searchText=N%C3%B4ng%20h%E1%BB%99%20B")).Data.GetProperty("items").Strings("householdName").ShouldBe(["Nông hộ B"]);
        (await Api.GetAsync($"yield-forecasts/{Guid.NewGuid()}/entries")).ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.NOT_FOUND");
        (await Api.GetAsync($"yield-forecasts/{period}/entries?pageSize=0")).Status.ShouldBe(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Enter_SavesOverwritesAndAllowsZero_AndThePeriodTotalIsTheSumOfTheHouseholds_DBSL_AC_02_2_02_4_02_5_02_9()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world, mainProductId: world.ProductId);
        var period = await CreatePeriodAsync(Api, season, "WEEK", RunningFrom, RunningTo);

        (await EnterAsync(Api, period, world.Household1, 2500m)).Status.ShouldBe(HttpStatusCode.OK);
        var afterOne = await PeriodAsync(Api, period);
        afterOne.GetProperty("forecast").GetDecimal().ShouldBe(2500m);
        afterOne.GetProperty("householdCount").GetInt32().ShouldBe(1);

        (await EnterAsync(Api, period, world.Household1, 3000m)).Status.ShouldBe(HttpStatusCode.OK);
        (await Host.CountRowsAsync("yield_forecast_entry")).ShouldBe(1, "ghi đè, không thêm dòng");
        (await EnterAsync(Api, period, world.Household2, 1200.5m)).Status.ShouldBe(HttpStatusCode.OK);
        var total = await PeriodAsync(Api, period);
        total.GetProperty("forecast").GetDecimal().ShouldBe(4200.5m, "người nhóm nhập thay cho hộ B, tổng tăng tương ứng");
        total.GetProperty("householdCount").GetInt32().ShouldBe(2);

        var entries = (await Api.GetAsync($"yield-forecasts/{period}/entries")).Data.GetProperty("items").EnumerateArray().ToList();
        entries[0].GetProperty("quantity").GetDecimal().ShouldBe(3000m);
        entries[0].GetProperty("updatedBy").GetString().ShouldBe(Host.Tenant.AdminUserName);
        entries[0].GetProperty("updatedAt").ValueKind.ShouldBe(JsonValueKind.String);
        (await Host.AuditCountAsync("nong-nghiep.yield-forecast.report")).ShouldBe(3, "mỗi lần nhập ghi nhật ký hoạt động");

        (await EnterAsync(Api, period, world.Household1, 0m)).Status.ShouldBe(HttpStatusCode.OK, "nhập 0 hợp lệ (dự báo không có hàng)");
        (await PeriodAsync(Api, period)).GetProperty("forecast").GetDecimal().ShouldBe(1200.5m);
    }

    [Fact]
    public async Task Enter_RefusesNegativeMissingOrTooPreciseNumbers_AndWrongHouseholds_DBSL_AC_02_3_02_6()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var period = await CreatePeriodAsync(Api, season, "WEEK", RunningFrom, RunningTo);
        var expired = await CreatePeriodAsync(Api, season, "MONTH", ExpiredFrom, ExpiredTo);
        var otherWorld = await Host.WorldAsync(Api, "2");

        (await EnterAsync(Api, period, world.Household1, -1m)).FieldCodes("Quantity").ShouldContain("CORE.VALIDATION.FORMAT");
        (await EnterAsync(Api, period, world.Household1, 1.00001m)).FieldCodes("Quantity").ShouldContain("CORE.VALIDATION.FORMAT", "tối đa 4 chữ số thập phân");
        (await EnterAsync(Api, period, world.Household1, 10_000_000_000m)).FieldCodes("Quantity").ShouldContain("CORE.VALIDATION.FORMAT");
        (await EnterAsync(Api, period, world.Household1, null)).FieldCodes("Quantity").ShouldContain("CORE.VALIDATION.REQUIRED");
        (await Api.PutAsync($"yield-forecasts/{period}/entries/{world.Household1}", new { quantity = "chữ" })).Status.ShouldBe(HttpStatusCode.BadRequest);

        var foreign = await EnterAsync(Api, period, otherWorld.Household1, 10m);
        foreign.Status.ShouldBe(HttpStatusCode.NotFound, foreign.Describe());
        foreign.ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.HOUSEHOLD_NOT_FOUND", "hộ không có vườn trong mùa vụ của kỳ");
        (await EnterAsync(Api, period, Guid.NewGuid(), 10m)).ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.HOUSEHOLD_NOT_FOUND");
        (await EnterAsync(Api, Guid.NewGuid(), world.Household1, 10m)).ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.NOT_FOUND");

        var closed = await EnterAsync(Api, expired, world.Household1, 10m);
        closed.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, closed.Describe());
        closed.ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.INVALID_STATUS");
        (await Host.CountRowsAsync("yield_forecast_entry")).ShouldBe(0);

        (await Api.PostAsync($"yield-forecasts/{period}/close", new { version = await VersionAsync(period) })).Status.ShouldBe(HttpStatusCode.OK);
        (await EnterAsync(Api, period, world.Household1, 10m)).ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.INVALID_STATUS", "kỳ đóng tay thì không sửa dự báo");
    }

    // ---- Bốn thẻ tổng ----------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheSummary_CountsPeriodsAndHouseholds_SumsTheRunningForecast_AndTheExpectedYieldOncePerSeason_DBSL_AC_03_1_03_5_03_6()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world, mainProductId: world.ProductId);
        var running = await CreatePeriodAsync(Api, season, "WEEK", RunningFrom, RunningTo);
        var expired = await CreatePeriodAsync(Api, season, "MONTH", ExpiredFrom, ExpiredTo);
        await CreatePeriodAsync(Api, season, "MONTH", UpcomingFrom, UpcomingTo);
        await EnterAsync(Api, running, world.Household1, 3000m);
        await EnterAsync(Api, running, world.Household2, 1200m);
        // Dòng của kỳ đã hết hạn đặt thẳng trong database (API chặn nhập vào kỳ Đã đóng).
        await Host.Db.QueryAsync(
            "INSERT INTO nong_nghiep.yield_forecast_entry (id, tenant_id, period_id, household_id, quantity, is_deleted) SELECT gen_random_uuid(), tenant_id, id, @h, 999, false FROM nong_nghiep.yield_forecast_period WHERE id = @p RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("h", world.Household1), new NpgsqlParameter("p", expired));

        var summary = (await Api.GetAsync("yield-forecasts/summary")).Data;

        summary.GetProperty("periodCount").GetInt32().ShouldBe(3);
        summary.GetProperty("householdCount").GetInt32().ShouldBe(2, "số hộ KHÁC NHAU có dòng dự báo");
        summary.GetProperty("expectedYield").GetDecimal().ShouldBe(15m * (Plot1Area + Plot2Area), "ba kỳ cùng một mùa vụ — tính một lần");
        summary.GetProperty("expectedYieldUnit").GetString().ShouldBe("tan");
        summary.GetProperty("currentForecast").GetDecimal().ShouldBe(4200m, "chỉ kỳ Đang diễn ra");
        summary.GetProperty("currentForecastUnit").GetString().ShouldNotBeNullOrWhiteSpace();
        summary.GetProperty("hasMultipleUnits").GetBoolean().ShouldBeFalse();

        var upcomingOnly = (await Api.GetAsync("yield-forecasts/summary?status=UPCOMING")).Data;
        (upcomingOnly.GetProperty("periodCount").GetInt32(), upcomingOnly.GetProperty("householdCount").GetInt32()).ShouldBe((1, 0));
        upcomingOnly.GetProperty("currentForecast").ValueKind.ShouldBe(JsonValueKind.Null, "chưa có số: '-' (DBSL-AC-03.1)");

        var empty = (await Api.GetAsync($"yield-forecasts/summary?seasonId={Guid.NewGuid()}")).Data;
        (empty.GetProperty("periodCount").GetInt32(), empty.GetProperty("householdCount").GetInt32()).ShouldBe((0, 0));
        empty.GetProperty("expectedYield").ValueKind.ShouldBe(JsonValueKind.Null);
        empty.GetProperty("currentForecast").ValueKind.ShouldBe(JsonValueKind.Null);
        (await Api.GetAsync("yield-forecasts/summary?from=2098-02-01&to=2098-01-01")).Status.ShouldBe(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task TheSummary_ShowsNoSumAndFlagsMultipleUnits_WhenSeasonsDisagree_DBSL_AC_03_10()
    {
        var world = await Host.WorldAsync(Api);
        var otherWorld = await Host.WorldAsync(Api, "2");
        var tonProduct = world.ProductId;
        var quintalProduct = await Host.ProductAsync(otherWorld.SpeciesId, "SP-TA", "Sản phẩm tạ", "ta");
        var firstSeason = await Api.RunningPastSeasonAsync(world, "Mùa một", mainProductId: tonProduct);
        var secondSeason = await Api.CreateSeasonAsync(PastSeasonBody(otherWorld, "Mùa hai", [otherWorld.Plot1], mainProductId: quintalProduct));
        var firstPeriod = await CreatePeriodAsync(Api, firstSeason, "WEEK", RunningFrom, RunningTo);
        var secondPeriod = await CreatePeriodAsync(Api, secondSeason, "WEEK", RunningFrom, RunningTo);
        await EnterAsync(Api, firstPeriod, world.Household1, 10m);
        await EnterAsync(Api, secondPeriod, otherWorld.Household1, 20m);
        var firstUnit = (await PeriodAsync(Api, firstPeriod)).GetProperty("unit").GetString();

        var summary = (await Api.GetAsync("yield-forecasts/summary")).Data;

        firstUnit.ShouldNotBe("ta");
        (await PeriodAsync(Api, secondPeriod)).GetProperty("unit").GetString().ShouldBe("ta");
        summary.GetProperty("periodCount").GetInt32().ShouldBe(2);
        summary.GetProperty("hasMultipleUnits").GetBoolean().ShouldBeTrue();
        summary.GetProperty("currentForecast").ValueKind.ShouldBe(JsonValueKind.Null, "không trộn đơn vị khi cộng (DBSL-AC-02.7)");
        summary.GetProperty("currentForecastUnit").ValueKind.ShouldBe(JsonValueKind.Null);
    }

    // ---- Phạm vi nông hộ -------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task ALinkedHousehold_SeesOnlyThePeriodsOfSeasonsWithItsPlots_AndOnlyItsOwnNumbers_DBSL_AC_02_8_02_10_03_9()
    {
        var world = await Host.WorldAsync(Api);
        // Hai mùa vụ cùng nhóm: M1 chỉ có vườn của hộ A, M2 chỉ có vườn của hộ B (hai vườn khác nhau nên không giữ vườn chồng nhau).
        var m1 = await Api.CreateSeasonAsync(PastSeasonBody(world, "Mùa của A", [world.Plot1], mainProductId: world.ProductId));
        var m2 = await Api.CreateSeasonAsync(PastSeasonBody(world, "Mùa của B", [world.Plot2], mainProductId: world.ProductId));
        var periodOfA = await CreatePeriodAsync(Api, m1, "WEEK", RunningFrom, RunningTo);
        var periodOfB = await CreatePeriodAsync(Api, m2, "WEEK", RunningFrom, RunningTo);
        var householdA = await LinkedAsync(world.Household1, "read", "report");
        await EnterAsync(Api, periodOfA, world.Household1, 100m);
        await EnterAsync(Api, periodOfB, world.Household2, 700m);

        var list = (await householdA.GetAsync("yield-forecasts")).Data;
        list.GetProperty("items").Ids("id").ShouldBe([periodOfA], "kỳ của mùa vụ không có vườn của hộ A như không tồn tại");
        list.GetProperty("items")[0].GetProperty("forecast").GetDecimal().ShouldBe(100m);
        var summary = (await householdA.GetAsync("yield-forecasts/summary")).Data;
        (summary.GetProperty("periodCount").GetInt32(), summary.GetProperty("householdCount").GetInt32(), summary.GetProperty("currentForecast").GetDecimal()).ShouldBe((1, 1, 100m));
        var hidden = await householdA.GetAsync($"yield-forecasts/{periodOfB}");
        hidden.Status.ShouldBe(HttpStatusCode.NotFound, hidden.Describe());
        hidden.ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.NOT_FOUND");
        (await householdA.GetAsync($"yield-forecasts/{periodOfB}/entries")).Status.ShouldBe(HttpStatusCode.NotFound);

        var entries = (await householdA.GetAsync($"yield-forecasts/{periodOfA}/entries")).Data;
        entries.GetProperty("items").Strings("householdName").ShouldBe(["Nông hộ A"], "chỉ một dòng — của mình");
        entries.GetProperty("totalCount").GetInt32().ShouldBe(1);

        (await Api.GetAsync("yield-forecasts")).Data.GetProperty("totalCount").GetInt32().ShouldBe(2, "quản trị không bị giới hạn thấy đủ");
    }

    [Fact]
    public async Task ALinkedHousehold_EntersItsOwnNumber_ButNotAnotherHouseholds_AndCannotManageThePeriods_DBSL_BR_09()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world, mainProductId: world.ProductId);
        var period = await CreatePeriodAsync(Api, season, "WEEK", RunningFrom, RunningTo);
        var householdA = await LinkedAsync(world.Household1, "read", "create", "update", "report", "close");

        (await EnterAsync(householdA, period, world.Household1, 800m)).Status.ShouldBe(HttpStatusCode.OK, "nông hộ nhập số của mình");
        var other = await EnterAsync(householdA, period, world.Household2, 5m);
        other.Status.ShouldBe(HttpStatusCode.NotFound, other.Describe());
        other.ErrorCode.ShouldBe("NONGNGHIEP.YIELD_FORECAST.HOUSEHOLD_NOT_FOUND");
        (await Host.CountRowsAsync("yield_forecast_entry")).ShouldBe(1);
        (await PeriodAsync(householdA, period)).GetProperty("forecast").GetDecimal().ShouldBe(800m);

        var version = await VersionAsync(period);
        var replies = new[]
        {
            await householdA.PostAsync("yield-forecasts", Period(season, "MONTH", "2098-03-01", "2098-03-31")),
            await householdA.PutAsync($"yield-forecasts/{period}", new { periodType = "WEEK", startDate = RunningFrom, endDate = RunningTo, version }),
            await householdA.PostAsync($"yield-forecasts/{period}/close", new { version }),
        };

        foreach (var reply in replies)
        {
            reply.Status.ShouldBe(HttpStatusCode.Forbidden, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY", "kể cả khi vai trò có đủ khoá (ADR-0179)");
        }

        (await Host.CountRowsAsync("yield_forecast_period")).ShouldBe(1);
        (await PeriodAsync(Api, period)).GetProperty("status").GetString().ShouldBe("RUNNING");
    }

    [Fact]
    public async Task ALinkedHousehold_WhoseHouseholdIsInactive_StillEntersItsNumber_DBSL_AC_02_12()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var period = await CreatePeriodAsync(Api, season, "WEEK", RunningFrom, RunningTo);
        var householdA = await LinkedAsync(world.Household1, "read", "report");
        await Host.DeactivateHouseholdAsync(world.Household1);

        (await EnterAsync(householdA, period, world.Household1, 640m)).Status.ShouldBe(HttpStatusCode.OK);

        var entries = (await householdA.GetAsync($"yield-forecasts/{period}/entries")).Data.GetProperty("items").EnumerateArray().Single();
        entries.GetProperty("quantity").GetDecimal().ShouldBe(640m);
        entries.GetProperty("householdIsActive").GetBoolean().ShouldBeFalse();
    }

    // ---- Quyền từng khoá -------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task EveryEndpoint_NeedsItsOwnKey_AndThereIsNoDeleteRoute_DBSL_BR_07()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var period = await CreatePeriodAsync(Api, season, "WEEK", RunningFrom, RunningTo);
        var version = await VersionAsync(period);

        async Task<NongNghiepApi> OnlyAsync(string action) => await Host.LoginWithPermissionsAsync($"chi.{action}", Key(action));

        var readOnly = await OnlyAsync("read");
        (await readOnly.GetAsync("yield-forecasts")).Status.ShouldBe(HttpStatusCode.OK);
        (await readOnly.GetAsync("yield-forecasts/summary")).Status.ShouldBe(HttpStatusCode.OK);
        (await readOnly.GetAsync($"yield-forecasts/{period}")).Status.ShouldBe(HttpStatusCode.OK);
        (await readOnly.GetAsync($"yield-forecasts/{period}/entries")).Status.ShouldBe(HttpStatusCode.OK);
        (await readOnly.PostAsync("yield-forecasts", Period(season, "MONTH", "2098-03-01", "2098-03-31"))).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await readOnly.PutAsync($"yield-forecasts/{period}", new { periodType = "WEEK", startDate = RunningFrom, endDate = RunningTo, version })).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await readOnly.PostAsync($"yield-forecasts/{period}/close", new { version })).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await EnterAsync(readOnly, period, world.Household1, 1m)).Status.ShouldBe(HttpStatusCode.Forbidden);

        foreach (var action in new[] { "create", "update", "report", "close" })
            (await (await OnlyAsync(action)).GetAsync("yield-forecasts")).Status.ShouldBe(HttpStatusCode.Forbidden, $"{action} không kèm read");

        (await (await OnlyAsync("create")).PostAsync("yield-forecasts", Period(season, "MONTH", "2098-03-01", "2098-03-31"))).Status.ShouldBe(HttpStatusCode.Created);
        (await (await OnlyAsync("update")).PutAsync($"yield-forecasts/{period}", new { periodType = "WEEK", startDate = RunningFrom, endDate = Iso(Today.AddDays(6)), version })).Status.ShouldBe(HttpStatusCode.OK);
        (await EnterAsync(await OnlyAsync("report"), period, world.Household1, 1m)).Status.ShouldBe(HttpStatusCode.OK);
        (await (await OnlyAsync("close")).PostAsync($"yield-forecasts/{period}/close", new { version = await VersionAsync(period) })).Status.ShouldBe(HttpStatusCode.OK);
        ((int)(await Api.DeleteAsync($"yield-forecasts/{period}")).Status).ShouldBeInRange(404, 405, "không có xoá kỳ");
        (await Host.Anonymous().GetAsync("yield-forecasts")).Status.ShouldBe(HttpStatusCode.Unauthorized);
    }
}
