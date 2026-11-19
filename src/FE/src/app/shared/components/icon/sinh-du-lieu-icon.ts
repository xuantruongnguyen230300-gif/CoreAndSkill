// TỆP SINH — KHÔNG SỬA TAY · sinh bởi scripts/sinh-icon.mjs từ docs/Design/Icons.md + Lucide 1.72.0
// Lucide (ISC; icon dẫn xuất Feather: MIT) — giấy phép: src/FE/public/giay-phep/lucide.txt. Khoá = tên ổn định (Icons.md §5.2);
// `lucide` = tên tệp của gói nguồn. Thêm tên: Icons.md §6 — sửa bảng §5.2 rồi chạy lại bộ sinh.

/**
 * Một icon: tên tệp Lucide nguồn và các đường vẽ (thuộc tính `d`, tuyệt đối) trong `viewBox` 24. `paths` vẽ bằng nét;
 * `fills` (chỉ vài icon có chấm đặc) vẽ tô `currentColor`, như thuộc tính `fill` của chính tệp Lucide.
 */
export interface CoreIconData {
  readonly lucide: string;
  readonly paths: readonly string[];
  readonly fills?: readonly string[];
}

/** Tên icon ổn định của Core — kiểu hợp các khoá của CORE_ICONS. */
export type CoreIconName =
  | 'accept'
  | 'accessibility'
  | 'account'
  | 'action-settings'
  | 'activate'
  | 'add'
  | 'add-employee'
  | 'address-book'
  | 'ai'
  | 'alert'
  | 'appointment'
  | 'appointment-2'
  | 'arrow-bottom'
  | 'arrow-right'
  | 'arrow-top'
  | 'attachment'
  | 'back-to-top'
  | 'badge'
  | 'bar-chart'
  | 'bar-code'
  | 'bbyd-dashboard'
  | 'bell'
  | 'bell-2'
  | 'biometric-thumb'
  | 'bookmark'
  | 'broken-link'
  | 'building'
  | 'bus-public-transport'
  | 'business-card'
  | 'calendar'
  | 'call'
  | 'car-rental'
  | 'chain-link'
  | 'chart-axis'
  | 'chart-table-view'
  | 'circle-task'
  | 'clear-filter'
  | 'close-command-field'
  | 'cloud'
  | 'comment'
  | 'compare'
  | 'competitor'
  | 'copy'
  | 'course-book'
  | 'cursor-arrow'
  | 'customize'
  | 'dark-mode'
  | 'database'
  | 'date-time'
  | 'decline'
  | 'delete'
  | 'dimension'
  | 'discussion'
  | 'document'
  | 'document-text'
  | 'documents'
  | 'download'
  | 'duplicate'
  | 'edit'
  | 'education'
  | 'electrocardiogram'
  | 'email'
  | 'employee-approvals'
  | 'employee-lookup'
  | 'employee-rejections'
  | 'error'
  | 'excel-attachment'
  | 'exit-full-screen'
  | 'expense-report'
  | 'explorer'
  | 'favorite'
  | 'favorite-list'
  | 'filter'
  | 'flag'
  | 'flight'
  | 'folder'
  | 'form'
  | 'full-screen'
  | 'general-leave-request'
  | 'goal'
  | 'grid'
  | 'group'
  | 'hide'
  | 'history'
  | 'home'
  | 'in-progress'
  | 'inbox'
  | 'information'
  | 'iphone'
  | 'it-system'
  | 'journey-depart'
  | 'key'
  | 'keyboard-and-mouse'
  | 'lateness'
  | 'less'
  | 'light-mode'
  | 'lightbulb'
  | 'line-chart'
  | 'list'
  | 'locked'
  | 'log'
  | 'map-2'
  | 'map-fill'
  | 'marketing-campaign'
  | 'measure'
  | 'media-forward'
  | 'media-pause'
  | 'media-play'
  | 'menu2'
  | 'money-bills'
  | 'multiselect-all'
  | 'nav-back'
  | 'navigation-down-arrow'
  | 'navigation-right-arrow'
  | 'newspaper'
  | 'notes'
  | 'open-command-field'
  | 'open-folder'
  | 'org-chart'
  | 'overflow'
  | 'palette'
  | 'paper-plane'
  | 'pause'
  | 'pending'
  | 'people-connected'
  | 'person-placeholder'
  | 'pie-chart'
  | 'popup-window'
  | 'print'
  | 'product'
  | 'pushpin-off'
  | 'pushpin-on'
  | 'puzzle'
  | 'qr-code'
  | 'receipt'
  | 'record'
  | 'refresh'
  | 'reset'
  | 'role'
  | 'save'
  | 'screen-split-one'
  | 'screen-split-two'
  | 'search'
  | 'select-appointments'
  | 'settings'
  | 'share-2'
  | 'shield'
  | 'show'
  | 'signature'
  | 'slim-arrow-down'
  | 'slim-arrow-left'
  | 'slim-arrow-right'
  | 'slim-arrow-up'
  | 'sort'
  | 'sort-ascending'
  | 'sort-descending'
  | 'source-code'
  | 'split'
  | 'status-completed'
  | 'stethoscope'
  | 'suitcase'
  | 'sys-cancel'
  | 'sys-enter-2'
  | 'sys-help-2'
  | 'sys-monitor'
  | 'table-column'
  | 'table-view'
  | 'tag'
  | 'tags'
  | 'task'
  | 'text-formatting'
  | 'time-off'
  | 'translate'
  | 'tree'
  | 'trend-down'
  | 'trend-up'
  | 'umbrella'
  | 'undo'
  | 'unfavorite'
  | 'unlocked'
  | 'upload'
  | 'upload-to-cloud'
  | 'value-help'
  | 'vertical-grip'
  | 'wallet'
  | 'workflow-tasks'
  | 'world'
  | 'wrench'
  | 'zoom-in';

