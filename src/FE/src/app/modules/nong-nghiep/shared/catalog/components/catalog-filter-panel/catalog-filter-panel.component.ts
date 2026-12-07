import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreCheckbox,
  CoreCheckboxGroup,
} from '../../../../../../shared/components/checkbox/public-api';
import {
  CoreCombobox,
  type CoreComboboxOption,
} from '../../../../../../shared/components/combobox/public-api';
import { CoreFormField } from '../../../../../../shared/components/form-field/public-api';
import {
  ACTIVE_LABEL,
  ACTIVE_VALUES,
  type CatalogFilters,
  SOURCE_LABEL,
  SOURCE_VALUES,
} from '../../models/catalog-filters.model';
import type { CatalogFilterDef } from '../../models/catalog-screen.model';

/**
 * Thân panel lọc của màn danh mục (spec màn 44, K1): hai nhóm ô tick dùng chung — Nguồn dữ liệu, Trạng thái, chọn nhiều và
 * HOẶC trong cùng tiêu chí — cộng các bộ lọc theo dữ liệu của màn (`Combobox`; ô con `disabled` tới khi chọn ô cha, K7).
 * Chân panel (Xoá hết, Huỷ, Áp dụng) là của `Filter`. Dumb: nhận bản nháp, phát từng lần đổi.
 */
@Component({
  selector: 'app-catalog-filter-panel',
  imports: [TranslatePipe, CoreCheckbox, CoreCheckboxGroup, CoreCombobox, CoreFormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalog-filter-panel.component.html',
  styleUrl: './catalog-filter-panel.component.scss',
})
export class CatalogFilterPanelComponent {
  /** Bản nháp đang sửa. */
  readonly draft = input.required<CatalogFilters>();
  /** Có hai bộ lọc chung Nguồn dữ liệu (màn nào cũng có ở Pha 1) và Trạng thái. */
  readonly defs = input<readonly CatalogFilterDef[]>([]);
  /** `false` ở màn khuôn rút gọn (doanh nghiệp vật tư): không nhóm ô tick *Nguồn dữ liệu*. */
  readonly showSource = input(true);
  /** Danh sách của từng bộ lọc theo dữ liệu, theo khoá bộ lọc. */
  readonly options = input<Partial<Record<string, readonly CoreComboboxOption[]>>>({});

  readonly filterToggle = output<{
    readonly key: 'source' | 'isActive';
    readonly value: string;
    readonly on: boolean;
  }>();
  readonly lookupChange = output<{ readonly key: string; readonly value: string | null }>();

  protected readonly sources = SOURCE_VALUES.map((value) => ({
    value,
    labelKey: SOURCE_LABEL[value],
  }));
  protected readonly actives = ACTIVE_VALUES.map((value) => ({
    value,
    labelKey: ACTIVE_LABEL[value],
  }));

  protected listOf(key: 'source' | 'isActive'): readonly string[] {
    return this.draft()[key] as readonly string[];
  }

  protected valueOf(key: string): string | null {
    const v = String(this.draft()[key] ?? '');
    return v === '' ? null : v;
  }

  /** Ô con khoá khi ô cha chưa có giá trị. */
  protected locked(def: CatalogFilterDef): boolean {
    return def.parentKey !== undefined && this.valueOf(def.parentKey) === null;
  }
}
