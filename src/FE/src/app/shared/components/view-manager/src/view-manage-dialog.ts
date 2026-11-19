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
import { CoreTooltip } from '../../tooltip/public-api';
import { CoreDialogLayout } from '../../dialog/public-api';
import { CoreFormField, CoreInput } from '../../form-field/public-api';
import { CoreIcon } from '../../icon/public-api';
import { CoreTable } from '../../table/public-api';
import { CoreTag } from '../../tag/public-api';
import { type DialogData, NAME_MAX, fill } from './view-manager-texts';

interface ManageRow {
  id: string;
  name: string;
  standard: boolean;
}

/** "Quản lý chế độ xem…": rename, delete, choose the default. Nothing changes until "Lưu"; "Huỷ" undoes it all. */
@Component({
  selector: 'core-view-manage-dialog',
  imports: [
    CoreButton,
    CoreDialogLayout,
    CoreFormField,
    CoreIcon,
    CoreInput,
    CoreTable,
    CoreTag,
    CoreTooltip,
  ],
  template: `
    <core-dialog-layout [title]="l.manageTitle" [description]="l.manageDescription">
      @if (failure()) {
        <p class="core-view-dialog__failure" role="alert">{{ failure() }}</p>
      }
      <table coreTable class="core-view-dialog__table">
        <caption class="core-visually-hidden">
          {{
            l.manageCaption
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col" class="core-view-dialog__default">{{ l.columnDefault }}</th>
            <th scope="col">{{ l.columnName }}</th>
            <th scope="col">
              <span class="core-visually-hidden">{{ l.columnActions }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          @for (r of rows(); track r.id) {
            <tr [attr.data-id]="r.id">
              <td class="core-view-dialog__default">
                <input
                  type="radio"
                  name="core-view-default"
                  class="core-view-dialog__radio"
                  [checked]="r.id === defaultId()"
                  [attr.aria-label]="label(l.setDefault, r)"
                  (change)="defaultId.set(r.id)"
                />
              </td>
              <th scope="row" class="core-view-dialog__name">
                @if (r.standard) {
                  <span class="core-view-dialog__standard"
                    >{{ r.name }} <core-tag>{{ l.standardTag }}</core-tag></span
                  >
                } @else {
                  <core-form-field
                    size="sm"
                    hideLabel
                    [label]="label(l.rename, r)"
                    [error]="errors()[r.id] || null"
                  >
                    <input
                      coreInput
                      type="text"
                      autocomplete="off"
                      [attr.maxlength]="max"
                      [value]="r.name"
                      (input)="rename(r.id, $event)"
                    />
                  </core-form-field>
                }
              </th>
              <td class="core-view-dialog__actions">
                @if (!r.standard) {
                  <button
                    coreIconButton
                    variant="ghost"
                    size="sm"
                    type="button"
                    data-remove
                    [attr.aria-label]="label(l.remove, r)"
                    [coreTooltip]="label(l.remove, r)"
                    (click)="remove(r.id)"
                  >
                    <core-icon name="delete" />
                  </button>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
      <ng-container ngProjectAs="[coreDialogFooter]">
        <button coreButton type="button" (click)="ref.close()">{{ l.cancel }}</button>
        <button coreButton variant="primary" type="button" [loading]="busy()" (click)="submit()">
          {{ l.confirm }}
        </button>
      </ng-container>
    </core-dialog-layout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoreViewManageDialog {
  protected readonly ref = inject<DialogRef<boolean>>(DialogRef);
  private readonly data = inject<DialogData>(DIALOG_DATA);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  protected readonly l = this.data.texts;
  protected readonly max = NAME_MAX;
  protected readonly rows = signal<ManageRow[]>(
    this.data.views.views().map((v) => ({ id: v.id, name: v.name, standard: !!v.standard })),
  );
  protected readonly defaultId = signal<string>(this.data.views.defaultId());
  protected readonly errors = signal<Record<string, string>>({});
  protected readonly busy = signal(false);
  protected readonly failure = signal<string | null>(null);
  private readonly removed: string[] = [];

  protected label(text: string, r: ManageRow) {
    return fill(text, r.name || '…');
  }

  protected rename(id: string, event: Event) {
    const name = (event.target as HTMLInputElement).value;
    this.rows.update((rows) => rows.map((r) => (r.id === id ? { ...r, name } : r)));
    if (this.errors()[id])
      this.errors.update((e) => Object.fromEntries(Object.entries(e).filter(([k]) => k !== id)));
  }

  protected remove(id: string) {
    const rows = this.rows();
    // Position among the user's rows (standard rows come first and have no delete button).
    const position = rows.filter((r) => !r.standard).findIndex((r) => r.id === id);
    this.removed.push(id);
    this.rows.set(rows.filter((r) => r.id !== id));
    if (this.defaultId() === id) this.defaultId.set(rows[0].id);
    // The button that had focus is gone: continue on the next row's delete button, else the default radio.
    afterNextRender(
      () => {
        const buttons = [...this.host.querySelectorAll<HTMLElement>('button[data-remove]')];
        (
          buttons[Math.min(position, buttons.length - 1)] ??
          this.host.querySelector<HTMLElement>('input[type="radio"]:checked')
        )?.focus();
      },
      { injector: this.injector },
    );
  }

  protected async submit() {
    const rows = this.rows();
    const errors: Record<string, string> = {};
    for (const r of rows.filter((x) => !x.standard)) {
      const n = r.name.trim().toLocaleLowerCase('vi');
      if (!n) errors[r.id] = this.l.nameRequired;
      else if (rows.some((o) => o.id !== r.id && o.name.trim().toLocaleLowerCase('vi') === n))
        errors[r.id] = this.l.nameTaken;
    }
    this.errors.set(errors);
    const first = Object.keys(errors)[0];
    if (first) {
      afterNextRender(
        () =>
          this.host
            .querySelector<HTMLInputElement>(`tr[data-id="${CSS.escape(first)}"] input[coreInput]`)
            ?.focus(),
        { injector: this.injector },
      );
      return;
    }
    this.busy.set(true);
    try {
      await this.data.views.manage({
        names: Object.fromEntries(rows.filter((r) => !r.standard).map((r) => [r.id, r.name])),
        removed: this.removed,
        defaultId: this.defaultId(),
      });
      this.ref.close(true);
    } catch {
      this.busy.set(false);
      this.failure.set(this.l.failed);
    }
  }
}
