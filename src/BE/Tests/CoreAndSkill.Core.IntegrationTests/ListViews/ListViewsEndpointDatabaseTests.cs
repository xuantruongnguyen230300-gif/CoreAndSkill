using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.Application.ListViews;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using NpgsqlTypes;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.ListViews;

// Lượt L3 pha 5 — hai endpoint đi QUA HTTP tới PostgreSQL thật: controller → MediatR → validator → TransactionBehavior → handler →
// EfUserListViewRepository → jsonb. Phần mà ListViewsEndpointTests (kho trong bộ nhớ) không chứng minh được: chuỗi thoát mà jsonb từ
// chối, chuẩn hoá của jsonb, bộ lọc đơn vị, chỉ mục duy nhất, trần 100 khoá trên dòng thật.
//
// Ghim luật S32 (docs/RULES-BE.md §6) qua HTTP trên dòng thật: người khác cùng đơn vị, tài khoản vận hành, và CÙNG id người dùng ở đơn
// vị khác — không ai đọc hay ghi đè được tài liệu không phải của mình.
//
// Danh tính: scheme thử của InMemoryCoreHost (header → claim) như TenantsEndpointDatabaseTests; người dùng không cần có dòng app_user vì
// user_id của bảng là id trần, không FK. Cần Docker daemon (PostgresFixture); máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ListViewsEndpointDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string Key = "core.users";
    private const string Document = """{"views":[{"id":"v-01","name":"Tài khoản đã khoá"}],"defaultId":"v-01"}""";

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private readonly B4DockerHost _host = new(db.ConnectionString, configure: services =>
    {
        services.AddAuthentication(options =>
            {
                options.DefaultScheme = InMemoryCoreHost.TestScheme;
                options.DefaultAuthenticateScheme = InMemoryCoreHost.TestScheme;
                options.DefaultChallengeScheme = InMemoryCoreHost.TestScheme;
            })
            .AddScheme<AuthenticationSchemeOptions, InMemoryCoreHost.TestAuthHandler>(InMemoryCoreHost.TestScheme, _ => { });
        services.AddDataProtection().UseEphemeralDataProtectionProvider();
    });

    public Task InitializeAsync() => db.ResetAsync();

    public async Task DisposeAsync() => await _host.DisposeAsync();

    // ---- Đọc / ghi qua jsonb ------------------------------------------------------------------

    [Fact]
    public async Task Get_BeforeAnySave_Is200_WithTheDocumentKeyPresentAndNull()
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");

        var response = await client.GetAsync(Url(Key));

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        (await response.Content.ReadAsStringAsync()).ShouldContain("\"document\":null");
    }

    [Fact]
    public async Task Put_ThenGet_RoundTripsThroughJsonb_AndStampsTheOwnerFromTheSession()
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        var user = Guid.NewGuid();
        using var client = ClientFor(tenant.Id, user, "an.nv");

        var put = await client.PutAsync(Url(Key), Body(PutBody(Document)));
        var get = await client.GetAsync(Url(Key));

        put.StatusCode.ShouldBe(HttpStatusCode.OK);
        get.StatusCode.ShouldBe(HttpStatusCode.OK);
        var stored = (await ReadAsync(get)).GetProperty("data").GetProperty("document");
        stored.GetProperty("views")[0].GetProperty("name").GetString().ShouldBe("Tài khoản đã khoá");
        stored.GetProperty("defaultId").GetString().ShouldBe("v-01");

        var row = (await db.QueryAsync(
            "SELECT tenant_id, user_id, list_key, created_by FROM core.user_list_view",
            r => (Tenant: r.GetGuid(0), User: r.GetGuid(1), Key: r.GetString(2), CreatedBy: r.GetString(3)))).ShouldHaveSingleItem();
        row.ShouldBe((tenant.Id, user, Key, "an.nv"));
    }

    // jsonb KHÔNG giữ từng byte văn bản: nó xếp lại khoá của đối tượng (theo độ dài rồi thứ tự chữ), bỏ khoảng trắng, gộp khoá lặp.
    // GET trả đúng giá trị JSON đã lưu — mảng (như `columns.order`) giữ nguyên thứ tự — nhưng KHÔNG đảm bảo thứ tự khoá đối tượng như
    // lúc PUT. Test ghim hành vi này để card không bị đọc thành "nguyên văn từng byte".
    [Fact]
    public async Task Get_ReturnsTheJsonbNormalisedDocument_ArrayOrderKept_ObjectKeyOrderNotGuaranteed()
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");
        const string sent = """{"zzz":1,"a":{"order":["userName","email","fullName"],"hidden":["email"]}}""";

        var put = await client.PutAsync(Url(Key), Body(PutBody(sent)));
        var get = await ReadAsync(await client.GetAsync(Url(Key)));

        put.StatusCode.ShouldBe(HttpStatusCode.OK);
        (await ReadAsync(put)).GetProperty("data").GetProperty("document").GetRawText().ShouldBe(sent, "phản hồi PUT là tài liệu vừa gửi");
        var stored = get.GetProperty("data").GetProperty("document");
        stored.GetRawText().ShouldBe("""{"a":{"order":["userName","email","fullName"],"hidden":["email"]},"zzz":1}""");
        stored.GetProperty("a").GetProperty("order").EnumerateArray().Select(e => e.GetString())
            .ShouldBe(["userName", "email", "fullName"]);
    }

    [Fact]
    public async Task Put_ADocumentOfExactly65536ThreeByteCharacters_RoundTrips_ThroughTheBodyLimitAndJsonb()
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");
        var filler = new string('ế', ListViewLimits.MaxDocumentLength - 8);
        var document = "{\"a\":\"" + filler + "\"}";
        document.Length.ShouldBe(65_536, "chống test rỗng");

        var put = await client.PutAsync(Url(Key), Body(PutBody(document)));
        var get = await ReadAsync(await client.GetAsync(Url(Key)));

        put.StatusCode.ShouldBe(HttpStatusCode.OK);
        get.GetProperty("data").GetProperty("document").GetProperty("a").GetString().ShouldBe(filler);
    }

    // ---- Điểm 4 của L2: chuỗi thoát mà jsonb từ chối -------------------------------------------

    // Tiền đề, đọc từ PostgreSQL thật chứ không từ trí nhớ: jsonb từ chối NUL và surrogate lẻ, và nhận phần còn lại của cùng họ chuỗi
    // thoát. Nếu một dòng ở đây đổi chiều (bản PostgreSQL khác), luật validator phải đổi theo.
    [Theory]
    [InlineData("""{"a":"\u0000"}""", false)]
    [InlineData("""{"a\u0000":1}""", false)]
    [InlineData("""{"a":"\ud800"}""", false)]
    [InlineData("""{"a":"\udc00"}""", false)]
    [InlineData("""{"a":"\ud800x"}""", false)]
    [InlineData("""{"a":"\\u0000"}""", true)]
    [InlineData("""{"a":"\ud83d\ude00"}""", true)]
    [InlineData("""{"a":"\u0001\u001f\u00e9"}""", true)]
    public async Task Premise_PostgresJsonb_RejectsNulAndLoneSurrogates_AndAcceptsTheRest(string json, bool accepted)
    {
        var read = () => db.QueryAsync(
            "SELECT @doc",
            r => r.GetString(0),
            new NpgsqlParameter("doc", NpgsqlDbType.Jsonb) { Value = json });

        if (accepted)
            await read();
        else
            await Should.ThrowAsync<PostgresException>(read);
    }

    [Theory]
    [InlineData("""{"a":"x\u0000y"}""")]
    [InlineData("""{"a\u0000":1}""")]
    [InlineData("""{"a":"\ud800"}""")]
    [InlineData("""{"a":"\udc00"}""")]
    public async Task Put_AnEscapeThatJsonbRejects_Is400_Format_NotA500_AndWritesNothing(string documentJson)
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");

        var response = await client.PutAsync(Url(Key), Body(PutBody(documentJson)));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        var envelope = await ReadAsync(response);
        envelope.GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FAILED");
        envelope.GetProperty("error").GetProperty("fieldErrors").GetProperty("Document").EnumerateArray().ShouldHaveSingleItem()
            .GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(0);
    }

    // Đối chứng: luật không chặn quá tay — gạch chéo ngược rồi chữ "u0000", cặp surrogate hợp lệ, ký tự điều khiển khác NUL đều lưu và đọc lại được.
    [Fact]
    public async Task Put_EscapesThatJsonbAccepts_AreStored_AndReadBackIntact()
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");

        var put = await client.PutAsync(Url(Key), Body(PutBody("""{"a":"\\u0000","b":"\ud83d\ude00","c":"\u0001\u00e9"}""")));
        var get = await ReadAsync(await client.GetAsync(Url(Key)));

        put.StatusCode.ShouldBe(HttpStatusCode.OK);
        var stored = get.GetProperty("data").GetProperty("document");
        stored.GetProperty("a").GetString().ShouldBe("\\u0000");
        stored.GetProperty("b").GetString().ShouldBe("😀");
        stored.GetProperty("c").GetString().ShouldBe("\u0001é");
    }

    // ---- Số trong document: miền numeric của jsonb ----------------------------------------------

    private const string Text32 = "0.123456789012345678901234567890";

    // Tiền đề, đọc từ PostgreSQL thật: jsonb nhận các số ở BIÊN miền của docs/contracts/list-views.md §2 — mũ ±324 (`1e324` về thành 325
    // chữ số), số 32 ký tự — và từ chối số có mũ cỡ triệu bằng SQLSTATE 22003 (numeric_value_out_of_range). Nếu một dòng đổi chiều (bản
    // PostgreSQL khác), miền của validator phải được xét lại: miền chặt hơn PostgreSQL là có chủ đích, nhưng không được rộng hơn.
    [Theory]
    [InlineData("""{"a":1e324}""", true)]
    [InlineData("""{"a":-1e-324}""", true)]
    [InlineData("""{"a":""" + Text32 + "}", true)]
    [InlineData("""{"a":1e999999}""", false)]
    [InlineData("""{"a":1e-999999}""", false)]
    public async Task Premise_PostgresJsonb_AcceptsTheNumbersAtTheEdgeOfTheRange_AndRejectsExponentsOfAMillion_With22003(string json, bool accepted)
    {
        var read = () => db.QueryAsync(
            "SELECT @doc",
            r => r.GetString(0),
            new NpgsqlParameter("doc", NpgsqlDbType.Jsonb) { Value = json });

        if (accepted)
        {
            (await read()).ShouldHaveSingleItem();
            return;
        }

        var failure = await Should.ThrowAsync<PostgresException>(read);
        failure.SqlState.ShouldBe("22003");
    }

    // Ca tái hiện lỗi 500 của hôm qua: số ngoài miền đi tới INSERT và PostgreSQL ném 22003. Giờ validator chặn trước handler — 400 FORMAT,
    // không dòng nào được ghi, kể cả khi tài liệu ghi đè đã có (tài liệu cũ giữ nguyên).
    [Theory]
    [InlineData("""{"a":1e999999}""")]
    [InlineData("""{"a":1e-999999}""")]
    [InlineData("""{"a":[1,{"b":1e999999}]}""")]
    [InlineData("""{"a":1e999999999999999999999999999999}""")]
    [InlineData("""{"a":1e-99999}""")]
    public async Task Put_ANumberOutOfTheRange_Is400_Format_NotA500_AndWritesNothing(string documentJson)
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");

        var response = await client.PutAsync(Url(Key), Body(PutBody(documentJson)));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        var envelope = await ReadAsync(response);
        envelope.GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FAILED");
        var field = envelope.GetProperty("error").GetProperty("fieldErrors").GetProperty("Document").EnumerateArray().ShouldHaveSingleItem();
        field.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        if (field.TryGetProperty("messageParams", out var messageParams))
            messageParams.ValueKind.ShouldBe(JsonValueKind.Null);
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(0);
    }

    [Fact]
    public async Task Put_ANumberOutOfTheRange_OverAnExistingDocument_Is400_AndKeepsTheStoredOne()
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");
        (await client.PutAsync(Url(Key), Body(PutBody("""{"keep":1}""")))).StatusCode.ShouldBe(HttpStatusCode.OK);

        var rejected = await client.PutAsync(Url(Key), Body(PutBody("""{"overwrite":1e999999}""")));

        rejected.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await rejected.Content.ReadAsStringAsync());
        (await db.QueryAsync("SELECT document::text FROM core.user_list_view", r => r.GetString(0))).ShouldHaveSingleItem()
            .ShouldBe("""{"keep": 1}""");
    }

    // Đối chiếu: số ở biên miền đi hết đường tới jsonb — lưu được và GET đọc lại được (200, giá trị là số).
    [Theory]
    [InlineData("""{"a":1e324}""")]
    [InlineData("""{"a":-1E-324}""")]
    [InlineData("""{"a":1e+0324}""")]
    [InlineData("""{"a":""" + Text32 + "}")]
    [InlineData("""{"a":5e-324,"b":[-1.7976931348623157e+308]}""")]
    public async Task Put_ANumberAtTheEdgeOfTheRange_IsStored_AndReadBack(string documentJson)
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");

        var put = await client.PutAsync(Url(Key), Body(PutBody(documentJson)));
        var get = await client.GetAsync(Url(Key));

        put.StatusCode.ShouldBe(HttpStatusCode.OK, await put.Content.ReadAsStringAsync());
        get.StatusCode.ShouldBe(HttpStatusCode.OK);
        (await ReadAsync(get)).GetProperty("data").GetProperty("document").GetProperty("a").ValueKind.ShouldBe(JsonValueKind.Number);
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(1);
    }

    // Biên khác của miền mà PostgreSQL thật phải lưu và trả lại được: mũ 0 mọi dạng, `-0`, mantissa 0 với mũ đúng trần, số nguyên 32 chữ số,
    // `0.000…` dài đúng trần. Nếu jsonb đổi ý ở một dòng, miền của validator rộng hơn PostgreSQL — phải xét lại (như Premise ở trên).
    [Theory]
    [InlineData("""{"a":-0}""")]
    [InlineData("""{"a":0e0}""")]
    [InlineData("""{"a":-0.0E-0}""")]
    [InlineData("""{"a":1e+00000000000000000000000000000}""")]
    [InlineData("""{"a":0e324}""")]
    [InlineData("""{"a":12345678901234567890123456789012}""")]
    [InlineData("""{"a":-9999999999999999999999999999999}""")]
    [InlineData("""{"a":0.00000000000000000000000000000}""")]
    [InlineData("""{"a":[1e1,1e100,1e323,9.9e-323,1e0324,1e-0324]}""")]
    public async Task Put_MoreEdgeCasesOfTheRange_AreStored_AndReadBack(string documentJson)
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");

        var put = await client.PutAsync(Url(Key), Body(PutBody(documentJson)));
        var get = await client.GetAsync(Url(Key));

        put.StatusCode.ShouldBe(HttpStatusCode.OK, await put.Content.ReadAsStringAsync());
        get.StatusCode.ShouldBe(HttpStatusCode.OK, await get.Content.ReadAsStringAsync());
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(1);
    }

    // Mantissa 0 không miễn luật mũ: `0e325`, `0e999999` ra 400 FORMAT trước khi chạm jsonb (PostgreSQL có nhận `0e999999` hay không không liên quan).
    [Theory]
    [InlineData("""{"a":0e325}""")]
    [InlineData("""{"a":0e999999}""")]
    [InlineData("""{"a":-0.0e-325}""")]
    public async Task Put_AZeroMantissaWithAnOutOfRangeExponent_Is400_Format_AndWritesNothing(string documentJson)
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");

        var response = await client.PutAsync(Url(Key), Body(PutBody(documentJson)));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        var field = (await ReadAsync(response)).GetProperty("error").GetProperty("fieldErrors").GetProperty("Document").EnumerateArray().ShouldHaveSingleItem();
        field.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(0);
    }

    // Bản trên PostgreSQL thật của hai ca cùng tên ở ListViewsEndpointTests: tài liệu sâu sát giới hạn của bộ đọc thân (mảng 30 tầng,
    // đối tượng 31 tầng) trước đây được GHI vào bảng rồi response 500 vì bộ ghi response bọc thêm hai tầng, và GET sau đó 500 mãi trên dòng
    // đã ghi. Trần độ sâu 16 (card §2) chặn từ trước: 400, không dòng nào. Hợp lệ chỉ là 200 hoặc 400, và dòng đã ghi thì phải đọc lại
    // được — khẳng định giữ nguyên để canh bất biến khi trần bị nâng.
    [Theory]
    [InlineData("arrays", 30)]
    [InlineData("objects", 31)]
    public async Task Put_ADocumentNestedNearTheBodyReadersDepthLimit_IsNeverA5xx_AndIfWrittenCanBeReadBack(string shape, int levels)
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");
        var document = shape == "arrays"
            ? "{\"a\":" + new string('[', levels) + "1" + new string(']', levels) + "}"
            : string.Concat(Enumerable.Repeat("{\"k\":", levels)) + "1" + new string('}', levels);

        var put = await client.PutAsync(Url(Key), Body(PutBody(document)));
        var get = await client.GetAsync(Url(Key));
        var rows = await db.CountAsync("SELECT count(*) FROM core.user_list_view");

        ((int)put.StatusCode).ShouldBeLessThan(500, $"PUT {shape} {levels} tầng: {await put.Content.ReadAsStringAsync()} (dòng đã ghi: {rows})");
        if (rows == 1)
            get.StatusCode.ShouldBe(HttpStatusCode.OK, $"GET {shape} {levels} tầng: {await get.Content.ReadAsStringAsync()}");
    }

    private static string DocumentOfDepth(string shape, int depth)
        => shape == "arrays"
            ? "{\"a\":" + new string('[', depth - 1) + "1" + new string(']', depth - 1) + "}"
            : string.Concat(Enumerable.Repeat("{\"k\":", depth)) + "1" + new string('}', depth);

    // Độ sâu đúng trần 16 (card §2, đoạn *Độ sâu của `document`*) đi hết đường tới jsonb: PUT 200 rồi GET 200 trả tài liệu tương đương —
    // khoá chỉ có một tên mỗi đối tượng nên chuẩn hoá của jsonb không đổi văn bản — và một dòng trong bảng.
    [Theory]
    [InlineData("arrays")]
    [InlineData("objects")]
    public async Task Put_ADocumentAtTheDepthCap_IsStored_AndReadsBackEquivalent(string shape)
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");
        var document = DocumentOfDepth(shape, ListViewLimits.MaxDocumentDepth);

        var put = await client.PutAsync(Url(Key), Body(PutBody(document)));
        var get = await client.GetAsync(Url(Key));

        put.StatusCode.ShouldBe(HttpStatusCode.OK, await put.Content.ReadAsStringAsync());
        get.StatusCode.ShouldBe(HttpStatusCode.OK, await get.Content.ReadAsStringAsync());
        (await ReadAsync(get)).GetProperty("data").GetProperty("document").GetRawText().ShouldBe(document);
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(1);
    }

    // Độ sâu 17: 400 FORMAT ở fieldErrors["Document"], không messageParams, bảng không có dòng nào.
    [Theory]
    [InlineData("arrays")]
    [InlineData("objects")]
    public async Task Put_ADocumentOneLevelOverTheDepthCap_Is400_Format_NotA500_AndWritesNothing(string shape)
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid(), "an.nv");
        var document = DocumentOfDepth(shape, ListViewLimits.MaxDocumentDepth + 1);

        var response = await client.PutAsync(Url(Key), Body(PutBody(document)));
        var get = await client.GetAsync(Url(Key));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        var envelope = await ReadAsync(response);
        envelope.GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FAILED");
        var field = envelope.GetProperty("error").GetProperty("fieldErrors").GetProperty("Document").EnumerateArray().ShouldHaveSingleItem();
        field.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        if (field.TryGetProperty("messageParams", out var messageParams))
            messageParams.ValueKind.ShouldBe(JsonValueKind.Null);
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(0);
        get.StatusCode.ShouldBe(HttpStatusCode.OK, "không có gì được ghi nên GET vẫn là 200 với document null");
    }

    // ---- S32 qua HTTP, trên dòng thật ---------------------------------------------------------

    [Fact]
    public async Task S32_TwoUsersOfTheSameTenant_AndAnOperator_EachSeesOnlyTheirOwnRow()
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        var an = Guid.NewGuid();
        var binh = Guid.NewGuid();
        using var anClient = ClientFor(tenant.Id, an, "an.nv");
        using var binhClient = ClientFor(tenant.Id, binh, "binh.tv");
        using var operatorClient = ClientFor(tenant.Id, Guid.NewGuid(), "van.hanh", isOperator: true);

        (await anClient.PutAsync(Url(Key), Body(PutBody("""{"owner":"an"}""")))).StatusCode.ShouldBe(HttpStatusCode.OK);

        // Người khác cùng đơn vị và tài khoản vận hành: không thấy gì, kể cả khi nhét id của An vào query string.
        foreach (var client in new[] { binhClient, operatorClient })
        {
            foreach (var url in new[] { Url(Key), Url(Key) + $"?userId={an}" })
            {
                var get = await ReadAsync(await client.GetAsync(url));
                get.GetProperty("data").GetProperty("document").ValueKind.ShouldBe(JsonValueKind.Null, url);
            }
        }

        // Bình ghi cùng khoá — kể cả khi thân và query cố chỉ An: ra dòng của CHÍNH Bình.
        var binhPut = await binhClient.PutAsync(
            Url(Key) + $"?userId={an}",
            Body("{\"userId\":\"" + an + "\",\"document\":{\"owner\":\"binh\"}}"));
        binhPut.StatusCode.ShouldBe(HttpStatusCode.OK);

        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(2);
        (await ReadAsync(await anClient.GetAsync(Url(Key)))).GetProperty("data").GetProperty("document").GetProperty("owner")
            .GetString().ShouldBe("an");
        (await ReadAsync(await binhClient.GetAsync(Url(Key)))).GetProperty("data").GetProperty("document").GetProperty("owner")
            .GetString().ShouldBe("binh");
        (await db.CountAsync(
            "SELECT count(*) FROM core.user_list_view WHERE user_id = @u", new NpgsqlParameter("u", an))).ShouldBe(1);
    }

    [Fact]
    public async Task S32_TheSameUserIdInAnotherTenant_CannotReadOrOverwrite()
    {
        var tenantA = await _host.CreateTenantAsync("DV-LVH-A");
        var tenantB = await _host.CreateTenantAsync("DV-LVH-B");
        var user = Guid.NewGuid();
        using var clientA = ClientFor(tenantA.Id, user, "an.nv");
        using var clientB = ClientFor(tenantB.Id, user, "an.nv");
        await clientA.PutAsync(Url(Key), Body(PutBody("""{"owner":"a"}""")));

        (await ReadAsync(await clientB.GetAsync(Url(Key)))).GetProperty("data").GetProperty("document").ValueKind
            .ShouldBe(JsonValueKind.Null);

        (await clientB.PutAsync(Url(Key), Body(PutBody("""{"owner":"b"}""")))).StatusCode.ShouldBe(HttpStatusCode.OK);

        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(2);
        (await ReadAsync(await clientA.GetAsync(Url(Key)))).GetProperty("data").GetProperty("document").GetProperty("owner")
            .GetString().ShouldBe("a");
        (await ReadAsync(await clientB.GetAsync(Url(Key)))).GetProperty("data").GetProperty("document").GetProperty("owner")
            .GetString().ShouldBe("b");
    }

    // ---- Trần 100 khoá ------------------------------------------------------------------------

    [Fact]
    public async Task The101stKey_Is422_LimitReached_WithMaxLists_ButAnExistingKeyStillOverwrites()
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        var user = Guid.NewGuid();
        using var client = ClientFor(tenant.Id, user, "an.nv");
        // Dựng 100 dòng thẳng bằng SQL: nhanh hơn 100 lần PUT và không ăn vào hạn mức tần suất của host.
        (await InsertListViewsAsync(tenant.Id, user, ListViewLimits.MaxListsPerUser)).ShouldBe(100);

        var rejected = await client.PutAsync(Url("core.list-101"), Body(PutBody(Document)));

        rejected.StatusCode.ShouldBe((HttpStatusCode)422);
        var error = (await ReadAsync(rejected)).GetProperty("error");
        error.GetProperty("code").GetString().ShouldBe("CORE.LIST_VIEW.LIMIT_REACHED");
        error.GetProperty("type").GetString().ShouldBe("BusinessRule");
        error.GetProperty("messageParams").GetProperty("MaxLists").GetString().ShouldBe("100");
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(100);

        var overwrite = await client.PutAsync(Url("core.list-1"), Body(PutBody("""{"views":[],"defaultId":null}""")));
        overwrite.StatusCode.ShouldBe(HttpStatusCode.OK);
        (await ReadAsync(await client.GetAsync(Url("core.list-1")))).GetProperty("data").GetProperty("document")
            .GetProperty("views").GetArrayLength().ShouldBe(0);
    }

    // ---- Hai lần ghi ĐẦU TIÊN cùng lúc --------------------------------------------------------

    // ADR-0134 quyết định 4, qua HTTP: lượt thua nhận 409 CORE.CONCURRENCY.CONFLICT (envelope), không 500, không ghi gì thêm.
    [Fact]
    public async Task TwoFirstWrites_TheOneThatWaitsGets409_ConcurrencyConflict_AfterTheOtherCommits()
    {
        var tenant = await _host.CreateTenantAsync("DV-LVH-A");
        var user = Guid.NewGuid();
        using var client = ClientFor(tenant.Id, user, "an.nv");

        await using var other = await HeldTransaction.OpenAsync(db.ConnectionString);
        await other.ExecuteOneRowAsync(
            "INSERT INTO core.user_list_view (id, tenant_id, user_id, list_key, document) VALUES (gen_random_uuid(), @tenant, @user, @key, @doc)",
            new NpgsqlParameter("tenant", tenant.Id), new NpgsqlParameter("user", user), new NpgsqlParameter("key", Key),
            new NpgsqlParameter("doc", NpgsqlDbType.Jsonb) { Value = """{"winner":true}""" });

        var loser = client.PutAsync(Url(Key), Body(PutBody(Document)));
        await LockContention.WaitUntilSomeSessionWaitsOnALockAsync(db, loser);
        await other.CommitAsync();

        var response = await loser;
        response.StatusCode.ShouldBe(HttpStatusCode.Conflict, await response.Content.ReadAsStringAsync());
        var error = (await ReadAsync(response)).GetProperty("error");
        error.GetProperty("code").GetString().ShouldBe("CORE.CONCURRENCY.CONFLICT");
        error.GetProperty("type").GetString().ShouldBe("Conflict");
        (await db.QueryAsync("SELECT document::text FROM core.user_list_view", r => r.GetString(0)))
            .ShouldHaveSingleItem().ShouldContain("winner");

        // Thử lại sau xung đột là ghi đè một dòng đã có — không bao giờ CONFLICT nữa.
        (await client.PutAsync(Url(Key), Body(PutBody(Document)))).StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    // ---- Hạ tầng của test ---------------------------------------------------------------------

    private static string Url(string key) => $"/api/v1/core/list-views/{key}";

    private static StringContent Body(string json) => new(json, Encoding.UTF8, "application/json");

    private static string PutBody(string documentJson) => "{\"document\":" + documentJson + "}";

    private static async Task<JsonElement> ReadAsync(HttpResponseMessage response)
    {
        using var parsed = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return parsed.RootElement.Clone();
    }

    private HttpClient ClientFor(Guid tenantId, Guid userId, string userName, bool isOperator = false)
    {
        var client = _host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });
        client.DefaultRequestHeaders.Add("X-Test-User", userId.ToString());
        client.DefaultRequestHeaders.Add("X-Test-UserName", userName);
        client.DefaultRequestHeaders.Add("X-Test-Tenant", tenantId.ToString());
        if (isOperator)
            client.DefaultRequestHeaders.Add("X-Test-Operator", bool.TrueString);

        var token = client.GetFromJsonAsync<JsonElement>("/api/v1/core/antiforgery/token", Json).GetAwaiter().GetResult()
            .GetProperty("data").GetProperty("token").GetString()!;
        client.DefaultRequestHeaders.Add("X-XSRF-TOKEN", token);
        return client;
    }

    private async Task<long> InsertListViewsAsync(Guid tenantId, Guid userId, int count)
    {
        await using var connection = new NpgsqlConnection(db.ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(
            "INSERT INTO core.user_list_view (id, tenant_id, user_id, list_key, document) " +
            "SELECT gen_random_uuid(), @tenant, @user, 'core.list-' || g, '{}'::jsonb FROM generate_series(1, @count) AS g",
            connection);
        command.Parameters.AddWithValue("tenant", tenantId);
        command.Parameters.AddWithValue("user", userId);
        command.Parameters.AddWithValue("count", count);
        return await command.ExecuteNonQueryAsync();
    }
}
