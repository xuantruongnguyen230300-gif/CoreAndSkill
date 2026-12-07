using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.PriceBank;

// Một vật tư của Ngân hàng giá nhìn qua MỘT hình dạng chung — năm danh mục vật tư khác bảng, dòng giá trỏ tới chúng bằng (nhóm, id) đa hình, không khoá ngoại (spec §5).
// Lớp (không phải record có constructor) để chiếu bằng khởi tạo thành viên — nhờ đó OrderBy sau Select vẫn dịch được sang SQL.
internal sealed class MaterialRow
{
    public string Type { get; init; } = string.Empty;
    public Guid Id { get; init; }
    public string Code { get; init; } = string.Empty;
    public string CodeKey { get; init; } = string.Empty;
    public string Name { get; init; } = string.Empty;
    public string? Class { get; init; }
    public string? Unit { get; init; }
    public Guid? SupplierId { get; init; }
    public string? SupplierCode { get; init; }
    public string? SupplierName { get; init; }
    public bool IsActive { get; init; }
}

// Dựng truy vấn vật tư của một nhóm hay của cả năm nhóm (UNION ALL). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext: chỉ thấy vật tư CHƯA XOÁ của đơn vị hiện hành.
// Phân loại: thuốc, phân bón — `class`; hoạt chất — `material_class` (có thể null); thiết bị — `equipment_class`; giống không có. Đơn vị tính: giống, thuốc, phân bón, thiết bị có; hoạt chất không.
// Doanh nghiệp: chỉ thuốc, phân bón (nối ngoài vì bản kế thừa từ thư viện có thể chưa có).
internal static class PriceMaterialRows
{
    public static IQueryable<MaterialRow> Query(NongNghiepDbContext db, string materialGroup) => materialGroup switch
    {
        DiseaseChoices.PriceCropVariety => Varieties(db),
        DiseaseChoices.PricePesticide => Pesticides(db),
        DiseaseChoices.PriceFertilizer => Fertilizers(db),
        DiseaseChoices.PriceActiveIngredient => Ingredients(db),
        DiseaseChoices.PriceEquipment => Equipment(db),
        _ => throw new ArgumentOutOfRangeException(nameof(materialGroup), materialGroup, "Nhóm vật tư không thuộc năm nhóm của Ngân hàng giá."),
    };

    public static IQueryable<MaterialRow> All(NongNghiepDbContext db)
        => Varieties(db).Concat(Pesticides(db)).Concat(Fertilizers(db)).Concat(Ingredients(db)).Concat(Equipment(db));

    private static IQueryable<MaterialRow> Varieties(NongNghiepDbContext db)
        => db.CropVarieties.AsNoTracking().Select(v => new MaterialRow
        {
            Type = DiseaseChoices.PriceCropVariety,
            Id = v.Id,
            Code = v.Code,
            CodeKey = v.CodeKey,
            Name = v.Name,
            Class = null,
            Unit = v.Unit,
            SupplierId = null,
            SupplierCode = null,
            SupplierName = null,
            IsActive = v.IsActive,
        });

    private static IQueryable<MaterialRow> Pesticides(NongNghiepDbContext db)
        => from p in db.Pesticides.AsNoTracking()
           join s in db.InputSuppliers.AsNoTracking() on p.SupplierId equals s.Id into suppliers
           from s in suppliers.DefaultIfEmpty()
           select new MaterialRow
           {
               Type = DiseaseChoices.PricePesticide,
               Id = p.Id,
               Code = p.Code,
               CodeKey = p.CodeKey,
               Name = p.Name,
               Class = p.Class,
               Unit = p.Unit,
               SupplierId = p.SupplierId,
               SupplierCode = s == null ? null : s.Code,
               SupplierName = s == null ? null : s.Name,
               IsActive = p.IsActive,
           };

    private static IQueryable<MaterialRow> Fertilizers(NongNghiepDbContext db)
        => from f in db.Fertilizers.AsNoTracking()
           join s in db.InputSuppliers.AsNoTracking() on f.SupplierId equals s.Id into suppliers
           from s in suppliers.DefaultIfEmpty()
           select new MaterialRow
           {
               Type = DiseaseChoices.PriceFertilizer,
               Id = f.Id,
               Code = f.Code,
               CodeKey = f.CodeKey,
               Name = f.Name,
               Class = f.Class,
               Unit = f.Unit,
               SupplierId = f.SupplierId,
               SupplierCode = s == null ? null : s.Code,
               SupplierName = s == null ? null : s.Name,
               IsActive = f.IsActive,
           };

    private static IQueryable<MaterialRow> Ingredients(NongNghiepDbContext db)
        => db.ActiveIngredients.AsNoTracking().Select(a => new MaterialRow
        {
            Type = DiseaseChoices.PriceActiveIngredient,
            Id = a.Id,
            Code = a.Code,
            CodeKey = a.CodeKey,
            Name = a.Name,
            Class = a.MaterialClass,
            Unit = null,
            SupplierId = null,
            SupplierCode = null,
            SupplierName = null,
            IsActive = a.IsActive,
        });

    private static IQueryable<MaterialRow> Equipment(NongNghiepDbContext db)
        => db.EquipmentItems.AsNoTracking().Select(e => new MaterialRow
        {
            Type = DiseaseChoices.PriceEquipment,
            Id = e.Id,
            Code = e.Code,
            CodeKey = e.CodeKey,
            Name = e.Name,
            Class = e.EquipmentClass,
            Unit = e.Unit,
            SupplierId = null,
            SupplierCode = null,
            SupplierName = null,
            IsActive = e.IsActive,
        });
}
