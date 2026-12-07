import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { type Observable, catchError, map, of, switchMap, tap, throwError } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import type { BangMaGocVaoO } from '../../../../shared/forms/apply-form-failure';
import { textRequired, ruleErrorText } from '../../shared/state/form-rules';
import { type DialogHooks, RecordDialogStore } from '../../shared/state/record-dialog.store';
import {
  type NoticeRecipientType,
  type RecipientOption,
  SYSTEM_NOTICE_ERROR,
  SYSTEM_NOTICE_MAX,
  type SystemNotice,
} from '../models/system-notice.model';
import { toNoticePayload } from '../services/system-notices.mapper';
import { SystemNoticesService } from '../services/system-notices.service';

/** `id` của các ô — để focus ô lỗi. Ô nhập thô mang `id` TĨNH trong template (xem `focus-field.ts`). */
export const NOTICE_FIELD_ID = {
  code: 'notice-form-code',
  title: 'notice-form-title',
  content: 'notice-form-content',
  recipientType: 'notice-form-recipient-type',
  roleIds: 'notice-form-roles',
  userIds: 'notice-form-users',
} as const;

const NO_OPTIONS: readonly RecipientOption[] = [];

/**
 * Hộp soạn / gửi thông báo hệ thống (spec màn 77, mục *Hộp soạn / gửi / xem thông báo*): `Dialog` `lg`, hai cột. Chân: [Huỷ],
 * [Lưu nháp] và [Gửi…] (chỉ khi có quyền Gửi). Đổi *Đối tượng nhận* thì xoá lựa chọn của kiểu cũ và đọc lên. [Gửi…] từ hộp là
 * "lưu rồi gửi" trong cùng thao tác sau một hộp xác nhận; lưu hỏng thì không gửi. Gửi hỏng sau khi đã lưu: hộp chuyển sang
 * Sửa bản vừa lưu (tải lại để có `version` mới), KHÔNG tạo bản trùng; không người nhận → hộp thông báo, hộp soạn ở lại;
 * đã gửi rồi → hộp thông báo, rồi tải lại. Thông báo ĐÃ GỬI chỉ đổi được Hoạt động (các ô còn lại chỉ đọc). Cấp ở
 * `providers` của nơi dùng (ADR-0049).
 */
