import { displayDate } from '../../../../../shared/pipes/format/format-date';
import { displayMoney, displayText } from '../../../../../shared/pipes/format/format-number';
import type { CatalogRecord } from '../../models/catalog.model';
import type { CatalogColumnDef, CatalogScreenDef } from '../models/catalog-screen.model';
import type { CatalogDetailView, CatalogRowView } from '../models/catalog-view.model';

type Translate = (key: string, params?: object) => string;

function read(record: CatalogRecord, field: string): unknown {
  return (record as unknown as Record<string, unknown>)[field];
}

/**
 * Chữ của một giá trị: trống là "—" (không bao giờ `null`, `undefined`, chuỗi rỗng); `i18nPrefix` thì dịch theo mã. Nhiều
 * tiền tố (phân loại vật tư thuộc miền thuốc hoặc phân bón): lấy câu dịch của tiền tố đầu tiên có khoá.
 */
export function valueText(
  raw: unknown,
  i18nPrefix: string | readonly string[] | undefined,
  t: Translate,
): string {
  if (raw === null || raw === undefined || raw === '') return displayText(null);
  if (i18nPrefix === undefined) return displayText(String(raw));
  const prefixes = typeof i18nPrefix === 'string' ? [i18nPrefix] : i18nPrefix;
  for (const prefix of prefixes) {
    const key = `${prefix}.${String(raw)}`;
    const text = t(key);
    if (text !== key) return text;
  }
  return t(`${prefixes[0]}.${String(raw)}`);
}

/** Số nguyên đồng có dấu ngăn nghìn, không ký hiệu tiền (đơn vị VND đã ở tiêu đề cột); trống là "—". */
function moneyText(raw: unknown): string {
  return typeof raw === 'number' ? displayMoney(raw, { display: 'none' }) : displayText(null);
}

/** "14:05 17/08/2023" theo múi giờ Việt Nam; trống hay không phải ngày là "—". */
function dateTimeText(raw: unknown): string {
  return typeof raw === 'string'
    ? displayDate(raw, { time: true, timeZone: 'Asia/Ho_Chi_Minh' })
    : displayText(null);
}

/** Cờ: "Có" khi đúng, "—" khi sai hay trống. */
function flagText(raw: unknown, t: Translate): string {
  return raw === true ? t('nongNghiep.chung.co') : displayText(null);
}

/** Chữ của ô theo cột; ô `source`, `status` là `core-tag` nên không có chữ ở đây. */
export function cellText(record: CatalogRecord, column: CatalogColumnDef, t: Translate): string {
  if (column.format === 'money') return moneyText(read(record, column.field ?? column.key));
  if (column.format === 'dateTime') return dateTimeText(read(record, column.field ?? column.key));
  return valueText(read(record, column.field ?? column.key), column.i18nPrefix, t);
}

/** Dòng lưới cho một bản ghi: chữ của mọi cột chữ, cộng bản ghi gốc. */
export function toRowView(
  screen: CatalogScreenDef,
  record: CatalogRecord,
  t: Translate,
): CatalogRowView {
  const row: Record<string, unknown> = { id: record.id, record };
  for (const c of screen.columns) {
    if (c.kind === undefined || c.kind === 'text') row[c.key] = cellText(record, c, t);
  }
  return row as CatalogRowView;
}

/** Nội dung hộp xem theo `screen.detail` và `screen.detailTables` (K8); nhóm *Thông tin hệ thống* do component vẽ. */
export function buildCatalogDetail(
  screen: CatalogScreenDef,
  record: CatalogRecord,
  t: Translate,
): CatalogDetailView {
  const items = screen.detail.map((d) => {
    const raw = read(record, d.field);
    const tag = typeof raw === 'string' ? d.tags?.[raw] : undefined;
    return {
      label: t(d.labelKey),
      text: d.format === 'money' ? moneyText(raw) : valueText(raw, d.i18nPrefix, t),
      full: d.full === true,
      multiline: d.multiline === true,
      tag: tag ? { tone: tag.tone, label: t(tag.labelKey) } : null,
    };
  });
  const tables = (screen.detailTables ?? []).map((tb) => {
    const raw = read(record, tb.rowsField);
    const list = Array.isArray(raw) ? (raw as Record<string, unknown>[]) : [];
    return {
      title: t(tb.titleKey, { count: list.length }),
      caption: t(tb.captionKey),
      headers: [t(tb.indexLabelKey), ...tb.columns.map((c) => t(c.labelKey))],
      rows: list.map((row, i) => [
        String(i + 1),
        ...tb.columns.map((c) =>
          c.flag ? flagText(row[c.field], t) : valueText(row[c.field], c.i18nPrefix, t),
        ),
      ]),
    };
  });
  return { items, tables };
}
