import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  booleanAttribute,
  TemplateRef,
  afterNextRender,
  computed,
  contentChild,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import type { AbstractControl, FormArray } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { switchMap } from 'rxjs';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';

/** Ngữ cảnh của mẫu dòng: `let-row` là control của dòng, `let-index="index"` là chỉ số từ 0. */
export interface RepeatRowContext {
  readonly $implicit: AbstractControl;
  readonly index: number;
}

/**
 * Khối dòng lặp tạm ghép (spec màn 44, K5) — chưa có component lưới sửa tại chỗ (`EditableGrid` đã rút). Một `<fieldset>`
 * (`legend` là tên khối) chứa danh sách `<ul>`; mỗi dòng là `<li role="group">` mang các ô của form (mẫu do màn truyền, nhãn
 * thật ở mỗi dòng) và một nút chỉ-icon Xoá. Dưới danh sách là nút "Thêm dòng". Thêm dòng đưa focus vào ô đầu của dòng mới;
 * xoá dòng đưa focus vào ô đầu của dòng kế (hết dòng thì về nút Thêm) và đọc lên "Đã xoá dòng n". 0 dòng hiện chữ phụ,
 * không `EmptyState`. Component dumb: KHÔNG biết hình dạng dòng — màn nghe `addRequested`, `removeRequested` rồi tự đẩy hay
 * gỡ phần tử của `FormArray`. 🚧 Mức tối thiểu ở `nong-nghiep/shared/`; chưa nâng lên Core (chờ người dùng quyết).
 *
 * Dùng: `<app-repeat-rows [array]="form.controls.stages" [legend]="…" [rowName]="…" (addRequested)="…" (removeRequested)="…">
 * <ng-template let-row let-i="index"> …ô của dòng… </ng-template></app-repeat-rows>`.
 */
@Component({
  selector: 'app-repeat-rows',
  imports: [NgTemplateOutlet, TranslatePipe, CoreButton, CoreIcon, CoreTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './repeat-rows.component.html',
  styleUrl: './repeat-rows.component.scss',
})
export class RepeatRowsComponent {
  /** Mảng dòng của form — dòng thêm hay gỡ ở đâu (kể cả nạp lúc Sửa) cũng vẽ lại. */
  readonly array = input.required<FormArray>();
  /** Tên khối đã dịch — `legend` và phần đầu của tên mỗi dòng ("Giai đoạn sinh trưởng"). */
  readonly legend = input.required<string>();
  /** Tên một dòng dùng trong tên truy cập — mặc định là `legend`. */
  readonly rowName = input<string>();
  /** Nhãn nút thêm dòng đã dịch — mặc định "Thêm dòng". */
  readonly addLabel = input<string>();
  /** Không thêm, không xoá dòng (phiếu xuất cấp phát sinh từ yêu cầu — số dòng cố định): ẩn nút Thêm dòng và nút xoá. */
  readonly readonlyRows = input(false, { transform: booleanAttribute });
  readonly addRequested = output<void>();
  /** Chỉ số (từ 0) của dòng người dùng muốn xoá. */
  readonly removeRequested = output<number>();

  protected readonly rowTemplate = contentChild.required(TemplateRef<RepeatRowContext>);

  private readonly translate = inject(TranslateService);
  private readonly injector = inject(Injector);
  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly tick = signal(0);
  private readonly _announcement = signal('');

  protected readonly controls = computed(() => {
    this.tick();
    return this.array().controls.slice();
  });
  protected readonly announcement = this._announcement.asReadonly();
  protected readonly name = computed(() => this.rowName() ?? this.legend());

  constructor() {
    // Mọi lần mảng đổi (thêm, gỡ, nạp) là một lần vẽ lại, kể cả khi lệnh không bắt nguồn từ chính khối.
    toObservable(this.array)
      .pipe(
        switchMap((a) => a.events),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.tick.update((n) => n + 1));
  }

  protected add(): void {
    this.addRequested.emit();
    afterNextRender(() => this.focusRow(this.array().length - 1), { injector: this.injector });
  }

  protected remove(index: number): void {
    this.removeRequested.emit(index);
    this._announcement.set(
      this.translate.instant('nongNghiep.chung.dongLap.daXoa', { n: index + 1 }) as string,
    );
    afterNextRender(
      () => {
        const count = this.array().length;
        if (count === 0)
          this.root().nativeElement.querySelector<HTMLElement>('[data-role="add-row"]')?.focus();
        else this.focusRow(Math.min(index, count - 1));
      },
      { injector: this.injector },
    );
  }

  /** Ô nhập đầu tiên còn dùng được của dòng thứ `index`. */
  private focusRow(index: number): void {
    const rows = this.root().nativeElement.querySelectorAll<HTMLElement>('[data-role="row"]');
    rows
      .item(index)
      ?.querySelector<HTMLElement>(
        'input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])',
      )
      ?.focus();
  }
}
