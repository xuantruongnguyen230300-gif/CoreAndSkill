import { Injectable, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { EMPTY, Observable, catchError, of } from 'rxjs';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { PRODUCTION_MAX } from '../../shared/models/production-numbers';
import { ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { RecordFormStore } from '../../shared/state/record-form.store';
import {
  BOARD_ERROR,
  type BoardCandidate,
  type BoardMember,
} from '../models/management-board.model';
import { toBoardPayload, toBoardUpdatePayload } from '../services/management-boards.mapper';
import { ManagementBoardsService } from '../services/management-boards.service';

/** Việc nơi dùng làm sau khi hộp ghi xong: tải lại lưới của ban quản lý. */
export interface BoardDialogHooks {
  readonly saved: () => void;
}

const NO_ITEMS: readonly BoardCandidate[] = [];

/**
 * Hộp Thêm / Sửa thành viên ban quản lý (spec màn 49, mục *Tab Ban quản lý*): ba ô — Nông hộ (nông hộ Hoạt động của ĐÚNG
 * nhóm, chưa nằm trong ban quản lý; khi Sửa chỉ đọc), Loại vai trò, Vai trò (chữ tự do ≤ 50, BQL-BR-01). Dùng chung cho nút
 * "Thêm thành viên" của tab và mục "Gán vai trò ban quản lý…" ở dòng nông hộ (ô Nông hộ điền sẵn). Cấp ở `providers` của nơi
 * dùng (ADR-0049).
 */
@Injectable()
export class BoardDialogStore extends RecordFormStore<BoardMember> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(ManagementBoardsService);

  protected readonly notFoundCode = BOARD_ERROR.notFound;

  readonly form = this.fb.group({
    householdId: this.fb.control<string | null>(null, [Validators.required]),
    roleType: this.fb.control('', [textRequired, Validators.maxLength(PRODUCTION_MAX.roleType)]),
    roleName: this.fb.control('', [textRequired, Validators.maxLength(PRODUCTION_MAX.roleName)]),
  });

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _confirmDiscard = signal(false);
  /** `Dialog` chỉ phát `dismissAttempted` khi `dirty`; nó KHÔNG tự đóng — hộp hỏi "ở lại hay bỏ" (CH-TB-08). */
  readonly confirmDiscard = this._confirmDiscard.asReadonly();
  private readonly _optionsLoading = signal(false);
  readonly optionsLoading = this._optionsLoading.asReadonly();
  private readonly candidates = signal<readonly BoardCandidate[]>(NO_ITEMS);
  /** Nông hộ điền sẵn khi mở từ dòng nông hộ: luôn có trong ô dù ngoài 50 ứng viên đầu của máy chủ. */
  private readonly preset = signal<BoardCandidate | null>(null);
  private groupId = '';
  private hooks: BoardDialogHooks | null = null;

  /** Nông hộ chọn được: Hoạt động, của nhóm, chưa có vai trò (card §4); khi Sửa, giữ nông hộ của dòng. */
  readonly householdOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    const extra: BoardCandidate[] = [];
    if (own) extra.push({ id: own.householdId, code: '', name: own.householdName });
    const preset = this.preset();
    if (preset) extra.push(preset);
    const all = [...this.candidates()];
    for (const e of extra) if (!all.some((c) => c.id === e.id)) all.push(e);
    return all.map((c) =>
      c.code ? { key: c.id, label: c.name, description: c.code } : { key: c.id, label: c.name },
    );
  });

  titleKey(): string {
    return this.isEdit()
      ? 'nongNghiep.managementBoards.form.titleEdit'
      : 'nongNghiep.managementBoards.form.titleCreate';
  }

  readonly errors = computed(() => {
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: Parameters<typeof ruleErrorText>[0]): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      householdId: text(c.householdId),
      roleType: text(c.roleType),
      roleName: text(c.roleName),
    };
  });

  /** Thêm: ô Nông hộ điền sẵn khi mở từ dòng nông hộ (`preset`: id và tên). */
  openCreate(
    groupId: string,
    hooks: BoardDialogHooks,
    preset: { readonly id: string; readonly name: string } | null = null,
  ): void {
    this.groupId = groupId;
    this.hooks = hooks;
    this.begin(null);
    this.preset.set(preset ? { id: preset.id, code: '', name: preset.name } : null);
    if (preset !== null) this.form.controls.householdId.setValue(preset.id);
    this.loadCandidates();
    this._confirmDiscard.set(false);
    this._open.set(true);
  }

  /** Sửa: nông hộ không đổi người (BQL-AC-02), chỉ đổi hai ô vai trò. */
  openEdit(member: BoardMember, hooks: BoardDialogHooks): void {
    this.groupId = member.productionGroupId;
    this.hooks = hooks;
    this.begin(member);
    this.preset.set(null);
    this.candidates.set(NO_ITEMS);
    this._confirmDiscard.set(false);
    this._open.set(true);
  }

  /** Đóng hộp. Bị chặn khi đang lưu. */
  close(): void {
    if (this.saving()) return;
    this._open.set(false);
    this._confirmDiscard.set(false);
  }

  /** Nút [Huỷ] và `Esc` khi form đã đổi: đang lưu thì không gì xảy ra; chưa đổi thì đóng; còn lại hỏi (CH-TB-08). */
  cancel(): void {
    if (this.saving()) return;
    if (!this.form.dirty) this.close();
    else this._confirmDiscard.set(true);
  }

  keepEditing(): void {
    this._confirmDiscard.set(false);
  }

  discard(): void {
    this._confirmDiscard.set(false);
    this.form.markAsPristine();
    this.close();
  }

  submit(): void {
    this.save(() => {
      this._open.set(false);
      this.hooks?.saved();
    });
  }

  protected fetch(): Observable<BoardMember> {
    return EMPTY;
  }

  protected insert(): Observable<unknown> {
    return this.service.create(toBoardPayload(this.value()));
  }

  protected replace(record: BoardMember): Observable<unknown> {
    return this.service.update(record.id, toBoardUpdatePayload(this.value(), record.version));
  }

  protected populate(m: BoardMember | null): void {
    this.form.reset({
      householdId: m?.householdId ?? null,
      roleType: m?.roleType ?? '',
      roleName: m?.roleName ?? '',
    });
  }

  protected savedMessage(created: boolean): string {
    const name = this.householdName();
    return this.translate.instant(
      created
        ? 'nongNghiep.managementBoards.toast.created'
        : 'nongNghiep.managementBoards.toast.updated',
      { name },
    ) as string;
  }

  private householdName(): string {
    const own = this.editing();
    if (own) return own.householdName;
    const id = this.form.controls.householdId.value;
    return this.householdOptions().find((o) => o.key === id)?.label ?? '';
  }

  private value(): Parameters<typeof toBoardPayload>[0] {
    const v = this.form.getRawValue();
    return {
      productionGroupId: this.groupId,
      householdId: v.householdId ?? '',
      roleType: v.roleType,
      roleName: v.roleName,
    };
  }

  /** Nông hộ gán được vào ban quản lý của nhóm (card §4): một lời gọi, tối đa 50, máy chủ đã loại hộ có vai trò. */
  private loadCandidates(): void {
    this._optionsLoading.set(true);
    this.service
      .householdCandidates(this.groupId)
      .pipe(catchError(() => of(NO_ITEMS)))
      .subscribe((items) => {
        this.candidates.set(items);
        this._optionsLoading.set(false);
      });
  }
}
