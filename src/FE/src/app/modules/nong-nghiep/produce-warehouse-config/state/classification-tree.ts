import type { ClassificationNode, DraftNode } from '../models/classification.model';

/**
 * Các phép trên cây Phân loại sản phẩm HAI cấp ở bản nháp của tab (spec màn 70, tab *Phân loại sản phẩm*): thêm, đổi tên, bật tắt Hoạt
 * động, đổi chỗ trong cùng cấp, xoá; kiểm tên; lập kế hoạch lệnh nút để lưu (card chia cây thành lệnh từng nút, không gộp vào `PUT` cấu
 * hình). Hàm thuần trên cây bất biến — store là chủ trạng thái, không DI ở đây.
 */

export interface CreateCommand {
  /** Khoá tạm của nút mới. */
  readonly key: string;
  /** Khoá của nút cha (`null` là nút gốc); cha mới thì id lấy sau khi tạo cha. */
  readonly parentKey: string | null;
  readonly name: string;
  readonly isActive: boolean;
}

export interface UpdateCommand {
  readonly id: string;
  readonly name: string;
  readonly isActive: boolean;
  readonly version: string;
}

export interface TreePlan {
  /** Id nút gốc hay con cần xoá (nút con của nút gốc bị xoá không liệt kê — máy chủ xoá cả cây con). */
  readonly deletes: readonly string[];
  /** Nút mới theo thứ tự gốc trước, con sau. */
  readonly creates: readonly CreateCommand[];
  readonly updates: readonly UpdateCommand[];
}

/** Bản nháp từ cây đã lưu: gốc theo `sortOrder`, con dưới cha theo `sortOrder`. */
export function buildDraft(nodes: readonly ClassificationNode[]): DraftNode[] {
  const bySort = (a: ClassificationNode, b: ClassificationNode): number => a.sortOrder - b.sortOrder;
  const toDraft = (n: ClassificationNode, children: readonly DraftNode[]): DraftNode => ({
    key: n.id,
    id: n.id,
    name: n.name,
    isActive: n.isActive,
    inUse: n.inUse,
    children,
  });
  return nodes
    .filter((n) => n.parentId === null)
    .sort(bySort)
    .map((root) =>
      toDraft(
        root,
        nodes
          .filter((c) => c.parentId === root.id)
          .sort(bySort)
          .map((c) => toDraft(c, [])),
      ),
    );
}

const blank = (key: string): DraftNode => ({
  key,
  id: null,
  name: '',
  isActive: true,
  inUse: false,
  children: [],
});

export function addRoot(roots: readonly DraftNode[], key: string): DraftNode[] {
  return [...roots, blank(key)];
}

/** Thêm con vào nút gốc `parentKey`; nút cấp 2 không có đường thêm cấp 3 (`NSCH-AC-04.5`) nên khoá không khớp gốc nào thì không đổi gì. */
export function addChild(roots: readonly DraftNode[], parentKey: string, key: string): DraftNode[] {
  return roots.map((r) => (r.key === parentKey ? { ...r, children: [...r.children, blank(key)] } : r));
}

function mapNode(
  roots: readonly DraftNode[],
  key: string,
  fn: (n: DraftNode) => DraftNode,
): DraftNode[] {
  return roots.map((r) =>
    r.key === key ? fn(r) : { ...r, children: r.children.map((c) => (c.key === key ? fn(c) : c)) },
  );
}

export const rename = (roots: readonly DraftNode[], key: string, name: string): DraftNode[] =>
  mapNode(roots, key, (n) => ({ ...n, name }));

export const setActive = (roots: readonly DraftNode[], key: string, isActive: boolean): DraftNode[] =>
  mapNode(roots, key, (n) => ({ ...n, isActive }));

