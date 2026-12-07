using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Mười script của module (database/scripts/modules/nong-nghiep/) áp trên PostgreSQL thật qua PostgresFixture:
//   0001 — schema `nong_nghiep` và bảng lịch sử migration (pha 0);
//   0002 — khoá quyền của mọi màn pha 1 (lượt nền pha 1, ADR-0177 quyết định 4.1);
//   0003 — năm bảng của bốn tài nguyên Danh mục nuôi trồng (nhóm, loài, giai đoạn của loài, sản phẩm, giống);
//   0004 — tám bảng của năm tài nguyên Danh mục vật tư (hoạt chất, doanh nghiệp vật tư, thiết bị, thuốc kèm hai bảng con, phân bón kèm bảng thành phần);
//   0005 — năm bảng của ba tài nguyên Danh mục dịch bệnh (vị trí gây bệnh, tác nhân gây hại, dịch bệnh kèm loài mắc bệnh) và Ngân hàng giá, cùng khoá ngoài pesticide_target.disease_id;
//   0006 — bốn bảng của ba tài nguyên Tổ chức sản xuất (nhóm sản xuất, nông hộ kèm cột `user_id`, vườn, thành viên ban quản lý).
//   0007 — khoá quyền của mọi màn pha 2 (lượt nền pha 2, ADR-0177 quyết định 4.1: tám tài nguyên, 31 khoá);
//   0008 — bốn bảng của hai tài nguyên Quy trình sản xuất (hàng đang soạn, phiên bản, cây nút phẳng) và Quy định xử lý dịch bệnh.
//   0009 — sáu bảng của bốn tài nguyên Mùa vụ (kèm vườn của mùa vụ và công việc tối thiểu), Kế hoạch sản xuất, Kế hoạch chi phí (kèm dòng dự toán).
//   0016 — khoá quyền của mọi màn pha 6 (luồng B: bảy tài nguyên, 29 khoá);
//   0017 — mười bốn bảng của pha 6: nhóm câu hỏi, câu hỏi (kèm đáp án), bộ câu hỏi (kèm nhóm, câu), kế hoạch kiểm soát (kèm người phụ trách, nông hộ), phiếu đánh giá (kèm dòng trả lời), thông báo hệ thống (kèm người nhận), lịch sử thông báo.
//   0010 — mở rộng season_task thành bảng Công việc đầy đủ (báo hoàn thành, duyệt, làm lại, phát sinh) và ba bảng mới: Nhật ký dịch bệnh, Kỳ dự báo sản lượng, Số dự báo của nông hộ.
// Cần Docker daemon. Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class NongNghiepSchemaScriptTests(PostgresFixture db)
{
    [Fact]
    public async Task TheScripts_RecordTheirMigrationsInOrder_InTheModuleHistoryTable()
    {
        var migrations = await db.QueryAsync(
            "SELECT migration_id FROM nong_nghiep.__ef_migrations_history ORDER BY migration_id",
            r => r.GetString(0));

        // Luồng B (pha 6) thêm hai migration; luồng pha 3–5 xen giữa (timestamp 2026112901…) nên không so theo vị trí ở đuôi — số tuyệt đối do phiên chính chốt lúc hợp nhất.
        migrations.Count.ShouldBeGreaterThanOrEqualTo(12);
        migrations[0].ShouldEndWith("_TaoSchemaNongNghiep");
        migrations[1].ShouldEndWith("_SeedKhoaQuyenNongNghiepPha1");
        migrations[2].ShouldEndWith("_ThemBangDanhMucNuoiTrong");
        migrations[3].ShouldEndWith("_ThemBangDanhMucVatTu");
        migrations[4].ShouldEndWith("_ThemBangDanhMucDichBenhVaNganHangGia");
        migrations[5].ShouldEndWith("_ThemBangToChucSanXuat");
        migrations[6].ShouldEndWith("_SeedKhoaQuyenNongNghiepPha2");
        migrations[7].ShouldEndWith("_ThemBangQuyTrinhVaQuyDinhDichBenh");
        migrations[8].ShouldEndWith("_ThemBangMuaVuVaKeHoach");
        migrations[9].ShouldEndWith("_ThemBangCongViecNhatKyDuBao");
        migrations.ToList().FindIndex(m => m.EndsWith("_SeedKhoaQuyenNongNghiepPha6", StringComparison.Ordinal)).ShouldBeGreaterThan(9);
        migrations.ToList().FindIndex(m => m.EndsWith("_ThemBangKiemSoatNoiBoVaThongBao", StringComparison.Ordinal))
            .ShouldBeGreaterThan(migrations.ToList().FindIndex(m => m.EndsWith("_SeedKhoaQuyenNongNghiepPha6", StringComparison.Ordinal)), "khoá quyền trước, bảng sau");
    }

    [Fact]
    public async Task TheScripts_CreatedThePhase1To2AndPhase6Tables_AndWrotePermissionKeys()
    {
        var tables = await db.CountAsync("""
            SELECT count(*) FROM information_schema.tables
            WHERE table_schema = 'nong_nghiep' AND table_name <> '__ef_migrations_history'
            """);
        var resources = await db.CountAsync("SELECT count(*) FROM core.permission_resource WHERE module_key = 'nong-nghiep'");
        var keys = await db.CountAsync("SELECT count(*) FROM core.permission WHERE code LIKE 'nong-nghiep.%' AND is_deleted = false");

        string[] phase6Tables = ["question_group", "question", "question_option", "question_set", "question_set_group", "question_set_item", "control_plan", "control_plan_assessor", "control_plan_household", "control_assessment", "control_assessment_answer", "system_notice", "system_notice_recipient", "notice_log"];
        var present = await db.QueryAsync("SELECT table_name FROM information_schema.tables WHERE table_schema = 'nong_nghiep'", r => r.GetString(0));
        foreach (var table in phase6Tables)
            present.ShouldContain(table);

        // Số tuyệt đối phụ thuộc luồng pha 3–5 (bảng kho): chỉ chặn dưới — 35 bảng pha 1–2 + 14 bảng pha 6.
        tables.ShouldBeGreaterThanOrEqualTo(49, "crop_group, crop_species, crop_species_stage, agri_product, crop_variety + active_ingredient, input_supplier, equipment, pesticide, pesticide_ingredient, pesticide_target, fertilizer, fertilizer_ingredient + disease_location, pathogen, disease, disease_species, price_bank_item + production_group, household, plot, management_board_member + production_process, production_process_version, production_process_item, disease_regulation + season, season_plot, season_task, production_plan, cost_plan, cost_plan_line + disease_diary, yield_forecast_period, yield_forecast_entry");
        resources.ShouldBeGreaterThanOrEqualTo(32, "25 tài nguyên pha 1–2 + 7 của pha 6");
        keys.ShouldBeGreaterThanOrEqualTo(163, "103 khoá pha 1 + 31 khoá pha 2 + 29 khoá pha 6");
    }

    [Fact]
    public async Task TheScriptsAreRecordedInTheScriptHistory_UnderTheModuleKeyAsOwner()
    {
        var owners = await db.QueryAsync(
            "SELECT script_name, owner FROM core.schema_script_history WHERE script_name LIKE '%nong-nghiep%' ORDER BY script_name",
            r => (r.GetString(0), r.GetString(1)));

        // Chỉ chặn dưới: luồng pha 3–5 thêm script 0011–0015 cùng chủ `nong-nghiep`; phiên chính chốt danh sách tuyệt đối lúc hợp nhất.
        owners.ShouldBeSupersetOf(
        [
            ("0001__nong-nghiep__tao-schema.sql", "nong-nghiep"),
            ("0002__nong-nghiep__seed-khoa-quyen-pha-1.sql", "nong-nghiep"),
            ("0003__nong-nghiep__them-bang-danh-muc-nuoi-trong.sql", "nong-nghiep"),
            ("0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql", "nong-nghiep"),
            ("0005__nong-nghiep__them-bang-danh-muc-dich-benh-va-ngan-hang-gia.sql", "nong-nghiep"),
            ("0006__nong-nghiep__them-bang-to-chuc-san-xuat.sql", "nong-nghiep"),
            ("0007__nong-nghiep__seed-khoa-quyen-pha-2.sql", "nong-nghiep"),
            ("0008__nong-nghiep__them-bang-quy-trinh-va-quy-dinh-dich-benh.sql", "nong-nghiep"),
            ("0009__nong-nghiep__them-bang-mua-vu-va-ke-hoach.sql", "nong-nghiep"),
            ("0010__nong-nghiep__them-bang-cong-viec-nhat-ky-du-bao.sql", "nong-nghiep"),
            ("0016__nong-nghiep__seed-khoa-quyen-pha-6.sql", "nong-nghiep"),
            ("0017__nong-nghiep__them-bang-kiem-soat-noi-bo-va-thong-bao.sql", "nong-nghiep"),
        ]);
    }

    [Fact]
    public async Task TheKeys_AreSystemKeys_AndEveryResourceOfTheModule_HasItsOwnReadKey()
    {
        var withoutRead = await db.CountAsync("""
            SELECT count(*) FROM core.permission_resource r
            WHERE r.module_key = 'nong-nghiep'
              AND NOT EXISTS (SELECT 1 FROM core.permission p WHERE p.resource_key = r.key AND p.action = 'read' AND p.is_deleted = false)
            """);
        var nonSystem = await db.CountAsync("SELECT count(*) FROM core.permission WHERE code LIKE 'nong-nghiep.%' AND is_system = false");

        withoutRead.ShouldBe(0);
        nonSystem.ShouldBe(0);
    }

    // ---- Bảng danh mục: ràng buộc, chỉ mục, khoá ngoài chạy THẬT trên PostgreSQL --------------------------------------------------------

    private async Task<string?> SqlStateOfAsync(string sql)
    {
        await using var connection = new NpgsqlConnection(db.ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        try
        {
            await command.ExecuteNonQueryAsync();
            return null;
        }
        catch (PostgresException ex)
        {
            return ex.SqlState;
        }
    }

    private const string Tenant = "11111111-1111-7111-8111-111111111111";

    private static string GroupInsert(string id, string code, string codeKey, string unit = "tan", string source = "ENTERPRISE", string? libraryKey = null, bool deleted = false)
        => $"INSERT INTO nong_nghiep.crop_group (id, tenant_id, code, code_key, name, is_active, source, library_key, field, yield_unit, base_unit, is_deleted) "
           + $"VALUES ('{id}', '{Tenant}', '{code}', '{codeKey}', 'Tên', true, '{source}', {(libraryKey is null ? "NULL" : $"'{libraryKey}'")}, 'CROP', '{unit}', 'ha', {deleted.ToString().ToLowerInvariant()})";

    [Fact]
    public async Task TheCatalogTables_RejectBadValuesAtTheDatabase_NotOnlyInTheApplication()
    {
        await db.ResetAsync();

        (await SqlStateOfAsync(GroupInsert("22222222-2222-7222-8222-000000000001", "A", "A", unit: "lang"))).ShouldBe("23514", "đơn vị ngoài miền");
        (await SqlStateOfAsync(GroupInsert("22222222-2222-7222-8222-000000000002", "B", "B", source: "KHAC"))).ShouldBe("23514", "source chỉ hai giá trị");
        (await SqlStateOfAsync(GroupInsert("22222222-2222-7222-8222-000000000003", "C", "C", source: "INHERITED"))).ShouldBe("23514", "bản INHERITED phải có library_key");
        (await SqlStateOfAsync(GroupInsert("22222222-2222-7222-8222-000000000004", "D", "D", libraryKey: "k"))).ShouldBe("23514", "bản ENTERPRISE không có library_key");
        (await SqlStateOfAsync(GroupInsert("22222222-2222-7222-8222-000000000005", "E", "E"))).ShouldBeNull();
    }

    [Fact]
    public async Task TheCodeIsUniquePerTenantOnLiveRows_AndTheLibraryKeyToo_ButADeletedRowReleasesBoth()
    {
        await db.ResetAsync();
        (await SqlStateOfAsync(GroupInsert("33333333-3333-7333-8333-000000000001", "tt01.02", "TT01.02", source: "INHERITED", libraryKey: "crop-group.tt01.02"))).ShouldBeNull();

        (await SqlStateOfAsync(GroupInsert("33333333-3333-7333-8333-000000000002", "TT01.02", "TT01.02"))).ShouldBe("23505", "trùng code_key (không phân biệt hoa thường qua code_key)");
        (await SqlStateOfAsync(GroupInsert("33333333-3333-7333-8333-000000000003", "X", "X", source: "INHERITED", libraryKey: "crop-group.tt01.02"))).ShouldBe("23505", "trùng library_key");
        (await SqlStateOfAsync(GroupInsert("33333333-3333-7333-8333-000000000004", "TT01.02", "TT01.02", deleted: true))).ShouldBeNull("dòng đã xoá không giữ mã");

        await SqlStateOfAsync("UPDATE nong_nghiep.crop_group SET is_deleted = true WHERE id = '33333333-3333-7333-8333-000000000001'");
        (await SqlStateOfAsync(GroupInsert("33333333-3333-7333-8333-000000000005", "TT01.02", "TT01.02", source: "INHERITED", libraryKey: "crop-group.tt01.02"))).ShouldBeNull("xoá mềm bản kế thừa thì thêm lại được");
    }

    [Fact]
    public async Task AGroupWithASpecies_CannotBeHardDeleted_TheForeignKeyRestricts()
    {
        await db.ResetAsync();
        await SqlStateOfAsync(GroupInsert("44444444-4444-7444-8444-000000000001", "G", "G"));
        (await SqlStateOfAsync(
            "INSERT INTO nong_nghiep.crop_species (id, tenant_id, code, code_key, name, is_active, source, crop_group_id, yield_unit, base_unit) "
            + $"VALUES ('44444444-4444-7444-8444-000000000002', '{Tenant}', 'S', 'S', 'Loài', true, 'ENTERPRISE', '44444444-4444-7444-8444-000000000001', 'tan', 'ha')")).ShouldBeNull();

        (await SqlStateOfAsync("DELETE FROM nong_nghiep.crop_group WHERE id = '44444444-4444-7444-8444-000000000001'")).ShouldBe("23001", "RESTRICT: không xoá cứng nhóm còn loài");
        (await SqlStateOfAsync(
            "INSERT INTO nong_nghiep.crop_species (id, tenant_id, code, code_key, name, is_active, source, crop_group_id, yield_unit, base_unit) "
            + $"VALUES ('44444444-4444-7444-8444-000000000003', '{Tenant}', 'S2', 'S2', 'Loài', true, 'ENTERPRISE', '44444444-4444-7444-8444-0000000000ff', 'tan', 'ha')")).ShouldBe("23503", "loài phải trỏ tới nhóm có thật");
        (await SqlStateOfAsync(
            "INSERT INTO nong_nghiep.crop_species (id, tenant_id, code, code_key, name, is_active, source, crop_group_id, yield_unit, base_unit, growth_days) "
            + $"VALUES ('44444444-4444-7444-8444-000000000004', '{Tenant}', 'S3', 'S3', 'Loài', true, 'ENTERPRISE', '44444444-4444-7444-8444-000000000001', 'tan', 'ha', -1)")).ShouldBe("23514", "số ngày không âm");
    }

    [Fact]
    public async Task EveryCatalogTable_HasTenantIdAndTheCodeAndLibraryKeyIndexes_UnderTheNamesTheCodeRelies_On()
    {
        var indexes = await db.QueryAsync(
            "SELECT tablename || '/' || indexname FROM pg_indexes WHERE schemaname = 'nong_nghiep' AND indexname LIKE 'ux_%' ORDER BY 1",
            r => r.GetString(0));

        foreach (var table in new[] { "crop_group", "crop_species", "agri_product", "crop_variety", "active_ingredient", "input_supplier", "equipment", "pesticide", "fertilizer", "disease_location", "pathogen", "disease" })
        {
            indexes.ShouldContain($"{table}/ux_{table}_tenant_code_active");
            indexes.ShouldContain($"{table}/ux_{table}_tenant_library_key_active", "UniqueViolations nhận ra ca đua theo tên này");
        }

        (await db.CountAsync(
            "SELECT count(*) FROM information_schema.columns WHERE table_schema = 'nong_nghiep' AND column_name = 'tenant_id'"))
            .ShouldBeGreaterThanOrEqualTo(49, "luật S11-5: mọi bảng của module có tenant_id (22 bảng pha 1 + 13 bảng pha 2 + 14 bảng pha 6, chưa kể bảng kho của luồng khác)");
    }
}
