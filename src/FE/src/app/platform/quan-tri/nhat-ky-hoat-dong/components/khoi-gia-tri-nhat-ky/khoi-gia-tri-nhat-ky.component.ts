import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import type { MucGiaTri } from '../../models/gia-tri-nhat-ky';

let lanDung = 0;

/**
 * Một khối giá trị — "Trước" hay "Sau" — của phần *Giá trị trước và sau* (Design/Screens/13-nhat-ky-hoat-dong.md mục
 * *Giá trị trước và sau hiện thế nào*): `Descriptions` một cột, mỗi khoá một mục; không có giá trị thì một dòng chữ phụ.
 * Tên khoá là dữ liệu, không qua khoá dịch. Component dumb.
 */
@Component({
  selector: 'app-khoi-gia-tri-nhat-ky',
  standalone: true,
  imports: [TranslatePipe, CoreDescriptions, CoreDescription, DisplayTextPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './khoi-gia-tri-nhat-ky.component.html',
  styleUrl: './khoi-gia-tri-nhat-ky.component.scss',
})
export class KhoiGiaTriNhatKyComponent {
  /** Tiêu đề khối, đã dịch. */
  readonly tieuDe = input.required<string>();
  /** `null`: không ghi — hiện `khongGhi`. */
  readonly muc = input.required<readonly MucGiaTri[] | null>();
  /** Câu "Không ghi giá trị …", đã dịch. */
  readonly khongGhi = input.required<string>();

  protected readonly idTieuDe = `khoi-gia-tri-nhat-ky-${lanDung++}`;
}