export const CORE_ICONS: Readonly<Record<CoreIconName, CoreIconData>> = {
  accept: {
    lucide: 'check',
    paths: ['M20 6 9 17l-5-5'],
  },
  accessibility: {
    lucide: 'accessibility',
    paths: [
      'M15 4a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z',
      'm18 19 1-7-6 1',
      'm5 8 3-3 5.5 3-2.36 3.5',
      'M4.24 14.5a5 5 0 0 0 6.88 6',
      'M13.76 17.5a5 5 0 0 0-6.88-6',
    ],
  },
  account: {
    lucide: 'user',
    paths: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', 'M8 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z'],
  },
  'action-settings': {
    lucide: 'settings',
    paths: [
      'M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915',
      'M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
    ],
  },
  activate: {
    lucide: 'wand',
    paths: [
      'M15 4V2',
      'M15 16v-2',
      'M8 9h2',
      'M20 9h2',
      'M17.8 11.8 19 13',
      'M15 9h.01',
      'M17.8 6.2 19 5',
      'm3 21 9-9',
      'M12.2 6.2 11 5',
    ],
  },
  add: {
    lucide: 'plus',
    paths: ['M5 12h14', 'M12 5v14'],
  },
  'add-employee': {
    lucide: 'user-plus',
    paths: [
      'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
      'M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z',
      'M19 8L19 14',
      'M22 11L16 11',
    ],
  },
  'address-book': {
    lucide: 'book-user',
    paths: [
      'M15 13a3 3 0 1 0-6 0',
      'M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20',
      'M10 8a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z',
    ],
  },
  ai: {
    lucide: 'sparkles',
    paths: [
      'M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z',
      'M20 2v4',
      'M22 4h-4',
      'M2 20a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z',
    ],
  },
  alert: {
    lucide: 'triangle-exclamation-point',
    paths: [
      'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3',
      'M12 9v4',
      'M12 17h.01',
    ],
  },
  appointment: {
    lucide: 'calendar-1',
    paths: [
      'M11 13h1v4',
      'M16 2v3',
      'M3 9h18',
      'M8 2v3',
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z',
    ],
  },
  'appointment-2': {
    lucide: 'calendar-range',
    paths: [
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z',
      'M16 2v3',
      'M3 9h18',
      'M8 2v3',
      'M17 13h-6',
      'M13 17H7',
      'M7 13h.01',
      'M17 17h.01',
    ],
  },
  'arrow-bottom': {
    lucide: 'arrow-down',
    paths: ['M12 5v14', 'm19 12-7 7-7-7'],
  },
  'arrow-right': {
    lucide: 'arrow-right',
    paths: ['M5 12h14', 'm12 5 7 7-7 7'],
  },
  'arrow-top': {
    lucide: 'arrow-up',
    paths: ['m5 12 7-7 7 7', 'M12 19V5'],
  },
  attachment: {
    lucide: 'paperclip',
    paths: [
      'm16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551',
    ],
  },
  'back-to-top': {
    lucide: 'arrow-up-to-line',
    paths: ['M5 3h14', 'm18 13-6-6-6 6', 'M12 7v14'],
  },
  badge: {
    lucide: 'medal',
    paths: [
      'M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15',
      'M11 12 5.12 2.2',
      'm13 12 5.88-9.8',
      'M8 7h8',
      'M7 17a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z',
      'M12 18v-2h-.5',
    ],
  },
  'bar-chart': {
    lucide: 'chart-column',
    paths: ['M3 3v16a2 2 0 0 0 2 2h16', 'M18 17V9', 'M13 17V5', 'M8 17v-3'],
  },
  'bar-code': {
    lucide: 'barcode',
    paths: ['M3 5v14', 'M8 5v14', 'M12 5v14', 'M17 5v14', 'M21 5v14'],
  },
  'bbyd-dashboard': {
    lucide: 'layout-dashboard',
    paths: [
      'M4 3h5a1 1 0 0 1 1 1v7a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-7a1 1 0 0 1 1 -1z',
      'M15 3h5a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
      'M15 12h5a1 1 0 0 1 1 1v7a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-7a1 1 0 0 1 1 -1z',
      'M4 16h5a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
    ],
  },
  bell: {
    lucide: 'bell',
    paths: [
      'M10.268 21a2 2 0 0 0 3.464 0',
      'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326',
    ],
  },
  'bell-2': {
    lucide: 'bell-ring',
    paths: [
      'M10.268 21a2 2 0 0 0 3.464 0',
      'M22 8c0-2.3-.8-4.3-2-6',
      'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326',
      'M4 2C2.8 3.7 2 5.7 2 8',
    ],
  },
  'biometric-thumb': {
    lucide: 'fingerprint-pattern',
    paths: [
      'M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4',
      'M14 13.12c0 2.38 0 6.38-1 8.88',
      'M17.29 21.02c.12-.6.43-2.3.5-3.02',
      'M2 12a10 10 0 0 1 18-6',
      'M2 16h.01',
      'M21.8 16c.2-2 .131-5.354 0-6',
      'M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2',
      'M8.65 22c.21-.66.45-1.32.57-2',
      'M9 6.8a6 6 0 0 1 9 5.2v2',
    ],
  },
  bookmark: {
    lucide: 'bookmark',
    paths: [
      'M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z',
    ],
  },
  'broken-link': {
    lucide: 'unlink',
    paths: [
      'm18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71',
      'm5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71',
      'M8 2L8 5',
      'M2 8L5 8',
      'M16 19L16 22',
      'M19 16L22 16',
    ],
  },
  building: {
    lucide: 'building',
    paths: [
      'M12 10h.01',
      'M12 14h.01',
      'M12 6h.01',
      'M16 10h.01',
      'M16 14h.01',
      'M16 6h.01',
      'M8 10h.01',
      'M8 14h.01',
      'M8 6h.01',
      'M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3',
      'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-16a2 2 0 0 1 2 -2z',
    ],
  },
  'bus-public-transport': {
    lucide: 'bus',
    paths: [
      'M8 6v6',
      'M15 6v6',
      'M2 12h19.6',
      'M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3',
      'M5 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z',
      'M9 18h5',
      'M14 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z',
    ],
  },
  'business-card': {
    lucide: 'id-card',
    paths: [
      'M13 19a4 4 0 00-8 0',
      'M16 10h2',
      'M16 14h2',
      'M6 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
      'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2z',
    ],
  },
  calendar: {
    lucide: 'calendar',
    paths: [
      'M8 2v3',
      'M16 2v3',
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z',
      'M3 9h18',
    ],
  },
  call: {
    lucide: 'phone',
    paths: [
      'M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384',
    ],
  },
  'car-rental': {
    lucide: 'car',
    paths: [
      'M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2',
      'M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z',
      'M9 17h6',
      'M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z',
    ],
  },
  'chain-link': {
    lucide: 'link',
    paths: [
      'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71',
      'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
    ],
  },
  'chart-axis': {
    lucide: 'chart-no-axes-combined',
    paths: [
      'M12 16v5',
      'M16 14.639V21',
      'M20 10.656V21',
      'm22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15',
      'M4 18.463V21',
      'M8 14.656V21',
    ],
  },
  'chart-table-view': {
    lucide: 'file-chart-column',
    paths: [
      'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z',
      'M14 2v5a1 1 0 0 0 1 1h5',
      'M8 18v-1',
      'M12 18v-6',
      'M16 18v-3',
    ],
  },
  'circle-task': {
    lucide: 'circle',
    paths: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z'],
  },
  'clear-filter': {
    lucide: 'funnel-x',
    paths: [
      'M12.531 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14v6a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341l.427-.473',
      'm16.5 3.5 5 5',
      'm21.5 3.5-5 5',
    ],
  },
  'close-command-field': {
    lucide: 'chevrons-left',
    paths: ['m11 17-5-5 5-5', 'm18 17-5-5 5-5'],
  },
  cloud: {
    lucide: 'cloud',
    paths: ['M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z'],
  },
  comment: {
    lucide: 'message-square',
    paths: [
      'M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z',
    ],
  },
  compare: {
    lucide: 'scale',
    paths: [
      'M12 3v18',
      'm19 8 3 8a5 5 0 0 1-6 0zV7',
      'M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1',
      'm5 8 3 8a5 5 0 0 1-6 0zV7',
      'M7 21h10',
    ],
  },
  competitor: {
    lucide: 'trophy',
    paths: [
      'M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2',
      'M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2',
      'M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3',
      'M4 22h16',
      'M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z',
      'M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3',
    ],
  },
  copy: {
    lucide: 'clipboard-copy',
    paths: [
      'M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1z',
      'M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
      'M16 4h2a2 2 0 0 1 2 2v4',
      'M21 14H11',
      'm15 10-4 4 4 4',
    ],
  },
  'course-book': {
    lucide: 'book-open',
    paths: [
      'M12 5v16',
      'M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z',
    ],
  },
  'cursor-arrow': {
    lucide: 'mouse-pointer',
    paths: [
      'M12.586 12.586 19 19',
      'M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z',
    ],
  },
  customize: {
    lucide: 'sliders-horizontal',
    paths: [
      'M10 5H3',
      'M12 19H3',
      'M14 3v4',
      'M16 17v4',
      'M21 12h-9',
      'M21 19h-5',
      'M21 5h-7',
      'M8 10v4',
      'M8 12H3',
    ],
  },
  'dark-mode': {
    lucide: 'moon',
    paths: [
      'M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401',
    ],
  },
  database: {
    lucide: 'database',
    paths: [
      'M3 5a9 3 0 1 0 18 0a9 3 0 1 0 -18 0z',
      'M3 5V19A9 3 0 0 0 21 19V5',
      'M3 12A9 3 0 0 0 21 12',
    ],
  },
  'date-time': {
    lucide: 'calendar-clock',
    paths: [
      'M16 14v2.2l1.6 1',
      'M16 2v3',
      'M21 7.338V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h2.338',
      'M3 9h5.859',
      'M8 2v3',
      'M10 16a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z',
    ],
  },
  decline: {
    lucide: 'x',
    paths: ['M18 6 6 18', 'm6 6 12 12'],
  },
  delete: {
    lucide: 'trash',
    paths: [
      'M10 11v6',
      'M14 11v6',
      'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6',
      'M3 6h18',
      'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
    ],
  },
  dimension: {
    lucide: 'layers',
    paths: [
      'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z',
      'M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12',
      'M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17',
    ],
  },
  discussion: {
    lucide: 'messages-square',
    paths: [
      'M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
      'M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1',
    ],
  },
  document: {
    lucide: 'file',
    paths: [
      'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z',
      'M14 2v5a1 1 0 0 0 1 1h5',
    ],
  },
  'document-text': {
    lucide: 'file-text',
    paths: [
      'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z',
      'M14 2v5a1 1 0 0 0 1 1h5',
      'M10 9H8',
      'M16 13H8',
      'M16 17H8',
    ],
  },
  documents: {
    lucide: 'files',
    paths: [
      'M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8',
      'M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z',
      'M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1',
    ],
  },
  download: {
    lucide: 'download',
    paths: ['M12 15V3', 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm7 10 5 5 5-5'],
  },
  duplicate: {
    lucide: 'copy',
    paths: [
      'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2z',
      'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2',
    ],
  },
  edit: {
    lucide: 'pencil',
    paths: [
      'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z',
      'm15 5 4 4',
    ],
  },
  education: {
    lucide: 'graduation-cap',
    paths: [
      'M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z',
      'M22 10v6',
      'M6 12.5V16a6 3 0 0 0 12 0v-3.5',
    ],
  },
  electrocardiogram: {
    lucide: 'heart-pulse',
    paths: [
      'M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5',
      'M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27',
    ],
  },
  email: {
    lucide: 'mail',
    paths: [
      'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7',
      'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2z',
    ],
  },
  'employee-approvals': {
    lucide: 'user-check',
    paths: [
      'm16 11 2 2 4-4',
      'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
      'M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z',
    ],
  },
  'employee-lookup': {
    lucide: 'user-search',
    paths: [
      'M6 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z',
      'M10.3 15H7a4 4 0 0 0-4 4v2',
      'M14 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
      'm21 21-1.9-1.9',
    ],
  },
  'employee-rejections': {
    lucide: 'user-x',
    paths: [
      'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
      'M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z',
      'M17 8L22 13',
      'M22 8L17 13',
    ],
  },
  error: {
    lucide: 'circle-exclamation-point',
    paths: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z', 'M12 8L12 12', 'M12 16L12.01 16'],
  },
  'excel-attachment': {
    lucide: 'file-spreadsheet',
    paths: [
      'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z',
      'M14 2v5a1 1 0 0 0 1 1h5',
      'M8 13h2',
      'M14 13h2',
      'M8 17h2',
      'M14 17h2',
    ],
  },
  'exit-full-screen': {
    lucide: 'minimize',
    paths: [
      'M8 3v3a2 2 0 0 1-2 2H3',
      'M21 8h-3a2 2 0 0 1-2-2V3',
      'M3 16h3a2 2 0 0 1 2 2v3',
      'M16 21v-3a2 2 0 0 1 2-2h3',
    ],
  },
  'expense-report': {
    lucide: 'receipt-text',
    paths: [
      'M13 16H8',
      'M14 8H8',
      'M16 12H8',
      'M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z',
    ],
  },
  explorer: {
    lucide: 'compass',
    paths: [
      'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z',
      'm16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z',
    ],
  },
  favorite: {
    lucide: 'star',
    paths: [
      'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z',
    ],
  },
  'favorite-list': {
    lucide: 'bookmark-plus',
    paths: [
      'M12 7v6',
      'M15 10H9',
      'M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z',
    ],
  },
  filter: {
    lucide: 'funnel',
    paths: [
      'M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z',
    ],
  },
  flag: {
    lucide: 'flag',
    paths: [
      'M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528',
    ],
  },
  flight: {
    lucide: 'plane',
    paths: [
      'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z',
    ],
  },
  folder: {
    lucide: 'folder',
    paths: [
      'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
    ],
  },
  form: {
    lucide: 'layout-template',
    paths: [
      'M4 3h16a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1z',
      'M4 14h7a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-7a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1z',
      'M17 14h3a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1z',
    ],
  },
  'full-screen': {
    lucide: 'maximize',
    paths: [
      'M8 3H5a2 2 0 0 0-2 2v3',
      'M21 8V5a2 2 0 0 0-2-2h-3',
      'M3 16v3a2 2 0 0 0 2 2h3',
      'M16 21h3a2 2 0 0 0 2-2v-3',
    ],
  },
  'general-leave-request': {
    lucide: 'tree-palm',
    paths: [
      'M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4',
      'M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3',
      'M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35',
      'M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14',
    ],
  },
  goal: {
    lucide: 'target',
    paths: [
      'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z',
      'M6 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z',
      'M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z',
    ],
  },
  grid: {
    lucide: 'layout-grid',
    paths: [
      'M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1z',
      'M15 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1z',
      'M15 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1z',
      'M4 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1z',
    ],
  },
  group: {
    lucide: 'users',
    paths: [
      'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
      'M16 3.128a4 4 0 0 1 0 7.744',
      'M22 21v-2a4 4 0 0 0-3-3.87',
      'M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z',
    ],
  },
  hide: {
    lucide: 'eye-off',
    paths: [
      'M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49',
      'M14.084 14.158a3 3 0 0 1-4.242-4.242',
      'M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143',
      'm2 2 20 20',
    ],
  },
  history: {
    lucide: 'rotate-ccw-clock',
    paths: ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5', 'M12 7v5l4 2'],
  },
  home: {
    lucide: 'house',
    paths: [
      'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8',
      'M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    ],
  },
  'in-progress': {
    lucide: 'circle-dashed',
    paths: [
      'M10.1 2.182a10 10 0 0 1 3.8 0',
      'M13.9 21.818a10 10 0 0 1-3.8 0',
      'M17.609 3.721a10 10 0 0 1 2.69 2.7',
      'M2.182 13.9a10 10 0 0 1 0-3.8',
      'M20.279 17.609a10 10 0 0 1-2.7 2.69',
      'M21.818 10.1a10 10 0 0 1 0 3.8',
      'M3.721 6.391a10 10 0 0 1 2.7-2.69',
      'M6.391 20.279a10 10 0 0 1-2.69-2.7',
    ],
  },
  inbox: {
    lucide: 'inbox',
    paths: [
      'M22 12L16 12L14 15L10 15L8 12L2 12',
      'M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
    ],
  },
  information: {
    lucide: 'info',
    paths: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z', 'M12 16v-4', 'M12 8h.01'],
  },
  iphone: {
    lucide: 'smartphone',
    paths: [
      'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-16a2 2 0 0 1 2 -2z',
      'M12 18h.01',
    ],
  },
  'it-system': {
    lucide: 'server',
    paths: [
      'M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z',
      'M4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z',
      'M6 6L6.01 6',
      'M6 18L6.01 18',
    ],
  },
  'journey-depart': {
    lucide: 'plane-takeoff',
    paths: [
      'M2 22h20',
      'M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z',
    ],
  },
  key: {
    lucide: 'key-round',
    paths: [
      'M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z',
    ],
    fills: ['M16 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0z'],
  },
  'keyboard-and-mouse': {
    lucide: 'keyboard',
    paths: [
      'M10 8h.01',
      'M12 12h.01',
      'M14 8h.01',
      'M16 12h.01',
      'M18 8h.01',
      'M6 8h.01',
      'M7 16h10',
      'M8 12h.01',
      'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2z',
    ],
  },
  lateness: {
    lucide: 'hourglass',
    paths: [
      'M5 22h14',
      'M5 2h14',
      'M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22',
      'M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2',
    ],
  },
  less: {
    lucide: 'minus',
    paths: ['M5 12h14'],
  },
  'light-mode': {
    lucide: 'sun',
    paths: [
      'M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z',
      'M12 2v2',
      'M12 20v2',
      'm4.93 4.93 1.41 1.41',
      'm17.66 17.66 1.41 1.41',
      'M2 12h2',
      'M20 12h2',
      'm6.34 17.66-1.41 1.41',
      'm19.07 4.93-1.41 1.41',
    ],
  },
  lightbulb: {
    lucide: 'lightbulb',
    paths: [
      'M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5',
      'M9 18h6',
      'M10 22h4',
    ],
  },
  'line-chart': {
    lucide: 'chart-line',
    paths: ['M3 3v16a2 2 0 0 0 2 2h16', 'm19 9-5 5-4-4-3 3'],
  },
  list: {
    lucide: 'list',
    paths: ['M3 5h.01', 'M3 12h.01', 'M3 19h.01', 'M8 5h13', 'M8 12h13', 'M8 19h13'],
  },
  locked: {
    lucide: 'lock',
    paths: [
      'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-7a2 2 0 0 1 2 -2z',
      'M7 11V7a5 5 0 0 1 10 0v4',
    ],
  },
  log: {
    lucide: 'log-out',
    paths: ['m16 17 5-5-5-5', 'M21 12H9', 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4'],
  },
  'map-2': {
    lucide: 'map',
    paths: [
      'M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z',
      'M15 5.764v15',
      'M9 3.236v15',
    ],
  },
  'map-fill': {
    lucide: 'map-pin',
    paths: [
      'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0',
      'M9 10a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
    ],
  },
  'marketing-campaign': {
    lucide: 'megaphone',
    paths: [
      'M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z',
      'M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14',
      'M8 6v8',
    ],
  },
  measure: {
    lucide: 'ruler',
    paths: [
      'M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z',
      'm14.5 12.5 2-2',
      'm11.5 9.5 2-2',
      'm8.5 6.5 2-2',
      'm17.5 15.5 2-2',
    ],
  },
  'media-forward': {
    lucide: 'skip-forward',
    paths: [
      'M21 4v16',
      'M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z',
    ],
  },
  'media-pause': {
    lucide: 'pause',
    paths: [
      'M15 3h3a1 1 0 0 1 1 1v16a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-16a1 1 0 0 1 1 -1z',
      'M6 3h3a1 1 0 0 1 1 1v16a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-16a1 1 0 0 1 1 -1z',
    ],
  },
  'media-play': {
    lucide: 'play',
    paths: ['M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z'],
  },
  menu2: {
    lucide: 'panel-left',
    paths: [
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z',
      'M9 3v18',
    ],
  },
  'money-bills': {
    lucide: 'banknote',
    paths: [
      'M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2z',
      'M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z',
      'M6 12h.01M18 12h.01',
    ],
  },
  'multiselect-all': {
    lucide: 'list-checks',
    paths: ['M13 5h8', 'M13 12h8', 'M13 19h8', 'm3 17 2 2 4-4', 'm3 7 2 2 4-4'],
  },
  'nav-back': {
    lucide: 'arrow-left',
    paths: ['m12 19-7-7 7-7', 'M19 12H5'],
  },
  'navigation-down-arrow': {
    lucide: 'chevron-down',
    paths: ['m6 9 6 6 6-6'],
  },
  'navigation-right-arrow': {
    lucide: 'chevron-right',
    paths: ['m9 18 6-6-6-6'],
  },
  newspaper: {
    lucide: 'newspaper',
    paths: [
      'M15 18h-5',
      'M18 14h-8',
      'M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2',
      'M11 6h6a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1z',
    ],
  },
  notes: {
    lucide: 'notepad-text',
    paths: [
      'M8 2v4',
      'M12 2v4',
      'M16 2v4',
      'M6 4h12a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z',
      'M8 10h6',
      'M8 14h8',
      'M8 18h5',
    ],
  },
  'open-command-field': {
    lucide: 'chevrons-right',
    paths: ['m6 17 5-5-5-5', 'm13 17 5-5-5-5'],
  },
  'open-folder': {
    lucide: 'folder-open',
    paths: [
      'm6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2',
    ],
  },
  'org-chart': {
    lucide: 'network',
    paths: [
      'M17 16h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
      'M3 16h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
      'M10 2h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z',
      'M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3',
      'M12 12V8',
    ],
  },
  overflow: {
    lucide: 'ellipsis',
    paths: [
      'M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z',
      'M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z',
      'M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z',
    ],
  },
  palette: {
    lucide: 'palette',
    paths: [
      'M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z',
    ],
    fills: [
      'M13 6.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0z',
      'M17 10.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0z',
      'M6 12.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0z',
      'M8 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0z',
    ],
  },
  'paper-plane': {
    lucide: 'send',
    paths: [
      'M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z',
      'm21.854 2.147-10.94 10.939',
    ],
  },
  pause: {
    lucide: 'circle-pause',
    paths: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z', 'M10 15L10 9', 'M14 15L14 9'],
  },
  pending: {
    lucide: 'clock',
    paths: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z', 'M12 6v6l4 2'],
  },
  'people-connected': {
    lucide: 'users-round',
    paths: [
      'M18 21a8 8 0 0 0-16 0',
      'M5 8a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z',
      'M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3',
    ],
  },
  'person-placeholder': {
    lucide: 'circle-user',
    paths: [
      'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z',
      'M9 10a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
      'M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662',
    ],
  },
  'pie-chart': {
    lucide: 'chart-pie',
    paths: [
      'M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z',
      'M21.21 15.89A10 10 0 1 1 8 2.83',
    ],
  },
  'popup-window': {
    lucide: 'external-link',
    paths: ['M15 3h6v6', 'M10 14 21 3', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'],
  },
  print: {
    lucide: 'printer',
    paths: [
      'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2',
      'M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6',
      'M7 14h10a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-10a1 1 0 0 1 -1 -1v-6a1 1 0 0 1 1 -1z',
    ],
  },
  product: {
    lucide: 'package',
    paths: [
      'M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z',
      'M12 22V12',
      'M3.29 7L12 12L20.71 7',
      'm7.5 4.27 9 5.15',
    ],
  },
  'pushpin-off': {
    lucide: 'pin',
    paths: [
      'M12 17v5',
      'M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z',
    ],
  },
  'pushpin-on': {
    lucide: 'pin-off',
    paths: [
      'M12 17v5',
      'M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89',
      'm2 2 20 20',
      'M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11',
    ],
  },
  puzzle: {
    lucide: 'puzzle',
    paths: [
      'M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z',
    ],
  },
  'qr-code': {
    lucide: 'qr-code',
    paths: [
      'M4 3h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
      'M17 3h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
      'M4 16h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z',
      'M21 16h-3a2 2 0 0 0-2 2v3',
      'M21 21v.01',
      'M12 7v3a2 2 0 0 1-2 2H7',
      'M3 12h.01',
      'M12 3h.01',
      'M12 16v.01',
      'M16 12h1',
      'M21 12v.01',
      'M12 21v-1',
    ],
  },
  receipt: {
    lucide: 'receipt',
    paths: [
      'M12 17V7',
      'M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8',
      'M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z',
    ],
  },
  record: {
    lucide: 'circle-dot',
    paths: ['M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z', 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z'],
  },
  refresh: {
    lucide: 'refresh-cw',
    paths: [
      'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8',
      'M21 3v5h-5',
      'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16',
      'M8 16H3v5',
    ],
  },
  reset: {
    lucide: 'rotate-ccw',
    paths: ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5'],
  },
  role: {
    lucide: 'shield',
    paths: [
      'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
    ],
  },
  save: {
    lucide: 'save',
    paths: [
      'M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
      'M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7',
      'M7 3v4a1 1 0 0 0 1 1h7',
    ],
  },
  'screen-split-one': {
    lucide: 'panel-right',
    paths: [
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z',
      'M15 3v18',
    ],
  },
  'screen-split-two': {
    lucide: 'columns-2',
    paths: [
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z',
      'M12 3v18',
    ],
  },
  search: {
    lucide: 'search',
    paths: ['m21 21-4.34-4.34', 'M3 11a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z'],
  },
  'select-appointments': {
    lucide: 'calendar-check',
    paths: [
      'M8 2v3',
      'M16 2v3',
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z',
      'M3 9h18',
      'm9 15 2 2 4-4',
    ],
  },
  settings: {
    lucide: 'settings-2',
    paths: [
      'M14 17H5',
      'M19 7h-9',
      'M14 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
      'M4 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
    ],
  },
  'share-2': {
    lucide: 'share-2',
    paths: [
      'M15 5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
      'M3 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
      'M15 19a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
      'M8.59 13.51L15.42 17.49',
      'M15.41 6.51L8.59 10.49',
    ],
  },
  shield: {
    lucide: 'shield',
    paths: [
      'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
    ],
  },
  show: {
    lucide: 'eye',
    paths: [
      'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0',
      'M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
    ],
  },
  signature: {
    lucide: 'signature',
    paths: [
      'm21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.97-8.5-4a1 1 0 0 0 0 5c4.153 0 4.745-11.295 5.708-13.5a2.5 2.5 0 1 1 3.31 3.284',
      'M3 21h18',
    ],
  },
  'slim-arrow-down': {
    lucide: 'chevron-down',
    paths: ['m6 9 6 6 6-6'],
  },
  'slim-arrow-left': {
    lucide: 'chevron-left',
    paths: ['m15 18-6-6 6-6'],
  },
  'slim-arrow-right': {
    lucide: 'chevron-right',
    paths: ['m9 18 6-6-6-6'],
  },
  'slim-arrow-up': {
    lucide: 'chevron-up',
    paths: ['m18 15-6-6-6 6'],
  },
  sort: {
    lucide: 'arrow-up-down',
    paths: ['m21 16-4 4-4-4', 'M17 20V4', 'm3 8 4-4 4 4', 'M7 4v16'],
  },
  'sort-ascending': {
    lucide: 'arrow-up-narrow-wide',
    paths: ['m3 8 4-4 4 4', 'M7 4v16', 'M11 12h4', 'M11 16h7', 'M11 20h10'],
  },
  'sort-descending': {
    lucide: 'arrow-down-wide-narrow',
    paths: ['m3 16 4 4 4-4', 'M7 20V4', 'M11 4h10', 'M11 8h7', 'M11 12h4'],
  },
  'source-code': {
    lucide: 'code',
    paths: ['m16 18 6-6-6-6', 'm8 6-6 6 6 6'],
  },
  split: {
    lucide: 'split',
    paths: ['M16 3h5v5', 'M8 3H3v5', 'M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3', 'm15 9 6-6'],
  },
  'status-completed': {
    lucide: 'circle-check-big',
    paths: ['M21.801 10A10 10 0 1 1 17 3.335', 'm9 11 3 3L22 4'],
  },
  stethoscope: {
    lucide: 'stethoscope',
    paths: [
      'M11 2v2',
      'M5 2v2',
      'M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1',
      'M8 15a6 6 0 0 0 12 0v-3',
      'M18 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z',
    ],
  },
  suitcase: {
    lucide: 'briefcase',
    paths: [
      'M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16',
      'M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2z',
    ],
  },
  'sys-cancel': {
    lucide: 'circle-x',
    paths: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z', 'm15 9-6 6', 'm9 9 6 6'],
  },
  'sys-enter-2': {
    lucide: 'circle-check',
    paths: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z', 'm16 9-5.5 5.5L8 12'],
  },
  'sys-help-2': {
    lucide: 'circle-question-mark',
    paths: [
      'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z',
      'M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5',
      'M12 17h.01',
    ],
  },
  'sys-monitor': {
    lucide: 'monitor',
    paths: [
      'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2z',
      'M8 21L16 21',
      'M12 17L12 21',
    ],
  },
  'table-column': {
    lucide: 'columns-3',
    paths: [
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z',
      'M9 3v18',
      'M15 3v18',
    ],
  },
  'table-view': {
    lucide: 'table',
    paths: [
      'M12 3v18',
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z',
      'M3 9h18',
      'M3 15h18',
    ],
  },
  tag: {
    lucide: 'tag',
    paths: [
      'M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z',
    ],
    fills: ['M7 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0z'],
  },
  tags: {
    lucide: 'tags',
    paths: [
      'M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z',
      'M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193',
    ],
    fills: ['M10 6.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0z'],
  },
  task: {
    lucide: 'clipboard-check',
    paths: [
      'M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1z',
      'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2',
      'm9 14 2 2 4-4',
    ],
  },
  'text-formatting': {
    lucide: 'type',
    paths: ['M12 4v16', 'M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2', 'M9 20h6'],
  },
  'time-off': {
    lucide: 'calendar-off',
    paths: [
      'M16 2v3',
      'm2 2 20 20',
      'M21 9h-5.5',
      'M3 9h6',
      'M3.586 3.586A2 2 0 003 5v14a2 2 0 002 2h14a2 2 0 001.414-.586',
      'M8.656 3H19a2 2 0 012 2v10.344',
    ],
  },
  translate: {
    lucide: 'languages',
    paths: ['m5 8 6 6', 'm4 14 6-6 2-3', 'M2 5h12', 'M7 2h1', 'm22 22-5-10-5 10', 'M14 18h6'],
  },
  tree: {
    lucide: 'list-tree',
    paths: ['M8 5h13', 'M13 12h8', 'M13 19h8', 'M3 10a2 2 0 0 0 2 2h3', 'M3 5v12a2 2 0 0 0 2 2h3'],
  },
  'trend-down': {
    lucide: 'trending-down',
    paths: ['M16 17h6v-6', 'm22 17-8.5-8.5-5 5L2 7'],
  },
  'trend-up': {
    lucide: 'trending-up',
    paths: ['M16 7h6v6', 'm22 7-8.5 8.5-5-5L2 17'],
  },
  umbrella: {
    lucide: 'umbrella',
    paths: [
      'M12 13v7a2 2 0 0 0 4 0',
      'M12 2v2',
      'M20.992 13a1 1 0 0 0 .97-1.274 10.284 10.284 0 0 0-19.923 0A1 1 0 0 0 3 13z',
    ],
  },
  undo: {
    lucide: 'undo-2',
    paths: ['M9 14 4 9l5-5', 'M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11'],
  },
  unfavorite: {
    lucide: 'star-off',
    paths: [
      'm10.344 4.688 1.181-2.393a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.237 3.152',
      'm17.945 17.945.43 2.505a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a8 8 0 0 0 .4-.099',
      'm2 2 20 20',
    ],
  },
  unlocked: {
    lucide: 'lock-open',
    paths: [
      'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-7a2 2 0 0 1 2 -2z',
      'M7 11V7a5 5 0 0 1 9.9-1',
    ],
  },
  upload: {
    lucide: 'upload',
    paths: ['M12 3v12', 'm17 8-5-5-5 5', 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'],
  },
  'upload-to-cloud': {
    lucide: 'cloud-upload',
    paths: [
      'M12 13v8',
      'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242',
      'm8 17 4-4 4 4',
    ],
  },
  'value-help': {
    lucide: 'text-search',
    paths: [
      'M21 5H3',
      'M10 12H3',
      'M10 19H3',
      'M14 15a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
      'm21 19-1.9-1.9',
    ],
  },
  'vertical-grip': {
    lucide: 'grip-vertical',
    paths: [
      'M8 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z',
      'M8 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z',
      'M8 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z',
      'M14 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z',
      'M14 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z',
      'M14 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z',
    ],
  },
  wallet: {
    lucide: 'wallet',
    paths: [
      'M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1',
      'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4',
    ],
  },
  'workflow-tasks': {
    lucide: 'workflow',
    paths: [
      'M5 3h4a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z',
      'M7 11v4a2 2 0 0 0 2 2h4',
      'M15 13h4a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z',
    ],
  },
  world: {
    lucide: 'globe',
    paths: [
      'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z',
      'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20',
      'M2 12h20',
    ],
  },
  wrench: {
    lucide: 'wrench',
    paths: [
      'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z',
    ],
  },
  'zoom-in': {
    lucide: 'zoom-in',
    paths: [
      'M3 11a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z',
      'M21 21L16.65 16.65',
      'M11 8L11 14',
      'M8 11L14 11',
    ],
  },
};
