using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Seasons;

// Bốn trạng thái của mùa vụ (MV-BR-04, P2-Q04) — mã ASCII trên dây và trong database; nhãn tiếng Việt là việc của FE.
public static class SeasonStatus
{
    public const string Created = "CREATED";
    public const string InSeason = "IN_SEASON";
    public const string Completed = "COMPLETED";
    public const string Cancelled = "CANCELLED";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [Created, InSeason, Completed, Cancelled];

    // Mùa vụ còn "giữ" vườn của nó (MV-BR-07): chưa đóng.
    public static bool HoldsPlots(string status) => status is Created or InSeason;
}

// Loại thời vụ (MV-BR-03): chính vụ, trái vụ. Nhận cả nhãn tiếng Việt đã gập dấu (`chinh vu`, `trai vu`).
public static class SeasonTypes
{
    public const string Main = "MAIN";
    public const string OffSeason = "OFF_SEASON";

    public const int MaxLength = 20;

    public static readonly FixedChoices Choices = new((Main, "chinh vu"), (OffSeason, "trai vu"));
}

// Trạng thái LƯU của công việc (card tasks.md §0). "Quá hạn" KHÔNG nằm đây — nhãn tính khi đọc (SeasonTask.IsOverdue). Mã ASCII trên dây và trong database; nhãn tiếng Việt là việc của FE.
// `PendingExtra` (Chờ duyệt phát sinh): việc phát sinh do hộ tạo khi quy trình bật cờ duyệt phát sinh, chưa được làm tới khi người có quyền duyệt (P2-Q43).
public static class SeasonTaskStatus
{
    public const string NotStarted = "NOT_STARTED";
    public const string PendingExtra = "PENDING_EXTRA";
    public const string PendingApproval = "PENDING_APPROVAL";
    public const string Rework = "REWORK";
    public const string Completed = "COMPLETED";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [NotStarted, PendingExtra, PendingApproval, Rework, Completed];
}

// Nguồn của công việc: sinh khi Khởi chạy (theo quy trình) hay thêm tay (phát sinh).
public static class TaskSource
{
    public const string Process = "PROCESS";
    public const string Extra = "EXTRA";

    public const int MaxLength = 10;

    public static readonly IReadOnlyList<string> All = [Process, Extra];
}

// Mười bốn lý do phát sinh (CV-AC-04.2, P2-Q14) — danh sách cố định theo nguyên văn nguồn (hai nhãn đáng ngờ của nguồn "Biến pháp khắc phục", "Khai báo bắt đầu" giữ nghĩa gần nhất). Nhận cả nhãn
// tiếng Việt đã gập dấu.
public static class ExtraTaskReasons
{
    public const string Other = "OTHER";

    public const int MaxLength = 30;

    public static readonly FixedChoices Choices = new(
        ("DISEASE_PEST", "dich benh, dich hai"),
        ("WEATHER", "thien tai, thoi tiet"),
        ("SCALE_UP", "mo rong quy mo"),
        ("SCALE_DOWN", "thu hep quy mo"),
        ("GROWTH_VARIATION", "bien dong sinh truong"),
        ("DRAINAGE", "thoat nuoc / chong ung"),
        ("INFRASTRUCTURE", "sua chua ha tang vac"),
        ("SANITATION", "ve sinh, khu trung bo sung"),
        ("TECHNICAL_REQUEST", "yeu cau ky thuat tu bql"),
        ("CATCH_UP", "cham tien do / bu cong viec"),
        ("INCIDENT", "xu ly su co"),
        ("REMEDY", "bien phap khac phuc"),
        ("START_DECLARATION", "khai bao bat dau"),
        (Other, "khac"));
}

// Loại dòng dự toán (P2-Q24): nhân công hay vật tư.
public static class CostKind
{
    public const string Labor = "LABOR";
    public const string Material = "MATERIAL";

    public const int MaxLength = 10;

    public static readonly IReadOnlyList<string> All = [Labor, Material];
}