@Injectable()
export class SystemNoticeFormStore extends RecordDialogStore<SystemNotice> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(SystemNoticesService);
  private readonly dialogs = inject(DialogService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = SYSTEM_NOTICE_ERROR.notFound;
  protected readonly stateCodes = [] as const;

  private readonly version = signal(0);
  /** Khai TRƯỚC `form`: bộ kiểm "≥ 1 người nhận" đọc kiểu đang chọn ngay lúc dựng control. */
  private readonly type = signal<NoticeRecipientType>('all');

  readonly form = this.fb.group({
    code: this.fb.control('', [textRequired, Validators.maxLength(SYSTEM_NOTICE_MAX.code)]),
    title: this.fb.control('', [textRequired, Validators.maxLength(SYSTEM_NOTICE_MAX.title)]),
    content: this.fb.control('', [textRequired, Validators.maxLength(SYSTEM_NOTICE_MAX.content)]),
    recipientType: this.fb.control<NoticeRecipientType>('all'),
    roleIds: this.fb.control<string[]>([], [(c) => this.needsSome(c.value as string[], 'role')]),
    userIds: this.fb.control<string[]>([], [(c) => this.needsSome(c.value as string[], 'user')]),
    isActive: this.fb.control(true),
  });
  readonly max = SYSTEM_NOTICE_MAX;
  readonly ids = NOTICE_FIELD_ID;

  /** Gửi ngay sau khi lưu: [Gửi…] đã được xác nhận. */
  private pendingSend = false;
  private readonly _confirmSend = signal(false);
  /** Hộp xác nhận Gửi đang mở (mức `warning`, spec màn 77 + C6). */
  readonly confirmSend = this._confirmSend.asReadonly();
  private readonly _notice = signal<string | null>(null);
  /** Câu đọc lên khi đổi đối tượng nhận xoá lựa chọn cũ. */
  readonly notice = this._notice.asReadonly();
  private readonly _opening = signal<string | null>(null);
  /** `id` dòng đang đọc chi tiết trước khi hộp Sửa mở (nút `edit` của dòng `loading`). */
  readonly opening = this._opening.asReadonly();

  private readonly roles = signal<readonly RecipientOption[]>(NO_OPTIONS);
  private readonly users = signal<readonly RecipientOption[]>(NO_OPTIONS);
  private readonly _optionsLoading = signal(false);
  readonly optionsLoading = this._optionsLoading.asReadonly();
  private optionsLoaded = false;

  readonly recipientType = this.type.asReadonly();
  /** Đã gửi: chỉ Hoạt động đổi được (`THT-AC-03.6`). */
  readonly sentLocked = computed(() => this.editing()?.status === 'sent');
  readonly roleOptions = computed<CoreComboboxOption[]>(() =>
    this.roles().map((o) => ({ key: o.id, label: o.label })),
  );
  readonly userOptions = computed<CoreComboboxOption[]>(() =>
    this.users().map((o) => ({ key: o.id, label: o.label })),
  );
  readonly contentLength = computed(() => {
    this.version();
    return this.form.controls.content.value.length;
  });

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: Parameters<typeof ruleErrorText>[0]): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      code: text(c.code),
      title: text(c.title),
      content: text(c.content),
      roleIds: text(c.roleIds),
      userIds: text(c.userIds),
    };
  });

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((v) => v + 1);
    });
    this.form.controls.recipientType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((t) => this.onTypeChanged(t));
  }

  // ---- mở hộp ----
  openCreate(hooks: DialogHooks): void {
    this.loadOptions();
    this.openDialog(null, hooks);
  }

  /** Sửa: đọc chi tiết trước (danh sách trả `recipients` rỗng), rồi mở hộp với bản ghi đủ. */
  openEdit(row: SystemNotice, hooks: DialogHooks): void {
    if (this._opening() !== null) return;
    this._opening.set(row.id);
    this.service
      .get(row.id)
      .pipe(tap(() => this.loadOptions()))
      .subscribe({
        next: (record) => {
          this._opening.set(null);
          this.openDialog(record, hooks);
        },
        error: (err: unknown) => {
          this._opening.set(null);
          // Bản ghi không còn (CH-TB-11): hộp không mở, danh sách tải lại; lỗi khác đã có hộp lỗi của interceptor.
          if (
            err instanceof ApiFailureError &&
            err.body?.error.code === SYSTEM_NOTICE_ERROR.notFound
          ) {
            hooks.saved();
          }
        },
      });
  }

  /** [Gửi…]: kiểm đủ như [Lưu nháp] TRƯỚC khi mở hộp xác nhận (spec màn 77, *kiểm tra dữ liệu*). */
  askSend(): void {
    if (this.saving() || !this.validate()) return;
    this._confirmSend.set(true);
  }

  cancelSend(): void {
    this._confirmSend.set(false);
  }

  /** Xác nhận Gửi: lưu rồi gửi trong cùng thao tác. */
  confirmSendNow(): void {
    this._confirmSend.set(false);
    this.pendingSend = true;
    this.submit();
  }

  // ---- lệnh ----
  protected insert(): Observable<unknown> {
    const send = this.pendingSend;
    return this.service.create(toNoticePayload(this.value())).pipe(
      switchMap((res) => {
        if (!send) return of(res);
        const id = (res as { id?: string } | null)?.id ?? '';
        return this.sendThenRecover(id, res);
      }),
    );
  }

  protected replace(record: SystemNotice): Observable<unknown> {
    const send = this.pendingSend;
    return this.service
      .update(record.id, toNoticePayload(this.value(record.version)))
      .pipe(
        switchMap(() =>
          send && record.status === 'draft' ? this.sendThenRecover(record.id, null) : of(null),
        ),
      );
  }

  protected populate(record: SystemNotice | null): void {
    this.pendingSend = false;
    const type = record?.recipientType ?? 'all';
    const ids = record?.recipients.map((r) => r.id) ?? [];
    this.type.set(type);
    this._notice.set(null);
    this.form.reset(
      {
        code: record?.code ?? '',
        title: record?.title ?? '',
        content: record?.content ?? '',
        recipientType: type,
        roleIds: type === 'role' ? ids : [],
        userIds: type === 'user' ? ids : [],
        isActive: record?.active ?? true,
      },
      { emitEvent: false },
    );
    this.version.update((v) => v + 1);
  }

  protected savedMessage(created: boolean): string {
    if (this.pendingSend) {
      return this.translate.instant('nongNghiep.systemNotices.toast.sent', {
        title: this.form.controls.title.value.trim(),
      }) as string;
    }
    return this.translate.instant(
      created ? 'nongNghiep.systemNotices.toast.saved' : 'nongNghiep.systemNotices.toast.updated',
      { title: this.form.controls.title.value.trim() },
    ) as string;
  }

  /** Mã trùng gắn vào ô Mã (`CH-TB-12`); card không khai `fieldErrors` cho nó ngoài `Code`. */
  protected override rootCodeToField(): BangMaGocVaoO {
    return { [SYSTEM_NOTICE_ERROR.codeTaken]: 'code' };
  }

  protected override fail(err: unknown): void {
    this.pendingSend = false;
    const code = err instanceof ApiFailureError ? err.body?.error.code : undefined;
    const t = (key: string, p?: object): string => this.translate.instant(key, p) as string;
    if (code === SYSTEM_NOTICE_ERROR.noRecipient) {
      this.dialogs
        .notify({
          title: t('nongNghiep.systemNotices.send.title', {
            title: this.form.controls.title.value,
          }),
          message: t('nongNghiep.systemNotices.error.noRecipient'),
          tone: 'warning',
        })
        .subscribe();
      return;
    }
    if (code === SYSTEM_NOTICE_ERROR.alreadySent) {
      this.dialogs
        .notify({
          title: t('nongNghiep.systemNotices.send.title', {
            title: this.form.controls.title.value,
          }),
          message: t('nongNghiep.systemNotices.error.alreadySent'),
          tone: 'warning',
        })
        .subscribe(() => this.closeAndReload());
      return;
    }
    super.fail(err);
  }

  // ---- phụ trợ ----
  private value(version?: string): Parameters<typeof toNoticePayload>[0] {
    const v = this.form.getRawValue();
    return { ...v, ...(version === undefined ? {} : { version }) };
  }

  /**
   * Gửi sau khi đã lưu. Gửi hỏng thì bản đã lưu giữ `Nháp` nhưng có `version` mới (hay có `id` mới): đọc lại và chuyển hộp
   * sang Sửa bản đó, để lần bấm sau không tạo bản trùng, rồi ném lỗi gửi cho `fail`.
   */
  private sendThenRecover(id: string, saved: unknown): Observable<unknown> {
    return this.service.send(id).pipe(
      map(() => saved ?? null),
      catchError((sendError: unknown) =>
        this.service.get(id).pipe(
          tap((record) => this.begin(record)),
          catchError(() => of(null)),
          switchMap(() => throwError(() => sendError)),
        ),
      ),
    );
  }

  private needsSome(
    value: readonly string[],
    kind: NoticeRecipientType,
  ): { required: true } | null {
    return this.type() === kind && value.length === 0 ? { required: true } : null;
  }

  /** Đổi đối tượng nhận: xoá lựa chọn của kiểu cũ và đọc lên (K7, ô phụ thuộc). */
  private onTypeChanged(type: NoticeRecipientType): void {
    const c = this.form.controls;
    const had = c.roleIds.value.length > 0 || c.userIds.value.length > 0;
    this.type.set(type);
    c.roleIds.setValue([], { emitEvent: false });
    c.userIds.setValue([], { emitEvent: false });
    c.roleIds.updateValueAndValidity({ emitEvent: false });
    c.userIds.updateValueAndValidity({ emitEvent: false });
    this._notice.set(
      had
        ? (this.translate.instant('nongNghiep.systemNotices.form.recipientCleared') as string)
        : null,
    );
    this.version.update((v) => v + 1);
  }

  private loadOptions(): void {
    if (this.optionsLoaded) return;
    this.optionsLoaded = true;
    this._optionsLoading.set(true);
    this.service
      .roleOptions()
      .pipe(catchError(() => of(NO_OPTIONS)))
      .subscribe((xs) => this.roles.set(xs));
    this.service
      .userOptions()
      .pipe(catchError(() => of(NO_OPTIONS)))
      .subscribe((xs) => {
        this.users.set(xs);
        this._optionsLoading.set(false);
      });
  }
}
