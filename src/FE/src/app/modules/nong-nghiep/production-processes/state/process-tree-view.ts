import type { NodeKind, ProcessNode, ProcessTree } from '../models/production-process.model';
import { type TreeIssue, type TreePath, kindAt, nodeNumber, pathKey } from './process-tree';

/** Hàm dịch (đã bọc `TranslateService.instant`): trình dựng không biết thư viện dịch. */
export type TreeTranslate = (key: string, params?: object) => string;

/** Một nút đã chuẩn bị để vẽ: số thứ tự, tên truy cập, chữ lỗi, các nhãn — mọi thứ template cần, không tính lại ở template. */
export interface NodeView {
  readonly node: ProcessNode;
  readonly key: string;
  readonly kind: NodeKind;
  readonly path: TreePath;
  readonly pathKey: string;
  readonly number: string;
  readonly first: boolean;
  readonly last: boolean;
  /** Đang mở: nhánh con có trong DOM. Nút công việc không có nhánh nên luôn `false`. */
  readonly expanded: boolean;
  /** Nhánh con đã dựng; rỗng khi thu gọn (ngân sách DOM — ADR-0146). */
  readonly children: readonly NodeView[];
  readonly childCount: number;
  /** Số công việc nằm trong nút (giai đoạn, công đoạn). */
  readonly taskCount: number;
  /** "Giai đoạn 1: Chuẩn bị" — tên truy cập của hàng. */
  readonly label: string;
  /** Tên truy cập (và lời chú) của nút Xoá, nút Sửa công việc. */
  readonly removeLabel: string;
  readonly editLabel: string;
  /** Tên hiển thị của công việc ("(chưa đặt tên)" khi trống). */
  readonly shownName: string;
  /** Nút mà `Thêm` dưới nút này tạo ra; `null` ở công việc. */
  readonly addKind: NodeKind | null;
  readonly addDisabled: boolean;
  /** Một nhãn cho mỗi cờ công việc đang bật. */
  readonly flags: readonly string[];
  /** "Ngày 1 – 7" ("—" cho đầu thiếu). */
  readonly dayText: string;
  /** Lỗi thiếu tên của chính nút — hiện dưới ô tên (container) hay cùng dòng lỗi (công việc). */
  readonly nameError: string | null;
  /** Lỗi còn lại của nút (nhánh trống, thiếu ngày), mỗi lỗi một dòng dưới hàng. */
  readonly issues: readonly string[];
}

/** Còn thêm được nút mỗi loại không (giới hạn của card §4). */
export interface AddLimits {
  readonly stage: boolean;
  readonly phase: boolean;
  readonly task: boolean;
}

export interface BuildInput {
  readonly tree: ProcessTree;
  readonly collapsed: ReadonlySet<string>;
  readonly issues: readonly TreeIssue[];
  readonly limits: AddLimits;
  readonly t: TreeTranslate;
}

const KIND_KEY: Readonly<Record<NodeKind, string>> = {
  stage: 'nongNghiep.productionProcesses.structure.kind.stage',
  phase: 'nongNghiep.productionProcesses.structure.kind.phase',
  task: 'nongNghiep.productionProcesses.structure.kind.task',
};

const ISSUE_KEY = {
  name: 'nongNghiep.productionProcesses.structure.errNodeName',
  branch: 'nongNghiep.productionProcesses.structure.errEmptyBranch',
  days: 'nongNghiep.productionProcesses.structure.errTaskDays',
  tree: 'nongNghiep.productionProcesses.structure.errNoTask',
} as const;

/** Mỗi nhánh chứa số công việc của nó; đếm một lần khi dựng thay vì mỗi lần vẽ. */
function countTasks(node: ProcessNode): number {
  if (node.kind === 'task') return 1;
  let n = 0;
  for (const c of node.children) n += countTasks(c);
  return n;
}

function dayPart(day: number | null): string {
  return day === null ? '—' : String(day);
}

/**
 * Cây quy trình → cây nút đã chuẩn bị để vẽ (spec màn 53). Nhánh thu gọn KHÔNG được dựng nên không có trong DOM; chỗ lỗi của
 * máy chủ gắn vào đúng nút theo đường đi (khoá `pathKey`). Hàm thuần — kiểm bằng ví dụ ở spec.
 */
