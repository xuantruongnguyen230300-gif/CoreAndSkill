import type {
  CheckMatrixAnnouncement,
  CheckMatrixCell,
  CheckMatrixColumn,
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
