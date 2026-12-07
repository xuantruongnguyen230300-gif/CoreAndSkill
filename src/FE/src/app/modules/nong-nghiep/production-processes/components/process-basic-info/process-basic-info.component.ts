import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
  DisplayUnitPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import type { ProductionProcess } from '../../models/production-process.model';

/**
 * Khối *Thông tin cơ bản* chỉ đọc của quy trình (spec màn 53, trang chi tiết và trang một phiên bản): `Descriptions` các ô của
 * form cộng số cấp, tổng số ngày, phiên bản đang dùng và nhóm *Thông tin hệ thống*. Giá trị trống là "—". Component dumb.
 */
@Component({
  selector: 'app-process-basic-info',
  imports: [
    TranslatePipe,
    CoreDescription,
    CoreDescriptions,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
    DisplayUnitPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './process-basic-info.component.html',
})
export class ProcessBasicInfoComponent {
  readonly process = input.required<ProductionProcess>();
  private readonly translate = inject(TranslateService);

  private unitText(code: string | null): string {
    if (code === null || code === '') return '';
    const key = `nongNghiep.chung.donVi.${code}`;
    const text = this.translate.instant(key) as string;
    return text === key ? code : text;
  }

  protected readonly baseUnitText = computed(() => this.unitText(this.process().baseUnit));
  protected readonly yieldUnitText = computed(() => this.unitText(this.process().yieldUnit));
  protected readonly regionsText = computed(() =>
    this.process()
      .provinces.map((x) => x.name)
      .join(', '),
  );
}
