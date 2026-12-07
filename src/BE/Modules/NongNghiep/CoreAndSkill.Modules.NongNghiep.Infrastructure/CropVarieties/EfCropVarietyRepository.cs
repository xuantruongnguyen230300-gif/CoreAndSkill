using CoreAndSkill.Modules.NongNghiep.Application.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Domain.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.CropVarieties;

internal sealed class EfCropVarietyRepository(NongNghiepDbContext db) : EfCatalogRepository<CropVariety>(db), ICropVarietyRepository;
