import {
  EMPTY_TASK,
  type NodeKind,
  type ProcessNode,
  type ProcessTask,
  type ProcessTree,
  type StructureLevels,
  TREE_LIMITS,
  nextKey,
} from '../models/production-process.model';

/**
 * Hàm THUẦN trên cây quy trình (spec màn 53, mục *Trình dựng cấu trúc*): thêm, xoá, đổi chỗ, đổi cấp, đếm, số thứ tự. Cây là
 * bất biến — mỗi hàm trả cây mới, nút không bị chạm giữ nguyên tham chiếu nên `track` theo `key` và `OnPush` rẻ. Nút được
 * chỉ bằng ĐƯỜNG ĐI: dãy chỉ số từ 0 qua từng tầng ([] là gốc, [1, 0] là con đầu của nút thứ hai).
 */
export type TreePath = readonly number[];

/** Loại nút theo từng tầng: 3 cấp là giai đoạn › công đoạn › công việc, 2 cấp bỏ giai đoạn, 1 cấp chỉ có công việc. */
export function kindsOf(levels: StructureLevels): readonly NodeKind[] {
  return (['stage', 'phase', 'task'] as const).slice(3 - levels);
}

/** Loại nút ở độ sâu `depth` (0 là tầng trên cùng); `null` khi sâu hơn tầng công việc. */
export function kindAt(levels: StructureLevels, depth: number): NodeKind | null {
  return kindsOf(levels)[depth] ?? null;
}

/** Nút mới, trống, chưa có `id` (máy chủ sinh khi lưu). */
export function newNode(kind: NodeKind): ProcessNode {
  return {
    key: nextKey(),
    id: null,
    kind,
    name: '',
    days: null,
    children: [],
    task: kind === 'task' ? EMPTY_TASK : null,
  };
}

export function emptyTree(levels: StructureLevels): ProcessTree {
  return { levels, roots: [] };
}

/** "1", "1.2", "1.2.3": mỗi chỉ số cộng một, nối bằng dấu chấm (QT-AC-02.5). */
export function nodeNumber(path: TreePath): string {
  return path.map((i) => String(i + 1)).join('.');
}

export function pathKey(path: TreePath): string {
  return path.join('.');
}

function childrenAt(tree: ProcessTree, path: TreePath): readonly ProcessNode[] | null {
  let list: readonly ProcessNode[] = tree.roots;
  for (const i of path) {
    const node = list[i] as ProcessNode | undefined;
    if (!node) return null;
    list = node.children;
  }
  return list;
}

export function getNode(tree: ProcessTree, path: TreePath): ProcessNode | null {
  if (path.length === 0) return null;
  const parent = childrenAt(tree, path.slice(0, -1));
  return parent?.[path[path.length - 1]] ?? null;
}

/** Thay danh sách con tại `parentPath` ([] là gốc) bằng kết quả của `edit`. Đường đi sai thì trả nguyên cây. */
function editChildren(
  tree: ProcessTree,
  parentPath: TreePath,
  edit: (children: readonly ProcessNode[]) => readonly ProcessNode[],
): ProcessTree {
  const rebuild = (list: readonly ProcessNode[], rest: TreePath): readonly ProcessNode[] | null => {
    if (rest.length === 0) return edit(list);
    const node = list[rest[0]] as ProcessNode | undefined;
    if (!node) return null;
    const next = rebuild(node.children, rest.slice(1));
    if (next === null) return null;
    return list.map((n, i) => (i === rest[0] ? { ...n, children: next } : n));
  };
  const roots = rebuild(tree.roots, parentPath);
  return roots === null ? tree : { ...tree, roots };
}

/** Thêm `node` vào cuối danh sách con của `parentPath`. */
export function addNode(tree: ProcessTree, parentPath: TreePath, node: ProcessNode): ProcessTree {
  return editChildren(tree, parentPath, (list) => [...list, node]);
}

export function removeNode(tree: ProcessTree, path: TreePath): ProcessTree {
  if (path.length === 0) return tree;
  const index = path[path.length - 1];
  return editChildren(tree, path.slice(0, -1), (list) => list.filter((_, i) => i !== index));
}

/**
 * Đổi chỗ nút với nút CÙNG CHA liền kề (`delta` −1 lên, +1 xuống). Trả đường đi mới của nút; `null` khi đã ở đầu hay cuối
 * danh sách (QT-AC-02.5: không chuyển sang cha khác).
 */
export function moveNode(
  tree: ProcessTree,
  path: TreePath,
  delta: -1 | 1,
): { readonly tree: ProcessTree; readonly path: TreePath } | null {
  if (path.length === 0) return null;
  const from = path[path.length - 1];
  const to = from + delta;
  const parent = childrenAt(tree, path.slice(0, -1));
  if (!parent || to < 0 || to >= parent.length) return null;
  const next = editChildren(tree, path.slice(0, -1), (list) => {
    const copy = [...list];
    [copy[from], copy[to]] = [copy[to], copy[from]];
    return copy;
  });
  return { tree: next, path: [...path.slice(0, -1), to] };
}

