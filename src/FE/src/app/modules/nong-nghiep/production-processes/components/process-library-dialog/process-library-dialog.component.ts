import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreSkeleton } from '../../../../../shared/components/skeleton/public-api';
import {
  CoreValueHelp,
  type CoreValueHelpColumn,
} from '../../../../../shared/components/value-help/public-api';
import { libraryValueHelpTexts } from '../../../shared/components/library-dialog/library-value-help-texts';
import { standardLabelKey } from '../../../shared/models/production-standards';
import type { ProcessLibraryItem } from '../../models/production-process.model';
import type { ProcessLibraryStore } from '../../state/process-library.store';
import { ProcessStructureComponent } from '../process-structure/process-structure.component';

/**
 * Hộp *Thư viện quy trình mẫu* — `Design/Screens/53-nong-nghiep-quy-trinh-san-xuat.md`, mục *Thư viện quy trình mẫu*: `Dialog`
 * `lg`; `ValueHelp` chọn MỘT mẫu (lọc `local` theo mọi cột), dưới là khối xem trước cấu trúc chỉ đọc (xếp DƯỚI danh sách ở mọi
 * bề rộng), chân [Đóng] · [Sao chép về đơn vị]. Component dumb: đọc `ProcessLibraryStore` do trang danh sách cấp. [Sao chép]
 * chỉ vẽ khi người dùng có quyền Thêm (card §14 cần cả hai quyền).
 */
@Component({
  selector: 'app-process-library-dialog',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogHost,
    CoreEmptyState,
    CoreIcon,
    CoreLiveRegion,
    CoreSkeleton,
    CoreValueHelp,
    ProcessStructureComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './process-library-dialog.component.html',
  styleUrl: './process-library-dialog.component.scss',
})
export class ProcessLibraryDialogComponent {
  readonly store = input.required<ProcessLibraryStore>();
  /** Có quyền Thêm — chỉ khi đó mới vẽ [Sao chép về đơn vị]. */
  readonly canCopy = input(false);
  /** Có quyền Xem danh mục Loài cây trồng — chỉ khi đó lỗi thiếu loài kèm liên kết tới danh mục đó. */
  readonly speciesLink = input<string | null>(null);

  private readonly translate = inject(TranslateService);

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }

  protected readonly columns = computed<readonly CoreValueHelpColumn<ProcessLibraryItem>[]>(() => [
    {
      id: 'name',
      header: this.t('nongNghiep.productionProcesses.library.column.name'),
      value: (m) => m.name,
      rowHeader: true,
    },
    {
      id: 'cropSpecies',
      header: this.t('nongNghiep.productionProcesses.library.column.cropSpecies'),
      value: (m) => m.cropSpeciesName,
    },
    {
      id: 'standard',
      header: this.t('nongNghiep.productionProcesses.library.column.standard'),
      value: (m) => this.t(standardLabelKey(m.standard)),
    },
    {
      id: 'levels',
      header: this.t('nongNghiep.productionProcesses.library.column.levels'),
      value: (m) => this.t(`nongNghiep.productionProcesses.structure.level${m.structureLevels}`),
    },
    {
      id: 'taskCount',
      header: this.t('nongNghiep.productionProcesses.library.column.taskCount'),
      value: (m) => m.taskCount,
      numeric: true,
    },
  ]);

  /** Tính lại mỗi lần mở hộp (đọc `open()`), để chữ theo ngôn ngữ đang dùng. */
  protected readonly valueHelpTexts = computed(() => {
    this.store().open();
    return libraryValueHelpTexts(this.translate);
  });

  protected readonly itemKey = (m: ProcessLibraryItem): string => m.key;
  protected readonly itemLabel = (m: ProcessLibraryItem): string => m.name;

  protected standardText(code: string): string {
    return this.t(standardLabelKey(code));
  }
}
