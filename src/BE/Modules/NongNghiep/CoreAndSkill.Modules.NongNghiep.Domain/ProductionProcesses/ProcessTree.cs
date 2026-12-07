namespace CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;

// Một nút của cây đã dựng: nút gốc DB, số thứ tự hiển thị (`1`, `1.1`, `1.1.1`) và con theo thứ tự (card production-processes.md §1).
public sealed record ProcessNode(ProductionProcessItem Item, string Number, IReadOnlyList<ProcessNode> Children);

// Chỗ thiếu khi xuất bản (QT-AC-02.9, QT-BR-08): đường dẫn kiểu `Stages[0].Steps[1].Tasks[2].Name` — cùng khoá fieldErrors mà lệnh nhập dùng.
public enum ProcessPublishIssueKind
{
    NoTasks,
    EmptyBranch,
    NodeNameRequired,
    TaskDaysRequired,
}

public sealed record ProcessPublishIssue(string Path, ProcessPublishIssueKind Kind);

// Hàm thuần trên danh sách nút PHẲNG của MỘT bản (đang soạn hay một phiên bản): dựng cây có số thứ tự, tính số ngày, kiểm điều kiện xuất bản. Dùng chung cho aggregate (TotalDays lúc lưu, kiểm xuất bản)
// và cho dịch vụ truy vấn (dựng DTO) — MỘT chỗ định nghĩa để hai bên không lệch.
public static class ProcessTree
{
    // Gốc theo `levels`: 3 → giai đoạn, 2 → công đoạn, 1 → công việc. Nút đã xoá bị bỏ.
    public static IReadOnlyList<ProcessNode> Build(int levels, IEnumerable<ProductionProcessItem> items)
    {
        var alive = items.Where(i => !i.IsDeleted).ToList();
        var byParent = alive
            .Where(i => i.ParentId is not null)
            .GroupBy(i => i.ParentId!.Value)
            .ToDictionary(g => g.Key, g => g.OrderBy(i => i.SortOrder).ThenBy(i => i.Id).ToList());

        var rootKind = levels switch
        {
            3 => ProcessItemKind.Stage,
            2 => ProcessItemKind.Step,
            _ => ProcessItemKind.Task,
        };

        var roots = alive
            .Where(i => i.ParentId is null && i.Kind == rootKind)
            .OrderBy(i => i.SortOrder).ThenBy(i => i.Id)
            .ToList();

        return roots.Select((item, index) => BuildNode(item, (index + 1).ToString(System.Globalization.CultureInfo.InvariantCulture), byParent)).ToList();
    }

    private static ProcessNode BuildNode(ProductionProcessItem item, string number, Dictionary<Guid, List<ProductionProcessItem>> byParent)
    {
        IReadOnlyList<ProcessNode> children = byParent.TryGetValue(item.Id, out var kids)
            ? kids.Select((child, index) => BuildNode(child, $"{number}.{index + 1}", byParent)).ToList()
            : [];

        return new ProcessNode(item, number, children);
    }

    public static IEnumerable<ProductionProcessItem> TasksOf(IEnumerable<ProcessNode> nodes)
        => nodes.SelectMany(n => n.Item.Kind == ProcessItemKind.Task ? [n.Item] : TasksOf(n.Children));

    // Tổng số ngày = ngày kết thúc muộn nhất của mọi công việc; 0 khi chưa có (QT-BR-04, P2-Q19).
    public static int TotalDays(IEnumerable<ProductionProcessItem> items)
        => items.Where(i => !i.IsDeleted && i.Kind == ProcessItemKind.Task).Select(i => i.EndDay ?? 0).DefaultIfEmpty(0).Max();

    // "n ngày" của một nút gốc/giai đoạn: từ ngày bắt đầu sớm nhất tới ngày kết thúc muộn nhất của công việc con, cộng một; 0 khi không có công việc có đủ hai ngày.
    public static int DaysOf(ProcessNode node)
    {
        var dated = TasksOf([node]).Where(t => t.StartDay is not null && t.EndDay is not null).ToList();
        return dated.Count == 0 ? 0 : dated.Max(t => t.EndDay!.Value) - dated.Min(t => t.StartDay!.Value) + 1;
    }

    public static (int Stages, int Steps, int Tasks) Count(IEnumerable<ProductionProcessItem> items)
    {
        var alive = items.Where(i => !i.IsDeleted).ToList();
        return (
            alive.Count(i => i.Kind == ProcessItemKind.Stage),
            alive.Count(i => i.Kind == ProcessItemKind.Step),
            alive.Count(i => i.Kind == ProcessItemKind.Task));
    }

    // Kiểm điều kiện xuất bản của MỘT bản đang soạn, trả MỌI chỗ thiếu một lượt (QT-TB-01).
    public static IReadOnlyList<ProcessPublishIssue> CheckPublish(int levels, IEnumerable<ProductionProcessItem> items)
    {
        var issues = new List<ProcessPublishIssue>();
        var roots = Build(levels, items);

        // `levels` quyết tên mảng ở gốc: Stages / Steps / Tasks.
        var rootName = levels switch { 3 => "Stages", 2 => "Steps", _ => "Tasks" };

        if (!TasksOf(roots).Any())
            issues.Add(new ProcessPublishIssue(rootName, ProcessPublishIssueKind.NoTasks));

        for (var i = 0; i < roots.Count; i++)
            CheckNode(roots[i], $"{rootName}[{i}]", issues);

        return issues;
    }

    private static void CheckNode(ProcessNode node, string path, List<ProcessPublishIssue> issues)
    {
        if (string.IsNullOrWhiteSpace(node.Item.Name))
            issues.Add(new ProcessPublishIssue(path + ".Name", ProcessPublishIssueKind.NodeNameRequired));

        if (node.Item.Kind == ProcessItemKind.Task)
        {
            if (node.Item.StartDay is null)
                issues.Add(new ProcessPublishIssue(path + ".StartDay", ProcessPublishIssueKind.TaskDaysRequired));

            if (node.Item.EndDay is null)
                issues.Add(new ProcessPublishIssue(path + ".EndDay", ProcessPublishIssueKind.TaskDaysRequired));

            return;
        }

        var childName = node.Item.Kind == ProcessItemKind.Stage ? "Steps" : "Tasks";
        if (node.Children.Count == 0)
        {
            issues.Add(new ProcessPublishIssue($"{path}.{childName}", ProcessPublishIssueKind.EmptyBranch));
            return;
        }

        for (var i = 0; i < node.Children.Count; i++)
            CheckNode(node.Children[i], $"{path}.{childName}[{i}]", issues);
    }
}
