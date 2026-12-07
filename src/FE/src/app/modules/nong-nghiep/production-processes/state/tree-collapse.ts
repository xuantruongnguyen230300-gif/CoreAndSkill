import { signal } from '@angular/core';

import type { ProcessNode, ProcessTree } from '../models/production-process.model';

/**
 * Trạng thái thu/mở của cây quy trình CHỈ ĐỌC (ngân sách DOM, ADR-0146: nhánh thu gọn không dựng). Giai đoạn đầu mở sẵn, còn lại
 * thu gọn. Dùng ở các trang đọc cây ngoài chi tiết quy trình (kế hoạch sản xuất, spec màn 56). Lớp thường, không DI.
 */
export class TreeCollapseState {
  private readonly _collapsed = signal<ReadonlySet<string>>(new Set());
  readonly collapsed = this._collapsed.asReadonly();

  /** Cây mới về: mở giai đoạn đầu, thu các giai đoạn sau. */
  reset(tree: ProcessTree | null): void {
    this._collapsed.set(new Set((tree?.roots ?? []).slice(1).map((n) => n.key)));
  }

  toggle(key: string): void {
    this._collapsed.update((s) => {
      const next = new Set(s);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  expandAll(): void {
    this._collapsed.set(new Set());
  }

  collapseAll(tree: ProcessTree | null): void {
    const closed = new Set<string>();
    const walk = (list: readonly ProcessNode[]): void => {
      for (const n of list) {
        if (n.children.length > 0) closed.add(n.key);
        walk(n.children);
      }
    };
    walk(tree?.roots ?? []);
    this._collapsed.set(closed);
  }
}
