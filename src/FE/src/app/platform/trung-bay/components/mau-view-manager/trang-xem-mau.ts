import { signal } from '@angular/core';

import { CoreFilterState } from '../../../../shared/components/filter/public-api';
import { CoreColumnsState } from '../../../../shared/components/table/public-api';
import type { CoreSortState } from '../../../../shared/components/table/public-api';
import { CoreViews } from '../../../../shared/components/view-manager/public-api';
import { CoreMemoryViewStore, type CoreViewData } from '../../../../shared/components/view-manager/public-api';
import { coreViewTargets } from '../../../../shared/components/view-manager/public-api';

/** Điều kiện lọc của trang mẫu: một cờ trạng thái. */
export interface LocXemMau {
  readonly trangThai: string;
}

/**
 * Một trang danh sách thu nhỏ để trưng bày `core-view-manager`: tìm kiếm, lọc, sắp xếp, cột và cỡ trang nối vào
 * `CoreViews` bằng `coreViewTargets`, nơi lưu là `CoreMemoryViewStore` trong bộ nhớ — không gọi API. Dựng trong ngữ cảnh
 * inject.
 */
export class TrangXemMau {
  readonly query = signal('');
  readonly filters = new CoreFilterState<LocXemMau>({ trangThai: 'all' });
  readonly sort = signal<CoreSortState>({ active: 'ma', direction: 'asc' });
  readonly columns = new CoreColumnsState([
    { key: 'ma', label: 'Mã', locked: true },
    { key: 'hoTen', label: 'Họ và tên' },
    { key: 'phongBan', label: 'Phòng ban' },
  ]);
  readonly pageSize = signal(10);
  readonly page = signal(1);
  readonly views: CoreViews<LocXemMau>;

  constructor(daLuu: CoreViewData<LocXemMau> | null = null) {
    this.views = new CoreViews<LocXemMau>({
      ...coreViewTargets({
        query: this.query,
        filters: this.filters,
        sort: this.sort,
        columns: this.columns,
        pageSize: this.pageSize,
        page: this.page,
      }),
      store: new CoreMemoryViewStore<LocXemMau>(daLuu),
    });
  }
}
