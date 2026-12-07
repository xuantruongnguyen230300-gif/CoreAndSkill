import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import {
  PROCESS_ERROR,
  type ProcessLibraryItem,
  type ProcessNode,
} from '../models/production-process.model';
import { ProductionProcessesService } from '../services/production-processes.service';

/** Việc nơi dùng làm sau khi sao chép xong: đi tới trang sửa của bản nháp mới. */
export interface ProcessLibraryHooks {
  readonly copied: (id: string) => void;
}

/** Lỗi sao chép do thiếu loài: đơn vị chưa có loài của mẫu, hay loài đang Ngừng hoạt động (card §14). */
export interface SpeciesIssue {
  readonly kind: 'missing' | 'inactive';
  readonly species: string;
}

/**
 * Hộp *Thư viện quy trình mẫu* (spec màn 53, mục *Thư viện quy trình mẫu*): danh sách mẫu (một mảng không phân trang, lọc
 * `local`), cấu trúc của mẫu đọc khi chọn, Sao chép về đơn vị (một giao dịch, trọn hoặc không — card §14). Cấp ở `providers`
 * của trang danh sách (ADR-0049); hộp mở theo tuyến con `library`.
 */
@Injectable()
export class ProcessLibraryStore {
  private readonly service = inject(ProductionProcessesService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _items = signal<readonly ProcessLibraryItem[]>([]);
  readonly items = this._items.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _loadFailed = signal(false);
  readonly loadFailed = this._loadFailed.asReadonly();
  private readonly _selectedKey = signal<string | null>(null);
  readonly selectedKey = this._selectedKey.asReadonly();
  private readonly _preview = signal<ProcessLibraryItem | null>(null);
  readonly preview = this._preview.asReadonly();
  private readonly _previewLoading = signal(false);
  readonly previewLoading = this._previewLoading.asReadonly();
  private readonly _previewFailed = signal(false);
  readonly previewFailed = this._previewFailed.asReadonly();
  private readonly _copying = signal(false);
  readonly copying = this._copying.asReadonly();
  private readonly _copyError = signal<string | null>(null);
  readonly copyError = this._copyError.asReadonly();
  private readonly _speciesIssue = signal<SpeciesIssue | null>(null);
  readonly speciesIssue = this._speciesIssue.asReadonly();
  private readonly _announcement = signal('');
  readonly announcement = this._announcement.asReadonly();
  private readonly _collapsed = signal<ReadonlySet<string>>(new Set());
  readonly collapsed = this._collapsed.asReadonly();

  private hooks: ProcessLibraryHooks | null = null;
  private previewToken = 0;

  readonly selected = computed(
    () => this._items().find((m) => m.key === this._selectedKey()) ?? null,
  );
  readonly canCopy = computed(() => this._selectedKey() !== null && !this._copying());

  openDialog(hooks: ProcessLibraryHooks): void {
    this.hooks = hooks;
    this._selectedKey.set(null);
    this._preview.set(null);
    this._previewFailed.set(false);
    this._copyError.set(null);
    this._speciesIssue.set(null);
    this._open.set(true);
    this.reload();
  }

  reload(): void {
    this._loading.set(true);
    this._loadFailed.set(false);
    this.service
      .library('')
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (items) => this._items.set(items),
        error: () => {
          this._items.set([]);
          this._loadFailed.set(true);
        },
      });
  }

  /** Chọn một mẫu: đọc cấu trúc của mẫu (một lời gọi theo `key`) cho khối xem trước; không đóng hộp. */
  select(key: string | null): void {
    if (key === null || key === this._selectedKey()) return;
    this._selectedKey.set(key);
    this._preview.set(null);
    this._previewFailed.set(false);
    this._copyError.set(null);
    this._speciesIssue.set(null);
    const name = this._items().find((m) => m.key === key)?.name ?? '';
    this._announcement.set(
      this.translate.instant('nongNghiep.productionProcesses.library.announceSelected', {
        name,
      }) as string,
    );
    const token = (this.previewToken += 1);
    this._previewLoading.set(true);
    this.service
      .libraryItem(key)
      .pipe(finalize(() => token === this.previewToken && this._previewLoading.set(false)))
      .subscribe({
        next: (item) => {
          if (token !== this.previewToken) return;
          this._preview.set(item);
          // Cây xem trước mở sẵn giai đoạn đầu, còn lại thu gọn (ngân sách DOM).
          this._collapsed.set(new Set((item.tree?.roots ?? []).slice(1).map((n) => n.key)));
        },
        error: () => {
          if (token === this.previewToken) this._previewFailed.set(true);
        },
      });
  }

  retryPreview(): void {
    const key = this._selectedKey();
    this._selectedKey.set(null);
    this.select(key);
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
    walk(this._preview()?.tree?.roots ?? []);
    this._collapsed.set(closed);
  }

  /** Sao chép về đơn vị: xong thì đóng hộp, toast, báo nơi dùng đi tới bản nháp mới. Lỗi ở lại trong hộp (không có bản nháp nửa vời). */
  copy(): void {
    const key = this._selectedKey();
    if (key === null || this._copying()) return;
    const sample = this.selected();
    this._copying.set(true);
    this._copyError.set(null);
    this._speciesIssue.set(null);
    this.service
      .copyFromLibrary(key)
      .pipe(finalize(() => this._copying.set(false)))
      .subscribe({
        next: ({ id }) => {
          this._open.set(false);
          this.toast.thanhCong(
            this.translate.instant('nongNghiep.productionProcesses.library.toast.copied', {
              name: sample?.name ?? '',
            }) as string,
          );
          this.hooks?.copied(id);
        },
        error: (err: unknown) => this.copyFailed(err),
      });
  }

  private copyFailed(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._copyError.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    const species =
      err.body?.error.messageParams?.['SpeciesName'] ?? this.selected()?.cropSpeciesName ?? '';
    if (
      code === PROCESS_ERROR.sampleSpeciesMissing ||
      code === PROCESS_ERROR.sampleSpeciesInactive
    ) {
      const kind = code === PROCESS_ERROR.sampleSpeciesMissing ? 'missing' : 'inactive';
      this._speciesIssue.set({ kind, species });
      this._copyError.set(
        this.translate.instant(
          `nongNghiep.productionProcesses.library.${kind === 'missing' ? 'speciesMissing' : 'speciesInactive'}`,
          { species },
        ) as string,
      );
      return;
    }
    this._copyError.set(
      code === PROCESS_ERROR.sampleNotFound
        ? dichLoiBatKy(this.translate, err)
        : (dichLoiBatKy(this.translate, err) ??
            (this.translate.instant(
              'nongNghiep.productionProcesses.library.copyFailed',
            ) as string)),
    );
  }

  close(): void {
    if (this._copying()) return;
    this._open.set(false);
    this.hooks = null;
  }
}
