using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Domain.Outbox;
using CoreAndSkill.Core.Infrastructure.Persistence.Interceptors;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Outbox;

// ADR-0166 quyết định 4: module chưa có đường vào outbox. Entity mang sự kiện miền lưu qua một DbContext mà mô hình KHÔNG có
// OutboxMessage thì OutboxInterceptor ném NGAY lúc lưu, bằng thông điệp nói đúng nguyên nhân — không mất sự kiện trong im
// lặng, không để EF ném lỗi "không có DbSet" khó hiểu.
//
// Cẩn thận khi đọc kết quả: nếu nhánh đó bị gỡ, `context.Set<OutboxMessage>()` trên mô hình thiếu OutboxMessage CŨNG ném
// InvalidOperationException (của EF). Vì vậy mọi ca "ném" ở đây đòi thêm nội dung thông điệp của Core (ADR-0166, tên context,
// tên entity) — kiểu ngoại lệ một mình không phân biệt được hai nhánh.
//
// Không cần database: lượt lưu bị chặn ở interceptor, TRƯỚC khi chạm kết nối (chuỗi kết nối cố ý không tới được).
// Nửa còn lại — mô hình CÓ OutboxMessage thì sự kiện thành dòng outbox — ở OutboxInterceptorTests.
public sealed class OutboxInterceptorModuleContextTests : IDisposable
{
    private readonly ITenantContext _tenantContext = Substitute.For<ITenantContext>();
    private readonly ICurrentUser _currentUser = Substitute.For<ICurrentUser>();
    private readonly ModuleProbeDbContext _db;

    public OutboxInterceptorModuleContextTests()
    {
        _tenantContext.TenantId.Returns(Guid.NewGuid());

        _db = new ModuleProbeDbContext(
            new DbContextOptionsBuilder<ModuleProbeDbContext>()
                .UseNpgsql(CoreWebApplicationFactory.UnreachableConnectionString)
                .UseSnakeCaseNamingConvention()
                .AddInterceptors(Interceptor())
                .Options);
    }

    public void Dispose() => _db.Dispose();

    private OutboxInterceptor Interceptor() => new(TimeProvider.System, _currentUser, _tenantContext);

    private ModuleProbeEntity AddItemWithAnEvent()
    {
        var item = new ModuleProbeEntity();
        item.Raise(new ModuleProbeEvent(item.Id));
        _db.Items.Add(item);
        return item;
    }

    [Fact]
    public void Precondition_TheProbeModelHasNoOutboxMessage()
        => _db.Model.FindEntityType(typeof(OutboxMessage)).ShouldBeNull("chống test rỗng: mô hình thăm dò phải thiếu OutboxMessage");

    [Fact]
    public void Stage_ModelWithoutOutboxMessage_EntityCarriesAnEvent_Throws_NamingTheContextTheEntityAndTheAdr()
    {
        AddItemWithAnEvent();

        var ex = Should.Throw<InvalidOperationException>(() => Interceptor().Stage(_db));

        ex.Message.ShouldContain(nameof(ModuleProbeDbContext));
        ex.Message.ShouldContain(nameof(ModuleProbeEntity));
        ex.Message.ShouldContain("ADR-0166");
    }

    [Fact]
    public void Stage_ModelWithoutOutboxMessage_Throws_WithoutConsumingTheEvent_SoNothingIsLostSilently()
    {
        var item = AddItemWithAnEvent();

        Should.Throw<InvalidOperationException>(() => Interceptor().Stage(_db)).Message.ShouldContain("ADR-0166");

        item.DomainEvents.Count.ShouldBe(1, "sự kiện vẫn nằm trên entity — chưa bị xoá khi lượt lưu bị từ chối");
    }

    [Fact]
    public void Stage_ModelWithoutOutboxMessage_EntityWithoutEvents_DoesNotThrow()
    {
        _db.Items.Add(new ModuleProbeEntity());

        Should.NotThrow(() => Interceptor().Stage(_db));
    }

    [Fact]
    public void Stage_ModelWithoutOutboxMessage_NothingTracked_DoesNotThrow()
        => Should.NotThrow(() => Interceptor().Stage(_db));

    // Đường THẬT: bộ chặn gắn vào DbContext qua AddInterceptors, lượt SaveChanges chạm nó trước kết nối. Chứng minh nhánh nằm
    // đúng trên đường lưu (cả đồng bộ lẫn bất đồng bộ), không chỉ ở hàm Stage gọi tay.
    [Fact]
    public async Task SaveChangesAsync_EntityCarriesAnEvent_IsRefusedByTheInterceptor_BeforeReachingTheDatabase()
    {
        AddItemWithAnEvent();

        var ex = await Should.ThrowAsync<InvalidOperationException>(() => _db.SaveChangesAsync());

        ex.Message.ShouldContain("ADR-0166");
    }

    [Fact]
    public void SaveChanges_EntityCarriesAnEvent_IsRefusedByTheInterceptor_BeforeReachingTheDatabase()
    {
        AddItemWithAnEvent();

        var ex = Should.Throw<InvalidOperationException>(() => _db.SaveChanges());

        ex.Message.ShouldContain("ADR-0166");
    }
}
