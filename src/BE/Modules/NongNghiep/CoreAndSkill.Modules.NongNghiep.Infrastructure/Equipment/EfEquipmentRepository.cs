using CoreAndSkill.Modules.NongNghiep.Application.Equipment;
using CoreAndSkill.Modules.NongNghiep.Domain.Equipment;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Equipment;

internal sealed class EfEquipmentRepository(NongNghiepDbContext db) : EfCatalogRepository<EquipmentItem>(db), IEquipmentRepository;
