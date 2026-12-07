using CoreAndSkill.Core.Domain.Common;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Core.IntegrationTests.Support;

// DbContext đóng vai DbContext của một module hạ nguồn (ADR-0166): KHÔNG có OutboxMessage trong mô hình, mang một entity
// duy nhất có thể ghi nhận sự kiện miền. Không bảng nào trong database — test chỉ dùng nó ở chỗ không ghi qua nó, hoặc
// ghi tới khi interceptor từ chối (Outbox/OutboxInterceptorModuleContextTests).
internal sealed class ModuleProbeDbContext(DbContextOptions<ModuleProbeDbContext> options) : DbContext(options)
{
    public const string Schema = "probe_mod";

    public DbSet<ModuleProbeEntity> Items => Set<ModuleProbeEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema(Schema);
        modelBuilder.Entity<ModuleProbeEntity>(entity =>
        {
            entity.ToTable("probe_item");
            entity.HasKey(e => e.Id);
            entity.Ignore(e => e.DomainEvents);
        });
    }
}

internal sealed class ModuleProbeEntity : IHasDomainEvents
{
    private readonly List<IDomainEvent> _events = [];

    public Guid Id { get; init; } = Guid.NewGuid();

    public IReadOnlyCollection<IDomainEvent> DomainEvents => _events;

    public void ClearDomainEvents() => _events.Clear();

    public void Raise(IDomainEvent domainEvent) => _events.Add(domainEvent);
}

internal sealed record ModuleProbeEvent(Guid ItemId) : IDomainEvent
{
    public string EventType => "probe.item-changed.v1";
}
