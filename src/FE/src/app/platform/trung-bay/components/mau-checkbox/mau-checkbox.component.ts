import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { CoreCheckboxGroup } from '../../../../shared/components/checkbox/public-api';
import { CoreCheckbox } from '../../../../shared/components/checkbox/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Checkbox.md — `core-checkbox` và `core-checkbox-group`. */
@Component({
  selector: 'app-mau-checkbox',
  imports: [
    CoreCheckbox,
    CoreCheckboxGroup,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-checkbox.component.html',
})
export class MauCheckboxComponent {
  /** Ô tương tác thật — bấm thì đổi. */
  protected readonly daChon = signal(true);
  /** Ba ô con của mẫu "chọn tất cả": ô cha hỗn hợp khi chọn một phần. */
  protected readonly con = signal([true, false, false]);
  protected readonly soDaChon = computed(() => this.con().filter(Boolean).length);
  protected readonly tatCa = computed(() => this.soDaChon() === this.con().length);
  protected readonly motPhan = computed(() => this.soDaChon() > 0 && !this.tatCa());

  protected chonTatCa(chon: boolean): void {
    this.con.set(this.con().map(() => chon));
  }

  protected chonCon(chi: number, chon: boolean): void {
    this.con.update((ds) => ds.map((v, i) => (i === chi ? chon : v)));
  }
}
