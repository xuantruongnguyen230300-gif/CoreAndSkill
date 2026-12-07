import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../../core/http/dich-loi';
import { ToastService } from '../../../../../core/toast/toast.service';
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
import { fieldErrorsText } from '../../../../../shared/forms/field-errors-text';
import { type CatalogRecord, catalogErrorCode } from '../../models/catalog.model';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import { seasonUsageLines } from '../../state/season-usage-lines';
import { catalogKey } from './catalog-keys';

/** Việc màn làm sau khi xoá xong hay khi dòng đã biến mất dưới chân người dùng. */
export interface CatalogDeleteHooks {
  /** Xoá xong: danh sách tải lại GIỮ trang; store danh sách lùi về trang cuối còn dòng khi cần (K9). */
  readonly deleted: () => void;
  /** Đóng hộp sau 404: danh sách tải lại (K5). */
  readonly stale: () => void;
}

/**
 * Xoá một bản ghi (K9): hộp xác nhận mức `danger`; máy chủ từ chối vì đang được dùng (422 `IN_USE`) thì hộp thông báo
 * `warning` nêu các nơi dùng (bỏ dòng có số 0) và gợi ý "chuyển sang Ngừng hoạt động". Cấp ở `providers` của trang.
 */
@Injectable()
export class CatalogDeleteStore {
  private readonly screen = inject(CATALOG_SCREEN);
  private readonly api = inject(this.screen.api);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);

  private readonly _target = signal<CatalogRecord | null>(null);
  /** Dòng đang hỏi xoá; `null` khi hộp đóng. */
  readonly target = this._target.asReadonly();
  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();
  private stale = false;

  ask(record: CatalogRecord): void {
    this._error.set(null);
    this.stale = false;
    this._target.set(record);
  }

  cancel(hooks: CatalogDeleteHooks): void {
    if (this._busy()) return;
    this._target.set(null);
    if (this.stale) {
      this.stale = false;
      hooks.stale();
    }
  }

  confirm(hooks: CatalogDeleteHooks): void {
    const record = this._target();
    if (!record || this._busy()) return;
    this._busy.set(true);
    this._error.set(null);
    this.api
      .delete(record.id)
      .pipe(finalize(() => this._busy.set(false)))
      .subscribe({
        next: () => {
          this._target.set(null);
          this.toast.thanhCong(
            this.translate.instant(catalogKey(this.screen, 'toast.deleted'), {
              name: record.name,
            }) as string,
          );
          hooks.deleted();
        },
        error: (err: unknown) => this.failed(record, err),
      });
  }

  private failed(record: CatalogRecord, err: unknown): void {
    const code = err instanceof ApiFailureError ? err.body?.error.code : undefined;
    if (
      err instanceof ApiFailureError &&
      code === catalogErrorCode(this.screen.resource, 'IN_USE')
    ) {
      this._target.set(null);
      this.notifyInUse(record, err);
      return;
    }
    if (code === catalogErrorCode(this.screen.resource, 'NOT_FOUND')) this.stale = true;
    this._error.set(dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)));
  }

  /**
   * Hộp thông báo `warning` (CH-TB-06): câu nêu tên, mỗi nơi dùng một dòng (bỏ dòng có số 0), câu gợi ý. Số đếm từ
   * `messageParams` của mã lỗi (`Name`, `SpeciesCount`…).
   */
  private notifyInUse(record: CatalogRecord, err: ApiFailureError): void {
    const params = err.body?.error.messageParams;
    const t = (key: string, p?: object): string => this.translate.instant(key, p) as string;
    const lines = [
      t(catalogKey(this.screen, 'inUse.message'), { name: params?.['Name'] ?? record.name }),
    ];
    for (const place of this.screen.inUse) {
      const count = Number(params?.[place.param] ?? 0);
      if (count > 0) lines.push(t(place.key, { count }));
    }
    if (this.screen.inUseSeasons) {
      lines.push(
        ...seasonUsageLines(
          params,
          (name) => t(catalogKey(this.screen, 'inUse.bySeason'), { name }),
          (count) => t(catalogKey(this.screen, 'inUse.byMore'), { count }),
        ),
      );
    }
    lines.push(t('nongNghiep.chung.inUse.hint'));
    this.dialogs
      .notify({
        title: t(catalogKey(this.screen, 'inUse.title')),
        message: lines.join('\n'),
        tone: 'warning',
      })
      .subscribe();
  }
}
