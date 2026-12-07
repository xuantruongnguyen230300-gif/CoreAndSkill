import type { ClassificationNode } from '../models/classification.model';
import {
  addChild,
  addRoot,
  buildDraft,
  countNodes,
  move,
  numberOf,
  planChanges,
  planReorder,
  remove,
  rename,
  setActive,
  signature,
  validateNames,
} from './classification-tree';

const node = (
  id: string,
  name: string,
  parentId: string | null,
  sortOrder: number,
  extra: Partial<ClassificationNode> = {},
): ClassificationNode => ({
  id,
  parentId,
  parentName: null,
  level: parentId === null ? 1 : 2,
  name,
  isActive: true,
  sortOrder,
  isLeaf: true,
  inUse: false,
  version: `v-${id}`,
  ...extra,
});

/** Cây đã lưu: Loại 1 (Hạng A, Hạng B), Loại 2 — cố ý đưa vào lệch thứ tự để thử sắp xếp. */
const SAVED: readonly ClassificationNode[] = [
  node('b', 'Hạng B', 'r1', 20),
  node('r2', 'Loại 2', null, 20),
  node('a', 'Hạng A', 'r1', 10),
  node('r1', 'Loại 1', null, 10),
];

describe('classification-tree — cây Phân loại sản phẩm hai cấp (spec màn 70)', () => {
  it('buildDraft: gốc theo sortOrder, con dưới cha theo sortOrder; số thứ tự "1", "1.1"', () => {
    const roots = buildDraft(SAVED);
    expect(roots.map((r) => r.name)).toEqual(['Loại 1', 'Loại 2']);
    expect(roots[0].children.map((c) => c.name)).toEqual(['Hạng A', 'Hạng B']);
    expect(numberOf(roots, 'r2')).toBe('2');
    expect(numberOf(roots, 'b')).toBe('1.2');
    expect(countNodes(roots)).toBe(4);
  });

  it('addChild chỉ gắn vào nút gốc: nút cấp 2 không có đường thêm cấp 3', () => {
    const roots = buildDraft(SAVED);
    expect(countNodes(addChild(roots, 'a', 'new-1'))).toBe(4);
    const next = addChild(roots, 'r2', 'new-1');
    expect(next[1].children.map((c) => c.key)).toEqual(['new-1']);
    expect(addRoot(next, 'new-2').map((r) => r.key)).toEqual(['r1', 'r2', 'new-2']);
  });

  it('move đổi chỗ trong CÙNG cấp; ở đầu hay cuối thì không đổi', () => {
    const roots = buildDraft(SAVED);
    expect(move(roots, 'r2', 'up').map((r) => r.key)).toEqual(['r2', 'r1']);
    expect(move(roots, 'r1', 'up').map((r) => r.key)).toEqual(['r1', 'r2']);
    expect(move(roots, 'b', 'up')[0].children.map((c) => c.key)).toEqual(['b', 'a']);
    expect(move(roots, 'b', 'down')[0].children.map((c) => c.key)).toEqual(['a', 'b']);
  });

  it('remove xoá nút (và nút con của nút gốc); rename, setActive chỉ đổi đúng nút', () => {
    const roots = buildDraft(SAVED);
    expect(countNodes(remove(roots, 'r1'))).toBe(1);
    expect(countNodes(remove(roots, 'a'))).toBe(3);
    const renamed = rename(setActive(roots, 'a', false), 'a', 'Hạng A+');
    expect(renamed[0].children[0]).toMatchObject({ name: 'Hạng A+', isActive: false });
    expect(renamed[0].children[1].name).toBe('Hạng B');
  });

  it('validateNames: tên trống; trùng cùng cấp không phân biệt hoa thường (cả hai nút bị đánh dấu); trùng khác nhóm cha thì được', () => {
    let roots = buildDraft(SAVED);
    roots = addChild(roots, 'r2', 'n1');
    roots = rename(roots, 'n1', 'hạng a');
    expect(validateNames(roots).size).toBe(0);
    roots = rename(roots, 'r2', ' loại 1 ');
    const issues = validateNames(roots);
    expect(issues.get('r1')).toBe('nameDuplicate');
    expect(issues.get('r2')).toBe('nameDuplicate');
    roots = rename(roots, 'r2', '   ');
    expect(validateNames(roots).get('r2')).toBe('nameRequired');
  });

  it('signature đổi khi đổi tên, bật tắt, thêm, xoá, đổi chỗ — và không đổi khi không làm gì', () => {
    const roots = buildDraft(SAVED);
    const base = signature(roots);
    expect(signature(buildDraft(SAVED))).toBe(base);
    for (const next of [
      rename(roots, 'r1', 'X'),
      setActive(roots, 'r1', false),
      addRoot(roots, 'n'),
      remove(roots, 'a'),
      move(roots, 'r2', 'up'),
    ]) {
      expect(signature(next)).not.toBe(base);
    }
  });

  it('planChanges: xoá nút đã mất (con của nút gốc bị xoá không liệt kê), tạo nút mới gốc trước con sau, sửa nút đổi tên hay Hoạt động', () => {
    let roots = buildDraft(SAVED);
    roots = remove(roots, 'r2');
    roots = rename(roots, 'a', 'Hạng A1');
    roots = setActive(roots, 'b', false);
    roots = addRoot(roots, 'n-root');
    roots = addChild(roots, 'n-root', 'n-child');
    const plan = planChanges(roots, SAVED);
    expect(plan.deletes).toEqual(['r2']);
    expect(plan.creates.map((c) => [c.key, c.parentKey])).toEqual([
      ['n-root', null],
      ['n-child', 'n-root'],
    ]);
    expect(plan.updates).toEqual([
      { id: 'a', name: 'Hạng A1', isActive: true, version: 'v-a' },
      { id: 'b', name: 'Hạng B', isActive: false, version: 'v-b' },
    ]);
    const dropRoot = planChanges(remove(buildDraft(SAVED), 'r1'), SAVED);
    expect(dropRoot.deletes).toEqual(['r1']);
  });

  it('planChanges: xoá chỉ một nút con thì chỉ liệt kê nút con; không đổi gì thì kế hoạch rỗng', () => {
    expect(planChanges(remove(buildDraft(SAVED), 'a'), SAVED).deletes).toEqual(['a']);
    expect(planChanges(buildDraft(SAVED), SAVED)).toEqual({ deletes: [], creates: [], updates: [] });
  });

  it('planReorder: sortOrder mong muốn 10, 20, … theo thứ tự nháp; chỉ gửi nút có sortOrder ở máy chủ khác', () => {
    const swapped = move(buildDraft(SAVED), 'r2', 'up');
    const cmds = planReorder(swapped, SAVED, (key) => key);
    expect(cmds.map((c) => [c.id, c.sortOrder])).toEqual([
      ['r2', 10],
      ['r1', 20],
    ]);
    expect(cmds[0]).toMatchObject({ name: 'Loại 2', isActive: true, version: 'v-r2' });
    expect(planReorder(buildDraft(SAVED), SAVED, (key) => key)).toEqual([]);
  });

  it('planReorder: nút mới đã có id sau khi tạo (idOf) được xếp theo thứ tự nháp', () => {
    let roots = buildDraft(SAVED);
    roots = addRoot(roots, 'new-1');
    roots = move(move(roots, 'new-1', 'up'), 'new-1', 'up');
    const fresh = [...SAVED, node('x', 'Loại 3', null, 30)];
    const cmds = planReorder(roots, fresh, (key) => (key === 'new-1' ? 'x' : key));
    expect(cmds.find((c) => c.id === 'x')?.sortOrder).toBe(10);
    expect(cmds.find((c) => c.id === 'r1')?.sortOrder).toBe(20);
  });
});
