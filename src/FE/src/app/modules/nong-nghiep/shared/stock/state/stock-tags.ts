import { type StatusTag, STOCK_DOC_STATUS_TAGS } from '../../models/status-tags';
import type { StockDocStatus } from '../models/stock.model';

/** Tag trạng thái của chứng từ nhập, xuất, điều chuyển: `POSTED` mang nhãn riêng của loại phiếu (điều chuyển: "Đã điều chuyển"). */
export function stockStatusTag(status: StockDocStatus, postedLabelKey: string): StatusTag {
  if (status === 'posted') {
    return { tone: STOCK_DOC_STATUS_TAGS.posted.tone, labelKey: postedLabelKey };
  }
  if (status === 'pendingReceipt') return STOCK_DOC_STATUS_TAGS.pendingReceipt;
  if (status === 'rejected') return STOCK_DOC_STATUS_TAGS.rejected;
  return STOCK_DOC_STATUS_TAGS.draft;
}
