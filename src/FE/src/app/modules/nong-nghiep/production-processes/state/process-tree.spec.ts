import type { ProcessNode, ProcessTree } from '../models/production-process.model';
import {
  addNode,
  canAdd,
  countKinds,
  emptyTree,
  getNode,
  hasContent,
  kindAt,
  kindsOf,
  moveNode,
  newNode,
  nodeNumber,
  parseIssueKey,
  removeNode,
  treeIssues,
  updateNode,
} from './process-tree';

function named(node: ProcessNode, name: string): ProcessNode {
  return { ...node, name };
}

/** Cây ba cấp: giai đoạn A (công đoạn A1 có hai việc, A2 trống), giai đoạn B (trống). */
function sample(): ProcessTree {
  let tree = emptyTree(3);
  tree = addNode(tree, [], named(newNode('stage'), 'A'));
  tree = addNode(tree, [], named(newNode('stage'), 'B'));
  tree = addNode(tree, [0], named(newNode('phase'), 'A1'));
  tree = addNode(tree, [0], named(newNode('phase'), 'A2'));
  tree = addNode(tree, [0, 0], named(newNode('task'), 'việc 1'));
  tree = addNode(tree, [0, 0], named(newNode('task'), 'việc 2'));
  return tree;
}

const names = (nodes: readonly ProcessNode[]): string[] => nodes.map((n) => n.name);

describe('process-tree — loại nút theo số cấp và số thứ tự (QT-AC-02.1…02.5)', () => {
  it('3 cấp: giai đoạn › công đoạn › công việc; 2 cấp bỏ giai đoạn; 1 cấp chỉ công việc', () => {
    expect(kindsOf(3)).toEqual(['stage', 'phase', 'task']);
    expect(kindsOf(2)).toEqual(['phase', 'task']);
    expect(kindsOf(1)).toEqual(['task']);
    expect(kindAt(2, 0)).toBe('phase');
    expect(kindAt(3, 3)).toBeNull();
  });

  it('số thứ tự là chỉ số cộng một nối bằng dấu chấm', () => {
    expect(nodeNumber([0])).toBe('1');
    expect(nodeNumber([1, 0, 2])).toBe('2.1.3');
  });
});

describe('process-tree — thêm, xoá, đổi chỗ, sửa (bất biến)', () => {
  it('addNode thêm vào cuối nhánh và không đổi cây gốc', () => {
    const before = emptyTree(3);
    const after = addNode(before, [], named(newNode('stage'), 'A'));
    expect(before.roots).toHaveLength(0);
    expect(names(after.roots)).toEqual(['A']);
  });

  it('thêm vào đường đi sai thì trả nguyên cây', () => {
    const tree = sample();
    expect(addNode(tree, [9], newNode('phase'))).toBe(tree);
  });

  it('removeNode xoá cả nhánh con; nút anh em giữ nguyên tham chiếu', () => {
    const tree = sample();
    const next = removeNode(tree, [0]);
    expect(names(next.roots)).toEqual(['B']);
    expect(next.roots[0]).toBe(tree.roots[1]);
  });

  it('moveNode đổi chỗ với nút cùng cha, trả đường đi mới, nhánh con đi theo', () => {
    const tree = sample();
    const down = moveNode(tree, [0, 0], 1);
    expect(down?.path).toEqual([0, 1]);
    expect(names(getNode(down!.tree, [0])!.children)).toEqual(['A2', 'A1']);
    expect(names(getNode(down!.tree, [0, 1])!.children)).toEqual(['việc 1', 'việc 2']);
  });

  it('moveNode ở đầu mà lên, ở cuối mà xuống, hay ở gốc thì không làm gì', () => {
    const tree = sample();
    expect(moveNode(tree, [0], -1)).toBeNull();
    expect(moveNode(tree, [1], 1)).toBeNull();
    expect(moveNode(tree, [], 1)).toBeNull();
  });

  it('updateNode đổi tên một nút mà không chạm nút khác', () => {
    const tree = sample();
    const next = updateNode(tree, [0, 0, 1], { name: 'đổi' });
    expect(getNode(next, [0, 0, 1])?.name).toBe('đổi');
    expect(getNode(next, [0, 0, 0])).toBe(getNode(tree, [0, 0, 0]));
    expect(next.roots[1]).toBe(tree.roots[1]);
  });
});

describe('process-tree — đếm, giới hạn, nội dung', () => {
  it('countKinds đếm theo loại trong cả cây', () => {
    expect(countKinds(sample().roots)).toEqual({ stages: 2, phases: 2, tasks: 2 });
  });

  it('canAdd chặn ở giới hạn của card (50 giai đoạn)', () => {
    let tree = emptyTree(3);
    for (let i = 0; i < 50; i += 1) tree = addNode(tree, [], newNode('stage'));
    expect(canAdd(tree, 'stage')).toBe(false);
    expect(canAdd(tree, 'phase')).toBe(true);
  });

  it('hasContent: cây có nút thì đổi cấp phải hỏi, cây trống thì không', () => {
    expect(hasContent(emptyTree(3))).toBe(false);
    expect(hasContent(sample())).toBe(true);
  });
});

describe('process-tree — chỗ lỗi của máy chủ khi xuất bản (card §6)', () => {
  it('parseIssueKey đọc khoá có chỉ số ra đường đi và trường', () => {
    expect(parseIssueKey('Stages[0].Steps[1].Tasks[2].Name')).toEqual({
      path: [0, 1, 2],
      leaf: 'Name',
    });
    expect(parseIssueKey('Steps[3].Tasks')).toEqual({ path: [3], leaf: null });
    expect(parseIssueKey('Tasks')).toEqual({ path: [], leaf: null });
    expect(parseIssueKey('Stages[1].Steps')).toEqual({ path: [1], leaf: null });
  });

  it('khoá không thuộc cây (Name, ProvinceCodes) không phải chỗ lỗi của cây', () => {
    expect(parseIssueKey('Name')).toBeNull();
    expect(parseIssueKey('ProvinceCodes')).toBeNull();
  });

  it('treeIssues giữ bốn mã của card §6 và bỏ mã khác', () => {
    const issues = treeIssues({
      Tasks: [{ code: 'NONGNGHIEP.PRODUCTION_PROCESS.NO_TASKS' }],
      'Stages[0].Steps': [{ code: 'NONGNGHIEP.PRODUCTION_PROCESS.EMPTY_BRANCH' }],
      'Stages[1].Name': [{ code: 'NONGNGHIEP.PRODUCTION_PROCESS.NODE_NAME_REQUIRED' }],
      'Stages[0].Steps[0].Tasks[0].StartDay': [
        { code: 'NONGNGHIEP.PRODUCTION_PROCESS.TASK_DAYS_REQUIRED' },
      ],
      'Stages[0].Name': [{ code: 'CORE.VALIDATION.MAX_LENGTH' }],
    });
    expect(issues.map((i) => [i.path.join('.'), i.field])).toEqual([
      ['', 'tree'],
      ['0', 'branch'],
      ['1', 'name'],
      ['0.0.0', 'days'],
    ]);
  });

  it('treeIssues của phản hồi không có fieldErrors là rỗng', () => {
    expect(treeIssues(null)).toEqual([]);
    expect(treeIssues(undefined)).toEqual([]);
  });
});
