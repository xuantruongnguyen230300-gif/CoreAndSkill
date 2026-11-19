import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { CoreButton } from '../../button/public-api';
import { CoreCheckbox } from '../../checkbox/public-api';
import { CoreDialogLayout } from '../../dialog/public-api';
import { CoreFormField, CoreInput } from '../../form-field/public-api';
import { type DialogData, NAME_MAX } from './view-manager-texts';

/** "Lưu thành chế độ xem mới…": name (required, unique) + "Đặt làm mặc định". Closes with the saved name. */
@Component({
  selector: 'core-view-save-dialog',
  imports: [CoreButton, CoreCheckbox, CoreDialogLayout, CoreFormField, CoreInput],
  template: `
    <core-dialog-layout [title]="l.saveTitle" [description]="l.saveDescription">
      <form
        id="core-view-save-form"
        class="core-view-dialog__form"
        novalidate
        (submit)="submit($event)"
      >
        <core-form-field [label]="l.nameLabel" [hint]="l.nameHint" [error]="error()" required>
          <input
            coreInput
            type="text"
            autocomplete="off"
            [attr.maxlength]="max"
            [value]="name()"
            (input)="setName($event)"
          />
        </core-form-field>
        <core-checkbox [label]="l.makeDefault" [(checked)]="makeDefault" />
      </form>
      <ng-container ngProjectAs="[coreDialogFooter]">
        <button coreButton type="button" (click)="ref.close()">{{ l.cancel }}</button>
        <button
          coreButton
          variant="primary"
          type="submit"
          form="core-view-save-form"
          [loading]="busy()"
        >
          {{ l.confirm }}
        </button>
      </ng-container>
    </core-dialog-layout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoreViewSaveDialog {
  protected readonly ref = inject<DialogRef<string>>(DialogRef);
  private readonly data = inject<DialogData>(DIALOG_DATA);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  protected readonly l = this.data.texts;
  protected readonly max = NAME_MAX;
  protected readonly name = signal('');
  protected readonly makeDefault = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);

  protected setName(event: Event) {
    this.name.set((event.target as HTMLInputElement).value);
    if (this.error()) this.error.set(null);
  }

  protected async submit(event: Event) {
    event.preventDefault();
    const name = this.name().trim();
    const problem = !name
      ? this.l.nameRequired
      : this.data.views.nameTaken(name)
        ? this.l.nameTaken
        : null;
    if (problem) {
      this.error.set(problem);
      // aria-invalid and the message render first, then focus the field.
      afterNextRender(
        () => this.host.querySelector<HTMLInputElement>('input[coreInput]')?.focus(),
        { injector: this.injector },
      );
      return;
    }
    this.busy.set(true);
    try {
      await this.data.views.saveAs(name, { makeDefault: this.makeDefault() });
      this.ref.close(name);
    } catch {
      this.busy.set(false);
      this.error.set(this.l.failed);
    }
  }
}
