import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreGrid, CoreSpan } from '../../../../../shared/components/layout/public-api';
import { CoreTable, CoreTableScroll } from '../../../../../shared/components/table/public-api';
import { CoreTag, type CoreTone } from '../../../../../shared/components/tag/public-api';
import type { CarryOutcome } from '../../models/opening-stock.model';
import type { CarryForwardStore } from '../../state/carry-forward.store';

const OUTCOME_TAG: Readonly<Record<CarryOutcome, { tone: CoreTone; key: string }>> = {
  done: { tone: 'success', key: 'carry.outcome.done' },
  alreadyDone: { tone: 'none', key: 'carry.outcome.alreadyDone' },
  failed: { tone: 'danger', key: 'carry.outcome.failed' },
};

/**
 * Hộp Kết chuyển kho (spec màn 63, mục *Hộp Kết chuyển kho*): `Dialog` `md` mở trên danh sách, hai trạng thái nội dung — nhập
 * (Từ năm, Đến năm tự điền, khối *Trạng thái dữ liệu* một vùng `role="status"`, chữ hậu quả) rồi kết quả (bảng theo kho). Bấm nền
 * không đóng; đang gửi thì [Huỷ] khoá. Component dumb (ADR-0049 điều 4): đọc `CarryForwardStore` qua `input()`.
 */
@Component({
  selector: 'app-carry-forward-dialog',
  imports: [
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
    CoreTable,
    CoreTableScroll,
    CoreTag,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let s = store();
    <core-dialog
      [open]="s.open()"
      size="md"
      [title]="
        s.stage() === 'result'
          ? (k('carry.resultTitle')
            | translate: { from: s.fromYear(), to: s.toYear() })
          : (k('carry.title') | translate)
      "
      [loading]="s.busy()"
      [loadingBlocksClose]="true"
      (closed)="s.close()"
    >
      @if (s.stage() === 'input') {
        <p class="carry__text">
          {{ k('carry.description') | translate }}
        </p>
        @if (s.error(); as message) {
          <core-alert tone="danger">{{ message }}</core-alert>
        }
        <core-grid gap="lg">
          <core-form-field
            required
            [coreSpan]="6"
            [label]="k('carry.field.fromYear') | translate"
            [error]="s.yearError()"
          >
            <select
              coreInput
              id="carry-from-year"
              [value]="s.fromYear()"
              (change)="s.setFromYear($any($event.target).value)"
            >
              @for (y of s.years; track y) {
                <option [value]="y" [selected]="y === s.fromYear()">{{ y }}</option>
              }
            </select>
          </core-form-field>
          <core-form-field
            readonly
            [coreSpan]="6"
            [label]="k('carry.field.toYear') | translate"
          >
            <input coreInput readonly tabindex="-1" id="carry-to-year" [value]="s.toYear()" />
          </core-form-field>
        </core-grid>

        <div class="carry__status" role="status" aria-live="polite">
          <strong>{{ k('carry.status.title') | translate }}</strong>
          @if (s.counting()) {
            <span>{{ k('carry.status.counting') | translate }}</span>
          } @else if (s.countError(); as countError) {
            <core-alert tone="danger">
              {{ countError }}
              <button
                coreAlertActions
                coreButton
                variant="secondary"
                size="sm"
                type="button"
                (click)="s.retryCount()"
              >
                {{ 'chung.thuLai' | translate }}
              </button>
            </core-alert>
          } @else if (s.preview(); as p) {
            <span>{{
              k('carry.status.eligible')
                | translate: { count: p.eligibleCount }
            }}</span>
            <span>{{
              k('carry.status.ineligible')
                | translate: { count: p.ineligibleCount }
            }}</span>
            @if (p.eligibleCount === 0) {
              <span id="carry-none">{{
                k('carry.status.none')
                  | translate: { from: s.fromYear() }
              }}</span>
            }
          }
        </div>

        <p class="carry__text">
          {{
            k('carry.consequence')
              | translate: { from: s.fromYear(), to: s.toYear() }
          }}
        </p>
      } @else if (s.stage() === 'result') {
        @if (s.result(); as r) {
          <core-table-scroll [label]="k('carry.resultTitle') | translate: { from: s.fromYear(), to: s.toYear() }">
            <table coreTable>
              <caption class="core-visually-hidden">
                {{
                  k('carry.resultTitle')
                    | translate: { from: s.fromYear(), to: s.toYear() }
                }}
              </caption>
              <thead>
                <tr>
                  <th scope="col">
                    {{ k('carry.column.warehouse') | translate }}
                  </th>
                  <th scope="col">
                    {{ k('carry.column.result') | translate }}
                  </th>
                </tr>
              </thead>
              <tbody>
                @for (row of r.results; track row.warehouseId) {
                  <tr>
                    <th scope="row">{{ row.warehouseCode }}</th>
                    <td>
                      <core-tag [tone]="tag(row.outcome).tone">{{
                        k(tag(row.outcome).key) | translate
                      }}</core-tag>
                      @if (row.outcome === 'failed') {
                        <div class="carry__reason">
                          {{ s.failureText(row.errorCode, row.messageParams) }}
                        </div>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </core-table-scroll>
        }
      }
      <ng-container ngProjectAs="[coreDialogFooter]">
        @if (s.stage() === 'result') {
          <button coreButton variant="primary" type="button" (click)="s.close()">
            {{ 'chung.dong' | translate }}
          </button>
        } @else {
          <button coreButton type="button" [disabled]="s.busy()" (click)="s.close()">
            {{ 'chung.huy' | translate }}
          </button>
          <button
            coreButton
            variant="primary"
            type="button"
            [loading]="s.busy()"
            [disabled]="!s.canConfirm()"
            [attr.aria-describedby]="s.preview()?.eligibleCount === 0 ? 'carry-none' : null"
            (click)="s.confirm()"
          >
            {{ k('carry.confirm') | translate }}
          </button>
        }
      </ng-container>
    </core-dialog>
  `,
  styles: `
    :host {
      display: contents;
    }
    .carry__text {
      margin: 0 0 var(--core-space-gap-lg);
      color: var(--core-color-text-default);
    }
    .carry__status {
      display: flex;
      flex-direction: column;
      gap: var(--core-space-gap-sm);
      margin: var(--core-space-gap-lg) 0;
    }
    .carry__reason {
      margin-block-start: var(--core-space-gap-xs);
      color: var(--core-color-text-subtle);
    }
  `,
})
export class CarryForwardDialogComponent {
  readonly store = input.required<CarryForwardStore>();

  /** Khoá dịch của tài nguyên đang dùng hộp. */
  protected k(path: string): string {
    return `nongNghiep.${this.store().i18n}.${path}`;
  }

  protected tag(outcome: CarryOutcome): { tone: CoreTone; key: string } {
    return OUTCOME_TAG[outcome];
  }
}
