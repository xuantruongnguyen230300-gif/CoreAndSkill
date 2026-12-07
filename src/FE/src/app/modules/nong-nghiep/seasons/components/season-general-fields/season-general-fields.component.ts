import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { SEASON_MAX } from '../../models/season.model';
import { SEASON_FIELD_ID, type SeasonFormStore } from '../../state/season-form.store';

/**
 * Hai phần đầu của form mùa vụ (spec màn 55): *Thông tin chung* (Nhóm sản xuất, Tên, Lĩnh vực và Loài chỉ đọc theo nhóm, Giống,
 * Khu vực, Loại thời vụ, Sản phẩm chính) và *Quy trình và tiêu chuẩn* (Quy trình, Tiêu chuẩn chỉ đọc theo quy trình, Quy định).
 * Ô phụ thuộc khoá kèm hướng dẫn tới khi chọn nhóm (K7). Tách khỏi trang để mỗi tệp vừa ngưỡng; ô nhập vẫn thuộc form của
 * `SeasonFormStore` (`[formGroup]` trỏ cùng một nhóm điều khiển).
 */
@Component({
  selector: 'app-season-general-fields',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreCombobox,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './season-general-fields.component.html',
})
export class SeasonGeneralFieldsComponent {
  readonly store = input.required<SeasonFormStore>();
  /** Hiện phần nào: `general` hay `process` (form ghép hai `ObjectPageSection` từ cùng một component). */
  readonly part = input.required<'general' | 'process'>();
  protected readonly ids = SEASON_FIELD_ID;
  protected readonly max = SEASON_MAX;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  private readonly translate = inject(TranslateService);

  /** Hướng dẫn của ô phụ thuộc khi chưa chọn nhóm: "Chọn nhóm sản xuất trước." (K7). */
  protected chooseGroupFirst(): string {
    return this.translate.instant('nongNghiep.chung.chon.chonTruoc', {
      truongCha: (
        this.translate.instant('nongNghiep.seasons.form.field.group') as string
      ).toLowerCase(),
    }) as string;
  }
}
