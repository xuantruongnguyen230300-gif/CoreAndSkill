import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreCheckbox,
  CoreCheckboxGroup,
} from '../../../../../shared/components/checkbox/public-api';
import {
  CoreCombobox,
  type CoreComboboxOption,
} from '../../../../../shared/components/combobox/public-api';
import {
  CoreDateRangePicker,
  type CoreDateRange,
} from '../../../../../shared/components/date-picker/public-api';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { type ListFilterDef, RANGE_KEYS } from '../../state/list-filter.state';

/**
 * Nội dung panel `core-filter` của danh sách: mỗi tiêu chí một ô — chọn một giá trị (mặc định), nhóm ô đánh dấu (`multi`, các
 * giá trị nối dấu phẩy) hay một ô khoảng ngày (`dateRange`, spec màn 52 C4: một `FormField` có nhãn thật, luôn `dd/MM/yyyy`; đầu
 * đến trước đầu từ thì ô đổi chỗ hai đầu). Component dumb (ADR-0049 điều 4): nhận bản nháp và lựa chọn qua `input()`, phát
 * `valueChange` hay `rangeChange` — store là chủ.
 */
@Component({
  selector: 'app-list-filter-panel',
  imports: [
    TranslatePipe,
    CoreCheckbox,
    CoreCheckboxGroup,
    CoreCombobox,
    CoreDateRangePicker,
    CoreFormField,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="list-filter-panel">
      @for (def of defs(); track def.key) {
        @switch (def.kind ?? 'select') {
          @case ('dateRange') {
            <core-form-field [label]="def.labelKey | translate">
              <core-date-range-picker
                [value]="range(def)"
                (valueChange)="onRange(def.key, $event)"
              />
            </core-form-field>
          }
          @case ('multi') {
            <core-checkbox-group [label]="def.labelKey | translate">
              @for (option of options()[def.key] ?? []; track option.key) {
                <core-checkbox
                  [label]="option.label"
                  [checked]="isChecked(def.key, option.key)"
                  (checkedChange)="toggle(def.key, option.key, $event)"
                />
              }
            </core-checkbox-group>
          }
          @default {
            <core-form-field [label]="def.labelKey | translate">
              <core-combobox
                searchMode="local"
                clearable
                [options]="options()[def.key] ?? []"
                [value]="draft()[def.key] || null"
                (valueChange)="valueChange.emit({ key: def.key, value: $event })"
              />
            </core-form-field>
          }
        }
      }
    </div>
  `,
  styleUrl: './list-filter-panel.component.scss',
})
export class ListFilterPanelComponent {
  readonly defs = input.required<readonly ListFilterDef[]>();
  readonly draft = input.required<Readonly<Record<string, string>>>();
  readonly options =
    input.required<Readonly<Record<string, readonly CoreComboboxOption[] | undefined>>>();
  readonly valueChange = output<{ readonly key: string; readonly value: string | null }>();
  /** Khoảng ngày của ô `dateRange`: `from`, `to` là `yyyy-MM-dd` hay `null` khi xoá ô. */
  readonly rangeChange = output<{
    readonly key: string;
    readonly from: string | null;
    readonly to: string | null;
  }>();

  /** Giá trị của ô khoảng ngày; chỉ hiện khi có CẢ hai đầu (một đầu — từ địa chỉ liên kết — ô để trống, chip vẫn nêu). */
  protected range(def: ListFilterDef): CoreDateRange | null {
    const d = this.draft();
    const [fromKey, toKey] = def.rangeKeys ?? RANGE_KEYS;
    const from = d[fromKey];
    const to = d[toKey];
    return from && to ? { start: from, end: to } : null;
  }

  protected onRange(key: string, value: CoreDateRange | null): void {
    this.rangeChange.emit({ key, from: value?.start ?? null, to: value?.end ?? null });
  }

  protected isChecked(key: string, option: string): boolean {
    return (this.draft()[key] ?? '').split(',').includes(option);
  }

  protected toggle(key: string, option: string, on: boolean): void {
    const current = (this.draft()[key] ?? '').split(',').filter((v) => v !== '' && v !== option);
    const next = on ? [...current, option] : current;
    this.valueChange.emit({ key, value: next.length > 0 ? next.join(',') : null });
  }
}
