---
kind: luat
scope: core
verified: chua-doi-chieu
---

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Các kiểu dưới đây là một phần của mục §9 ở [`fe-ui-conventions.md`](fe-ui-conventions.md) (kiểu dữ liệu công khai của thư viện UI) nhưng **chưa có tệp thật nào trong `src/FE`** (đối chiếu 2026-11-10: `grep -rl -e 'EditableColumnDef' -e 'StepItem' -e 'ChartSeries' -e 'UploadItem' src/FE/src` không in gì). Khối dưới là **chữ ký để dựng khi component tương ứng được thi công**, không phải kiểu đang `import` được hôm nay. Kiểu nào có tệp thật thì chuyển ngược về đúng tiểu mục trong §9 của file gốc, kèm chuỗi neo.
>
> Tệp này không giữ câu luật nào: ghi chú dưới mỗi khối chỉ nói nghĩa của trường; luật hành vi nằm ở spec của component dùng kiểu đó, dưới [`../Design/Components/`](../Design/Components/).
>
> **Bốn kiểu không ràng buộc:** `EditableColumnDef`, `StepItem`, `ChartSeries`, `UploadItem`. Spec của component dùng chúng — `EditableGrid`, `Stepper`, `Chart`, `FileUpload` — đã rút. Dựng lại thì kiểu đi theo spec mới ở `docs/Design/`; chữ ký ở tệp này chỉ là điểm đối chiếu.

# Kiểu dữ liệu công khai của thư viện UI — phần chưa thi công

Số mục dưới đây trùng tên tiểu mục của §9 ở [`fe-ui-conventions.md`](fe-ui-conventions.md); mỗi kiểu ghi chú component nào dùng nó.

---

## Họ kiểu CỘT — phần mở rộng chưa thi công

```typescript
/** Kiểu cột riêng của EditableGrid, không mở rộng kiểu nào — fe-ui-conventions.md §9. */
export interface EditableColumnDef<T = unknown> {
  key: string;
  header: string;
  width?: string;
  align?: 'start' | 'end';
  hideBelow?: 'xs' | 'sm' | 'md' | 'lg';
  cell?: TemplateRef<{ $implicit: T }>;
  value?: (row: T) => string;
  // Ba khả năng của một lưới ghi:
  editor?: 'text' | 'number' | 'date' | 'select' | 'check';   // 'date' → DatePicker
  computed?: boolean;                      // máy tính ra, không gõ được
  validate?: (value: unknown, row: T) => string | null;  // null = hợp lệ
}
```

`EditableColumnDef` là kiểu cột riêng, khai trong tệp của `EditableGrid` khi dựng — họ kiểu cột hôm nay không có gốc chung ([`fe-ui-conventions.md`](fe-ui-conventions.md) §9). Bảy trường đầu giữ đúng tên, đúng kiểu của trường cùng nghĩa ở `TableColumnDef`. Lúc dựng `EditableGrid` là lúc xét lại việc dựng gốc chung — dấu hiệu ở [`../wiki-core/fe/ly-do/fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §9.

`Table` không có công tắc `tree`, `grouped`, `expandable`, `summary` hay dòng tổng ([`../Design/Components/Table.md`](../Design/Components/Table.md), *Danh sách hành vi của bản cũ* hàng 27), nên họ kiểu cột không có kiểu công tắc hay kiểu dòng tổng nào chờ dựng.

---

## Kiểu danh sách lựa chọn — phần chưa thi công

```typescript
export interface StepItem { key: string; label: string; note?: string; state: 'done' | 'current' | 'upcoming' | 'error' }
export interface ChartSeries { key: string; label: string; points: ReadonlyArray<number | null> }
```

**`StepItem`, không phải `Step`.**

**`points` của `ChartSeries` cho phép `null`**: *không có dữ liệu tại điểm đó*, khác `0` là *có dữ liệu và bằng không*.

Dùng cho `Stepper`, `Chart`.

---

## Kiểu của khung ứng dụng — phần chưa thi công

```typescript
export interface UploadItem {                               // FileUpload
  id: string; name: string; size: number;
  status: 'queued' | 'uploading' | 'done' | 'failed' | 'rejected';
  progress: number | null;                                  // null khi chưa bắt đầu hoặc không đo được
  error?: string;
}
```

`UploadItem.progress` nhận `null` **có chủ đích**: khi đó thanh tiến độ chuyển sang dạng không xác định — luật không bịa phần trăm nằm ở [`../Design/Components/Progress.md`](../Design/Components/Progress.md).

Dùng cho `FileUpload`.

---

**Ba luật đi kèm ở §9 của file gốc** (tiền tố `Ui`, không lọt kiểu của thư viện UI, chuỗi hiển thị đã qua i18n trước khi tới component) áp cho **mọi** kiểu ở tệp này y hệt kiểu đã có tệp thật — chúng không lặp lại ở đây, tránh bản sao.

> 📖 Lý do, bẫy, ví dụ mở rộng (mọi kiểu ở tệp này): [`fe-ui-conventions.md`](../wiki-core/fe/ly-do/fe-ui-conventions.md) §9
