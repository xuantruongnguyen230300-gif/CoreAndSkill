import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { finalize, firstValueFrom } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoi, dichLoiBatKy } from '../../../../core/http/dich-loi';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { cauMaCon } from '../../../../shared/forms/field-errors-text';
import { nongNghiepPermission } from '../../shared/models/nong-nghiep-resources';
import {
  CLASSIFICATION_ERROR,
  type ClassificationNode,
  type DraftNode,
} from '../models/classification.model';
import { ClassificationService } from '../services/classification.service';
import * as tree from './classification-tree';

/** Kết quả một lần lưu cây: xong, hay hỏng giữa chừng kèm số lệnh đã lưu và câu báo. */
export type ClassificationApplyResult =
  | { readonly ok: true; readonly applied: number }
  | { readonly ok: false; readonly applied: number; readonly message: string | null };

/**
 * Cây Phân loại sản phẩm của tab *Phân loại sản phẩm* (spec màn 70; card `produce-classifications.md`): bản nháp hai cấp ở trình duyệt,
 * lưu cùng nút [Lưu] chung của trang bằng các LỆNH TỪNG NÚT tuần tự (xoá, tạo, sửa, đổi thứ tự) — card không cho gộp vào `PUT` cấu hình.
 * Lỗi giữa chừng: cây tải lại từ máy chủ và câu báo nêu số thay đổi đã lưu; lỗi trước khi lưu được gì thì giữ bản nháp, lỗi gắn vào nút.
 * Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class ClassificationStore {
  private readonly service = inject(ClassificationService);
  private readonly translate = inject(TranslateService);
  private readonly dialogs = inject(DialogService);
  private readonly auth = inject(AuthService);

  private readonly _saved = signal<readonly ClassificationNode[]>([]);
  private readonly _roots = signal<readonly DraftNode[]>([]);
  readonly roots = this._roots.asReadonly();
  private readonly _baseline = signal('');
  private readonly _loading = signal(true);
  readonly loading = this._loading.asReadonly();
  private readonly _loadError = signal<string | null>(null);
  readonly loadError = this._loadError.asReadonly();
  private readonly _submitted = signal(false);
  private readonly _touched = signal<ReadonlySet<string>>(new Set());
  private readonly _serverErrors = signal<ReadonlyMap<string, string>>(new Map());
  private readonly _collapsed = signal<ReadonlySet<string>>(new Set());
  readonly collapsed = this._collapsed.asReadonly();
  private readonly _announcement = signal('');
  /** Lời đọc lên khi thêm, đổi chỗ, xoá (vùng `aria-live` của tab). */
  readonly announcement = this._announcement.asReadonly();
  /** Khoá nút cần focus sau khi thêm hay đổi chỗ — nơi vẽ tự đặt focus rồi xoá. */
  readonly focusKey = signal<string | null>(null);
  private seq = 0;

  readonly dirty = computed(() => tree.signature(this._roots()) !== this._baseline());
  readonly count = computed(() => tree.countNodes(this._roots()));
  readonly issues = computed(() => tree.validateNames(this._roots()));
  /** Có nút sai tên (hiện chấm cảnh báo ở tab khi đã bấm Lưu). */
  readonly hasIssues = computed(() => this._submitted() && this.issues().size > 0);

  private can = (action: 'create' | 'update' | 'delete'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('classification', action));
  readonly canRead = computed(() => this.auth.coQuyen(nongNghiepPermission('classification', 'read')));
  readonly canAdd = computed(() => this.can('create'));
  readonly canChange = computed(() => this.can('update'));
  readonly canDelete = computed(() => this.can('delete'));

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }

  // ---- đọc ----
  load(): void {
    this._loading.set(true);
    this._loadError.set(null);
    this.service
      .list()
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (nodes) => this.populate(nodes),
        error: (err: unknown) => this._loadError.set(dichLoiBatKy(this.translate, err)),
      });
  }

  private populate(nodes: readonly ClassificationNode[]): void {
    this._saved.set(nodes);
    const roots = tree.buildDraft(nodes);
    this._roots.set(roots);
    this._baseline.set(tree.signature(roots));
    this._touched.set(new Set());
    this._serverErrors.set(new Map());
    this._submitted.set(false);
    this._collapsed.set(new Set());
  }

  /** [Huỷ] ở trang: bỏ mọi thay đổi chưa lưu của cây. */
  revert(): void {
    this.populate(this._saved());
  }

  // ---- sửa bản nháp ----
  private nextKey(): string {
    this.seq += 1;
    return `new-${this.seq}`;
  }

  private change(next: readonly DraftNode[]): void {
    this._roots.set(next);
    this._serverErrors.set(new Map());
  }

  addRoot(): void {
    if (!this.canAdd()) return;
    const key = this.nextKey();
    this.change(tree.addRoot(this._roots(), key));
    this.focusKey.set(key);
    this._announcement.set(this.t('nongNghiep.produceWarehouseConfig.classification.announce.added'));
  }

  addChild(parentKey: string): void {
    if (!this.canAdd()) return;
    const key = this.nextKey();
    this.change(tree.addChild(this._roots(), parentKey, key));
    this._collapsed.update((s) => {
      const next = new Set(s);
      next.delete(parentKey);
      return next;
    });
    this.focusKey.set(key);
    this._announcement.set(this.t('nongNghiep.produceWarehouseConfig.classification.announce.added'));
  }

  rename(key: string, name: string): void {
    this.change(tree.rename(this._roots(), key, name));
  }

  touch(key: string): void {
    this._touched.update((s) => new Set(s).add(key));
  }

  setActive(key: string, active: boolean): void {
    this.change(tree.setActive(this._roots(), key, active));
  }

  move(key: string, dir: 'up' | 'down'): void {
    this.change(tree.move(this._roots(), key, dir));
    this.focusKey.set(`${key}:${dir}`);
    this._announcement.set(
      this.t('nongNghiep.produceWarehouseConfig.classification.announce.moved', {
        so: tree.numberOf(this._roots(), key),
      }),
    );
  }

  remove(key: string): void {
    this.change(tree.remove(this._roots(), key));
    this._announcement.set(this.t('nongNghiep.produceWarehouseConfig.classification.announce.removed'));
  }

  toggleCollapsed(key: string): void {
    this._collapsed.update((s) => {
      const next = new Set(s);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  number(key: string): string {
    return tree.numberOf(this._roots(), key);
  }

  /** Lên được / xuống được: không ở đầu hay cuối cấp. */
  canMove(key: string, dir: 'up' | 'down'): boolean {
    const roots = this._roots();
    const list = roots.some((r) => r.key === key)
      ? roots
      : (roots.find((r) => r.children.some((c) => c.key === key))?.children ?? []);
    const i = list.findIndex((n) => n.key === key);
    return dir === 'up' ? i > 0 : i >= 0 && i < list.length - 1;
  }

  /** Câu lỗi dưới ô tên của nút: lỗi máy chủ trước, rồi lỗi kiểm ở trình duyệt khi đã chạm nút hay đã bấm Lưu. */
  errorOf(key: string): string | null {
    const server = this._serverErrors().get(key);
    if (server !== undefined) return server;
    const issue = this.issues().get(key);
    if (issue === undefined) return null;
    if (!this._submitted() && !this._touched().has(key)) return null;
    return issue === 'nameRequired'
      ? this.t('nongNghiep.produceWarehouseConfig.classification.error.nameRequired')
      : this.t('nongNghiep.produceWarehouseConfig.classification.error.nameDuplicate');
  }

  /** Số nút có lỗi đang hiện (dải đầu trang). */
  readonly invalidCount = computed(() => {
    let n = 0;
    const submitted = this._submitted();
    const touched = this._touched();
    for (const key of this.issues().keys()) if (submitted || touched.has(key)) n++;
    return n + this._serverErrors().size;
  });

  /** Kiểm tên trước khi lưu; sai thì đánh dấu đã bấm Lưu để lỗi hiện đủ. */
  validate(): boolean {
    this._submitted.set(true);
    return this.issues().size === 0;
  }

  // ---- lưu ----
  /**
   * Lưu các thay đổi của cây bằng lệnh từng nút: xoá, tạo (gốc trước, con sau), sửa tên và Hoạt động, rồi — sau khi cây tải lại — đổi
   * thứ tự trong cùng cấp. Dừng ở lệnh hỏng đầu tiên.
   */
  async apply(): Promise<ClassificationApplyResult> {
    const roots = this._roots();
    const plan = tree.planChanges(roots, this._saved());
    let applied = 0;
    let currentKey: string | null = null;
    const idMap = new Map<string, string>();
    const idOf = (key: string): string | null => {
      for (const r of roots) {
        if (r.key === key) return r.id ?? idMap.get(key) ?? null;
        for (const c of r.children) if (c.key === key) return c.id ?? idMap.get(key) ?? null;
      }
      return null;
    };
    try {
      for (const id of plan.deletes) {
        currentKey = id;
        await firstValueFrom(this.service.delete(id));
        applied++;
      }
      for (const c of plan.creates) {
        currentKey = c.key;
        const parentId = c.parentKey === null ? null : idOf(c.parentKey);
        const res = await firstValueFrom(
          this.service.create({ parentId, name: c.name, isActive: c.isActive }),
        );
        idMap.set(c.key, res.id);
        applied++;
      }
      for (const u of plan.updates) {
        currentKey = u.id;
        await firstValueFrom(
          this.service.update(u.id, { name: u.name, isActive: u.isActive, version: u.version }),
        );
        applied++;
      }
      currentKey = null;
      const fresh = await firstValueFrom(this.service.list());
      for (const r of tree.planReorder(roots, fresh, idOf)) {
        currentKey = r.id;
        await firstValueFrom(
          this.service.update(r.id, {
            name: r.name,
            isActive: r.isActive,
            sortOrder: r.sortOrder,
            version: r.version,
          }),
        );
        applied++;
      }
      const final = await firstValueFrom(this.service.list());
      this.populate(final);
      return { ok: true, applied };
    } catch (err) {
      return this.failed(err, currentKey, applied, roots);
    }
  }

  private async failed(
    err: unknown,
    key: string | null,
    applied: number,
    roots: readonly DraftNode[],
  ): Promise<ClassificationApplyResult> {
    let message: string | null = null;
    if (err instanceof ApiFailureError) {
      const code = err.body?.error.code ?? '';
      const nameErrors = err.body?.error.fieldErrors?.['Name'] ?? [];
      if (code === CLASSIFICATION_ERROR.inUse) {
        const name = err.body?.error.messageParams?.['Name'] ?? '';
        await firstValueFrom(
          this.dialogs.notify({
            title: this.t('nongNghiep.produceWarehouseConfig.classification.inUseTitle'),
            message: this.t('nongNghiep.produceWarehouseConfig.classification.inUse', { name }),
            tone: 'warning',
          }),
        );
      } else if (nameErrors.length > 0 && key !== null && applied === 0) {
        const nodeKey = this.draftKeyOf(roots, key);
        this._serverErrors.update((m) => new Map(m).set(nodeKey, cauMaCon(this.translate, nameErrors[0])));
        return { ok: false, applied, message: null };
      } else if (code !== '') {
        message = dichLoi(this.translate, err.body, err.status);
      }
    }
    if (message === null && !(err instanceof ApiFailureError)) {
      message = dichLoiBatKy(this.translate, err);
    }
    if (applied > 0) this.load();
    return { ok: false, applied, message };
  }

  /** Khoá của nút nháp ứng với `key` (khoá tạm của nút mới, hay id của nút đã lưu — hai thứ trùng khoá nháp). */
  private draftKeyOf(roots: readonly DraftNode[], key: string): string {
    const all = roots.flatMap((r) => [r, ...r.children]);
    return all.find((n) => n.key === key || n.id === key)?.key ?? key;
  }

  hasUnsavedChanges(): boolean {
    return this.dirty();
  }
}