const swap = <T>(list: readonly T[], i: number, j: number): T[] => {
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

/** Đổi chỗ với nút liền trước (`up`) hay liền sau (`down`) trong CÙNG cấp; ở đầu, cuối thì không đổi. */
export function move(roots: readonly DraftNode[], key: string, dir: 'up' | 'down'): DraftNode[] {
  const step = dir === 'up' ? -1 : 1;
  const shift = (list: readonly DraftNode[]): readonly DraftNode[] | null => {
    const i = list.findIndex((n) => n.key === key);
    if (i < 0) return null;
    const j = i + step;
    return j < 0 || j >= list.length ? list : swap(list, i, j);
  };
  const top = shift(roots);
  if (top !== null) return [...top];
  return roots.map((r) => {
    const inner = shift(r.children);
    return inner === null ? r : { ...r, children: inner };
  });
}

export function remove(roots: readonly DraftNode[], key: string): DraftNode[] {
  return roots
    .filter((r) => r.key !== key)
    .map((r) => ({ ...r, children: r.children.filter((c) => c.key !== key) }));
}

/** Số thứ tự hiển thị: "1", "2" cho gốc; "1.1", "1.2" cho con. */
export function numberOf(roots: readonly DraftNode[], key: string): string {
  for (let i = 0; i < roots.length; i++) {
    if (roots[i].key === key) return String(i + 1);
    const j = roots[i].children.findIndex((c) => c.key === key);
    if (j >= 0) return `${i + 1}.${j + 1}`;
  }
  return '';
}

export function countNodes(roots: readonly DraftNode[]): number {
  return roots.reduce((n, r) => n + 1 + r.children.length, 0);
}

export type NameIssue = 'nameRequired' | 'nameDuplicate';

/**
 * Kiểm tên của mọi nút: không trống (`NSCH-AC-04.2`), không trùng trong cùng cấp, không phân biệt hoa thường (`NSCH-AC-04.3`); cùng tên
 * ở hai nhóm cha khác nhau được (`04.4`). Trả khoá nút → lỗi (chỉ nút có lỗi); với cặp trùng, cả hai nút cùng bị đánh dấu.
 */
export function validateNames(roots: readonly DraftNode[]): ReadonlyMap<string, NameIssue> {
  const issues = new Map<string, NameIssue>();
  const check = (siblings: readonly DraftNode[]): void => {
    const seen = new Map<string, string>();
    for (const n of siblings) {
      const name = n.name.trim();
      if (name === '') {
        issues.set(n.key, 'nameRequired');
        continue;
      }
      const lower = name.toLowerCase();
      const first = seen.get(lower);
      if (first === undefined) seen.set(lower, n.key);
      else {
        issues.set(first, 'nameDuplicate');
        issues.set(n.key, 'nameDuplicate');
      }
    }
  };
  check(roots);
  for (const r of roots) check(r.children);
  return issues;
}

/** Chữ so sánh hai cây nháp: đổi tên, bật tắt, thêm, xoá, đổi chỗ đều làm chuỗi khác. */
export function signature(roots: readonly DraftNode[]): string {
  return JSON.stringify(
    roots.map((r) => [
      r.key,
      r.name,
      r.isActive,
      r.children.map((c) => [c.key, c.name, c.isActive]),
    ]),
  );
}

/** Kế hoạch lệnh nút: xoá nút đã mất khỏi bản nháp, tạo nút mới, sửa tên và Hoạt động của nút đã lưu mà đổi. */
export function planChanges(
  roots: readonly DraftNode[],
  saved: readonly ClassificationNode[],
): TreePlan {
  const savedById = new Map(saved.map((n) => [n.id, n]));
  const keptIds = new Set<string>();
  const creates: CreateCommand[] = [];
  const updates: UpdateCommand[] = [];
  const visit = (n: DraftNode, parentKey: string | null): void => {
    if (n.id === null) {
      creates.push({ key: n.key, parentKey, name: n.name.trim(), isActive: n.isActive });
      return;
    }
    keptIds.add(n.id);
    const before = savedById.get(n.id);
    if (before !== undefined && (before.name !== n.name.trim() || before.isActive !== n.isActive)) {
      updates.push({ id: n.id, name: n.name.trim(), isActive: n.isActive, version: before.version });
    }
  };
  for (const r of roots) visit(r, null);
  for (const r of roots) for (const c of r.children) visit(c, r.key);
  const deletedRoots = new Set(
    saved.filter((n) => n.parentId === null && !keptIds.has(n.id)).map((n) => n.id),
  );
  const deletes = saved
    .filter((n) => !keptIds.has(n.id) && !(n.parentId !== null && deletedRoots.has(n.parentId)))
    .map((n) => n.id);
  // Con trước, gốc sau: nút con xoá được ngay cả khi cha còn.
  deletes.sort((a, b) => Number(savedById.get(b)?.level ?? 1) - Number(savedById.get(a)?.level ?? 1));
  return { deletes, creates, updates };
}

export interface ReorderCommand {
  readonly id: string;
  readonly name: string;
  readonly isActive: boolean;
  readonly sortOrder: number;
  readonly version: string;
}

/**
 * Lượt đổi thứ tự SAU khi các lệnh nút xong và cây đã tải lại: thứ tự mong muốn là thứ tự của bản nháp trong từng cấp, `sortOrder` =
 * 10, 20, … ; chỉ nút nào `sortOrder` ở máy chủ khác mới gửi. `idOf` đổi khoá nháp sang id (nút mới đã có id sau khi tạo).
 */
export function planReorder(
  roots: readonly DraftNode[],
  reloaded: readonly ClassificationNode[],
  idOf: (key: string) => string | null,
): ReorderCommand[] {
  const byId = new Map(reloaded.map((n) => [n.id, n]));
  const out: ReorderCommand[] = [];
  const level = (siblings: readonly DraftNode[]): void => {
    siblings.forEach((n, i) => {
      const id = idOf(n.key);
      const server = id === null ? undefined : byId.get(id);
      const want = (i + 1) * 10;
      if (id !== null && server !== undefined && server.sortOrder !== want) {
        out.push({
          id,
          name: server.name,
          isActive: server.isActive,
          sortOrder: want,
          version: server.version,
        });
      }
    });
  };
  level(roots);
  for (const r of roots) level(r.children);
  return out;
}