/** Sửa tên hay nội dung công việc của một nút. */
export function updateNode(
  tree: ProcessTree,
  path: TreePath,
  patch: { readonly name?: string; readonly task?: ProcessTask },
): ProcessTree {
  if (path.length === 0) return tree;
  const index = path[path.length - 1];
  return editChildren(tree, path.slice(0, -1), (list) =>
    list.map((n, i) => (i === index ? { ...n, ...patch } : n)),
  );
}

export interface KindCounts {
  readonly stages: number;
  readonly phases: number;
  readonly tasks: number;
}

function countNodes(
  nodes: readonly ProcessNode[],
  into: { s: number; p: number; t: number },
): void {
  for (const n of nodes) {
    if (n.kind === 'stage') into.s += 1;
    else if (n.kind === 'phase') into.p += 1;
    else into.t += 1;
    countNodes(n.children, into);
  }
}

/** Số nút theo loại trong cả cây (hay trong các nhánh con của một nút). */
export function countKinds(nodes: readonly ProcessNode[]): KindCounts {
  const acc = { s: 0, p: 0, t: 0 };
  countNodes(nodes, acc);
  return { stages: acc.s, phases: acc.p, tasks: acc.t };
}

/** Còn thêm được một nút loại `kind` không (giới hạn của card §4). */
export function canAdd(tree: ProcessTree, kind: NodeKind): boolean {
  const c = countKinds(tree.roots);
  if (kind === 'stage') return c.stages < TREE_LIMITS.stages;
  if (kind === 'phase') return c.phases < TREE_LIMITS.phases;
  return c.tasks < TREE_LIMITS.tasks;
}

/** Cây đã có nội dung (còn nút nào) — đổi cấp phải hỏi (QT-AC-02.4, QT-TB-02). */
export function hasContent(tree: ProcessTree): boolean {
  return tree.roots.length > 0;
}

/** Chỗ lỗi của cây do máy chủ trả khi xuất bản (card §6): bốn mã, mỗi mã một chỗ. */
export type TreeIssueField = 'name' | 'branch' | 'days' | 'tree';

export interface TreeIssue {
  /** Đường đi của nút; `[]` là cả cây (chưa có công việc nào). */
  readonly path: TreePath;
  readonly field: TreeIssueField;
  /** Mã lỗi đầy đủ của máy chủ. */
  readonly code: string;
}

/** Đuôi mã (`NO_TASKS`…) → loại chỗ lỗi, theo bốn mã của card §6. */
const ISSUE_FIELD: Readonly<Record<string, TreeIssueField>> = {
  NO_TASKS: 'tree',
  EMPTY_BRANCH: 'branch',
  NODE_NAME_REQUIRED: 'name',
  TASK_DAYS_REQUIRED: 'days',
};

const SEGMENT = /^(Stages|Steps|Tasks)(?:\[(\d+)\])?$/;

/**
 * Khoá `fieldErrors` có chỉ số (`Stages[0].Steps[1].Tasks[2].Name`, `Steps[0].Tasks`, `Tasks`) → đường đi của nút. Khoá
 * không thuộc cây (`Name`, `ProvinceCodes`…) trả `null` — của form cơ bản. Khoá mảng không chỉ số ở tầng gốc (`Tasks`) là cả
 * cây; có chỉ số phía trước (`Stages[0].Steps`) là nhánh của nút đó.
 */
export function parseIssueKey(key: string): { path: TreePath; leaf: string | null } | null {
  const indices: number[] = [];
  let leaf: string | null = null;
  const segments = key.split('.');
  for (let s = 0; s < segments.length; s += 1) {
    const match = SEGMENT.exec(segments[s]);
    if (match) {
      if (match[2] !== undefined) indices.push(Number(match[2]));
      else if (s !== segments.length - 1) return null;
    } else if (s === segments.length - 1 && indices.length > 0) {
      leaf = segments[s];
    } else {
      return null;
    }
  }
  return { path: indices, leaf };
}

/** `fieldErrors` của lần Xuất bản hay Lưu nháp → các chỗ lỗi của cây (chỉ bốn mã của §6). */
export function treeIssues(
  fieldErrors: Readonly<Record<string, readonly { readonly code: string }[]>> | null | undefined,
): TreeIssue[] {
  const out: TreeIssue[] = [];
  for (const [key, errors] of Object.entries(fieldErrors ?? {})) {
    const parsed = parseIssueKey(key);
    if (!parsed) continue;
    for (const e of errors) {
      const suffix = e.code.slice(e.code.lastIndexOf('.') + 1);
      const field = ISSUE_FIELD[suffix];
      if (field === undefined) continue;
      out.push({ path: parsed.path, field, code: e.code });
    }
  }
  return out;
}
