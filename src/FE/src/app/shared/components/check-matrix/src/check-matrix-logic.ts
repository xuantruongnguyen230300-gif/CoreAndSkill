import type {
  CheckMatrixAnnouncement,
  CheckMatrixBulkState,
  CheckMatrixCell,
  CheckMatrixColumn,
  CheckMatrixEntry,
  CheckMatrixGroup,
  CheckMatrixRow,
} from './check-matrix.types';

/** Mọi ô của hàng: ô ở cột chung theo thứ tự khoá, rồi ô riêng. */
export function cellsOfRow(row: CheckMatrixRow): readonly CheckMatrixCell[] {
  return [...Object.values(row.cells), ...row.extras];
}

/** Ô của cột bắt buộc trong hàng; `null` khi chưa khai cột bắt buộc hay hàng không có ô ở cột đó. */
export function requiredCellOf(
  row: CheckMatrixRow,
  requiredColumn: string | null,
): CheckMatrixCell | null {
  if (requiredColumn === null) return null;
  return row.cells[requiredColumn] ?? null;
}

/**
 * Lý do ô không đổi được vì CHÍNH nó, hay vì ô khoá đang bật cùng hàng: tắt ô cột bắt buộc buộc tắt ô khoá mà ô khoá
 * không đổi được, nên ô cột bắt buộc khoá cùng câu (CheckMatrix.md mục *Biến thể*, *Ô khoá riêng*).
 */
export function ownLockReason(
  row: CheckMatrixRow,
  cell: CheckMatrixCell,
  value: ReadonlySet<string>,
  requiredColumn: string | null,
): string | null {
  if (cell.lockedReason) return cell.lockedReason;
  const required = requiredCellOf(row, requiredColumn);
  if (required?.key !== cell.key) return null;
  const lockedOn = cellsOfRow(row).find((c) => c.lockedReason && value.has(c.key));
  return lockedOn?.lockedReason ?? null;
}

export interface ToggleResult {
  readonly value: readonly string[];
  readonly announcement: CheckMatrixAnnouncement | null;
}

/**
 * Đổi một ô. Bật ô khác ô cột bắt buộc thì tự bật ô cột bắt buộc cùng hàng; tắt ô cột bắt buộc thì tắt mọi ô của
 * hàng (trừ ô khoá — không tới đây vì ô cột bắt buộc đã khoá theo `ownLockReason`).
 */
export function toggleCell(
  row: CheckMatrixRow,
  cell: CheckMatrixCell,
  value: readonly string[],
  requiredColumn: string | null,
  columns: readonly CheckMatrixColumn[],
): ToggleResult {
  const set = new Set(value);
  const required = requiredCellOf(row, requiredColumn);
  let announcement: CheckMatrixAnnouncement | null = null;
  if (!set.has(cell.key)) {
    set.add(cell.key);
    if (required && required.key !== cell.key && !set.has(required.key) && !required.lockedReason) {
      set.add(required.key);
      const cot = columns.find((c) => c.key === requiredColumn)?.label ?? '';
      announcement = { kind: 'tuBat', cot, hang: row.label };
    }
  } else {
    set.delete(cell.key);
    if (required?.key === cell.key) {
      let bo = false;
      for (const c of cellsOfRow(row)) {
        if (!c.lockedReason && set.delete(c.key)) bo = true;
      }
      if (bo) announcement = { kind: 'tuBoHang', hang: row.label };
    }
  }
  return { value: [...set], announcement };
}

/** Ô khác giá trị mốc → dấu "đã đổi". */
export function isChanged(cell: CheckMatrixCell, value: ReadonlySet<string>): boolean {
  return value.has(cell.key) !== cell.baseline;
}

/** Mọi ô của các hàng, kèm hàng của chúng — phạm vi của ô "Chọn tất cả" hay của một nhóm. */
export function entriesOfRows(rows: readonly CheckMatrixRow[]): readonly CheckMatrixEntry[] {
  return rows.flatMap((row) => cellsOfRow(row).map((cell) => ({ row, cell })));
}

