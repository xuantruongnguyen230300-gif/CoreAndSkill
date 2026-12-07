import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import {
  PROCESS_ERROR,
  type ProcessNode,
  type ProcessVersion,
  type ProductionProcess,
} from '../models/production-process.model';
import { ProductionProcessesService } from '../services/production-processes.service';

/**
 * Chi tiết một quy trình (spec màn 53, mục *Chi tiết quy trình và lịch sử phiên bản*): đọc bản đang soạn kèm cây, hay — khi có
 * `versionNo` — bản chụp một phiên bản đã xuất bản (card §9); cộng lịch sử phiên bản (§8) ở trang bản đang soạn. Phân biệt "không
 * còn tồn tại" (`CH-TB-11`, `VERSION_NOT_FOUND`) với "tải hỏng". Cây mở sẵn giai đoạn đầu, còn lại thu gọn (ngân sách DOM).
 * Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class ProcessDetailStore {
  private readonly service = inject(ProductionProcessesService);
  private readonly translate = inject(TranslateService);

  private readonly _item = signal<ProductionProcess | null>(null);
  readonly item = this._item.asReadonly();
  private readonly _versions = signal<readonly ProcessVersion[] | null>(null);
  /** Lịch sử phiên bản, mới nhất trước; `null` tới khi đọc xong hay khi đang xem một phiên bản. */
  readonly versions = this._versions.asReadonly();
  private readonly _versionsFailed = signal(false);
  readonly versionsFailed = this._versionsFailed.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _notFound = signal<'process' | 'version' | null>(null);
  readonly notFound = this._notFound.asReadonly();
  private readonly _loadError = signal<{ readonly message: string | null } | null>(null);
  readonly loadError = this._loadError.asReadonly();
  private readonly _collapsed = signal<ReadonlySet<string>>(new Set());
  readonly collapsed = this._collapsed.asReadonly();
  readonly firstLoad = computed(() => this._loading() && this._item() === null);

  private id = '';
  private versionNo: number | null = null;

  load(id: string, versionNo: number | null = null): void {
    this.id = id;
    this.versionNo = versionNo;
    this._loading.set(true);
    this._loadError.set(null);
    this._notFound.set(null);
    const call: Observable<ProductionProcess> =
      versionNo === null ? this.service.get(id) : this.service.versionOf(id, versionNo);
    call.pipe(finalize(() => this._loading.set(false))).subscribe({
      next: (p) => {
        this._item.set(p);
        this._collapsed.set(new Set((p.tree?.roots ?? []).slice(1).map((n) => n.key)));
        if (versionNo === null) this.loadVersions();
      },
      error: (err: unknown) => this.failed(err),
    });
  }

  private failed(err: unknown): void {
    const code = err instanceof ApiFailureError ? err.body?.error.code : undefined;
    if (code === PROCESS_ERROR.notFound) {
      this._item.set(null);
      this._notFound.set('process');
    } else if (code === PROCESS_ERROR.versionNotFound) {
      this._item.set(null);
      this._notFound.set('version');
    } else {
      this._loadError.set({ message: dichLoiBatKy(this.translate, err) });
    }
  }

  private loadVersions(): void {
    this._versionsFailed.set(false);
    this.service.versions(this.id).subscribe({
      next: (list) => this._versions.set(list),
      error: () => {
        this._versions.set([]);
        this._versionsFailed.set(true);
      },
    });
  }

  /** Nút Thử lại; sau một thao tác ghi (xuất bản, dừng hoạt động) cũng tải lại bằng đây. */
  retry(): void {
    this.load(this.id, this.versionNo);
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

  collapseAll(): void {
    const closed = new Set<string>();
    const walk = (list: readonly ProcessNode[]): void => {
      for (const n of list) {
        if (n.children.length > 0) closed.add(n.key);
        walk(n.children);
      }
    };
    walk(this._item()?.tree?.roots ?? []);
    this._collapsed.set(closed);
  }
}
