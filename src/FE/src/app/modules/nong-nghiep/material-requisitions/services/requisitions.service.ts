import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { nongNghiepApiPath } from '../../shared/models/nong-nghiep-resources';
import { listParams } from '../../shared/services/list-params';
import { STOCK_ITEM_TYPES, type StockItemType } from '../../shared/stock/models/stock.model';
import type {
  DiaryRefDto,
  RequisitionApproveDto,
  RequisitionDto,
  RequisitionPayload,
} from '../models/requisition.dto';
import type {
  DiaryRef,
  Requisition,
  RequisitionApproveResult,
  RequisitionStatus,
} from '../models/requisition.model';

const BASE = nongNghiepApiPath('material-requisitions');
const OPTIONS = {
  multi: ['status'],
  defaultSort: { sortBy: 'requestDate', descending: true },
} as const;
const STATUS: Readonly<Record<string, RequisitionStatus>> = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

const asItemType = (v: string): StockItemType =>
  (STOCK_ITEM_TYPES as readonly string[]).includes(v) ? (v as StockItemType) : 'FERTILIZER';

function mapRequisition(dto: RequisitionDto): Requisition {
  return {
    id: dto.id,
    docNo: dto.docNo,
    householdId: dto.householdId,
    householdCode: dto.householdCode,
    householdName: dto.householdName,
    requestDate: dto.requestDate,
    status: STATUS[dto.status] ?? 'pending',
    note: dto.note,
    diseaseDiaryId: dto.diseaseDiaryId,
    lineCount: dto.lineCount,
    approvedBy: dto.approvedBy,
    approvedAt: dto.approvedAt,
    rejectReason: dto.rejectReason,
    issueDocumentId: dto.issueDocumentId,
    issueDocNo: dto.issueDocNo,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    lines: (dto.lines ?? []).map((l) => ({
      id: l.id,
      lineNo: l.lineNo,
      itemType: asItemType(l.itemType),
      itemId: l.itemId,
      itemCode: l.itemCode,
      itemName: l.itemName,
      unit: l.unit ?? '',
      quantity: l.quantity,
    })),
  };
}

/**
 * Card Phiếu yêu cầu cấp phát nguyên vật liệu (`material-requisitions.md`, `Status: DRAFT`): danh sách, chi tiết, Gửi phiếu, Phê
 * duyệt, Từ chối. KHÔNG sửa, KHÔNG xoá (`VTCP-AC-01.9`). `list`, `get` KHÔNG mang `MAN_TU_HIEN_LOI` (hộp lỗi của interceptor là chỗ
 * hiện lần tải hỏng); mọi lệnh khác mang cờ vì lỗi vào ô hay hộp của màn (F43). Ghi không retry (F52), mỗi lời gọi có timeout (F42).
 * Phạm vi nông hộ do máy chủ quyết (`KHO-BR-15`).
 */
@Injectable()
export class RequisitionsService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(query: PageQuery): Observable<PagedList<Requisition>> {
    return this.http
      .get<ApiResult<PagedList<RequisitionDto>>>(BASE, { params: listParams(query, OPTIONS) })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((page) => ({ ...page, items: page.items.map(mapRequisition) })),
      );
  }

  get(id: string): Observable<Requisition> {
    return this.http
      .get<ApiResult<RequisitionDto>>(`${BASE}/${id}`, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapRequisition));
  }

  /** §4: `201 { id, docNo }`; phiếu `PENDING`. */
  create(payload: RequisitionPayload): Observable<{ readonly id: string; readonly docNo: string }> {
    return this.http
      .post<ApiResult<{ id: string; docNo: string }>>(BASE, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** §5: không trừ kho — máy chủ sinh phiếu xuất `TO_HOUSEHOLD` ở Khởi tạo. */
  approve(id: string): Observable<RequisitionApproveResult> {
    return this.http
      .post<ApiResult<RequisitionApproveDto>>(`${BASE}/${id}/approve`, {}, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((d) => ({ id: d.id, issueDocumentId: d.issueDocumentId, issueDocNo: d.issueDocNo })),
      );
  }

  /** §6: `reason` bắt buộc, ≤ 500; không sinh phiếu xuất. */
  reject(id: string, reason: string): Observable<void> {
    return this.http
      .post<ApiResult<unknown>>(`${BASE}/${id}/reject`, { reason }, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** Nhật ký dịch bệnh của `?diary=` (card `disease-diaries.md` §3): điền sẵn nông hộ và dải "Phiếu gắn với nhật ký…". */
  diary(id: string): Observable<DiaryRef> {
    return this.http
      .get<ApiResult<DiaryRefDto>>(`${nongNghiepApiPath('disease-diaries')}/${id}`, {
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((d) => ({
          id: d.id,
          householdId: d.householdId,
          householdName: d.householdName,
          recordedDate: d.recordedDate,
          plotName: d.plotName,
          seasonName: d.seasonName,
        })),
      );
  }
}
