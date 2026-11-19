/** Một component trên trang trưng bày. `id` là id của `<section>` — tên entry point, ổn định để ca lưới nhắm theo. */
export interface MucTrungBay {
  readonly id: string;
  /** Tên component — cũng là chữ `h2` của section. */
  readonly ten: string;
}

/** Một nhóm component trong mục lục. */
export interface NhomTrungBay {
  readonly ten: string;
  readonly muc: readonly MucTrungBay[];
}

/**
 * Mục lục của trang — nguồn của danh sách neo. Thứ tự ở đây là thứ tự section trong `trung-bay.page.html`;
 * `trung-bay.page.spec.ts` khoá cả tập lẫn thứ tự. Thêm một component: thêm dòng ở đây, thêm
 * `app-trung-bay-muc` cùng `id` vào trang, viết thẳng tên và mô tả vào template của trang.
 */
export const NHOM_TRUNG_BAY: readonly NhomTrungBay[] = [
  {
    ten: 'Nền tảng và hiển thị',
    muc: [
      { id: 'button', ten: 'Button' },
      { id: 'icon', ten: 'Icon' },
      { id: 'tag', ten: 'Tag và Badge' },
      { id: 'avatar', ten: 'Avatar' },
      { id: 'alert', ten: 'Alert' },
      { id: 'progress', ten: 'Progress' },
      { id: 'skeleton', ten: 'Skeleton' },
      { id: 'tooltip', ten: 'Tooltip' },
    ],
  },
  {
    ten: 'Nhập liệu',
    muc: [
      { id: 'form-field', ten: 'FormField và Input' },
      { id: 'search', ten: 'Search' },
      { id: 'checkbox', ten: 'Checkbox' },
      { id: 'radio-group', ten: 'RadioGroup' },
      { id: 'switch', ten: 'Switch' },
      { id: 'combobox', ten: 'Combobox' },
      { id: 'date-picker', ten: 'DatePicker và DateRangePicker' },
      { id: 'calendar', ten: 'Calendar' },
      { id: 'segmented', ten: 'Segmented' },
    ],
  },
  {
    ten: 'Lớp nổi',
    muc: [
      { id: 'dialog', ten: 'Dialog' },
      { id: 'toast', ten: 'Toast' },
      { id: 'menu', ten: 'Menu' },
      { id: 'popover', ten: 'Popover' },
    ],
  },
  {
    ten: 'Dữ liệu và danh sách',
    muc: [
      { id: 'table', ten: 'Table' },
      { id: 'data-grid', ten: 'DataGrid, Toolbar, Pagination' },
      { id: 'filter', ten: 'Filter và chip điều kiện' },
      { id: 'view-manager', ten: 'View manager' },
      { id: 'value-help', ten: 'Value help' },
    ],
  },
  {
    ten: 'Trình bày và bố cục',
    muc: [
      { id: 'card', ten: 'Card và Stat' },
      { id: 'empty-state', ten: 'Empty state' },
      { id: 'descriptions', ten: 'Descriptions' },
      { id: 'timeline', ten: 'Timeline' },
      { id: 'layout', ten: 'Layout' },
    ],
  },
  {
    ten: 'Khung trang',
    muc: [
      { id: 'page-header', ten: 'Page header' },
      { id: 'tabs', ten: 'Tabs' },
      { id: 'action-bar', ten: 'Action bar' },
      { id: 'object-page', ten: 'Object page' },
    ],
  },
];
