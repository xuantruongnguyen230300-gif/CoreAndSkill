import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../../core/http/api-result.model';
import type { PagedList } from '../../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../../core/http/timeout';
import { unwrapData } from '../../../../../core/http/unwrap';
import type { CatalogParentDto } from '../../models/catalog.dto';
import { nongNghiepApiPath } from '../../models/nong-nghiep-resources';
import type { StockBalanceDto, WarehouseConfigDto, WarehouseDto } from '../models/stock.dto';
import {
  AGRI_ITEM_TYPE,
  STOCK_ITEM_SOURCES,
  STOCK_ITEM_TYPES,
  STOCK_KIND_RESOURCES,
  type GradeChoice,
  type PurchaseSource,
  type StockBalance,
  type StockConfig,
  type StockItemChoice,
  type StockItemType,
  type StockKind,
  type TransferAvailability,
  type WarehouseChoice,
  itemKey,
} from '../models/stock.model';
import { mapStockBalance, mapStockConfig, mapWarehouseChoice } from './stock.mapper';

/** Trần cỡ trang của card (`pageSize` 1..200). */
const PAGE_SIZE_MAX = 200;
/** Số mặt hàng tối đa MỖI danh mục cho một lượt tìm của ô Mặt hàng (như `staff-options`: 20 dòng); tìm tiếp bằng chữ gõ. */
export const ITEM_PAGE_SIZE = 20;
/** Trần độ dài chữ tìm của khuôn danh mục (`catalog.md` §2: `searchText` ≤ 100 ký tự). */
export const SEARCH_TEXT_MAX = 100;

/** Điều kiện một lượt tìm mặt hàng; vắng cả ba là hai mươi mặt hàng đầu của mỗi danh mục. */
export interface StockItemQuery {
  /** Chữ tìm gửi máy chủ (`searchText` khớp Mã hoặc Tên, không phân biệt dấu); cắt khoảng trắng, tối đa 100 ký tự. */
  readonly searchText?: string;
  /** Chỉ hỏi các danh mục này (mặc định mọi danh mục của loại hàng). */
  readonly types?: readonly StockItemType[];
  /** Phân loại vật tư: gửi `class` cho thuốc và phân bón (danh mục khác không có tham số này nên lọc tại máy). */
  readonly materialClass?: string | null;
}

/** Danh mục có tham số lọc `class` ở card (`pesticides.md`, `fertilizers.md` §2). */
const CLASS_FILTER_TYPES: readonly StockItemType[] = ['PESTICIDE', 'FERTILIZER'];

interface GradeDto {
  readonly id: string;
  readonly parentName: string | null;
  readonly name: string;
  readonly isActive: boolean;
}

interface AvailabilityDto {
  readonly companyWarehouseType: string;
  readonly activePhysicalWarehouseCount: number;
  readonly minRequiredWarehouses: number;
  readonly available: boolean;
}

interface PurchaseSourceDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly householdName: string | null;
  readonly expiryDate: string | null;
  readonly lines: readonly {
    readonly agriProductId: string;
    readonly itemCode: string;
    readonly itemName: string;
    readonly unit: string;
    readonly quantity: number;
    readonly receivedQuantity: number;
    readonly remainingQuantity: number;
  }[];
}

/**
 * Nguồn của các ô chọn ở chứng từ kho: cấu hình kho (công tắc), kho Hoạt động, tồn của kho (ô chọn lô, cột Tồn kho) và mặt hàng.
 * Tham số `kind` chọn loại hàng (mặc định `material`: bốn danh mục vật tư; `produce`: sản phẩm nông nghiệp, cấu hình và kho
 * `produce-*`, kèm cây Phân loại sản phẩm, điều kiện điều chuyển và phiếu thu mua nguồn). Mọi lời gọi mang `MAN_TU_HIEN_LOI`: thiếu
 * quyền `read` của nguồn thì ô chọn trống, không mở hộp lỗi cho việc phụ (lớp lỗi xuyên suốt vẫn mở hộp — F41).
 */
