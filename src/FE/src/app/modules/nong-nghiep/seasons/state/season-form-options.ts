import { signal } from '@angular/core';
import { catchError, of } from 'rxjs';

import type { ProductionGroup } from '../../production-groups/models/production-group.model';
import { ProductionGroupsService } from '../../production-groups/services/production-groups.service';
import type { ProductionProcess } from '../../production-processes/models/production-process.model';
import { ProductionProcessesService } from '../../production-processes/services/production-processes.service';
import type { LookupItem } from '../../shared/models/lookup.model';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';

const NO_ITEMS: readonly LookupItem[] = [];
/** Một trang tối đa 200 mục (trần cỡ trang của card); nhóm, quy trình của một đơn vị vừa đủ một trang. */
const PAGE = 200;

/**
 * Nguồn các ô chọn của form mùa vụ (spec màn 55, K7, C5): nhóm sản xuất; theo LOÀI của nhóm thì giống, sản phẩm chính, quy trình
 * Hoạt động, quy định Hoạt động. Lớp thường, không DI: store form tự `new`. Mỗi lần đổi loài tải lại cả bốn danh sách và bỏ kết quả
 * của lần tải cũ (lượt đến muộn không ghi đè lượt mới).
 */
export class SeasonFormOptions {
  readonly groups = signal<readonly ProductionGroup[]>([]);
  readonly varieties = signal<readonly LookupItem[]>(NO_ITEMS);
  readonly products = signal<readonly LookupItem[]>(NO_ITEMS);
  readonly processes = signal<readonly ProductionProcess[]>([]);
  readonly regulations = signal<readonly LookupItem[]>(NO_ITEMS);
  readonly groupsLoading = signal(false);
  readonly speciesLoading = signal(false);

  private token = 0;

  constructor(
    private readonly groupsApi: ProductionGroupsService,
    private readonly processesApi: ProductionProcessesService,
    private readonly lookups: LookupOptionsService,
  ) {}

  loadGroups(): void {
    this.groupsLoading.set(true);
    this.groupsApi
      .list({ page: 1, pageSize: PAGE, sortBy: 'name', filters: { isActive: 'true' } })
      .pipe(catchError(() => of({ items: [] as readonly ProductionGroup[] })))
      .subscribe((page) => {
        this.groups.set(page.items);
        this.groupsLoading.set(false);
      });
  }

  /** `null` (chưa chọn nhóm) xoá cả bốn danh sách. */
  loadForSpecies(speciesId: string | null): void {
    const mine = ++this.token;
    if (speciesId === null) {
      this.varieties.set(NO_ITEMS);
      this.products.set(NO_ITEMS);
      this.processes.set([]);
      this.regulations.set(NO_ITEMS);
      this.speciesLoading.set(false);
      return;
    }
    this.speciesLoading.set(true);
    let pending = 4;
    const done = (): void => {
      if (--pending === 0 && mine === this.token) this.speciesLoading.set(false);
    };
    const own = (apply: () => void): void => {
      if (mine === this.token) apply();
      done();
    };
    const byLookup = (resource: 'crop-varieties' | 'agri-products' | 'disease-regulations') =>
      this.lookups
        .items(resource, { cropSpeciesId: speciesId, isActive: 'true' })
        .pipe(catchError(() => of(NO_ITEMS)));
    byLookup('crop-varieties').subscribe((v) => own(() => this.varieties.set(v)));
    byLookup('agri-products').subscribe((v) => own(() => this.products.set(v)));
    byLookup('disease-regulations').subscribe((v) => own(() => this.regulations.set(v)));
    this.processesApi
      .list({
        page: 1,
        pageSize: PAGE,
        sortBy: 'name',
        filters: { status: 'ACTIVE', cropSpeciesId: speciesId },
      })
      .pipe(catchError(() => of({ items: [] as readonly ProductionProcess[] })))
      .subscribe((page) => own(() => this.processes.set(page.items)));
  }
}
