import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { TIEN_TO_DOI_TUONG, TIEN_TO_THAO_TAC, nhanHoacMa } from '../../models/nhan-nhat-ky';
import type { ChiTietNhatKy } from '../../models/nhat-ky.model';

/**
 * Thân phần "Thông tin" của trang chi tiết nhật ký (Design/Screens/13-nhat-ky-hoat-dong.md §Chi tiết): `Descriptions`
 * chỉ đọc, chín mục. `chiTiet` là `null` lúc đang tải lần đầu → nhãn thật, giá trị trống dưới lớp phủ bận của trang.
 * Component dumb.
 */
@Component({
  selector: 'app-the-thong-tin-nhat-ky',
  standalone: true,
  imports: [
    TranslatePipe,
    CoreDescriptions,
    CoreDescription,
    CoreTag,
    DisplayDatePipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './the-thong-tin-nhat-ky.component.html',
})
export class TheThongTinNhatKyComponent {
  private readonly translate = inject(TranslateService);

  readonly chiTiet = input.required<ChiTietNhatKy | null>();

  /** Chín nhãn hiện lúc đang tải — cùng khoá với lúc đã có dữ liệu. */
  protected readonly nhanKhiTai: readonly string[] = [
    'nhatKy.cot.thoiDiem',
    'nhatKy.cot.nguoiLam',
    'nhatKy.cot.thaoTac',
    'nhatKy.chiTiet.maThaoTac',
    'nhatKy.chiTiet.loaiDoiTuong',
    'nhatKy.cot.doiTuong',
    'nhatKy.chiTiet.maDoiTuong',
    'nhatKy.chiTiet.diaChiIp',
    'nhatKy.chiTiet.maTruyVet',
  ];

  protected nhanThaoTac(ma: string): string {
    return nhanHoacMa(this.translate, TIEN_TO_THAO_TAC, ma);
  }

  protected nhanDoiTuong(loai: string): string {
    return nhanHoacMa(this.translate, TIEN_TO_DOI_TUONG, loai);
  }
}