@Injectable({ providedIn: 'root' })
export class StockLookupService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  /** `GET <loại>-warehouse-config` (card `material-warehouse-config.md`, `produce-warehouse-config.md` §2). */
  config(kind: StockKind = 'material'): Observable<StockConfig> {
    return this.http
      .get<ApiResult<WarehouseConfigDto>>(nongNghiepApiPath(STOCK_KIND_RESOURCES[kind].config), {
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapStockConfig));
  }

  /** Kho Hoạt động của loại hàng (`isActive=true&pageSize=200`, card `material-warehouses.md` §2). */
  warehouses(kind: StockKind = 'material'): Observable<readonly WarehouseChoice[]> {
    const params = new HttpParams({
      fromObject: { isActive: true, pageSize: PAGE_SIZE_MAX, sortBy: 'name' },
    });
    return this.http
      .get<ApiResult<PagedList<WarehouseDto>>>(
        nongNghiepApiPath(STOCK_KIND_RESOURCES[kind].warehouses),
        { params, context: this.ctx },
      )
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => page.items.map(mapWarehouseChoice)),
      );
  }

  /** `GET <kho>/{id}/balances` (§7): tồn của kho, lọc theo mặt hàng, phân loại; `positiveOnly` mặc định đúng. */
  balances(
    warehouseId: string,
    filter: { itemType?: string; itemId?: string; gradeId?: string; positiveOnly?: boolean } = {},
    kind: StockKind = 'material',
  ): Observable<readonly StockBalance[]> {
    let params = new HttpParams();
    if (filter.itemType) params = params.set('itemType', filter.itemType);
    if (filter.itemId) params = params.set('itemId', filter.itemId);
    if (filter.gradeId) params = params.set('gradeId', filter.gradeId);
    if (filter.positiveOnly === false) params = params.set('positiveOnly', false);
    return this.http
      .get<ApiResult<StockBalanceDto[]>>(
        `${nongNghiepApiPath(STOCK_KIND_RESOURCES[kind].warehouses)}/${warehouseId}/balances`,
        { params, context: this.ctx },
      )
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((rows) => rows.map(mapStockBalance)),
      );
  }

  /**
   * Mặt hàng Hoạt động: vật tư (bốn danh mục) hay sản phẩm nông nghiệp, TÌM TRÊN MÁY CHỦ (`searchText`, hai mươi dòng đầu mỗi
   * danh mục — danh mục lớn hơn 200 không còn thiếu); một nguồn hỏng chỉ làm nhóm đó trống.
   */
  items(
    kind: StockKind = 'material',
    query: StockItemQuery = {},
  ): Observable<readonly StockItemChoice[]> {
    const all: readonly StockItemType[] = kind === 'produce' ? [AGRI_ITEM_TYPE] : STOCK_ITEM_TYPES;
    const types = query.types ? all.filter((t) => query.types?.includes(t)) : all;
    if (types.length === 0) return of([]);
    const lists = types.map((type) =>
      this.loadItems(type, query).pipe(catchError(() => of([] as readonly StockItemChoice[]))),
    );
    return forkJoin(lists).pipe(map((groups) => groups.flat()));
  }

  private loadItems(
    type: StockItemType,
    query: StockItemQuery,
  ): Observable<readonly StockItemChoice[]> {
    let params = new HttpParams({
      fromObject: { pageSize: ITEM_PAGE_SIZE, sortBy: 'name', isActive: true },
    });
    const text = (query.searchText ?? '').trim().slice(0, SEARCH_TEXT_MAX);
    if (text !== '') params = params.set('searchText', text);
    if (query.materialClass && CLASS_FILTER_TYPES.includes(type)) {
      params = params.set('class', query.materialClass);
    }
    return this.http
      .get<ApiResult<PagedList<CatalogParentDto>>>(nongNghiepApiPath(STOCK_ITEM_SOURCES[type]), {
        params,
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) =>
          page.items.map((dto): StockItemChoice => ({
            key: itemKey(type, dto.id),
            type,
            id: dto.id,
            code: dto.code,
            name: dto.name,
            unit: dto.unit ?? '',
            materialClass: dto.materialClass ?? dto.class ?? dto.equipmentClass ?? null,
            active: dto.isActive,
          })),
        ),
      );
  }

  /** Mục lá đang hoạt động của cây Phân loại sản phẩm (`activeOnly=true&leafOnly=true`, card `produce-classifications.md` §2). */
  grades(): Observable<readonly GradeChoice[]> {
    const params = new HttpParams({ fromObject: { activeOnly: true, leafOnly: true } });
    return this.http
      .get<ApiResult<{ items: GradeDto[] }>>('/nong-nghiep/product-classifications', {
        params,
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((data) =>
          data.items.map((g) => ({
            id: g.id,
            label: gradePath(g.parentName, g.name),
            active: g.isActive,
          })),
        ),
      );
  }

  /** `GET produce-transfers/availability` (card `produce-transfers.md` §1). */
  transferAvailability(): Observable<TransferAvailability> {
    return this.http
      .get<ApiResult<AvailabilityDto>>(`${nongNghiepApiPath('produce-transfers')}/availability`, {
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((d) => ({
          companyPhysical: d.companyWarehouseType !== 'VIRTUAL',
          activePhysicalCount: d.activePhysicalWarehouseCount,
          minRequired: d.minRequiredWarehouses,
          available: d.available,
        })),
      );
  }

  /** `GET produce-receipts/purchase-sources` (card `produce-receipts.md` §8): phiếu thu mua hoàn thành còn số lượng chưa nhập. */
  purchaseSources(searchText: string): Observable<readonly PurchaseSource[]> {
    let params = new HttpParams({ fromObject: { pageSize: 20 } });
    if (searchText !== '') params = params.set('searchText', searchText);
    return this.http
      .get<ApiResult<PagedList<PurchaseSourceDto>>>(
        `${nongNghiepApiPath('produce-receipts')}/purchase-sources`,
        { params, context: this.ctx },
      )
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) =>
          page.items.map((s): PurchaseSource => ({
            id: s.id,
            code: s.code,
            name: s.name,
            householdName: s.householdName,
            expiryDate: s.expiryDate,
            lines: s.lines.map((l) => ({
              itemId: l.agriProductId,
              itemCode: l.itemCode,
              itemName: l.itemName,
              unit: l.unit,
              quantity: l.quantity,
              receivedQuantity: l.receivedQuantity,
              remainingQuantity: l.remainingQuantity,
            })),
          })),
        ),
      );
  }
}

/** Đường dẫn đầy đủ của mục lá: "Loại 1 › Hạng A" (mục gốc không có con thì chỉ tên). */
export const gradePath = (parentName: string | null, name: string): string =>
  parentName ? `${parentName} › ${name}` : name;