/** Mọi ô của các nhóm. */
export function entriesOfGroups(groups: readonly CheckMatrixGroup[]): readonly CheckMatrixEntry[] {
  return entriesOfRows(groups.flatMap((g) => g.rows));
}

/** Ô của một cột chung trong mọi hàng — hàng không có ô ở cột đó (ô vắng) bị bỏ qua. */
export function entriesOfColumn(
  groups: readonly CheckMatrixGroup[],
  columnKey: string,
): readonly CheckMatrixEntry[] {
  return groups
    .flatMap((g) => g.rows)
    .flatMap((row) => {
      const cell = row.cells[columnKey];
      return cell ? [{ row, cell }] : [];
    });
}

/** Ô trong phạm vi mà người dùng đổi được: không khoá riêng, không bị ô khoá cùng hàng giữ (`ownLockReason`). */
function changeable(
  entries: readonly CheckMatrixEntry[],
  value: ReadonlySet<string>,
  requiredColumn: string | null,
): readonly CheckMatrixEntry[] {
  return entries.filter((e) => ownLockReason(e.row, e.cell, value, requiredColumn) === null);
}

/**
 * Trạng thái của ô tổng, tính trên ô đổi được của phạm vi: ô khoá không làm ô tổng kẹt ở "một phần" — nó không tham gia.
 * Không còn ô đổi được thì `none`.
 */
export function bulkState(
  entries: readonly CheckMatrixEntry[],
  value: ReadonlySet<string>,
  requiredColumn: string | null,
): CheckMatrixBulkState {
  const doiDuoc = changeable(entries, value, requiredColumn);
  if (doiDuoc.length === 0) return 'none';
  const bat = doiDuoc.filter((e) => value.has(e.cell.key)).length;
  if (bat === 0) return 'unchecked';
  return bat === doiDuoc.length ? 'checked' : 'mixed';
}

export interface BulkResult {
  readonly value: readonly string[];
  /** `true`: lượt này bật; `false`: tắt. */
  readonly on: boolean;
  /** Số ô thật sự đổi (kể cả ô cột bắt buộc tự kéo theo); 0 thì lượt này không đổi gì. */
  readonly count: number;
}

/**
 * Bấm ô tổng: còn ô đổi được chưa bật → bật hết ô đổi được trong phạm vi (rồi mỗi hàng có ô vừa bật tự bật ô cột bắt
 * buộc, như `toggleCell`); không còn → tắt hết ô đổi được (tắt ô cột bắt buộc kéo theo cả hàng, trừ ô khoá, như
 * `toggleCell`). Ô khoá không bao giờ đổi, nên bật tắt hàng loạt không làm vỡ luật cột bắt buộc.
 */
export function applyBulk(
  entries: readonly CheckMatrixEntry[],
  value: readonly string[],
  requiredColumn: string | null,
): BulkResult {
  const goc = new Set(value);
  const doiDuoc = changeable(entries, goc, requiredColumn);
  const set = new Set(value);
  const on = doiDuoc.some((e) => !goc.has(e.cell.key));
  if (on) {
    const hangBat = new Map<string, CheckMatrixRow>();
    for (const e of doiDuoc) {
      if (!set.has(e.cell.key)) {
        set.add(e.cell.key);
        hangBat.set(e.row.key, e.row);
      }
    }
    for (const row of hangBat.values()) {
      const required = requiredCellOf(row, requiredColumn);
      if (required && !required.lockedReason) set.add(required.key);
    }
  } else {
    for (const e of doiDuoc) {
      set.delete(e.cell.key);
      if (requiredCellOf(e.row, requiredColumn)?.key === e.cell.key) {
        for (const c of cellsOfRow(e.row)) {
          if (!c.lockedReason) set.delete(c.key);
        }
      }
    }
  }
  let count = 0;
  for (const k of set) if (!goc.has(k)) count++;
  for (const k of goc) if (!set.has(k)) count++;
  return { value: [...set], on, count };
}