export function buildNodeViews(input: BuildInput): readonly NodeView[] {
  const { tree, collapsed, issues, limits, t } = input;
  const issuesByPath = new Map<string, TreeIssue[]>();
  for (const i of issues) {
    const k = pathKey(i.path);
    issuesByPath.set(k, [...(issuesByPath.get(k) ?? []), i]);
  }

  const build = (nodes: readonly ProcessNode[], parent: TreePath): readonly NodeView[] =>
    nodes.map((node, index): NodeView => {
      const path = [...parent, index];
      const number = nodeNumber(path);
      const kind = node.kind;
      const kindLabel = t(KIND_KEY[kind]);
      const shownName =
        node.name.trim() === '' ? t('nongNghiep.productionProcesses.structure.unnamed') : node.name;
      const expanded = kind !== 'task' && !collapsed.has(node.key);
      const addKind = kind === 'task' ? null : kindAt(tree.levels, path.length);
      const own = issuesByPath.get(pathKey(path)) ?? [];
      const flagKeys: string[] = [];
      if (node.task?.isRequired) flagKeys.push('required');
      if (node.task?.needsTechnicalCheck) flagKeys.push('techCheck');
      if (node.task?.needsApproval) flagKeys.push('needApproval');
      return {
        node,
        key: node.key,
        kind,
        path,
        pathKey: pathKey(path),
        number,
        first: index === 0,
        last: index === nodes.length - 1,
        expanded,
        children: expanded ? build(node.children, path) : [],
        childCount: node.children.length,
        taskCount: kind === 'task' ? 0 : countTasks(node),
        label: t('nongNghiep.productionProcesses.structure.nodeLabel', {
          kind: kindLabel,
          number,
          name: shownName,
        }),
        removeLabel: t('nongNghiep.productionProcesses.structure.remove', {
          kind: kindLabel,
          number,
        }),
        editLabel: t('nongNghiep.productionProcesses.structure.editTask', { number }),
        shownName,
        addKind,
        addDisabled: addKind === null ? true : !limits[addKind],
        flags: flagKeys.map((f) => t(`nongNghiep.productionProcesses.task.field.${f}`)),
        dayText:
          kind === 'task'
            ? t('nongNghiep.productionProcesses.structure.dayRange', {
                from: dayPart(node.task?.startDay ?? null),
                to: dayPart(node.task?.endDay ?? null),
              })
            : '',
        nameError: own.some((i) => i.field === 'name')
          ? t(ISSUE_KEY.name, { kind: kindLabel, number })
          : null,
        issues: own
          .filter((i) => i.field !== 'name')
          .map((i) =>
            i.field === 'days'
              ? t(ISSUE_KEY.days, { number })
              : t(ISSUE_KEY[i.field], { kind: kindLabel, number }),
          ),
      };
    });

  return build(tree.roots, []);
}

/** Một dòng của `Alert` đầu khối cấu trúc: câu, và nơi focus tới khi bấm (`data-role` của nút thiếu). */
export interface IssueLink {
  readonly text: string;
  /** Khoá nút (`NodeView.key`), hay `null` — cả cây (nút Thêm ở tầng trên cùng). */
  readonly nodeKey: string | null;
  readonly path: TreePath;
  readonly field: TreeIssue['field'];
}

/** Liệt kê MỌI chỗ lỗi (kể cả nhánh đang thu gọn — store đã mở nhánh chứa lỗi) cho `Alert` đầu khối. */
export function buildIssueLinks(
  tree: ProcessTree,
  issues: readonly TreeIssue[],
  t: TreeTranslate,
): readonly IssueLink[] {
  const byPath = (path: TreePath): ProcessNode | null => {
    let list: readonly ProcessNode[] = tree.roots;
    let found: ProcessNode | null = null;
    for (const i of path) {
      found = list[i] ?? null;
      if (!found) return null;
      list = found.children;
    }
    return found;
  };
  return issues.map((i): IssueLink => {
    const node = byPath(i.path);
    const number = nodeNumber(i.path);
    const kind = node ? t(KIND_KEY[node.kind]) : '';
    const text =
      i.field === 'tree'
        ? t(ISSUE_KEY.tree)
        : i.field === 'days'
          ? t(ISSUE_KEY.days, { number })
          : t(ISSUE_KEY[i.field], { kind, number });
    return { text, nodeKey: node ? node.key : null, path: i.path, field: i.field };
  });
}
